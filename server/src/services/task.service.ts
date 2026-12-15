import {
  createTask as createTaskRecord,
  deleteTask as deleteTaskRecord,
  getAllTasks as getAllTaskRecords,
  getTaskById as getTaskRecordById,
  updateTask as updateTaskRecord,
} from '../repositories/task.repository.js'
import type {
  CreateTaskInput,
  Task,
  TaskStatus,
  UpdateTaskInput,
} from '../repositories/task.repository.js'

export class TaskValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TaskValidationError'
  }
}

export class TaskNotFoundError extends Error {
  constructor(id: string) {
    super(`Task '${id}' was not found`)
    this.name = 'TaskNotFoundError'
  }
}

export type UpdateTaskServiceInput = {
  title?: string
  description?: string | null
  status?: TaskStatus
}

const allowedStatuses: readonly TaskStatus[] = ['pending', 'completed']

function normalizeTitle(value: unknown): string {
  if (typeof value !== 'string') {
    throw new TaskValidationError('Title is required')
  }

  const title = value.trim()
  if (title.length === 0) {
    throw new TaskValidationError('Title cannot be blank')
  }
  if (Array.from(title).length > 200) {
    throw new TaskValidationError('Title must be 200 characters or fewer')
  }

  return title
}

function normalizeDescription(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null
  }
  if (typeof value !== 'string') {
    throw new TaskValidationError('Description must be a string or null')
  }

  const description = value.trim()
  if (Array.from(description).length > 2000) {
    throw new TaskValidationError('Description must be 2000 characters or fewer')
  }

  return description.length > 0 ? description : null
}

function validateStatus(value: unknown): TaskStatus {
  if (typeof value !== 'string' || !allowedStatuses.includes(value as TaskStatus)) {
    throw new TaskValidationError('Status must be pending or completed')
  }

  return value as TaskStatus
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  return createTaskRecord({
    title: normalizeTitle(input?.title),
    description: normalizeDescription(input?.description),
  })
}

export async function getAllTasks(): Promise<Task[]> {
  return getAllTaskRecords()
}

export async function getTaskById(id: string): Promise<Task> {
  const task = await getTaskRecordById(id)
  if (!task) {
    throw new TaskNotFoundError(id)
  }

  return task
}

export async function updateTask(
  id: string,
  input: UpdateTaskServiceInput,
): Promise<Task> {
  if (!input || typeof input !== 'object') {
    throw new TaskValidationError('Task updates must be provided')
  }

  if (
    input.title === undefined
    && input.description === undefined
    && input.status === undefined
  ) {
    throw new TaskValidationError('At least one task field must be provided')
  }

  const normalizedTitle = input.title === undefined
    ? undefined
    : normalizeTitle(input.title)
  const normalizedDescription = input.description === undefined
    ? undefined
    : normalizeDescription(input.description)
  const validatedStatus = input.status === undefined
    ? undefined
    : validateStatus(input.status)

  const currentTask = await getTaskById(id)
  const title = normalizedTitle ?? currentTask.title
  const description = normalizedDescription === undefined
    ? currentTask.description
    : normalizedDescription
  const status = validatedStatus ?? currentTask.status

  const repositoryInput: UpdateTaskInput = { title, description, status }
  const updatedTask = await updateTaskRecord(id, repositoryInput)
  if (!updatedTask) {
    throw new TaskNotFoundError(id)
  }

  return updatedTask
}

export async function deleteTask(id: string): Promise<Task> {
  const deletedTask = await deleteTaskRecord(id)
  if (!deletedTask) {
    throw new TaskNotFoundError(id)
  }

  return deletedTask
}
