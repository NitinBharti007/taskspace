import "server-only";

import { InMemoryProjectRepository } from "./repositories/in-memory-project.repository";
import { createProject, getProjects } from "./services/project.service";
import { CreateProjectInput } from "./types/create-project.types";

const repository = new InMemoryProjectRepository();

export async function getProjectList() {
  return getProjects(repository);
}

export async function createNewProject(input: CreateProjectInput) {
  return createProject(repository, input);
}

export async function getProjectById(id: string) {
  return projectRepository.getById(id);
}
