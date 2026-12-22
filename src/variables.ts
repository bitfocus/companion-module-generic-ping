import type { CompanionVariableDefinitions } from '@companion-module/base'
import type { GenericPingInstance } from './main.ts'

export type VariablesSchema = {
	host: string
	alive: string // TODO - check
	response_time_min: string // TODO - check
	response_time_max: string // TODO - check
	response_time_avg: string // TODO - check
	packet_loss: number
	last_ping: string // TODO - check
}

export function initVariables(self: GenericPingInstance): void {
	const variables: CompanionVariableDefinitions<VariablesSchema> = {
		host: { name: 'Host' },
		alive: { name: 'Alive State' },
		response_time_min: { name: 'Response Time (Min)' },
		response_time_max: { name: 'Response Time (Max)' },
		response_time_avg: { name: 'Response Time (Avg)' },
		packet_loss: { name: 'Packet Loss %' },
		last_ping: { name: 'Last Date/Time Ping' },
	}

	self.setVariableDefinitions(variables)
}

export function checkVariables(self: GenericPingInstance): void {
	const variableObj: Partial<VariablesSchema> = {}

	variableObj['host'] = self.config.host
	variableObj['alive'] = self.alive ? 'True' : 'False'
	variableObj['response_time_min'] = self.min
	variableObj['response_time_max'] = self.max
	variableObj['response_time_avg'] = self.avg
	variableObj['packet_loss'] = self.packetLoss
	variableObj['last_ping'] = self.lastping

	self.setVariableValues(variableObj)
}
