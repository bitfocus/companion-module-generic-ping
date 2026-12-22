import type { SomeCompanionConfigField } from '@companion-module/base'

export type GenericPingConfig = {
	host: string
	timeout: number
	retryrate: number
	verbose: boolean
}

export function sanitiseConfig(rawConfig: Partial<GenericPingConfig>): GenericPingConfig {
	return {
		host: typeof rawConfig.host === 'string' ? rawConfig.host : '',
		timeout: typeof rawConfig.timeout === 'number' && rawConfig.timeout >= 1 ? rawConfig.timeout : 10,
		// Note: 0 used to mean 'ping once', which is no longer supported. Anything too fast falls back to the default
		retryrate: typeof rawConfig.retryrate === 'number' && rawConfig.retryrate >= 100 ? rawConfig.retryrate : 60000,
		verbose: !!rawConfig.verbose,
	}
}

export const ConfigFields: SomeCompanionConfigField[] = [
	{
		type: 'static-text',
		id: 'info',
		width: 12,
		label: 'Information',
		value: 'This module pings a remote host and updates Feedbacks and Variables accordingly.',
	},
	{
		type: 'textinput',
		id: 'host',
		width: 6,
		label: 'Host/IP Address',
		default: '192.168.0.1',
	},
	{
		type: 'number',
		id: 'timeout',
		width: 6,
		label: 'Ping Timeout (in seconds)',
		default: 10,
		min: 1,
		max: 600,
	},
	{
		type: 'number',
		id: 'retryrate',
		width: 6,
		label: 'Retry Rate (in ms) (How soon to try again)',
		default: 60000,
		min: 100,
		max: 600_000,
	},
	{
		type: 'checkbox',
		id: 'verbose',
		label: 'Enable Verbose Logging',
		default: false,
		width: 12,
	},
]
