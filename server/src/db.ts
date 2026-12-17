import { Pool } from 'pg'
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não foi configurada.')
export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined,
  max: 10, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000,
})
db.on('error', (error) => console.error('Erro inesperado no pool PostgreSQL:', error))
