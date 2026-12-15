import { useRef, useState, type FormEvent } from 'react'
import type { Task, TaskInput } from '../services/taskApi'
import { useModalKeyboard } from './useModalKeyboard'

type TaskFormProps = {
  task?: Task
  busy: boolean
  error: string | null
  onClose: () => void
  onSave: (input: TaskInput) => Promise<void>
}

export function TaskForm({ task, busy, error, onClose, onSave }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const titleRef = useRef<HTMLInputElement>(null)
  const dialogRef = useModalKeyboard<HTMLElement>(onClose, titleRef)
  const titleError = title.trim().length === 0 ? 'Enter a task title.' : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (titleError || busy) return
    await onSave({ title, description: description || null })
  }

  return (
    <div className="overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onClose()
    }}>
      <section
        aria-labelledby="task-form-title"
        aria-modal="true"
        className="dialog task-form-dialog"
        role="dialog"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">Task details</p>
            <h2 id="task-form-title">{task ? 'Edit task' : 'Add a task'}</h2>
          </div>
          <button
            aria-label="Close task form"
            className="icon-button"
            disabled={busy}
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <form onSubmit={(event) => void handleSubmit(event)}>
          {error && <div className="form-alert" role="alert">{error}</div>}

          <div className="field-group">
            <label htmlFor="task-title">Title <span aria-hidden="true">*</span></label>
            <input
              aria-describedby={titleError ? 'task-title-error' : undefined}
              aria-invalid={Boolean(titleError)}
              autoComplete="off"
              id="task-title"
              maxLength={200}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs to get done?"
              ref={titleRef}
              required
              value={title}
            />
            {titleError && <span className="field-error" id="task-title-error">{titleError}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="task-description">Description <span className="optional-label">Optional</span></label>
            <textarea
              id="task-description"
              maxLength={2000}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add a few details"
              rows={4}
              value={description}
            />
            <span className="field-hint">{description.length}/2000 characters</span>
          </div>

          <div className="dialog-actions">
            <button className="button button-secondary" disabled={busy} onClick={onClose} type="button">
              Cancel
            </button>
            <button className="button button-primary" disabled={busy || Boolean(titleError)} type="submit">
              {busy ? 'Saving…' : task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
