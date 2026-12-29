// The ids are the values used by the CORIO2 protocol, in hexadecimal

export const BACKGROUND_INPUTS = [
	{ id: '10', label: 'HDMI' },
	{ id: '11', label: 'DVI-U' },
	{ id: '12', label: 'PC/HD' },
	{ id: '30', label: 'CV' },
	{ id: '40', label: 'YC' },
	{ id: '50', label: 'SDI' },
	{ id: '60', label: 'SDI 2' },
]

export const PRIMARY_INPUTS = [
	...BACKGROUND_INPUTS,
	{ id: 'F0', label: 'Still 1' },
	{ id: 'F1', label: 'Still 2' },
	{ id: 'F2', label: 'Still 3' },
	{ id: 'F3', label: 'Still 4' },
	{ id: 'F4', label: 'Still 5' },
]

export const PRESETS = Array.from({ length: 12 }, (_, i) => ({
	id: (i + 1).toString(16).toUpperCase().padStart(2, '0'),
	label: `Preset ${i + 1}`,
}))

export const LOGOS = [
	{ id: '00', label: 'No Logo' },
	...Array.from({ length: 5 }, (_, i) => ({ id: `0${i + 1}`, label: `Logo ${i + 1}` })),
]
