import 'dotenv/config'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { db } from './db.js'
import { isMigrationFile } from './migration-utils.js'

async function migrate() {
  const schema = (process.env.SINCO_DB_SCHEMA || 'sinco').replace(/[^a-zA-Z0-9_]/g, '')
  if (!schema) throw new Error('SINCO_DB_SCHEMA inválido.')

  const directory = join(process.cwd(), 'server', 'migrations')
  const files = (await readdir(directory)).filter(file => /^\d+_.*\.sql$/.test(file)).sort()
  const client = await db.connect()
  let lockAcquired = false

  try {
    // Serialize deploy-time migration runs across multiple app instances.
    await client.query('SELECT pg_advisory_lock($1, $2)', [1936876911, 1])
    lockAcquired = true

    await client.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`)
    await client.query(`SET search_path TO "${schema}", public`)
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      filename VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`)

    for (const filename of files) {
      const existing = await client.query('SELECT filename FROM schema_migrations WHERE filename=$1', [filename])
      if (existing.rowCount) {
        process.stdout.write(`skip ${filename}\n`)
        continue
      }

      const sql = await readFile(join(directory, filename), 'utf8')
      try {
        await client.query('BEGIN')
        await client.query(sql)
        await client.query('INSERT INTO schema_migrations(filename) VALUES($1)', [filename])
        await client.query('COMMIT')
        process.stdout.write(`applied ${filename}\n`)
      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      }
    }
  } finally {
    try {
      if (lockAcquired) await client.query('SELECT pg_advisory_unlock($1, $2)', [1936876911, 1])
    } finally {
      client.release()
      await db.end()
    }
  }
}

migrate().catch(error => {
  console.error('Falha ao aplicar migrações:', error)
  process.exitCode = 1
})
