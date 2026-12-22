import type { GenericPingInstance } from './main.js'

const { InstanceStatus } = require('@companion-module/base')

const ping = require('ping')

export function startPing(self: GenericPingInstance) {
	const host = self.config.host
	const timeout = self.config.timeout

	const retryrate = self.config.retryrate

	if (self.PING_INTERVAL == null) {
		sendPing(self, host, timeout, retryrate)
	}
}

export function stopPing(self: GenericPingInstance) {
	self.log('info', 'Stopping Ping.')
	if (self.PING_INTERVAL) clearInterval(self.PING_INTERVAL)
	self.PING_INTERVAL = null
	self.STOP_PING = true
}

async function sendPing(self: GenericPingInstance, host: string, timeout: number, retryrate: number) {
	try {
		if (self.config.verbose) {
			self.log('debug', 'Sending Ping to ' + host)
		}

		if (retryrate == 0) {
			self.log('info', 'Retry Rate is 0. Module will send one ping, and then stop.')
		}

		let res = await ping.promise.probe(host, {
			timeout: timeout,
		})

		self.alive = res.alive

		if (self.config.verbose) {
			self.log('debug', 'Ping Output: ' + res.output)
		}

		self.min = res.min
		self.max = res.max
		self.avg = res.avg
		self.packetLoss = res.packetLoss
		self.lastping = new Date().toString()

		if (res.alive == true) {
			self.updateStatus(InstanceStatus.Ok)
		} else if (res.alive == false) {
			self.updateStatus(InstanceStatus.ConnectionFailure)
			self.log('error', 'Host is not alive.')
		} else {
			self.updateStatus(InstanceStatus.UnknownError)
		}

		self.checkVariables()
		self.checkFeedbacks()

		if (self.STOP_PING || retryrate == 0) {
			if (self.PING_INTERVAL) clearInterval(self.PING_INTERVAL)
			self.PING_INTERVAL = null
		} else if (retryrate > 0) {
			self.PING_INTERVAL = setTimeout(sendPing, retryrate, self, host, timeout, retryrate)
		}
	} catch (error) {
		self.log('error', 'Error pinging: ' + error)
	}
}

export async function sendCustomPing(
	self: GenericPingInstance,
	host: string,
	timeout: number,
	customVariable: string,
	aliveText: string,
	failText: string,
) {
	try {
		if (self.config.verbose) {
			self.log('debug', 'Sending Custom Ping to ' + host)
		}

		let res = await ping.promise.probe(host, {
			timeout: timeout,
		})

		if (res.alive == true) {
			self.setCustomVariableValue(customVariable, aliveText)
		} else if (res.alive == false) {
			self.log('error', 'Custom Ping Host is not alive: ' + host)
			self.setCustomVariableValue(customVariable, failText)
		} else {
			self.log('error', 'Other Error with Custom Ping')
			self.setCustomVariableValue(customVariable, 'Error')
		}

		if (self.config.verbose) {
			self.log('debug', 'Custom Ping Output: ' + res.output)
		}

		self.checkVariables()
		self.checkFeedbacks()
	} catch (error) {
		self.log('error', 'Error pinging: ' + error)
	}
}
