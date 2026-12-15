# TaskFlow Lite Visual Design System

## Design intent

TaskFlow Lite should feel like a calm, modern SaaS dashboard while keeping attention on the task list. Use a light theme, white surfaces, restrained neutral borders, dark readable text, and one blue accent. Avoid decorative charts, navigation sections, and controls for features outside the PRD.

## Color palette

| Token | Hex | Use |
| --- | --- | --- |
| `page` | `#F6F7F9` | App page background |
| `surface` | `#FFFFFF` | Main content, cards, forms, and dialog |
| `surface-subtle` | `#F1F3F5` | Secondary surface and hover backgrounds |
| `border` | `#E3E7EC` | Dividers, inputs, card boundaries |
| `text-primary` | `#182230` | Main headings and task titles |
| `text-secondary` | `#5E6875` | Supporting text and descriptions |
| `text-muted` | `#788391` | Hints and timestamps if displayed |
| `accent` | `#3157C8` | Primary button, links, focus ring, active controls |
| `accent-hover` | `#2446AA` | Hover or pressed primary control |
| `accent-soft` | `#EEF2FF` | Subtle accent background |
| `success` | `#247A4B` | Completed status text and success feedback |
| `success-soft` | `#EAF6EF` | Completed status badge background |
| `danger` | `#B42318` | Delete action and destructive errors |
| `danger-soft` | `#FEF0EF` | Destructive confirmation or error surface |
| `warning` | `#8A5B00` | Non-blocking caution feedback when needed |

Use color alongside text, shape, or control state so meaning is not conveyed by color alone. The palette is a starting point. Check text and focus contrast during implementation against WCAG 2.2 AA targets.

## Typography

- Use a system sans-serif stack such as `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` so the MVP does not require a font service.
- Body text: 16px / 24px line height, weight 400.
- Task title: 15–16px / 22–24px, weight 500–600.
- Page title: 28px / 36px, weight 650–700.
- Section heading: 18px / 26px, weight 600.
- Labels and buttons: 14px / 20px, weight 500–600.
- Supporting text: 14px / 20px, weight 400.
- Small validation text: 13px / 18px, weight 400–500. Do not use small text for essential task information.

Use sentence case, short labels, and clear action verbs. Avoid all-caps labels and overly muted body text.

## Spacing and shape

Use a 4px base spacing scale.

| Token | Value | Typical use |
| --- | --- | --- |
| `space-1` | 4px | Icon-to-label gap |
| `space-2` | 8px | Compact control spacing |
| `space-3` | 12px | Form field internals |
| `space-4` | 16px | Standard component gap |
| `space-5` | 20px | Task row padding |
| `space-6` | 24px | Section spacing |
| `space-8` | 32px | Page section separation |
| `space-10` | 40px | Large layout separation |
| `space-12` | 48px | Page top/bottom breathing room |

- Main content max width: 960px, centered.
- Page horizontal padding: 32px desktop, 24px tablet, 16px mobile.
- Input and button minimum height: 44px.
- Standard corner radius: 8px for buttons and inputs, 12px for cards/dialogs.
- Use subtle borders instead of strong shadows. Dialog may use a soft shadow to distinguish it from the overlay.

## Component guidelines

### App shell and header

- Keep one compact header with a simple TaskFlow Lite wordmark/title and a primary “Add task” action.
- Do not add side navigation for the single-screen MVP.
- Maintain a clear page title and task count only if the count can be read from the loaded list without introducing a separate feature.

### Buttons

- Primary button uses the accent fill and white text. Use it for the main create/save action.
- Secondary button uses a white or subtle neutral surface with a border.
- Destructive action uses danger text or fill and is visually distinct from ordinary edit actions.
- Every button has hover, keyboard focus, pressed, disabled, and pending states. Pending state includes a short label such as “Saving…” where space allows.
- Icon-only buttons should be avoided where a text label fits. If used for compact task-row actions, provide an accessible name including the task title.

### Task list and row

- Use a white bordered container with clear horizontal dividers. Each row presents a completion control, title, optional description, and actions.
- Make the entire row calm and scannable. Keep action buttons visible or reveal them on focus/hover only if keyboard and touch users still have an obvious way to reach them. For a one-day MVP, visible actions are preferred.
- Completed tasks remain in the list. Use a checked state and “Completed” text or equivalent accessible name. A subtle title strike-through is optional and must not reduce readability.
- Do not add due dates, priority labels, filters, or category chips.

### Forms

- Use explicit visible labels for title and description. Placeholder text can give examples but never replaces labels.
- Required title is marked in text and validated on submit. Provide a character counter only if it meaningfully helps users stay within the agreed maximum.
- Place inline errors near fields and associate them programmatically. Preserve typed values after server errors.
- Keep Save as the primary action and Cancel as a secondary action.

### Status and feedback

- Pending status is represented through an unchecked control and accessible label.
- Completed status uses a checked control plus text/state announcement, with restrained success color.
- Show a concise inline error when an operation fails. Do not use transient toast-only feedback for validation or important failures.
- Loading indicators should include text for screen readers and should not mimic an empty state.

### Confirmation dialog

- Name the action and target, such as “Delete ‘Buy groceries’?”
- State that deletion cannot be undone in the MVP, without alarmist language.
- Put Cancel before the destructive confirmation in visual and keyboard order. Focus enters the dialog, remains within it while open, and returns to the invoking control when closed.
- Escape cancels. Do not allow accidental backdrop click to confirm deletion.

## Responsive breakpoints

Use CSS breakpoints as layout guidance, not device detection.

| Breakpoint | Layout guidance |
| --- | --- |
| `< 600px` | Single-column layout, 16px page padding, header action remains reachable, task actions wrap or use a compact labeled layout, form and dialog fit viewport width. |
| `600–899px` | Single-column centered content, 24px page padding, task row actions remain grouped. |
| `>= 900px` | Centered content up to 960px, 32px page padding, task details and actions can share a row. |

At narrow widths, keep all core actions available and avoid horizontal scrolling for ordinary task content. Long text should wrap safely. Dialogs become nearly full-width with comfortable edge gutters on small screens.

## Interaction states

| State | Visual treatment |
| --- | --- |
| Default | White surface, neutral border, dark text. |
| Hover | Slight neutral or accent-soft background shift. Never rely on hover to expose the only available action. |
| Focus-visible | 2px accent outline with at least 2px offset or equivalent clear ring. |
| Pressed | Darker accent or neutral surface, brief state change. |
| Disabled | Reduced emphasis and no hover affordance. Keep text legible and communicate why only when helpful. |
| Pending | Disable duplicate submission for the active operation and show progress in text or a small indicator. |
| Validation error | Danger border or icon plus explicit field text. Preserve field value. |
| Success | Update the confirmed task state. Use concise inline confirmation only when the new state is not self-evident. |
| Empty | Neutral centered message and one primary create action. |
| Loading | Stable list area with textual status or simple skeleton rows. Avoid layout jumps. |
| Service error | Clear message and retry action, distinct from an empty collection. |

