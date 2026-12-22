import type { CompanionActionDefinitions } from '@companion-module/base'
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
			customVariable: string // TODO
			aliveText: string
			failText: string
		}
	}
}

export function initActions(self: GenericPingInstance): void {
	const actions: CompanionActionDefinitions<ActionsSchema> = {
		startPing: {
			name: 'Start Ping Interval',
			options: [],
			callback: () => {
				self.STOP_PING = false
				self.startPing()
			},
		},
		stopPing: {
			name: 'Stop Ping Interval',
			options: [],
			callback: () => {
				self.stopPing()
			},
		},

		sendCustomPing: {
			name: 'Ping a Custom Host',
			options: [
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
				{
					type: 'custom-variable',
					label: 'Custom Variable to send ping result into',
					id: 'customVariable',
				},
				{
					type: 'textinput',
					label: 'Alive Text',
					description: 'Text to send to Custom Variable if host is alive',
					id: 'aliveText',
					default: 'Alive',
					useVariables: true,
				},
				{
					type: 'textinput',
					label: 'Fail Text',
					description: 'Text to send to Custom Variable if host is not alive',
					id: 'failText',
					default: 'Not Alive',
					useVariables: true,
				},
			],
			callback: async (action, ctx) => {
				await sendCustomPing(
					ctx,
					String(action.options.host),
					Number(action.options.timeout),
					String(action.options.customVariable),
					String(action.options.aliveText),
					String(action.options.failText),
				)
			},
		},
	}

	self.setActionDefinitions(actions)
}
