# TaskFlow Lite REST API

## Conventions

- Base path: `/api`
- Payload format: JSON with `Content-Type: application/json` for requests with bodies.
- Identifiers: UUID strings.
- Timestamps: ISO 8601 UTC strings.
- No authentication is provided. All requests address the one shared task collection described by the PRD.
- Unknown API paths return JSON `404`. They must not receive the frontend SPA fallback document.
- Proposed validation limits are title 1–200 characters after trimming and description up to 2,000 characters. These limits need product approval because they are not set in the PRD.
- Default collection order is proposed as `createdAt` descending, then `id` ascending. Ordering is fixed by the server and cannot be supplied by the request.

## Task representation

```json
{
  "id": "3f286d1d-1c8b-4c8f-aed3-bcf72cc573c2",
  "title": "Buy groceries",
  "description": "Get coffee and fruit",
  "status": "pending",
  "createdAt": "2026-12-15T10:30:00.000Z",
  "updatedAt": "2026-12-15T10:30:00.000Z"
}
```

`description` is `null` when no description is stored. Status is `pending` or `completed`.

## Endpoints

### `GET /api/tasks`

Return all tasks, pending and completed, in the default deterministic order. There are no query parameters in the MVP.

**Success `200 OK`**

```json
{
  "data": [
    {
      "id": "3f286d1d-1c8b-4c8f-aed3-bcf72cc573c2",
      "title": "Buy groceries",
      "description": null,
      "status": "pending",
      "createdAt": "2026-12-15T10:30:00.000Z",
      "updatedAt": "2026-12-15T10:30:00.000Z"
    }
  ]
}
```

An empty collection returns `200` with `"data": []`.

### `GET /api/tasks/{id}`

Return one task. The `id` path parameter must be a UUID.

**Success `200 OK`**

```json
{
  "data": {
    "id": "3f286d1d-1c8b-4c8f-aed3-bcf72cc573c2",
    "title": "Buy groceries",
    "description": null,
    "status": "pending",
    "createdAt": "2026-12-15T10:30:00.000Z",
    "updatedAt": "2026-12-15T10:30:00.000Z"
  }
}
```

This endpoint returns `404` for a valid UUID that does not identify a task. It supports fetching a specific task and keeps resource access consistent with the task identifier model.

### `POST /api/tasks`

Create a task. The server always sets initial status to `pending` and manages the ID and timestamps.

**Request**

```json
{
  "title": "Buy groceries",
  "description": "Get coffee and fruit"
}
```

`description` may be omitted, `null`, or an empty string to mean no description. Clients may not set `id`, `status`, `createdAt`, or `updatedAt`.

**Success `201 Created`**

```json
{
  "data": {
    "id": "3f286d1d-1c8b-4c8f-aed3-bcf72cc573c2",
    "title": "Buy groceries",
    "description": "Get coffee and fruit",
    "status": "pending",
    "createdAt": "2026-12-15T10:30:00.000Z",
    "updatedAt": "2026-12-15T10:30:00.000Z"
  }
}
```

### `PATCH /api/tasks/{id}`

Update one or more editable fields of an existing task. At least one of `title`, `description`, or `status` must be supplied. Omitted fields are preserved. `description` may be `null` or empty to clear it. Status accepts exactly `pending` or `completed`.

**Request**

```json
{
  "title": "Buy groceries after work"
}
```

The same endpoint accepts a status-only body such as `{"status":"completed"}` to complete or reopen a task.

**Success `200 OK`** returns `{"data": { ...task... }}` with the updated `updatedAt`. A well-formed UUID with no matching task returns `404`.

### `DELETE /api/tasks/{id}`

Delete one task. The client must first provide the confirmation or equivalent safeguard required by the PRD.

**Success `204 No Content`** has no response body. A well-formed UUID with no matching task returns `404`.

## HTTP status codes

| Status | Meaning |
| --- | --- |
| `200` | Read or update succeeded. |
| `201` | Task was created. |
| `204` | Task was deleted. |
| `400` | Malformed JSON, invalid UUID, invalid request shape, or field validation failure. |
| `404` | Task or API route does not exist. |
| `413` | Request body exceeds the configured JSON payload limit. |
| `415` | A body-bearing request uses an unsupported content type. |
| `500` | Unexpected server or database failure. Response does not expose internal details. |
| `503` | Service cannot currently reach its database and cannot fulfill the operation. |

## Error response format

All API errors use the same structure. `details` may be omitted when it is not useful. Do not include SQL text, stack traces, connection details, or secrets.

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Review the highlighted fields.",
    "details": [
      {
        "field": "title",
        "message": "Title is required and must be 200 characters or fewer."
      }
    ]
  }
}
```

Proposed stable codes include `VALIDATION_ERROR`, `INVALID_ID`, `TASK_NOT_FOUND`, `INVALID_JSON`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `DATABASE_UNAVAILABLE`, and `INTERNAL_ERROR`.

## Input validation rules

- Accept JSON objects only for `POST` and `PATCH` bodies. Reject malformed JSON, arrays, primitives, and unexpected properties with `400`.
- Validate UUID route IDs before querying. Invalid UUID format returns `400`; valid but absent IDs return `404`.
- `title` must be a string. Trim surrounding whitespace, reject empty output, and enforce the proposed 200-character limit after trimming.
- `description` must be a string, `null`, or omitted. Normalize `null`, omitted, and empty string to no description according to the endpoint semantics. Enforce the proposed 2,000-character maximum.
- `POST` does not accept a client-selected status. New tasks are always `pending`.
- `PATCH` accepts any nonempty subset of `title`, `description`, and `status`. Unknown properties are rejected to prevent accidental or unauthorized mutation of server-managed fields.
- Enforce a modest JSON request body limit at the HTTP layer. The proposed limit is 16 KB, comfortably above the field limits.
- Run backend validation before database calls. Use parameterized SQL for every user-supplied value, including IDs. Database constraints handle violations as a second line of defense.

## Operational endpoint

`GET /healthz` may be exposed for Render process health checks. It returns a minimal `200` response when the process can serve requests and `503` when the service is not ready to serve API work. It must not reveal environment variables or database diagnostics. This is deployment plumbing, not a user-facing product feature. Confirm whether the selected Render setup requires a health check endpoint.

