import { combineRgb } from '@companion-module/base'
import { BACKGROUND_INPUTS, PRIMARY_INPUTS } from './choices.js'
import { FUNCTIONS } from './scaler.js'

const WHITE = combineRgb(255, 255, 255)

export const FREEZE_STYLE = { color: WHITE, bgcolor: combineRgb(255, 102, 0) }
export const INPUT_STYLE = { color: WHITE, bgcolor: combineRgb(255, 0, 0) }

export const FEEDBACK_IDS = {
	[FUNCTIONS.freeze]: 'freeze',
	[FUNCTIONS.primaryInput]: 'priInputFeedback',
	[FUNCTIONS.backgroundInput]: 'bgInputFeedback',
}

export function getFeedbacks(instance) {
	const input = (name, func, id, choices) => ({
		type: 'boolean',
		name,
		defaultStyle: INPUT_STYLE,
		options: [{ type: 'dropdown', id, label: 'Input', default: '10', choices }],
		callback: ({ options }) => instance.device?.state[func] === options[id],
	})
	return {
		freeze: {
			type: 'boolean',
			name: 'Output is frozen',
			defaultStyle: FREEZE_STYLE,
			options: [],
			callback: () => instance.device?.state[FUNCTIONS.freeze] === '01',
		},
		priInputFeedback: input('Primary input is selected', FUNCTIONS.primaryInput, 'input', PRIMARY_INPUTS),
		bgInputFeedback: input('Background input is selected', FUNCTIONS.backgroundInput, 'bgInput', BACKGROUND_INPUTS),
	}
}
