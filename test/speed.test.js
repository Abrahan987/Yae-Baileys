import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout as sleep } from 'node:timers/promises'
import { WebSocketServer } from 'ws'
import { WebSocketClient } from '../lib/Socket/Client/websocket.js'
import { once } from 'node:events'

let queries = 0
const states = []
mock.module('../lib/Socket/newsletter.js', { namedExports: {
    makeNewsletterSocket: () => ({
        signalRepository: { lidMapping: { getLIDForPN() {} } },
        registerSocketEndHandler() {},
        authState: { creds: {} },
        async sendPresenceUpdate(state) { states.push(state); throw Error('offline') },
        async query() {
            if (++queries === 1) throw Error('offline')
            return { content: [{ tag: 'media_conn', attrs: { ttl: '60' }, content: [] }] }
        }
    })
}})
const { makeMessagesSocket } = await import('../lib/Socket/messages-send.js')
const logger = { debug() {}, trace() {} }
const jid = '123@s.whatsapp.net'
test('media refresh recovers and shares concurrent requests', async () => {
    const { refreshMediaConn } = makeMessagesSocket({ logger, userDevicesCache: {} })
    await assert.rejects(refreshMediaConn(), /offline/)
    await Promise.all(Array.from({length: 20}, () => refreshMediaConn(true)))
    await refreshMediaConn()
    assert.equal(queries, 2)
})
test('typing is optional and stops after overlapping failures', async () => {
    const { sendMessage } = makeMessagesSocket({ logger, userDevicesCache: {} })
    await assert.rejects(sendMessage(jid, { text: 'hola' }))
    assert.deepEqual(states, [])
    await Promise.all([1,2].map(() => assert.rejects(sendMessage(jid, { text: 'hola' }, {showTyping:true}))))
    assert.deepEqual(states, ['composing','paused'])
})
test('bounded cache concurrency preserves order', async () => {
    let active = 0, peak = 0
    const userDevicesCache = { async get(user) {
        peak = Math.max(peak, ++active)
        await sleep(5)
        active--
        return [{user, server:'s.whatsapp.net', device:0}]
    }}
    const { getUSyncDevices } = makeMessagesSocket({logger,userDevicesCache})
    const users = Array.from({length:48}, (_,i) => String(100+i))
    const start = performance.now()
    for (const user of users) await userDevicesCache.get(user)
    const mid = performance.now()
    const result = await getUSyncDevices(users.map(u => u+'@s.whatsapp.net'), true, false)
    console.log('serial / concurrent ms', mid-start, performance.now()-mid)
    assert.equal(peak,8)
    assert.deepEqual(result.map(d => d.user), users)
})
test('local websocket skips compression', async t => {
    const server = new WebSocketServer({host:'127.0.0.1',port:0,perMessageDeflate:true})
    t.after(() => server.close())
    await once(server,'listening')
    const client = new WebSocketClient(new URL('ws://127.0.0.1:'+server.address().port), {})
    client.connect()
    await once(client,'open')
    t.after(() => client.close())
    assert.equal(client.socket.extensions,'')
})
