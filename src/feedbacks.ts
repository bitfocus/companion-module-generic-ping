import type {
	CompanionFeedbackDefinitions,
	CompanionFeedbackInfo,
	JsonObject,
	SomeCompanionFeedbackInputField,
} from '@companion-module/base'
import type { GenericPingInstance } from './main.ts'
import type { PingStats } from './pingMonitors.ts'

type PingHostOptions = {
	host: string
	interval: number
	timeout: number
}

export type FeedbacksSchema = {
	aliveState: {
		type: 'boolean'
		options: Record<string, never>
	}
	pingHost: {
		type: 'boolean'
		options: PingHostOptions
	}
	pingHostStats: {
		type: 'value'
		options: PingHostOptions
	}
}

const pingHostOptions: SomeCompanionFeedbackInputField<keyof PingHostOptions>[] = [
	{
		type: 'textinput',
		label: 'Host',
		description: 'Host to Ping. Accepts variables',
		id: 'host',
		default: '',
		useVariables: true,
	},
	{
		type: 'number',
		label: 'Interval (in seconds)',
		description: 'How long to wait after each ping before sending the next',
		id: 'interval',
		default: 10,
		min: 1,
		max: 3600,
	},
	{
		type: 'number',
		label: 'Timeout (in seconds)',
		description: 'Timeout in seconds',
		id: 'timeout',
		default: 2,
		min: 1,
		max: 20,
	},
]

/**
 * Subscribe a feedback to the monitor for its options, and return the latest result
 */
function subscribePingHost(
	self: GenericPingInstance,
	feedback: CompanionFeedbackInfo<PingHostOptions>,
	wantsAllResults: boolean,
): PingStats | undefined {
	const host = feedback.options.host.trim()
	if (!host) {
		self.pingMonitors.unsubscribe(feedback.id)
		return undefined
	}

	return self.pingMonitors.subscribe(
		feedback.id,
		{
			host,
			timeout: Math.max(1, feedback.options.timeout || 2),
			interval: Math.max(1, feedback.options.interval || 10) * 1000,
		},
		wantsAllResults,
	)
}

export function initFeedbacks(self: GenericPingInstance): void {
	const foregroundColorWhite = 0xffffff // White
	// const foregroundColorBlack = 0x000000 // Black
	// const backgroundColorRed = 0xff0000 // Red
	const backgroundColorGreen = 0x00ff00 // Green
	// const backgroundColorOrange = 0xff6600 // Orange

	const feedbacks: CompanionFeedbackDefinitions<FeedbacksSchema> = {
		// This only makes sense when the connection ping is enabled
		aliveState: self.config.enablePing
			? {
					type: 'boolean',
					name: 'Show Host Alive State On Button',
					description: 'Indicate if Host is Alive. Use invert to indicate Not Alive',
					defaultStyle: {
						color: foregroundColorWhite,
						bgcolor: backgroundColorGreen,
					},
					options: [],
					callback: () => self.configStats?.alive ?? false,
				}
			: undefined,

		pingHost: {
			type: 'boolean',
			name: 'Ping a Host on an Interval (Simple)',
			description:
				'Repeatedly ping a host, independently of the host in the connection config, and indicate if it is alive. Shows as not alive until the first ping completes',
			defaultStyle: {
				color: foregroundColorWhite,
				bgcolor: backgroundColorGreen,
			},
			options: pingHostOptions,
			callback: (feedback) => subscribePingHost(self, feedback, false)?.alive ?? false,
			unsubscribe: (feedback) => {
				self.pingMonitors.unsubscribe(feedback.id)
			},
		},

		pingHostStats: {
			type: 'value',
			name: 'Ping a Custom Host on an Interval (Detailed)',
			description:
				'Repeatedly ping a host, independently of the host in the connection config, and provide the result as an object of { alive, min, max, avg, packetLoss, lastPing }. Times are in ms, and are null when unknown. The value is null until the first ping completes',
			options: pingHostOptions,
			callback: (feedback) => {
				const stats = subscribePingHost(self, feedback, true)
				return stats ? ({ ...stats } satisfies JsonObject) : null
			},
			unsubscribe: (feedback) => {
				self.pingMonitors.unsubscribe(feedback.id)
			},
		},
	}

	self.setFeedbackDefinitions(feedbacks)
}
