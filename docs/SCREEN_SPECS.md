# TaskFlow Lite Screen Specifications

## Scope and design assumptions

These screens implement the existing PRD and user flows. The MVP has one dashboard and task list, with create/edit forms and a delete confirmation. It includes no sign-in, sidebar, filters, due dates, priorities, or other features outside the PRD.

The dashboard is the primary task-list screen. Create and edit can be shown in a centered modal on desktop and a full-height sheet or full-screen panel on narrow screens. This keeps context while remaining practical to build. A page-level form is an acceptable implementation variant if it preserves the same hierarchy and interactions.

## 1. Main dashboard

### Layout structure

```text
┌──────────────────────────────────────────────────────┐
│ TaskFlow Lite                              [+ Add task]│
├──────────────────────────────────────────────────────┤
│ My tasks                                               │
│ Keep track of what needs to get done.                  │
│                                                        │
│ [ Task list, empty state, loading, or error ]          │
└──────────────────────────────────────────────────────┘
```

- Light neutral page background with a centered content column.
- Compact top header with product name on the left and primary Add task button on the right.
- Main heading “My tasks” and one short supporting sentence.
- Main content area switches between task list and its empty/loading/error variants.

### Components

- `AppHeader`
- `PageHeading`
- `AddTaskButton`
- `TaskListRegion`
- `TaskList`, `EmptyState`, `LoadingState`, or `ErrorState`
- `TaskFormDialog` and `DeleteDialog` when active

### User interactions

- Add task opens a blank task form.
- Task rows expose completion, edit, and delete actions.
- The task list loads on entry and refreshes after successful changes as needed.

### Responsive behavior

- On desktop, header title and action sit on one line with the content constrained to 960px.
- Below 600px, the header may wrap while preserving a prominent Add task action. Use 16px page gutters and full-width list rows.
- Avoid horizontal scrolling. Long titles and descriptions wrap.

### Accessibility

- Use a single page-level heading and semantic `main` and list structures.
- Give the add action a visible text label.
- Announce load completion and failures with an appropriate live region.
- Ensure all row actions are keyboard reachable with visible focus and task-specific accessible names.

## 2. Task list

### Layout structure

```text
┌──────────────────────────────────────────────────────┐
│ [ ]  Prepare weekly meal plan       [Edit] [Delete]   │
│      Choose meals and make a shopping list            │
├──────────────────────────────────────────────────────┤
│ [✓]  Return library books           [Edit] [Delete]   │
│      Completed                                        │
└──────────────────────────────────────────────────────┘
```

Each task is a row in one bordered white list. The completion control and task content form the main area. Edit and Delete actions are grouped at the trailing edge. Description is optional. Completed and pending tasks remain together in the consistent API-provided order.

### Components

- `TaskList` as a semantic list
- `TaskRow`
- `CompletionControl`
- `TaskText` with title and optional description
- `TaskActions` containing Edit and Delete

### User interactions

- Activating completion changes pending to completed or completed to pending.
- Edit opens the edit form with existing values.
- Delete opens confirmation naming the selected task.
- While an operation is pending, prevent duplicate activation of that operation and communicate progress.

### Responsive behavior

- At wide widths, show content and actions on one row.
- At narrow widths, let actions wrap beneath task text or occupy a compact second line. Keep text labels available and touch targets at least 44px high.
- Long content wraps without pushing actions off-screen.

### Accessibility

- Use a native checkbox or equivalent semantic toggle with a task-specific accessible name, such as “Mark Prepare weekly meal plan completed”.
- Do not communicate completion with color alone. Expose checked state and completed text/state.
- Edit and Delete controls include task context in their accessible names.
- Maintain visible keyboard focus and logical order from completion control through actions.

## 3. Create task form

### Layout structure

```text
┌──────────────────────────────┐
│ Add a task                [×]│
│                              │
│ Title *                      │
│ [                              ]
│ Description                  │
│ [                              ]
│ [                              ]
│                              │
│              [Cancel] [Save] │
└──────────────────────────────┘
```

Use a centered dialog over a subdued overlay on desktop, with title and close control, labeled title and description fields, and footer actions. On mobile, use a near-full-screen sheet with a clear heading and sticky or visible footer actions.

### Components

- `Dialog` or responsive form panel
- `DialogTitle`
- `TaskFields` with labeled title input and description textarea
- Inline validation message
- Cancel and Save buttons

### User interactions

- Add task starts with empty fields.
- Save validates the title and submits the task. New tasks begin pending.
- Cancel closes the form without creating a task.
- When submission fails, preserve values and display validation or service feedback.
- During save, disable duplicate submissions and use a progress label.

### Responsive behavior

- Desktop panel width approximately 480px, capped by viewport width and comfortable padding.
- Mobile panel fits the available viewport with 16px gutters and fields at full width.
- Description field grows to a useful height and remains easy to operate on touch screens.

### Accessibility

- Dialog has an accessible name and description where appropriate, traps focus while open, closes with Escape, and returns focus to the opener.
- Move focus to the title field on open.
- Associate visible labels, required indication, and errors with inputs.
- Keep validation feedback textual and announce submission errors.

## 4. Edit task form

### Layout structure

Same panel as Create task, with heading “Edit task”, prefilled fields, and Save changes and Cancel actions.

### Components

- Same components as create form
- Prefilled `TaskFields`
- Save changes button

### User interactions

- Open from the selected task’s Edit action.
- Existing title and description are prefilled.
- Save changes validates and persists title and description.
- Cancel closes without changing saved values.
- On validation or service failure, keep the form open with values intact and show the error.

### Responsive behavior

Use the same desktop dialog and mobile panel behavior as task creation.

### Accessibility

Use the same dialog and form accessibility behavior as creation. The dialog title must identify the edit action, and any screen-reader context should identify the task being edited without duplicating excessive content.

## 5. Delete confirmation dialog

### Layout structure

```text
┌────────────────────────────────────┐
│ Delete task?                       │
│ Delete “Prepare weekly meal plan”? │
│ This action cannot be undone.      │
│                                    │
│            [Cancel] [Delete task]  │
└────────────────────────────────────┘
```

The dialog is compact and modal over a subdued overlay. Use the danger color for the destructive confirmation. On mobile, keep it within viewport gutters.

### Components

- `Dialog`
- Task-specific confirmation copy
- Cancel button
- Destructive Delete task button

### User interactions

- Delete opens the dialog for the chosen task.
- Cancel and Escape close without deleting.
- Confirm sends the request and indicates progress.
- On success, close and remove the task. If it was the last item, show the empty state.
- On failure, keep the task and show the error without implying deletion succeeded.

### Responsive behavior

- Dialog width around 420px on desktop.
- On mobile, use full width minus 32px and stack actions only if both remain clear and operable.

### Accessibility

- Move focus into the dialog, keep it within the dialog while open, and restore focus to Delete when closed.
- The accessible title and message identify the task and the consequence.
- Cancel precedes destructive confirmation in keyboard order. Escape cancels. Backdrop interaction never confirms.

## 6. Empty state

### Layout structure

Show a centered content block inside the task-list region with a simple neutral line icon or no illustration, heading “No tasks yet”, one short sentence, and a primary “Add your first task” button.

### Components

- `EmptyState`
- Optional simple decorative icon (hidden from assistive technology)
- Heading, explanatory sentence, create action

### User interactions

- Add your first task opens the create form.
- Empty state is shown only after a successful list response with zero tasks.

### Responsive behavior

- Keep the content centered and compact. The action spans full width only when that improves touch usability on narrow screens.

### Accessibility

- Use a meaningful heading and action label.
- Decorative icon is ignored by assistive technology.
- Do not use an image as the only explanation or action cue.

## 7. Loading state

### Layout structure

Keep the dashboard header and page heading stable. In the list region, show three simple skeleton rows or a compact spinner with “Loading tasks…” text. Skeletons are decorative; include one textual status announcement.

### Components

- `LoadingState`
- Optional `TaskRowSkeleton` repeated a small fixed number of times
- Live status text

### User interactions

- No task action is available until the list has loaded.
- If a mutation is in progress, show progress on the affected control while leaving unrelated content usable where practical.

### Responsive behavior

- Skeletons match the responsive task-row shape and do not create horizontal overflow.
- Reserve list-region height to reduce layout shift.

### Accessibility

- Announce loading status without repeatedly interrupting the user.
- Mark skeleton decoration as hidden from assistive technology.
- Do not announce loading as an empty list.

## 8. Error state

### Layout structure

For a list load error, keep the header and page heading, then show a restrained inline error panel in the list region with heading “Tasks couldn’t load”, brief explanation, and “Try again” button. For action errors, keep the relevant task or form visible and place a concise inline message near the affected area.

### Components

- `ErrorState` for list-level errors
- `InlineError` for form and row operations
- Retry button where retry is safe

### User interactions

- Retry requests the list again.
- Form errors keep entered values and allow correction or retry.
- Mutation errors retain the last confirmed task state. The user may retry the operation.
- A missing task response can prompt a list refresh and a concise message that the task is no longer available.

### Responsive behavior

- Error panel and actions fit the available width. Buttons may wrap on narrow screens without changing their order or meaning.

### Accessibility

- Use clear error text and an appropriate alert/status announcement.
- Associate field errors with form fields.
- Retry has a clear label. Do not rely on a red border or icon alone.

## Cross-screen interaction rules

- The dashboard distinguishes successful empty data from loading and failure.
- Save, completion, and delete operations are reflected only after server success, consistent with the API and user-flow documents.
- All controls have visible keyboard focus and usable touch targets.
- Modal focus is managed and restored correctly.
- All core screens work at mobile and desktop widths without adding feature controls beyond the PRD.

