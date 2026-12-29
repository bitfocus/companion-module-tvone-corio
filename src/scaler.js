import { InstanceStatus, TCPHelper } from '@companion-module/base'

const ANSWER_TIMEOUT = 1000

const WRITE = '04'
const ACCEPTED = 0x40
const WINDOW_A = '41'
export const LOGO_A = '61'

export const FUNCTIONS = {
	primaryInput: '0082',
	freeze: '009C',
	logo: '0143',
	backgroundInput: '0149',
	presetNumber: '0225',
	presetLoad: '0226',
	presetStore: '0227',
	presetErase: '0228',
}

// F, then 2 digits each for command, channel and window, 4 for the function, 6 for the value, 2 for the checksum
const MESSAGE = /^F(..)..(..)(.{4}).{4}(..)..$/

export class Scaler {
	/** The last value of each function, in hexadecimal */
	state = {}

	#tcp
	#events
	#received = ''
	#queue = []
	#current
	#timer

	/**
	 * @param {{ host: string, port: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onChange: Function }} events
	 */
	constructor({ host, port }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the scaler')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => {
			this.#reset()
			events.onStatus(InstanceStatus.ConnectionFailure, err.message)
		})
		this.#tcp.on('end', () => this.#reset())
		this.#tcp.on('connect', () => this.#reset())
		this.#tcp.on('data', (data) => this.#receive(data.toString('latin1')))
	}

	destroy() {
		this.#reset()
		this.#tcp?.destroy()
	}

	/** The scaler wants each command answered before the next one is sent */
	set(func, value, window = WINDOW_A) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#queue.push({ func, message: encode(`${WRITE}00${window}${func}0000${value}`) })
		this.#sendNext()
	}

	#sendNext() {
		if (this.#current || !this.#queue.length) return
		this.#current = this.#queue.shift()
		this.#timer = setTimeout(() => {
			this.#events.onLog('debug', `No answer to ${this.#current.message}`)
			this.#answered()
		}, ANSWER_TIMEOUT)
		this.#tcp
			.sendAsync(`${this.#current.message}\r`)
			.catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#answered() {
		clearTimeout(this.#timer)
		this.#current = undefined
		this.#sendNext()
	}

	#receive(text) {
		const lines = (this.#received + text).split('\r')
		this.#received = lines.pop()
		for (const line of lines) this.#handle(line.trim())
	}

	#handle(line) {
		if (!line) return
		const [, command, , func, value] = MESSAGE.exec(line) ?? []
		if (!func) {
			this.#events.onLog('debug', `Received something unknown: ${line}`)
			return
		}
		if (parseInt(command, 16) & ACCEPTED) {
			this.state[func] = value
			this.#events.onChange(func)
		} else {
			this.#events.onLog('warn', `The scaler refused a command: ${line}`)
		}
		if (func === this.#current?.func) this.#answered()
	}

	#reset() {
		clearTimeout(this.#timer)
		this.#current = undefined
		this.#queue = []
		this.#received = ''
	}
}

/** @param {string} body bytes in hexadecimal */
export function encode(body) {
	const sum = Buffer.from(body, 'hex').reduce((total, byte) => total + byte, 0)
	return `F${body}${(sum & 0xff).toString(16).padStart(2, '0')}`
}
