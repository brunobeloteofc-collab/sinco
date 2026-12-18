import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const secret = process.env.SESSION_SECRET
if (!secret || secret.length < 32) throw new Error('SESSION_SECRET deve conter ao menos 32 caracteres.')

export type AccountTokenPurpose = 'verify_email' | 'password_reset'

export function createAccountActionToken() {
  return randomBytes(32).toString('base64url')
}

export function hashAccountActionToken(token: string) {
  return createHmac('sha256', secret).update(token).digest('hex')
}

export function isTokenDigestEqual(left: string, right: string) {
  if (!/^[a-f0-9]{64}$/.test(left) || !/^[a-f0-9]{64}$/.test(right)) return false
  return timingSafeEqual(Buffer.from(left, 'hex'), Buffer.from(right, 'hex'))
}
