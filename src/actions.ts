import type { CompanionActionDefinitions } from '@companion-module/base'
import type { GenericPingInstance } from './main.js'
import { sendCustomPing } from './api.js'

export function initActions(self: GenericPingInstance): void {
	const actions: CompanionActionDefinitions = {}

	actions.startPing = {
		name: 'Start Ping Interval',
		options: [],
		callback: () => {
			self.STOP_PING = false
			self.startPing()
		},
	}

	actions.stopPing = {
		name: 'Stop Ping Interval',
		options: [],
		callback: () => {
			self.stopPing()
		},
	}

	actions.sendCustomPing = {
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
				required: true,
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
			const host = await self.parseVariablesInString(String(action.options.host))
			const aliveText = await self.parseVariablesInString(String(action.options.aliveText))
			const failText = await self.parseVariablesInString(String(action.options.failText))

			await sendCustomPing(
				self,
				ctx,
				host,
				Number(action.options.timeout),
				String(action.options.customVariable),
				aliveText,
				failText,
			)
		},
	}

	self.setActionDefinitions(actions)
}
