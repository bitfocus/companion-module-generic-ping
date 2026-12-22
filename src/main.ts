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

	initActions() {
		initActions(this)
	}
	initFeedbacks() {
		initFeedbacks(this)
	}
	initVariables() {
		initVariables(this)
	}
	checkVariables() {
		checkVariables(this)
	}

	startPing() {
		startPing(this)
	}
	stopPing() {
		stopPing(this)
	}

	getConfigFields(): SomeCompanionConfigField[] {
		return ConfigFields
	}

	async init(config: GenericPingConfig) {
		await this.configUpdated(config)
	}

	async configUpdated(rawConfig: GenericPingConfig) {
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

	async destroy() {
		//close out any connections
		this.stopPing()
	}
}

runEntrypoint(GenericPingInstance, UpgradeScripts)
