import { combineRgb } from '@companion-module/base'
import { BACKGROUND_INPUTS, LOGOS, PRESETS, PRIMARY_INPUTS } from './choices.js'
import { FREEZE_STYLE, INPUT_STYLE } from './feedbacks.js'

export function getPresets() {
	const preset = (text, size, actionId, options = {}, feedbacks = []) => ({
		type: 'simple',
		name: text,
		style: { text, size, color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0) },
		steps: [{ down: [{ actionId, options }], up: [] }],
		feedbacks,
	})
	const setFreeze = (freeze) => ({ down: [{ actionId: 'freeze', options: { freeze } }], up: [] })
	const sections = {
		primary: [
			'Primary Input',
			PRIMARY_INPUTS.map(({ id, label }) =>
				preset(label, 18, 'priInput', { priInput: id }, [
					{ feedbackId: 'priInputFeedback', options: { input: id }, style: INPUT_STYLE },
				]),
			),
		],
		background: [
			'Background Input',
			BACKGROUND_INPUTS.map(({ id, label }) =>
				preset(label, 18, 'backgroundInput', { backgroundInput: id }, [
					{ feedbackId: 'bgInputFeedback', options: { bgInput: id }, style: INPUT_STYLE },
				]),
			),
		],
		presets: [
			'Presets',
			[
				...PRESETS.map(({ id, label }) => preset(`Select ${label}`, 14, 'selectPreset', { selectedPreset: id })),
				preset('Save Preset', 14, 'savePreset'),
				preset('Load Preset', 14, 'loadPreset'),
				preset('Erase Preset', 14, 'erasePreset'),
			],
		],
		freeze: [
			'Freeze',
			[
				preset('Freeze On', 18, 'freeze', { freeze: '01' }),
				preset('Freeze Off', 18, 'freeze', { freeze: '00' }),
				{
					...preset('Freeze', 18, 'freeze', {}, [{ feedbackId: 'freeze', options: {}, style: FREEZE_STYLE }]),
					name: 'Toggle freeze on and off',
					steps: [setFreeze('01'), setFreeze('00')],
				},
			],
		],
		logo: ['Logo', LOGOS.map(({ id, label }) => preset(label, 18, 'logo', { logo: id }))],
	}

	const presets = {}
	const structure = Object.entries(sections).map(([id, [name, items]]) => {
		const definitions = items.map((item, i) => {
			presets[`${id}_${i + 1}`] = item
			return `${id}_${i + 1}`
		})
		return { id, name, definitions }
	})
	return { structure, presets }
}
