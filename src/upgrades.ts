import type { CompanionStaticUpgradeResult, CompanionStaticUpgradeScript } from '@companion-module/base'
import type { GenericPingConfig } from './configFields.ts'

export const UpgradeScripts: CompanionStaticUpgradeScript<GenericPingConfig>[] = [
	function UnusedUpgrade(): CompanionStaticUpgradeResult<GenericPingConfig, undefined> {
		// This is a placeholder than now cannot be used/removed
		return {
			updatedConfig: null,
			updatedActions: [],
			updatedFeedbacks: [],
		}
	},
]
