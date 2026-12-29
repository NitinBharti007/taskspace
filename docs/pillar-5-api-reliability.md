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
