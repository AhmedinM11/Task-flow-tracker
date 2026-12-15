export type TaskStatus = 'pending' | 'completed'

export type Task = {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  createdAt: string
  updatedAt: string
}

export type TaskInput = {
  title: string
  description: string | null
}

export type TaskUpdate = Partial<TaskInput> & { status?: TaskStatus }

type ApiErrorResponse = {
  error?: {
    code?: string
    message?: string
  }
}

export class TaskApiError extends Error {
  readonly status: number
  readonly code?: string

  constructor(
    message: string,
    status: number,
    code?: string,
  ) {
    super(message)
    this.name = 'TaskApiError'
    this.status = status
    this.code = code
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    })
  } catch {
    throw new TaskApiError('Could not connect to TaskFlow Lite. Check your connection and try again.', 0)
  }

  if (!response.ok) {
    let payload: ApiErrorResponse = {}
    try {
      payload = await response.json() as ApiErrorResponse
    } catch {
      // Use a safe fallback when the server does not return a JSON error body.
    }
    throw new TaskApiError(
      payload.error?.message ?? `Request failed with status ${response.status}.`,
      response.status,
      payload.error?.code,
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  return await response.json() as T
}

type TaskResult = { data: Task }
type TaskListResult = { data: Task[] }

export async function fetchTasks(): Promise<Task[]> {
  const result = await request<TaskListResult>('/api/tasks')
  return result.data
}

export async function createTask(input: TaskInput): Promise<Task> {
  const result = await request<TaskResult>('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return result.data
}

export async function updateTask(id: string, input: TaskUpdate): Promise<Task> {
  const result = await request<TaskResult>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })
  return result.data
}

export async function deleteTask(id: string): Promise<void> {
  await request<void>(`/api/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
