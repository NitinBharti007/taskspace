import type { Project } from "../types/project.types";
import type { ProjectRow } from "./project-row.types";

export function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function toProjectRow(project: Project): ProjectRow {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    status: project.status,
    created_at: project.createdAt,
  };
}
