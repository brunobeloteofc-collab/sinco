import test from 'node:test'
import assert from 'node:assert/strict'
import { sendTransactionalEmail } from '../src/email.js'

test('transactional email fails closed when provider credentials are missing', async () => {
  const previousKey = process.env.RESEND_API_KEY
  const previousFrom = process.env.EMAIL_FROM
  delete process.env.RESEND_API_KEY
  delete process.env.EMAIL_FROM
  try {
    await assert.rejects(
      sendTransactionalEmail({ to: 'beta@example.com', subject: 'Test', text: 'Test', html: '<p>Test</p>' }),
      /não está configurado/,
    )
  } finally {
    if (previousKey) process.env.RESEND_API_KEY = previousKey
    if (previousFrom) process.env.EMAIL_FROM = previousFrom
  }
})

test('transactional email reports provider message identifiers', async () => {
  const previousKey = process.env.RESEND_API_KEY
  const previousFrom = process.env.EMAIL_FROM
  const previousFetch = globalThis.fetch
  const previousBaseUrl = process.env.APP_BASE_URL
  let sentPayload: Record<string, unknown> | undefined
  process.env.RESEND_API_KEY = 'test-api-key'
  process.env.EMAIL_FROM = 'SinCo <beta@example.com>'
  process.env.APP_BASE_URL = 'https://sinco.example.test'
  globalThis.fetch = async (_input, init) => {
    sentPayload = JSON.parse(String(init?.body)) as Record<string, unknown>
    return new Response(JSON.stringify({ id: 'email_test_123' }), { status: 200 })
  }
  try {
    const result = await sendTransactionalEmail({ to: 'beta@example.com', subject: 'Test', text: 'Test', html: '<p>Olá Alex</p>' })
    assert.deepEqual(result, { id: 'email_test_123' })
    assert.ok(sentPayload)
    assert.equal(sentPayload.to && (sentPayload.to as string[])[0], 'beta@example.com')
    const html = String(sentPayload.html)
    assert.match(html, /https:\/\/sinco\.example\.test\/images\/sinco-logo\.svg/)
    assert.match(html, /https:\/\/sinco\.example\.test\/images\/alex-mascot\.svg/)
    assert.match(html, /Até a próxima conquista!/)
    assert.match(html, /Olá Alex/)
    assert.match(String(sentPayload.text), /Com carinho, Alex/)
  } finally {
    globalThis.fetch = previousFetch
    if (previousBaseUrl) process.env.APP_BASE_URL = previousBaseUrl
    else delete process.env.APP_BASE_URL
    if (previousKey) process.env.RESEND_API_KEY = previousKey
    else delete process.env.RESEND_API_KEY
    if (previousFrom) process.env.EMAIL_FROM = previousFrom
    else delete process.env.EMAIL_FROM
  }
})
