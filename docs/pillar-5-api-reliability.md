# Pillar 5 — API reliability integration

This PR improves the existing TaskSpace task API client without changing its transport contract or local repository model.

## Implemented
- Task read requests accept TanStack Query's AbortSignal, allowing cancellation of obsolete reads.
- Typed HTTP errors preserve response status so callers can distinguish transient server failures from client errors.
- Task queries use a 30-second freshness window and a five-minute inactive cache lifetime.
- GET retries are bounded (two retries) and limited to 429, 502, 503, 504 and fetch-style network failures.
- Task creation and status mutation retries remain disabled: a lost POST response may mean the task was already created.
- Tests cover cancellation signal forwarding and HTTP status propagation.

## Not yet implemented
- Authentication, RBAC, CSRF protection and resource-level authorization. The current application has no identity provider or user/project membership model.
- Durable idempotency keys, atomic transaction records and version-checked updates. The current local JSON repository cannot provide distributed transactional guarantees.
- Server-side pagination, advanced search and cross-user concurrency. Current task filtering is client-side.

## Before production use
Choose an authentication provider and persistent transactional database; design user/project membership and authorization policy; migrate the repository; implement durable idempotency and optimistic concurrency; then add integration tests for unauthorized access, duplicate POSTs and version conflicts. The current app remains a learning application, not a secure multi-tenant deployment.

## Phase 2 — Mutation consistency and error recovery

- Status updates optimistically patch one task in the project's cached list, preserving other entities' references.
- On mutation failure, rollback restores only the failed task's previous status, not an old snapshot of the whole list. This prevents a failure on task A from undoing an unrelated successful update to task B.
- Successful responses apply the server-returned task status.
- Background invalidation is deferred while another status mutation for the same project remains pending, avoiding a refetch that overwrites pending optimistic changes.
- The board provides actionable messages for expired sessions, permission failures, missing tasks, version conflicts, rate limits, server errors and uncertain network outcomes.
- Focused unit tests cover immutable updates, isolated rollback, missing task IDs and key error messages.

### Limitations and trade-offs

The UI currently disables all task-status selects while a status mutation is pending, preventing overlapping same-board status changes. The scoped rollback helper also handles distinct task updates safely, but it is **not** a complete solution for overlapping writes to the *same* task from separate clients or components. That requires backend version checks and conflict resolution.

A failed POST after connection loss can still have succeeded server-side. The UI warns users to refresh before resubmitting; durable idempotency must be implemented on a transactional backend before automatic POST retries can be enabled.

A 409 error message is supported by the frontend, but the current local repository does not yet emit version conflicts. Auth-related error messages likewise do not imply that authentication has been implemented.
