import { randomUUID } from 'node:crypto'
import { pool } from '../db/pool.js'

export type TaskStatus = 'pending' | 'completed'

/** A row from the PostgreSQL `tasks` table. */
export type Task = {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  created_at: Date
  updated_at: Date
}

export type CreateTaskInput = {
  title: string
  description?: string | null
}

export type UpdateTaskInput = {
  title: string
  description?: string | null
  status?: TaskStatus
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const id = randomUUID()
  const result = await pool.query<Task>(
    `INSERT INTO tasks (id, title, description)
     VALUES ($1, $2, $3)
     RETURNING id, title, description, status, created_at, updated_at`,
    [id, input.title, input.description ?? null],
  )

  return result.rows[0]
}

export async function getAllTasks(): Promise<Task[]> {
  const result = await pool.query<Task>(
    `SELECT id, title, description, status, created_at, updated_at
     FROM tasks
     ORDER BY created_at DESC, id ASC`,
  )

  return result.rows
}

export async function getTaskById(id: string): Promise<Task | null> {
  const result = await pool.query<Task>(
    `SELECT id, title, description, status, created_at, updated_at
     FROM tasks
     WHERE id = $1
     LIMIT 1`,
    [id],
  )

  return result.rows[0] ?? null
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput,
): Promise<Task | null> {
  const result = await pool.query<Task>(
    `UPDATE tasks
     SET title = $2,
         description = $3,
         status = COALESCE($4, status),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING id, title, description, status, created_at, updated_at`,
    [id, input.title, input.description ?? null, input.status ?? null],
  )

  return result.rows[0] ?? null
}

export async function deleteTask(id: string): Promise<Task | null> {
  const result = await pool.query<Task>(
    `DELETE FROM tasks
     WHERE id = $1
     RETURNING id, title, description, status, created_at, updated_at`,
    [id],
  )

  return result.rows[0] ?? null
}
