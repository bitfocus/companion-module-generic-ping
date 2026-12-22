import type { GenericPingInstance } from './main.ts'
import { createModuleLogger, InstanceStatus } from '@companion-module/base'
import ping from 'ping'

const logger = createModuleLogger('ping')

export function startPing(self: GenericPingInstance): void {
	const host = self.config.host
	const timeout = self.config.timeout

	const retryrate = self.config.retryrate

	if (self.PING_INTERVAL == null) {
		sendPing(self, host, timeout, retryrate)
	}
}

export function stopPing(self: GenericPingInstance): void {
	self.log('info', 'Stopping Ping.')
	if (self.PING_INTERVAL) clearInterval(self.PING_INTERVAL)
	self.PING_INTERVAL = null
	self.STOP_PING = true
}

function sendPing(self: GenericPingInstance, host: string, timeout: number, retryrate: number) {
	logger.debug('Sending Ping to ' + host)

	if (retryrate == 0) {
		logger.info('Retry Rate is 0. Module will send one ping, and then stop.')
	}

	ping.promise
		.probe(host, {
			timeout: timeout,
		})
		.then((res) => {
			self.alive = res.alive

			if (self.config.verbose) {
				logger.debug('Ping Output: ' + res.output)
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
				logger.error('Host is not alive.')
			} else {
				self.updateStatus(InstanceStatus.UnknownError)
			}

			self.checkVariables()
			self.checkFeedbacks('aliveState')
		})
		.catch((error) => {
			logger.error('Error pinging: ' + error)
		})
		.finally(() => {
			if (self.STOP_PING || retryrate == 0) {
				if (self.PING_INTERVAL) clearInterval(self.PING_INTERVAL)
				self.PING_INTERVAL = null
			} else if (retryrate > 0) {
				self.PING_INTERVAL = setTimeout(sendPing, retryrate, self, host, timeout, retryrate)
			}
		})
}

export async function sendCustomPing(host: string, timeout: number): Promise<boolean> {
	logger.debug('Sending Custom Ping to ' + host)

	const res = await ping.promise.probe(host, {
		timeout: timeout,
	})

	logger.debug('Custom Ping Output: ' + res.output)

	return res.alive
}
