import { Pool } from 'pg'

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não foi configurada.')

const schema = (process.env.SINCO_DB_SCHEMA || 'sinco').replace(/[^a-zA-Z0-9_]/g, '')
if (!schema) throw new Error('SINCO_DB_SCHEMA inválido.')

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined,
  options: `-c search_path=${schema},public`,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
})

db.on('error', (error) => console.error('Erro inesperado no pool PostgreSQL:', error))
