import "server-only";

import { LocalProjectRepository } from "./repositories/local-project.repository";
import { createProject, getProjects } from "./services/project.service";
import type { CreateProjectInput } from "./types/create-project.types";

const repository = new LocalProjectRepository();

export async function getProjectList() {
  return getProjects(repository);
}

export async function createNewProject(input: CreateProjectInput) {
  return createProject(repository, input);
}

export async function getProjectById(id: string) {
  return repository.getById(id);
}
