import { InstanceBase, InstanceStatus, type SomeCompanionConfigField } from '@companion-module/base'
import { initActions, type ActionsSchema } from './actions.ts'
import { type GenericPingConfig, ConfigFields, sanitiseConfig } from './configFields.ts'
import { UpgradeScripts } from './upgrades.ts'
import { initFeedbacks, type FeedbacksSchema } from './feedbacks.ts'
import { checkVariables, initVariables, type VariablesSchema } from './variables.ts'
import { startPing, stopPing } from './api.ts'
import { PingMonitorManager } from './pingMonitors.ts'

export type { GenericPingInstance }
export { UpgradeScripts }

export type GenericPingSchema = {
	config: GenericPingConfig
	secrets: undefined
	actions: ActionsSchema
	feedbacks: FeedbacksSchema
	variables: VariablesSchema
}

export default class GenericPingInstance extends InstanceBase<GenericPingSchema> {
	config: GenericPingConfig = sanitiseConfig({})

	INTERVAL: NodeJS.Timeout | null = null

	alive = false
	min = ''
	max = ''
	avg = ''
	packetLoss = 0
	lastping = ''

	PING_INTERVAL: NodeJS.Timeout | null = null
	STOP_PING = false

	readonly pingMonitors = new PingMonitorManager((feedbackIds) => this.checkFeedbacksById(...feedbackIds))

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
		this.checkAllFeedbacks()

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
		this.pingMonitors.stopAll()
	}
}
