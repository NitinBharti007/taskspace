# Pillar 6 — Component architecture and UI engineering

## Audit

The active project page rendered a single TaskBoard component. It managed the task query, both mutations, draft input, error messages, URL filters, debouncing, persisted preferences, progress, and individual task rows. Older CreateTaskForm and TaskList implementations were exported but unused by any route.

This change separates responsibilities without introducing a new state store, component library, API endpoint or task feature.

## Component boundaries

- TaskBoard coordinates the project query, status mutation, view preferences and result states.
- CreateTaskForm owns its draft, validation, create mutation, and feedback. It uses the same task schema as the API and preserves the draft when a request fails.
- TaskToolbar receives values and callbacks rather than knowing about Next.js navigation or Zustand.
- useTaskFilters owns URL synchronization and keeps the 350 ms search debounce. Status filters remain immediate.
- TaskProgress displays whole-project statistics. Filtering does not change progress.
- TaskList receives view models and an update callback rather than fetching or mutating data directly.
- Button, TextField, Feedback and EmptyState are shared between the task and project features. They do not know domain concepts. Native inputs, buttons and select controls retain browser semantics.

The old server-action task form and static list were not used by the application routes. The new components replace them internally, and the unused task server action is removed. The task feature's public UI entry point is TaskBoard. Project creation still uses its existing server action. Task creation still uses TanStack Query and the existing POST endpoint; status changes still use the scoped optimistic rollback and PATCH endpoint from Pillar 5.

## Form and accessibility behavior

- Visible labels are linked to inputs; field errors are linked with aria-describedby and aria-invalid.
- Whitespace-only task titles are rejected before a request. Pending creation makes the draft read-only and prevents duplicate submissions.
- Failed requests retain the task draft and display actionable API errors. Successful creation clears the draft, announces success and restores input focus when appropriate.
- Creation and status errors are independent. Project form values remain controlled so a failed server action does not discard the draft.
- Filters communicate selection with aria-pressed; status controls remain native selects. Results and mutation feedback are announced using status or alert semantics.
- A status mutation restores focus to the prior select when it remains connected, or to the results region when filtering removes it, if focus was lost to the document body.
- Focus outlines and control hit areas are improved using existing CSS tokens.

## Verification

Existing CI runs typecheck, ESLint, Vitest and the production build. New tests cover filter normalization, combined search and status filtering, project progress, task schema validation and server-rendered accessibility attributes in shared primitives.

Manual browser regression checklist:

1. Open a project; check loading, empty and populated views.
2. Submit an empty title and a whitespace-only title using Enter. Check focus, error announcement and no network mutation.
3. Create a task; verify the draft clears only on success. Simulate a failed POST; verify the draft remains and the error is actionable.
4. Change status with the keyboard and confirm progress, rollback on failed PATCH, and focus recovery when filtering removes the row.
5. Search and filter together, reload and confirm the URL state. Toggle compact mode and check persistence.
6. Create a project, including a failed submission, and confirm existing navigation.
7. Check desktop/mobile layouts, keyboard-only operation and screen-reader announcements.

Automated static markup tests are not substitutes for browser interaction and assistive technology testing. No dialog or menu is introduced solely for this exercise: the current inline form and native select are sufficient.
