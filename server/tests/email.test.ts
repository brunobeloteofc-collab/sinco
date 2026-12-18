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
  process.env.RESEND_API_KEY = 'test-api-key'
  process.env.EMAIL_FROM = 'SinCo <beta@example.com>'
  globalThis.fetch = async () => new Response(JSON.stringify({ id: 'email_test_123' }), { status: 200 })
  try {
    const result = await sendTransactionalEmail({ to: 'beta@example.com', subject: 'Test', text: 'Test', html: '<p>Test</p>' })
    assert.deepEqual(result, { id: 'email_test_123' })
  } finally {
    globalThis.fetch = previousFetch
    if (previousKey) process.env.RESEND_API_KEY = previousKey
    else delete process.env.RESEND_API_KEY
    if (previousFrom) process.env.EMAIL_FROM = previousFrom
    else delete process.env.EMAIL_FROM
  }
})
