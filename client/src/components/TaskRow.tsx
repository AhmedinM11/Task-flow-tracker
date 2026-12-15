import type { Task } from '../services/taskApi'

type TaskRowProps = {
  task: Task
  busy: boolean
  onToggle: (task: Task) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function TaskRow({ task, busy, onToggle, onEdit, onDelete }: TaskRowProps) {
  const completed = task.status === 'completed'

  return (
    <li className={`task-row${completed ? ' is-completed' : ''}`}>
      <label className="completion-control">
        <input
          checked={completed}
          disabled={busy}
          onChange={() => onToggle(task)}
          type="checkbox"
        />
        <span aria-hidden="true" className="custom-checkbox" />
        <span className="sr-only">
          {completed ? `Mark ${task.title} pending` : `Mark ${task.title} completed`}
        </span>
      </label>

      <div className="task-copy">
        <div className="task-title-line">
          <h3>{task.title}</h3>
          <span className={`status-badge ${completed ? 'status-completed' : 'status-pending'}`}>
            {completed ? 'Completed' : 'Pending'}
          </span>
        </div>
        {task.description && <p>{task.description}</p>}
      </div>

      <div className="task-actions">
        <button
          aria-label={`Edit ${task.title}`}
          className="button button-quiet"
          disabled={busy}
          onClick={() => onEdit(task)}
          type="button"
        >
          Edit
        </button>
        <button
          aria-label={`Delete ${task.title}`}
          className="button button-quiet button-danger"
          disabled={busy}
          onClick={() => onDelete(task)}
          type="button"
        >
          Delete
        </button>
      </div>
    </li>
  )
}
