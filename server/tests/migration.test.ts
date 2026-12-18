import test from 'node:test'
import assert from 'node:assert/strict'
import { isMigrationFile } from '../src/migration-utils.js'

test('migration file filter accepts numbered SQL migrations', () => {
  assert.equal(isMigrationFile('001_initial_schema.sql'), true)
  assert.equal(isMigrationFile('018_study_session_plan_link.sql'), true)
})

test('migration file filter rejects unrelated and unsafe filenames', () => {
  assert.equal(isMigrationFile('README.md'), false)
  assert.equal(isMigrationFile('seed.sql'), false)
  assert.equal(isMigrationFile('001_initial_schema.sql.bak'), false)
  assert.equal(isMigrationFile('../001_initial_schema.sql'), false)
})
