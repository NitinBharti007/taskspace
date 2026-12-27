# Projects Feature Architecture

## Responsibility

The Projects feature owns project creation, listing,
validation and project-related business rules.

## Layers

### UI
- ProjectList
- CreateProjectForm

### Server Boundary
- createProjectAction
- getProjectList
- createNewProject

### Application Service
- getProjects
- createProject

### Repository Contract
- ProjectRepository

### Repository Adapter
- InMemoryProjectRepository

## Dependency Rules

1. UI must not directly access repositories.
2. Application services depend on repository interfaces.
3. Server-only modules must not enter client bundles.
4. Routes compose features using public entry points.

## Current Limitations

- Projects are stored in server memory.
- Data is not durable across server restarts.
- Authentication and authorization are not implemented.