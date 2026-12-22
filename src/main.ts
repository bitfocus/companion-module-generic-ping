import { InstanceBase, InstanceStatus, runEntrypoint, type SomeCompanionConfigField } from '@companion-module/base'
import { initActions } from './actions.js'
import { type GenericPingConfig, ConfigFields, sanitiseConfig } from './configFields.js'
import { UpgradeScripts } from './upgrades.js'
import { initFeedbacks } from './feedbacks.js'
import { checkVariables, initVariables } from './variables.js'
import { startPing, stopPing } from './api.js'

export type { GenericPingInstance }

class GenericPingInstance extends InstanceBase<GenericPingConfig> {
	config: GenericPingConfig = sanitiseConfig({})

	INTERVAL: NodeJS.Timeout | null = null

	alive = ''
	min = ''
	max = ''
	avg = ''
	packetLoss = ''
	lastping = ''

	PING_INTERVAL: NodeJS.Timeout | null = null
	STOP_PING = false

	constructor(internal: unknown) {
		super(internal)
	}

	initActions(): void {
		initActions(this)
	}
	initFeedbacks(): void {
		initFeedbacks(this)
	}
	initVariables(): void {
		initVariables(this)
	}
	checkVariables(): void {
		checkVariables(this)
	}

	startPing(): void {
		startPing(this)
	}
	stopPing(): void {
		stopPing(this)
	}

	getConfigFields(): SomeCompanionConfigField[] {
		return ConfigFields
	}

	async init(config: GenericPingConfig): Promise<void> {
		await this.configUpdated(config)
	}

	async configUpdated(rawConfig: GenericPingConfig): Promise<void> {
		this.config = sanitiseConfig(rawConfig)

		this.initActions()
		this.initFeedbacks()
		this.initVariables()

		this.checkVariables()
		this.checkFeedbacks()

		this.updateStatus(InstanceStatus.Ok)

		if (this.config.host && this.config.host !== '') {
			if (this.PING_INTERVAL) {
				this.stopPing()
			}

			this.updateStatus(InstanceStatus.UnknownWarning)

			this.STOP_PING = false
			this.startPing()
		}
	}

	async destroy(): Promise<void> {
		//close out any connections
		this.stopPing()
	}
}

runEntrypoint(GenericPingInstance, UpgradeScripts)
