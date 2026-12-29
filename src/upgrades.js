import { DEFAULT_PORT } from './config.js'
import { FREEZE_STYLE, INPUT_STYLE } from './feedbacks.js'

const DEFAULT_STYLES = { freeze: FREEZE_STYLE, priInputFeedback: INPUT_STYLE, bgInputFeedback: INPUT_STYLE }

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the port was text, and the feedbacks had their colours as options
	(_context, { config, feedbacks }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.port === 'string') {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		for (const feedback of feedbacks) {
			const initial = DEFAULT_STYLES[feedback.feedbackId]
			if (!initial) continue
			const { fg, bg, ...options } = feedback.options
			feedback.style = {
				...feedback.style,
				color: fg?.value ?? initial.color,
				bgcolor: bg?.value ?? initial.bgcolor,
			}
			feedback.options = options
			result.updatedFeedbacks.push(feedback)
		}
		return result
	},
]
