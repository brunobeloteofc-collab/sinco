import test from 'node:test'
import assert from 'node:assert/strict'

process.env.SESSION_SECRET = 'test-only-session-secret-with-at-least-32-characters'
const { createAccountActionToken, hashAccountActionToken, isTokenDigestEqual } = await import('../src/account-tokens.js')

test('account action tokens are cryptographically random and URL safe', () => {
  const first = createAccountActionToken()
  const second = createAccountActionToken()
  assert.match(first, /^[A-Za-z0-9_-]{40,}$/)
  assert.notEqual(first, second)
})

test('account action token digests are deterministic and do not expose raw tokens', () => {
  const token = createAccountActionToken()
  const digest = hashAccountActionToken(token)
  assert.match(digest, /^[a-f0-9]{64}$/)
  assert.equal(digest, hashAccountActionToken(token))
  assert.notEqual(digest, token)
})

test('digest comparison is timing-safe and rejects malformed values', () => {
  const digest = hashAccountActionToken(createAccountActionToken())
  assert.equal(isTokenDigestEqual(digest, digest), true)
  assert.equal(isTokenDigestEqual(digest, '0'.repeat(64)), false)
  assert.equal(isTokenDigestEqual(digest, 'invalid'), false)
})
