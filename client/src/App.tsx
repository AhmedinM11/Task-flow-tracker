import { useCallback, useEffect, useRef, useState } from 'react'
import { TaskForm } from './components/TaskForm'
import { TaskRow } from './components/TaskRow'
import { useModalKeyboard } from './components/useModalKeyboard'
import {
  createTask,
  deleteTask,
  fetchTasks,
  TaskApiError,
  updateTask,
} from './services/taskApi'
import type { Task, TaskInput } from './services/taskApi'
import './App.css'

function getErrorMessage(error: unknown): string {
  if (error instanceof TaskApiError) return error.message
  return 'Something went wrong. Please try again.'
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [formTask, setFormTask] = useState<Task | null | undefined>(undefined)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null)
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const loadTasks = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      setTasks(await fetchTasks())
    } catch (error) {
      setLoadError(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTasks()
  }, [loadTasks])

  function openCreateForm() {
    setFormError(null)
    setFormTask(null)
    setFeedback(null)
    setActionError(null)
  }

  function openEditForm(task: Task) {
    setFormError(null)
    setFormTask(task)
    setFeedback(null)
    setActionError(null)
  }

  function closeForm() {
    if (!isSaving) {
      setFormTask(undefined)
      setFormError(null)
    }
  }

  async function saveTask(input: TaskInput) {
    setIsSaving(true)
    setFormError(null)
    try {
      if (formTask) {
        const updated = await updateTask(formTask.id, input)
        setTasks((current) => current.map((task) => task.id === updated.id ? updated : task))
        setFeedback('Task updated.')
      } else {
        const created = await createTask(input)
        setTasks((current) => [created, ...current].sort((a, b) => {
          const createdOrder = Date.parse(b.createdAt) - Date.parse(a.createdAt)
          return createdOrder || a.id.localeCompare(b.id)
        }))
        setFeedback('Task created.')
      }
      setFormTask(undefined)
    } catch (error) {
      setFormError(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  async function toggleTask(task: Task) {
    setBusyTaskId(task.id)
    setFeedback(null)
    setActionError(null)
    try {
      const updated = await updateTask(task.id, {
        status: task.status === 'completed' ? 'pending' : 'completed',
      })
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item))
      setFeedback(updated.status === 'completed' ? 'Task completed.' : 'Task marked pending.')
    } catch (error) {
      setActionError(getErrorMessage(error))
    } finally {
      setBusyTaskId(null)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setIsDeleting(true)
    setActionError(null)
    try {
      await deleteTask(deleteTarget.id)
      setTasks((current) => current.filter((task) => task.id !== deleteTarget.id))
      setFeedback('Task deleted.')
      setDeleteTarget(null)
    } catch (error) {
      setActionError(getErrorMessage(error))
    } finally {
      setIsDeleting(false)
    }
  }

  const pendingCount = tasks.filter((task) => task.status === 'pending').length
  const completedCount = tasks.length - pendingCount
  const hasTasks = tasks.length > 0

  return (
    <div className="app-shell">
      <header className="app-header">
        <a aria-label="TaskFlow Lite home" className="brand" href="/">
          <span aria-hidden="true" className="brand-mark">T</span>
          <span>TaskFlow <span className="brand-light">Lite</span></span>
        </a>
        <button className="button button-primary add-task-button" onClick={openCreateForm} type="button">
          <span aria-hidden="true">+</span> Add task
        </button>
      </header>

      <main className="main-content">
        <section aria-labelledby="page-title" className="page-intro">
          <div>
            <p className="eyebrow">Your personal workspace</p>
            <h1 id="page-title">My tasks</h1>
            <p className="page-subtitle">A little progress, one task at a time.</p>
          </div>
          {hasTasks && !isLoading && !loadError && (
            <div aria-label={`${pendingCount} pending, ${completedCount} completed`} className="task-summary">
              <span><strong>{pendingCount}</strong> pending</span>
              <span className="summary-divider" aria-hidden="true" />
              <span><strong>{completedCount}</strong> completed</span>
            </div>
          )}
        </section>

        {feedback && <p className="feedback success-feedback" role="status">{feedback}</p>}
        {actionError && !deleteTarget && <p className="feedback error-feedback" role="alert">{actionError}</p>}

        <section aria-label="Task list" aria-busy={isLoading} className="task-region">
          {isLoading ? (
            <div aria-label="Loading tasks" className="task-list loading-list" role="status">
              <p className="sr-only">Loading tasks…</p>
              {[0, 1, 2].map((item) => <div aria-hidden="true" className="skeleton-row" key={item} />)}
            </div>
          ) : loadError ? (
            <div className="state-card error-state">
              <span aria-hidden="true" className="state-icon">!</span>
              <h2>Tasks couldn’t load</h2>
              <p>{loadError}</p>
              <button className="button button-secondary" onClick={() => void loadTasks()} type="button">
                Try again
              </button>
            </div>
          ) : tasks.length === 0 ? (
            <div className="state-card empty-state">
              <span aria-hidden="true" className="empty-illustration">
                <svg fill="none" viewBox="0 0 48 48">
                  <rect height="34" rx="7" stroke="currentColor" strokeWidth="1.8" width="30" x="9" y="7" />
                  <path d="M17 18h14M17 25h14M17 32h8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
                  <path d="m5 14 2 2 4-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </span>
              <h2>No tasks yet</h2>
              <p>Add your first task and make a little room in your mind.</p>
              <button className="button button-primary" onClick={openCreateForm} type="button">
                Add your first task
              </button>
            </div>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <TaskRow
                  busy={busyTaskId === task.id || isDeleting && deleteTarget?.id === task.id}
                  key={task.id}
                  onDelete={(target) => {
                    setActionError(null)
                    setFeedback(null)
                    setDeleteTarget(target)
                  }}
                  onEdit={openEditForm}
                  onToggle={(target) => void toggleTask(target)}
                  task={task}
                />
              ))}
            </ul>
          )}
        </section>
        <footer className="page-footer">Keep it simple. Keep moving.</footer>
      </main>

      {formTask !== undefined && (
        <TaskForm
          busy={isSaving}
          error={formError}
          onClose={closeForm}
          onSave={saveTask}
          task={formTask ?? undefined}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmation
          busy={isDeleting}
          error={actionError}
          onCancel={() => {
            if (!isDeleting) {
              setDeleteTarget(null)
              setActionError(null)
            }
          }}
          onConfirm={() => void confirmDelete()}
          task={deleteTarget}
        />
      )}
    </div>
  )
}

type DeleteConfirmationProps = {
  task: Task
  busy: boolean
  error: string | null
  onCancel: () => void
  onConfirm: () => void
}

function DeleteConfirmation({ task, busy, error, onCancel, onConfirm }: DeleteConfirmationProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useModalKeyboard<HTMLElement>(onCancel, cancelButtonRef)

  return (
    <div className="overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel()
    }}>
      <section
        aria-describedby="delete-dialog-description"
        aria-labelledby="delete-dialog-title"
        aria-modal="true"
        className="dialog delete-dialog"
        role="alertdialog"
        ref={dialogRef}
        tabIndex={-1}
      >
        <span aria-hidden="true" className="delete-icon">!</span>
        <h2 id="delete-dialog-title">Delete this task?</h2>
        <p id="delete-dialog-description">
          Delete <strong>“{task.title}”</strong>? This action cannot be undone.
        </p>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <div className="dialog-actions">
          <button autoFocus className="button button-secondary" disabled={busy} onClick={onCancel} ref={cancelButtonRef} type="button">
            Cancel
          </button>
          <button className="button button-destructive" disabled={busy} onClick={onConfirm} type="button">
            {busy ? 'Deleting…' : 'Delete task'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default App
