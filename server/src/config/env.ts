import { config as loadDotEnv } from 'dotenv'
import { fileURLToPath } from 'node:url'

loadDotEnv({ path: fileURLToPath(new URL('../../.env', import.meta.url)) })

const parsedPort = Number(process.env.PORT ?? 3000)
const databaseUrl = process.env.DATABASE_URL?.trim()

if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535')
}

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required when database functionality is enabled')
}

export const env = {
  port: parsedPort,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  databaseUrl,
}
