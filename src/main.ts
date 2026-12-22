import { createModuleLogger, InstanceBase, InstanceStatus, type SomeCompanionConfigField } from '@companion-module/base'
import { initActions, type ActionsSchema } from './actions.ts'
import { type GenericPingConfig, ConfigFields, sanitiseConfig } from './configFields.ts'
import { UpgradeScripts } from './upgrades.ts'
import { initFeedbacks, type FeedbacksSchema } from './feedbacks.ts'
import { checkVariables, initVariables, type VariablesSchema } from './variables.ts'
import { PingMonitor, PingMonitorManager, type PingStats } from './pingMonitors.ts'

export type { GenericPingInstance }
export { UpgradeScripts }

const logger = createModuleLogger('config')

export type GenericPingSchema = {
	config: GenericPingConfig
	secrets: undefined
	actions: ActionsSchema
	feedbacks: FeedbacksSchema
	variables: VariablesSchema
}

export default class GenericPingInstance extends InstanceBase<GenericPingSchema> {
	config: GenericPingConfig = sanitiseConfig({})

	/** The monitor for the host in the config, when it is running */
	#configMonitor: PingMonitor | undefined
	/** The latest result for the host in the config. This is kept after the ping is stopped */
	configStats: PingStats | undefined

	readonly pingMonitors = new PingMonitorManager((feedbackIds) => this.checkFeedbacksById(...feedbackIds))

	constructor(internal: unknown) {
		super(internal)
	}

	initActions(): void {
		initActions(this)
	}
	initFeedbacks(): void {
		initFeedbacks(this)
	}
	initVariables(): void {
		initVariables(this)
	}
	checkVariables(): void {
		checkVariables(this)
	}

	/** Start pinging the host in the config, if it is not already running */
	startPing(): void {
		if (this.#configMonitor) return

		if (!this.config.enablePing) {
			this.updateStatus(InstanceStatus.Ok)
			return
		}

		const host = this.config.host.trim()
		if (!host) {
			this.updateStatus(InstanceStatus.BadConfig, 'No host configured')
			return
		}

		logger.info(`Starting ping of ${host}`)
		this.updateStatus(InstanceStatus.Connecting)

		this.#configMonitor = new PingMonitor(
			{ host, timeout: this.config.timeout, interval: this.config.retryrate },
			(stats, aliveChanged, output) => {
				this.configStats = stats

				if (this.config.verbose && output !== undefined) {
					logger.debug('Ping Output: ' + output)
				}

				if (aliveChanged) {
					if (stats.alive) {
						logger.info(`Host ${host} is alive`)
						this.updateStatus(InstanceStatus.Ok)
					} else {
						logger.warn(`Host ${host} is not alive`)
						this.updateStatus(InstanceStatus.ConnectionFailure, 'Host is not alive')
					}
					this.checkFeedbacks('aliveState')
				}

				this.checkVariables()
			},
		)
	}

	/** Stop pinging the host in the config */
	stopPing(): void {
		if (!this.#configMonitor) return

		logger.info('Stopping ping')
		this.#configMonitor.stop()
		this.#configMonitor = undefined
	}

	getConfigFields(): SomeCompanionConfigField[] {
		return ConfigFields
	}

	async init(config: GenericPingConfig): Promise<void> {
		await this.configUpdated(config)
	}

	async configUpdated(rawConfig: GenericPingConfig): Promise<void> {
		this.config = sanitiseConfig(rawConfig)

		// Restart the ping, as the host or timings may have changed. The old results no longer apply
		this.stopPing()
		this.configStats = undefined

		this.initActions()
		this.initFeedbacks()
		this.initVariables()

		this.checkVariables()
		this.checkAllFeedbacks()

		this.startPing()
	}

	async destroy(): Promise<void> {
		this.stopPing()
		this.pingMonitors.stopAll()
	}
}
