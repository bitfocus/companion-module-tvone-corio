import { BACKGROUND_INPUTS, LOGOS, PRESETS, PRIMARY_INPUTS } from './choices.js'
import { FUNCTIONS, LOGO_A } from './scaler.js'

export function getActions(instance) {
	const choose = (name, func, id, label, choices, initial, window) => ({
		name,
		options: [{ type: 'dropdown', id, label, default: initial, choices }],
		callback: ({ options }) => instance.device?.set(func, options[id], window),
	})
	const simple = (name, func) => ({ name, options: [], callback: () => instance.device?.set(func, '01') })

	return {
		freeze: choose(
			'Set Output Freeze',
			FUNCTIONS.freeze,
			'freeze',
			'Freeze',
			[
				{ id: '01', label: 'On' },
				{ id: '00', label: 'Off' },
			],
			'01',
		),
		selectPreset: choose('Select Preset', FUNCTIONS.presetNumber, 'selectedPreset', 'Select Preset', PRESETS, '01'),
		loadPreset: simple('Load Preset', FUNCTIONS.presetLoad),
		savePreset: simple('Save Preset', FUNCTIONS.presetStore),
		erasePreset: simple('Erase Preset', FUNCTIONS.presetErase),
		priInput: choose('Set Primary Input', FUNCTIONS.primaryInput, 'priInput', 'Input', PRIMARY_INPUTS, '10'),
		backgroundInput: choose(
			'Set Background Input',
			FUNCTIONS.backgroundInput,
			'backgroundInput',
			'Input',
			BACKGROUND_INPUTS,
			'10',
		),
		logo: choose('Set Logo', FUNCTIONS.logo, 'logo', 'Select Logo', LOGOS, '00', LOGO_A),
	}
}
