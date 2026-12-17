import 'dotenv/config'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { db } from './db.js'

async function migrate() {
  const schema = (process.env.SINCO_DB_SCHEMA || 'sinco').replace(/[^a-zA-Z0-9_]/g, '')
  if (!schema) throw new Error('SINCO_DB_SCHEMA inválido.')

  // The schema is created explicitly; all subsequent connections use it
  // as their first search_path entry, keeping SinCo tables separate.
  await db.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`)

  const directory = join(process.cwd(), 'server', 'migrations')
  const files = (await readdir(directory)).filter(file => /^\d+_.*\.sql$/.test(file)).sort()
  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    filename VARCHAR(255) PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`)
  for (const filename of files) {
    const existing = await db.query('SELECT filename FROM schema_migrations WHERE filename=$1', [filename])
    if (existing.rowCount) {
      process.stdout.write(`skip ${filename}\n`)
      continue
    }
    const sql = await readFile(join(directory, filename), 'utf8')
    const client = await db.connect()
    try {
      await client.query('BEGIN')
      await client.query(sql)
      await client.query('INSERT INTO schema_migrations(filename) VALUES($1)', [filename])
      await client.query('COMMIT')
      process.stdout.write(`applied ${filename}\n`)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally { client.release() }
  }
  await db.end()
}
migrate().catch(async error => {
  console.error('Falha ao aplicar migrações:', error)
  await db.end()
  process.exitCode = 1
})
