import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import type { PoolClient } from 'pg'
import { pool } from './pool.js'

const migrationsDirectory = fileURLToPath(new URL('../../migrations/', import.meta.url))
const migrationFilenamePattern = /^\d{3}_[a-z0-9_]+\.sql$/
const advisoryLockKey = 1_958_472_013

async function applyMigration(client: PoolClient, filename: string): Promise<void> {
  const version = filename.slice(0, filename.length - '.sql'.length)
  const sql = await readFile(`${migrationsDirectory}/${filename}`, 'utf8')

  await client.query('BEGIN')
  try {
    await client.query(sql)
    await client.query(
      'INSERT INTO schema_migrations (version) VALUES ($1)',
      [version],
    )
    await client.query('COMMIT')
    console.info(`Applied database migration ${version}`)
  } catch (error) {
    try {
      await client.query('ROLLBACK')
    } catch {
      console.error(`Rollback failed for database migration ${version}`)
    }
    throw new Error(`Database migration ${version} failed`, { cause: error })
  }
}

export async function runMigrations(): Promise<void> {
  const client = await pool.connect()
  let lockAcquired = false
  let releaseError: Error | undefined
  let operationFailed = false

  try {
    await client.query('SELECT pg_advisory_lock($1)', [advisoryLockKey])
    lockAcquired = true

    await client.query('BEGIN')
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          version VARCHAR(255) PRIMARY KEY,
          applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `)
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    }

    const filenames = (await readdir(migrationsDirectory))
      .filter((filename) => migrationFilenamePattern.test(filename))
      .sort()

    for (const filename of filenames) {
      const version = filename.slice(0, filename.length - '.sql'.length)
      const result = await client.query(
        'SELECT 1 FROM schema_migrations WHERE version = $1',
        [version],
      )

      if (result.rowCount === 0) {
        await applyMigration(client, filename)
      }
    }
  } catch (error) {
    operationFailed = true
    throw error
  } finally {
    try {
      if (lockAcquired) {
        const unlockResult = await client.query<{ pg_advisory_unlock: boolean }>(
          'SELECT pg_advisory_unlock($1)',
          [advisoryLockKey],
        )

        if (unlockResult.rows[0]?.pg_advisory_unlock !== true) {
          throw new Error('PostgreSQL did not confirm advisory-lock release')
        }
      }
    } catch (error) {
      releaseError = error instanceof Error
        ? error
        : new Error('Failed to release the database migration advisory lock')
      if (!operationFailed) {
        throw error
      }
      console.error('Advisory-lock cleanup failed after a migration error')
    } finally {
      client.release(releaseError)
    }
  }
}
