import type { CompanionFeedbackDefinitions } from '@companion-module/base'
import type { GenericPingInstance } from './main.ts'

export type FeedbacksSchema = {
	aliveState: {
		type: 'boolean'
		options: Record<string, never>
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
			description: 'Indicate if Host is Alive. Use invert to indicate Not Alive',
			defaultStyle: {
				color: foregroundColorWhite,
				bgcolor: backgroundColorRed,
			},
			options: [],
			callback: () => self.alive,
		},
	}

	self.setFeedbackDefinitions(feedbacks)
}
