import { Pool } from 'pg'
import { env } from '../config/env.js'

export const pool = new Pool({
  connectionString: env.databaseUrl,
  max: env.nodeEnv === 'production' ? 5 : 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
})

pool.on('error', (error: NodeJS.ErrnoException) => {
  // Avoid logging connection details or other potentially sensitive error text.
  console.error('Unexpected idle PostgreSQL client error', {
    code: error.code ?? 'UNKNOWN',
  })
})

export async function closePool(): Promise<void> {
  await pool.end()
}
