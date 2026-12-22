import type { CompanionActionDefinitions, SomeCompanionActionInputField } from '@companion-module/base'
import type { GenericPingInstance } from './main.ts'
import { sendCustomPing } from './api.ts'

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

export function initActions(self: GenericPingInstance): void {
	const actions: CompanionActionDefinitions<ActionsSchema> = {
		// These only make sense when the connection ping is enabled
		startPing: self.config.enablePing
			? {
					name: 'Start Ping Interval',
					options: [],
					callback: () => {
						self.startPing()
					},
				}
			: undefined,
		stopPing: self.config.enablePing
			? {
					name: 'Stop Ping Interval',
					options: [],
					callback: () => {
						self.stopPing()
					},
				}
			: undefined,

		sendCustomPing: {
			name: 'Ping a Custom Host (Legacy)',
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
					alive = await sendCustomPing(action.options.host, action.options.timeout)
				} catch (e) {
					self.log('warn', `Error with Custom Ping: ${e}`)
					return 'Error'
				}

				return alive ? action.options.aliveText : action.options.failText
			},
		},

		sendCustomPingSimple: {
			name: 'Ping a Custom Host (Simple)',
			description:
				'Ping a host once and return true if it responded, or false if it did not or the ping could not be run. Store the result in a variable to use it in expressions',
			options: [...pingOptions],
			hasResult: true,
			callback: async (action) => {
				try {
					return await sendCustomPing(action.options.host, action.options.timeout)
				} catch (e) {
					self.log('warn', `Error with Custom Ping: ${e}`)
					return false
				}
			},
		},
	}

	self.setActionDefinitions(actions)
}
