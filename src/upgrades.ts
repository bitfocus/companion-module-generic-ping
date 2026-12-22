import {
	CreateUseActionResultStoreUpgradeScript,
	type CompanionMigrationFeedback,
	type CompanionStaticUpgradeProps,
	type CompanionStaticUpgradeResult,
	type CompanionStaticUpgradeScript,
	type CompanionUpgradeContext,
	type ExpressionOrValue,
} from '@companion-module/base'
import type { GenericPingConfig } from './configFields.ts'

/** Combine two inverts, so the result is inverted when exactly one of them is */
function combineInverts(
	a: ExpressionOrValue<boolean> | undefined,
	b: ExpressionOrValue<boolean>,
): ExpressionOrValue<boolean> {
	if (!a || (!a.isExpression && !a.value)) return b
	if (!b.isExpression && !b.value) return a

	if (!a.isExpression && !b.isExpression) return { isExpression: false, value: false } // Both true
	// One is a fixed true, so negate the other
	if (!a.isExpression) return { isExpression: true, value: `!(${b.value})` }
	if (!b.isExpression) return { isExpression: true, value: `!(${a.value})` }

	return { isExpression: true, value: `!!(${a.value}) != !!(${b.value})` }
}

export const UpgradeScripts: CompanionStaticUpgradeScript<GenericPingConfig>[] = [
	function UnusedUpgrade(): CompanionStaticUpgradeResult<GenericPingConfig, undefined> {
		// This is a placeholder that now cannot be used/removed
		return {
			updatedConfig: null,
			updatedActions: [],
			updatedFeedbacks: [],
		}
	},
	function AliveStateUseBuiltinInvert(
		_context: CompanionUpgradeContext<GenericPingConfig>,
		props: CompanionStaticUpgradeProps<GenericPingConfig, undefined>,
	): CompanionStaticUpgradeResult<GenericPingConfig, undefined> {
		// The aliveState feedback used to have a 'state' dropdown (true = Alive, false = Not Alive, default 0)
		// It now always reports alive, with 'Not Alive' expressed via the builtin invert
		const updatedFeedbacks: CompanionMigrationFeedback[] = []

		for (const feedback of props.feedbacks) {
			if (feedback.feedbackId !== 'aliveState') continue

			const rawValue = feedback.options.state
			delete feedback.options.state

			let stateInvert: ExpressionOrValue<boolean>
			if (rawValue?.isExpression) {
				stateInvert = { isExpression: true, value: `!(${rawValue.value})` }
			} else {
				// Old values were stored as true/false, or the default of 0. A missing value means the default
				const value = rawValue?.value
				const wasAlive = value === true || value === 'true' || Number(value) > 0
				stateInvert = { isExpression: false, value: !wasAlive }
			}

			// The feedback may already have been inverted by the user, which must be combined with the old state
			feedback.isInverted = combineInverts(feedback.isInverted, stateInvert)

			updatedFeedbacks.push(feedback)
		}

		return {
			updatedConfig: null,
			updatedActions: [],
			updatedFeedbacks,
		}
	},
	// The sendCustomPing action used to write into a custom variable chosen by a 'customVariable' option
	CreateUseActionResultStoreUpgradeScript({ sendCustomPing: 'customVariable' }),
	function EnableConnectionPing(
		_context: CompanionUpgradeContext<GenericPingConfig>,
		props: CompanionStaticUpgradeProps<GenericPingConfig, undefined>,
	): CompanionStaticUpgradeResult<GenericPingConfig, undefined> {
		// The connection ping is now opt-in. Existing connections with a host were always pinging, so keep them doing so
		const config = props.config
		if (!config || config.enablePing !== undefined) {
			return { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		}

		return {
			updatedConfig: {
				...config,
				enablePing: typeof config.host === 'string' && config.host.trim() !== '',
			},
			updatedActions: [],
			updatedFeedbacks: [],
		}
	},
]
