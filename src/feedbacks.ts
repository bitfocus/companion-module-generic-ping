import type { CompanionFeedbackDefinitions } from '@companion-module/base'
import type { GenericPingInstance } from './main.ts'

export type FeedbacksSchema = {
	aliveState: {
		type: 'boolean'
		options: {
			state: boolean
		}
	}
}

export function initFeedbacks(self: GenericPingInstance): void {
	const foregroundColorWhite = 0xffffff // White
	// const foregroundColorBlack = 0x000000 // Black
	const backgroundColorRed = 0xff0000 // Red
	// const backgroundColorGreen = 0x00ff00 // Green
	// const backgroundColorOrange = 0xff6600 // Orange

	const feedbacks: CompanionFeedbackDefinitions<FeedbacksSchema> = {
		aliveState: {
			type: 'boolean',
			name: 'Show Host Alive State On Button',
			description: 'Indicate if Host is Alive or Not Alive',
			defaultStyle: {
				color: foregroundColorWhite,
				bgcolor: backgroundColorRed,
			},
			options: [
				{
					type: 'dropdown',
					label: 'Indicate in X Status',
					id: 'state',
					default: 0,
					choices: [
						{ id: false as any, label: 'Not Alive' },
						{ id: true as any, label: 'Alive' },
					],
				},
			],
			callback: function (feedback) {
				const opt = feedback.options

				if (self.alive == opt.state) {
					return true
				}

				return false
			},
		},
	}

	self.setFeedbackDefinitions(feedbacks)
}
