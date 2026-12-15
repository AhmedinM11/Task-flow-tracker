import { app } from './app.js'
import { env } from './config/env.js'
import { closePool } from './db/pool.js'
import { runMigrations } from './db/migrate.js'

async function start(): Promise<void> {
  await runMigrations()

  const server = app.listen(env.port, () => {
    console.log(`TaskFlow Lite server listening on port ${env.port}`)
  })

  let shuttingDown = false

  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) return
    shuttingDown = true
    console.info(`Received ${signal}, shutting down TaskFlow Lite`)

    server.close((serverError) => {
      if (serverError) {
        console.error('HTTP server shutdown failed')
        process.exitCode = 1
      }

      void closePool()
        .catch(() => {
          console.error('PostgreSQL pool shutdown failed')
          process.exitCode = 1
        })
    })
  }

  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

start().catch(async () => {
  console.error('TaskFlow Lite startup failed. The API was not started.')
  process.exitCode = 1
  try {
    await closePool()
  } catch {
    console.error('PostgreSQL pool shutdown failed after startup error')
  }
})
