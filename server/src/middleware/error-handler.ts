import type { ErrorRequestHandler } from 'express'
import {
  TaskNotFoundError,
  TaskValidationError,
} from '../services/task.service.js'

export class ApiRequestError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = 'ApiRequestError'
  }
}

function hasErrorType(error: unknown, type: string): boolean {
  return typeof error === 'object'
    && error !== null
    && 'type' in error
    && error.type === type
}

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  next,
) => {
  if (response.headersSent) {
    next(error)
    return
  }

  if (error instanceof ApiRequestError) {
    response.status(error.statusCode).json({
      error: { code: error.code, message: error.message },
    })
    return
  }

  if (error instanceof TaskNotFoundError) {
    response.status(404).json({
      error: { code: 'TASK_NOT_FOUND', message: error.message },
    })
    return
  }

  if (error instanceof TaskValidationError) {
    response.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: error.message },
    })
    return
  }

  if (hasErrorType(error, 'entity.parse.failed')) {
    response.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Request body must contain valid JSON.' },
    })
    return
  }

  if (hasErrorType(error, 'entity.too.large')) {
    response.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large.' },
    })
    return
  }

  console.error('Unhandled API error')
  response.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred.' },
  })
}
