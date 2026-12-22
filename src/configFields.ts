import type { SomeCompanionConfigField } from '@companion-module/base'

export type GenericPingConfig = {
	enablePing: boolean
	host: string
	timeout: number
	retryrate: number
	verbose: boolean
}

export function sanitiseConfig(rawConfig: Partial<GenericPingConfig>): GenericPingConfig {
	return {
		enablePing: !!rawConfig.enablePing,
		host: typeof rawConfig.host === 'string' ? rawConfig.host : '',
		timeout: typeof rawConfig.timeout === 'number' && rawConfig.timeout >= 1 ? rawConfig.timeout : 10,
		// Note: 0 used to mean 'ping once', which is no longer supported. Anything too fast falls back to the default
		retryrate: typeof rawConfig.retryrate === 'number' && rawConfig.retryrate >= 100 ? rawConfig.retryrate : 60000,
		verbose: !!rawConfig.verbose,
	}
}

export const ConfigFields: SomeCompanionConfigField[] = [
	// Keep this first, so that it doesn't move when the fields below are shown or hidden
	{
		type: 'checkbox',
		id: 'enablePing',
		width: 12,
		label: 'Enable Connection Ping',
		description:
			'Continuously ping a single host, reporting the result as the connection status and in variables. This is not needed to use the feedbacks or actions',
		default: false,
		disableAutoExpression: true,
	},
	{
		type: 'static-text',
		id: 'info',
		isVisibleExpression: '!$(options:enablePing)',
		width: 12,
		label: 'Information',
		value:
			"Use the 'Ping a Host on an Interval' feedbacks to monitor hosts on buttons, or the 'Ping a Custom Host' actions to ping a host once. A single connection of this module can ping as many hosts as you need this way, so there is no need to add a connection per host.",
	},
	{
		type: 'textinput',
		id: 'host',
		isVisibleExpression: '$(options:enablePing)',
		width: 6,
		label: 'Host/IP Address',
		default: '192.168.0.1',
	},
	{
		type: 'number',
		id: 'timeout',
		isVisibleExpression: '$(options:enablePing)',
		width: 6,
		label: 'Ping Timeout (in seconds)',
		default: 10,
		min: 1,
		max: 600,
	},
	{
		type: 'number',
		id: 'retryrate',
		isVisibleExpression: '$(options:enablePing)',
		width: 6,
		label: 'Retry Rate (in ms) (How soon to try again)',
		default: 60000,
		min: 100,
		max: 600_000,
	},
	{
		type: 'checkbox',
		id: 'verbose',
		isVisibleExpression: '$(options:enablePing)',
		label: 'Enable Verbose Logging',
		default: false,
		width: 12,
	},
]
