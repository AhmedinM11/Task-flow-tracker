import express from 'express'
import { fileURLToPath } from 'node:url'
import { env } from './config/env.js'
import { errorHandler, ApiRequestError } from './middleware/error-handler.js'
import { taskRoutes } from './routes/task.routes.js'

export const app = express()

app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))

app.get('/healthz', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

app.use('/api/tasks', taskRoutes)
app.use('/api', (_request, _response, next) => {
  next(new ApiRequestError(404, 'NOT_FOUND', 'API route not found.'))
})

if (env.nodeEnv === 'production') {
  const clientBuildDirectory = fileURLToPath(new URL('../../client/dist/', import.meta.url))
  const clientIndex = fileURLToPath(new URL('../../client/dist/index.html', import.meta.url))

  app.use(express.static(clientBuildDirectory, { index: false }))
  app.get('/{*path}', (_request, response, next) => {
    response.sendFile(clientIndex, (error) => {
      if (error) next(error)
    })
  })
}

app.use(errorHandler)
