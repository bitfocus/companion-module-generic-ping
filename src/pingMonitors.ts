import { createModuleLogger } from '@companion-module/base'
import ping from 'ping'

const logger = createModuleLogger('monitor')

export interface PingMonitorOptions {
	host: string
	/** Ping timeout, in seconds */
	timeout: number
	/** Delay between the end of one ping and the start of the next, in milliseconds */
	interval: number
}

export interface PingStats {
	alive: boolean
	/** Round trip times in ms, or null when unknown */
	min: number | null
	max: number | null
	avg: number | null
	/** Packet loss as a percentage, or null when unknown */
	packetLoss: number | null
	/** ISO timestamp of when this result was received */
	lastPing: string
}

/** The ping library reports numbers as strings, with 'unknown' when there was no reply */
function parsePingNumber(value: unknown): number | null {
	const num = Number(value)
	return value === null || value === undefined || value === '' || isNaN(num) ? null : num
}

/**
 * Repeatedly pings a single host, until stopped.
 * There is only ever one ping in flight, and nothing runs after stop() is called.
 */
export type PingResultCallback = (stats: PingStats, aliveChanged: boolean, output: string | undefined) => void

export class PingMonitor {
	readonly #options: PingMonitorOptions
	readonly #onResult: PingResultCallback

	#stopped = false
	#timer: NodeJS.Timeout | undefined

	/** undefined until the first ping completes */
	stats: PingStats | undefined = undefined

	constructor(options: PingMonitorOptions, onResult: PingResultCallback) {
		this.#options = options
		this.#onResult = onResult

		void this.#tick()
	}

	stop(): void {
		this.#stopped = true
		clearTimeout(this.#timer)
		this.#timer = undefined
	}

	async #tick(): Promise<void> {
		this.#timer = undefined
		if (this.#stopped) return

		let stats: PingStats
		let output: string | undefined
		try {
			const res = await ping.promise.probe(this.#options.host, { timeout: this.#options.timeout })
			output = res.output
			stats = {
				alive: res.alive,
				min: parsePingNumber(res.min),
				max: parsePingNumber(res.max),
				avg: parsePingNumber(res.avg),
				packetLoss: parsePingNumber(res.packetLoss),
				lastPing: new Date().toISOString(),
			}
		} catch (e) {
			logger.warn(`Error pinging ${this.#options.host}: ${e}`)
			stats = {
				alive: false,
				min: null,
				max: null,
				avg: null,
				packetLoss: null,
				lastPing: new Date().toISOString(),
			}
		}

		if (this.#stopped) return

		const aliveChanged = stats.alive !== this.stats?.alive
		this.stats = stats
		this.#onResult(stats, aliveChanged, output)

		this.#timer = setTimeout(() => void this.#tick(), this.#options.interval)
	}
}

interface MonitorEntry {
	monitor: PingMonitor
	/** Subscribed feedback ids, and whether each wants to be rechecked for every result, rather than only when alive changes */
	subscribers: Map<string, { wantsAllResults: boolean }>
}

/**
 * Tracks which feedbacks want which host pinged.
 * Feedbacks with identical options share a single PingMonitor.
 */
export class PingMonitorManager {
	readonly #onChange: (feedbackIds: string[]) => void

	readonly #monitors = new Map<string, MonitorEntry>()
	readonly #feedbackKeys = new Map<string, string>()

	constructor(onChange: (feedbackIds: string[]) => void) {
		this.#onChange = onChange
	}

	/**
	 * Ensure the feedback is subscribed to a monitor matching these options, and return the latest known result
	 * @param wantsAllResults Recheck the feedback after every ping, rather than only when the alive state changes
	 */
	subscribe(feedbackId: string, options: PingMonitorOptions, wantsAllResults: boolean): PingStats | undefined {
		const key = JSON.stringify([options.host, options.timeout, options.interval])

		const previousKey = this.#feedbackKeys.get(feedbackId)
		if (previousKey !== key) {
			this.unsubscribe(feedbackId)

			let entry = this.#monitors.get(key)
			if (!entry) {
				const subscribers: MonitorEntry['subscribers'] = new Map()
				entry = {
					monitor: new PingMonitor(options, (_stats, aliveChanged) => {
						const feedbackIds: string[] = []
						for (const [id, sub] of subscribers) {
							if (aliveChanged || sub.wantsAllResults) feedbackIds.push(id)
						}
						if (feedbackIds.length > 0) this.#onChange(feedbackIds)
					}),
					subscribers,
				}
				this.#monitors.set(key, entry)
			}

			entry.subscribers.set(feedbackId, { wantsAllResults })
			this.#feedbackKeys.set(feedbackId, key)
		}

		return this.#monitors.get(key)?.monitor.stats
	}

	unsubscribe(feedbackId: string): void {
		const key = this.#feedbackKeys.get(feedbackId)
		if (key === undefined) return
		this.#feedbackKeys.delete(feedbackId)

		const entry = this.#monitors.get(key)
		if (!entry) return

		entry.subscribers.delete(feedbackId)
		if (entry.subscribers.size === 0) {
			entry.monitor.stop()
			this.#monitors.delete(key)
		}
	}

	stopAll(): void {
		for (const entry of this.#monitors.values()) {
			entry.monitor.stop()
		}
		this.#monitors.clear()
		this.#feedbackKeys.clear()
	}
}
