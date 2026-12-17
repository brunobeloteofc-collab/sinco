import test from 'node:test'
import assert from 'node:assert/strict'

process.env.SESSION_SECRET = 'test-only-session-secret-with-at-least-32-characters'
const { createSessionToken, hashSessionToken, sessionExpiry } = await import('../src/security.js')

test('session tokens are cryptographically random and URL safe', () => {
  const first = createSessionToken()
  const second = createSessionToken()
  assert.match(first, /^[A-Za-z0-9_-]{40,}$/)
  assert.notEqual(first, second)
})

test('session token digest is stable and does not expose the token', () => {
  const token = createSessionToken()
  const digest = hashSessionToken(token)
  assert.equal(digest, hashSessionToken(token))
  assert.match(digest, /^[a-f0-9]{64}$/)
  assert.notEqual(digest, token)
})

test('session expiry uses the requested number of days', () => {
  const before = Date.now()
  const expires = sessionExpiry(7).getTime()
  const after = Date.now()
  const sevenDays = 7 * 24 * 60 * 60 * 1000
  assert.ok(expires >= before + sevenDays)
  assert.ok(expires <= after + sevenDays)
})
