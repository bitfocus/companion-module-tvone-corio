import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { FUNCTIONS, Scaler, encode } from '../src/scaler.js'
import { UpgradeScripts } from '../src/upgrades.js'

test('adds the checksum', () => {
	// Example from the C2-6204 manual
	assert.equal(encode('0400420082000011'), 'F0400420082000011d9')
})

test('waits for each answer before sending the next command', async (t) => {
	const server = net.createServer().listen(0, '127.0.0.1')
	await once(server, 'listening')
	const changes = []
	const connected = Promise.withResolvers()
	const device = new Scaler(
		{ host: '127.0.0.1', port: server.address().port },
		{
			onStatus: (status) => status === 'ok' && connected.resolve(),
			onLog: () => {},
			onChange: (func) => changes.push([func, device.state[func]]),
		},
	)
	t.after(() => {
		device.destroy()
		server.close()
	})
	const [socket] = await once(server, 'connection')
	await connected.promise
	device.set(FUNCTIONS.primaryInput, '50')
	const received = async () => (await once(socket, 'data')).toString()
	assert.equal(await received(), 'F040041008200005017\r')
	device.set(FUNCTIONS.freeze, '01')
	socket.write('F440041008200')
	socket.write('005057\r')
	assert.equal(await received(), 'F040041009C000001e2\r')
	assert.deepEqual(changes, [['0082', '50']])
})

test('feedback colours become the button style', () => {
	const value = (v) => ({ isExpression: false, value: v })
	const feedback = { feedbackId: 'priInputFeedback', options: { fg: value(1), bg: value(2), input: value('F0') } }
	const { updatedFeedbacks } = UpgradeScripts[0]({ currentConfig: {} }, { config: null, feedbacks: [feedback] })
	assert.deepEqual(updatedFeedbacks, [
		{ feedbackId: 'priInputFeedback', options: { input: value('F0') }, style: { color: 1, bgcolor: 2 } },
	])
})
