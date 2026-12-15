import type { RequestHandler } from 'express'
import {
  createTask,
  deleteTask,
  getAllTasks,
  getTaskById,
  updateTask,
} from '../services/task.service.js'
import type { Task } from '../repositories/task.repository.js'
import type { UpdateTaskServiceInput } from '../services/task.service.js'
import { ApiRequestError } from '../middleware/error-handler.js'

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function toApiTask(task: Task) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    createdAt: task.created_at.toISOString(),
    updatedAt: task.updated_at.toISOString(),
  }
}

function requireJson(request: Parameters<RequestHandler>[0]): void {
  if (!request.is('application/json')) {
    throw new ApiRequestError(
      415,
      'UNSUPPORTED_MEDIA_TYPE',
      'Content-Type must be application/json.',
    )
  }
}

function getBodyObject(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ApiRequestError(400, 'INVALID_BODY', 'Request body must be a JSON object.')
  }

  return body as Record<string, unknown>
}

function rejectUnknownFields(
  body: Record<string, unknown>,
  allowedFields: readonly string[],
): void {
  const unexpectedField = Object.keys(body).find((key) => !allowedFields.includes(key))
  if (unexpectedField) {
    throw new ApiRequestError(
      400,
      'INVALID_BODY',
      `Unexpected request field '${unexpectedField}'.`,
    )
  }
}

function getTaskId(id: string | string[] | undefined): string {
  if (typeof id !== 'string' || !uuidPattern.test(id)) {
    throw new ApiRequestError(400, 'INVALID_ID', 'Task ID must be a valid UUID.')
  }

  return id
}

export const createTaskController: RequestHandler = async (request, response) => {
  requireJson(request)
  const body = getBodyObject(request.body)
  rejectUnknownFields(body, ['title', 'description'])

  const task = await createTask({
    title: body.title as string,
    description: body.description as string | null | undefined,
  })

  response.status(201).json({ data: toApiTask(task) })
}

export const getAllTasksController: RequestHandler = async (_request, response) => {
  const tasks = await getAllTasks()
  response.status(200).json({ data: tasks.map(toApiTask) })
}

export const getTaskByIdController: RequestHandler = async (request, response) => {
  const task = await getTaskById(getTaskId(request.params.id))
  response.status(200).json({ data: toApiTask(task) })
}

export const updateTaskController: RequestHandler = async (request, response) => {
  requireJson(request)
  const body = getBodyObject(request.body)
  rejectUnknownFields(body, ['title', 'description', 'status'])

  const task = await updateTask(
    getTaskId(request.params.id),
    body as UpdateTaskServiceInput,
  )
  response.status(200).json({ data: toApiTask(task) })
}

export const deleteTaskController: RequestHandler = async (request, response) => {
  await deleteTask(getTaskId(request.params.id))
  response.status(204).end()
}
