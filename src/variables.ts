import type { CompanionVariableDefinitions } from '@companion-module/base'
import type { GenericPingInstance } from './main.ts'

/** These variables only exist when the connection ping is enabled */
export type VariablesSchema = {
	host?: string
	alive?: 'True' | 'False'
	response_time_min?: number | undefined
	response_time_max?: number | undefined
	response_time_avg?: number | undefined
	packet_loss?: number | undefined
	last_ping?: string | undefined
}

export function initVariables(self: GenericPingInstance): void {
	const variables: CompanionVariableDefinitions<VariablesSchema> = self.config.enablePing
		? {
				host: { name: 'Host' },
				alive: { name: 'Alive State' },
				response_time_min: { name: 'Response Time (Min)' },
				response_time_max: { name: 'Response Time (Max)' },
				response_time_avg: { name: 'Response Time (Avg)' },
				packet_loss: { name: 'Packet Loss %' },
				last_ping: { name: 'Last Date/Time Ping' },
			}
		: {}

	self.setVariableDefinitions(variables)
}

export function checkVariables(self: GenericPingInstance): void {
	if (!self.config.enablePing) return

	const stats = self.configStats

	self.setVariableValues({
		host: self.config.host,
		alive: stats?.alive ? 'True' : 'False',
		response_time_min: stats?.min ?? undefined,
		response_time_max: stats?.max ?? undefined,
		response_time_avg: stats?.avg ?? undefined,
		packet_loss: stats?.packetLoss ?? undefined,
		last_ping: stats?.lastPing,
	})
}
