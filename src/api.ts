import { createModuleLogger } from '@companion-module/base'
import ping from 'ping'

const logger = createModuleLogger('ping')

export async function sendCustomPing(host: string, timeout: number): Promise<boolean> {
	logger.debug('Sending Custom Ping to ' + host)

	const res = await ping.promise.probe(host, {
		timeout: timeout,
	})

	logger.debug('Custom Ping Output: ' + res.output)

	return res.alive
}
