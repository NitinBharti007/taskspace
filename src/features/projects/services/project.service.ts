import { ProjectRepository } from "../repositories/project.repository";
import type { Project } from "../types/project.types";
import type { CreateProjectInput } from "../types/create-project.types";

export async function getProjects(repository: ProjectRepository) {
  return repository.getAll();
}

export async function createProject(
  repository: ProjectRepository,
  input: CreateProjectInput,
): Promise<Project> {
  const name = input.name.trim();

  if (!name) {
    throw new Error("Project name is required");
  }

  const project: Project = {
    id: crypto.randomUUID(),
    name,
    description: input.description.trim(),
    status: "active",
    createdAt: new Date().toISOString(),
  };

  return repository.create(project);
}
