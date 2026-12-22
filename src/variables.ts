import type { CompanionVariableDefinition, CompanionVariableValues } from '@companion-module/base'
import type { GenericPingInstance } from './main.js'

export function initVariables(self: GenericPingInstance): void {
	const variables: CompanionVariableDefinition[] = [
		{ name: 'Host', variableId: 'host' },
		{ name: 'Alive State', variableId: 'alive' },
		{ name: 'Response Time (Min)', variableId: 'response_time_min' },
		{ name: 'Response Time (Max)', variableId: 'response_time_max' },
		{ name: 'Response Time (Avg)', variableId: 'response_time_avg' },
		{ name: 'Packet Loss %', variableId: 'packet_loss' },
		{ name: 'Last Date/Time Ping', variableId: 'last_ping' },
	]

	self.setVariableDefinitions(variables)
}

export function checkVariables(self: GenericPingInstance): void {
	try {
		const variableObj: CompanionVariableValues = {}

		variableObj['host'] = self.config.host
		variableObj['alive'] = self.alive ? 'True' : 'False'
		variableObj['response_time_min'] = self.min
		variableObj['response_time_max'] = self.max
		variableObj['response_time_avg'] = self.avg
		variableObj['packet_loss'] = self.packetLoss
		variableObj['last_ping'] = self.lastping

		self.setVariableValues(variableObj)
	} catch (error) {
		//do something with that error
		if (self.config.verbose) {
			self.log('debug', 'Error Updating Variables: ' + error)
		}
	}
}
