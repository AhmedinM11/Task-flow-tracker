# TaskFlow Lite User Flows

## Scope

These flows describe the PRD’s create, view, edit, completion, deletion, empty, loading, and error experiences. They do not include accounts, collaboration, search, filters, reminders, or other out-of-scope capabilities.

## Main journey

```mermaid
flowchart TD
  A[Open TaskFlow Lite] --> B{Tasks load?}
  B -->|No| E[Show load error and retry]
  E --> B
  B -->|Yes, none exist| C[Show empty state and add action]
  B -->|Yes, tasks exist| D[Show all pending and completed tasks]
  C --> F[Create task]
  D --> G[Edit task]
  D --> H[Change completion state]
  D --> I[Request deletion]
  F --> D
  G --> D
  H --> D
  I -->|Confirm| D
  I -->|Cancel| D
```

## Open and view tasks

1. User opens the application.
2. The interface shows a loading state while requesting the full task list.
3. On success, all tasks appear with their title and clear pending/completed state. Optional descriptions may be shown with each task.
4. If there are no tasks, show an empty message and a direct create action.
5. If loading fails, show a clear error with a retry action. Do not show the empty state as if loading succeeded.

## Task creation flow

1. User selects the create action from the empty state or task list.
2. User enters a required title and optional description.
3. Client checks for obvious input errors and keeps the form values available if submission fails.
4. User submits. The interface indicates that saving is in progress and prevents accidental duplicate submission while that request is active.
5. Server validates the input and saves a pending task.
6. On success, the interface clears or closes the form and shows the new task in the list.
7. On validation failure, show field-level messages and preserve entered values.
8. On network or service failure, show a retryable message and do not claim the task was saved.

## Task editing flow

1. User selects Edit on a task.
2. The form is populated with the task’s current title and description.
3. User changes one or both values and selects Save, or selects Cancel.
4. Cancel returns to the list without changing saved task data.
5. Save shows an in-progress state. The server validates and persists the new values.
6. On success, show the updated task values and return to the list state.
7. On validation failure, keep the edit form open, preserve values, and identify the invalid field.
8. On network or service failure, preserve the edit values and show that the saved task was not confirmed as changed.

## Task completion flow

1. User activates the task’s completion control.
2. The interface sends the desired status (`completed` or `pending`) to the server.
3. On success, the task’s state updates and is distinguishable without relying on color alone.
4. User can activate the control again to reopen a completed task.
5. While the request is pending, communicate progress and avoid presenting an unconfirmed state as saved.
6. On failure, restore or retain the last confirmed state and show an actionable error.

## Task deletion flow

1. User selects Delete for a task.
2. The interface displays a clear confirmation that identifies the task to be removed.
3. If the user cancels, close the prompt and leave the task unchanged.
4. If the user confirms, send the delete request and indicate progress.
5. On success, remove the task from the visible list. If it was the last task, show the empty state.
6. On failure, keep the task visible and explain that deletion did not complete.

## Empty, loading, and error states

| Situation | User experience |
| --- | --- |
| Initial task list request in progress | Show a concise loading indication. Do not imply the list is empty. |
| Task list loaded with zero records | Show a friendly empty message and a direct create action. |
| Task list request fails | Show a clear message and retry. Preserve distinction from a successful empty result. |
| Create or edit validation fails | Show actionable field-level feedback and preserve form values. |
| Create, edit, status change, or delete fails due to network/service/database issue | Show that the change was not confirmed, preserve the last known task state, and offer retry where safe. |
| Requested task ID is missing | Explain that the task is no longer available and refresh the list. |
| Delete confirmation is cancelled | Close confirmation with no data change. |

## Accessibility and responsive behavior

- Every action has a clear accessible name, including completion and deletion controls for a specific task.
- Forms can be completed using a keyboard. Focus is moved to the form or error summary when appropriate and remains visible.
- Validation and operation feedback is expressed in text and programmatically associated with the relevant control.
- Completion state is conveyed through text or a semantic control state as well as visual styling.
- Confirmation can be operated with keyboard and assistive technology.
- At narrow screen widths, task information and all core actions remain available without horizontal scrolling for ordinary content.

