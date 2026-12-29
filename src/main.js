import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { FEEDBACK_IDS, getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { Scaler } from './scaler.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class CorioInstance extends InstanceBase {
	/** @type {Scaler | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		const { structure, presets } = getPresets()
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new Scaler(
			{ host: config.host, port: config.port || DEFAULT_PORT },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onChange: (func) => FEEDBACK_IDS[func] && this.checkFeedbacks(FEEDBACK_IDS[func]),
			},
		)
		this.checkAllFeedbacks()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
