import { createHmac, randomBytes } from 'node:crypto'

const secret = process.env.SESSION_SECRET
if (!secret || secret.length < 32) throw new Error('SESSION_SECRET deve conter ao menos 32 caracteres.')

export const createSessionToken = () => randomBytes(32).toString('base64url')
export const hashSessionToken = (token: string) =>
  createHmac('sha256', secret).update(token).digest('hex')
export const sessionExpiry = (days: number) => new Date(Date.now() + days * 86_400_000)
