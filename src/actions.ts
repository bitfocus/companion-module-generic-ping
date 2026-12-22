import {
	InstanceStatus,
	type CompanionActionDefinitions,
	type SomeCompanionActionInputField,
} from '@companion-module/base'
import type { GenericPingInstance } from './main.ts'
import { pingOnce, sanitiseHost } from './ping.ts'

export type ActionsSchema = {
	startPing: {
		options: Record<string, never>
	}
	stopPing: {
		options: Record<string, never>
	}
	sendCustomPing: {
		options: {
			host: string
			timeout: number
			aliveText: string
			failText: string
		}
		result: string
	}
	sendCustomPingSimple: {
		options: {
			host: string
			timeout: number
		}
		result: boolean
	}
}

const pingOptions: SomeCompanionActionInputField<'host' | 'timeout'>[] = [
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
		label: 'Timeout (in seconds)',
		description: 'Timeout in seconds',
		id: 'timeout',
		default: 10,
		min: 1,
		max: 20,
		range: false,
	},
]

/**
 * Ping a host once, for an action
 * @throws If the host is invalid, or the ping could not be run
 */
async function pingForAction(rawHost: string, timeout: number): Promise<boolean> {
	const host = sanitiseHost(rawHost)
	if (!host) throw new Error(`Invalid host: "${rawHost}"`)

	const result = await pingOnce(host, timeout)
	return result.stats.alive
}

export function initActions(self: GenericPingInstance): void {
	const actions: CompanionActionDefinitions<ActionsSchema> = {
		// These only make sense when the connection ping is enabled
		startPing: self.config.enablePing
			? {
					name: 'Start Ping Interval',
					description: 'Start pinging the host in the connection config. Does nothing if it is already running',
					options: [],
					callback: () => {
						self.startPing()
					},
				}
			: undefined,
		stopPing: self.config.enablePing
			? {
					name: 'Stop Ping Interval',
					description: 'Stop pinging the host in the connection config',
					options: [],
					callback: () => {
						self.stopPing()
						self.updateStatus(InstanceStatus.Disconnected, 'Ping stopped')
					},
				}
			: undefined,

		sendCustomPing: {
			name: 'Ping a Host (Legacy)',
			description:
				"Ping a host once and return the Alive or Fail text as the action's result. Store the result in a variable to use it. Returns 'Error' if the ping could not be run",
			options: [
				...pingOptions,
				{
					type: 'textinput',
					label: 'Alive Text',
					description: 'Result value if host is alive',
					id: 'aliveText',
					default: 'Alive',
					useVariables: true,
				},
				{
					type: 'textinput',
					label: 'Fail Text',
					description: 'Result value if host is not alive',
					id: 'failText',
					default: 'Not Alive',
					useVariables: true,
				},
			],
			hasResult: true,
			callback: async (action) => {
				let alive: boolean
				try {
					alive = await pingForAction(action.options.host, action.options.timeout)
				} catch (e) {
					self.log('warn', `Error with Ping: ${e}`)
					return 'Error'
				}

				return alive ? action.options.aliveText : action.options.failText
			},
		},

		sendCustomPingSimple: {
			name: 'Ping a Host (Simple)',
			description:
				'Ping a host once and return true if it responded, or false if it did not or the ping could not be run. Store the result in a variable to use it in expressions',
			options: [...pingOptions],
			hasResult: true,
			callback: async (action) => {
				try {
					return await pingForAction(action.options.host, action.options.timeout)
				} catch (e) {
					self.log('warn', `Error with Ping: ${e}`)
					return false
				}
			},
		},
	}

	self.setActionDefinitions(actions)
}
