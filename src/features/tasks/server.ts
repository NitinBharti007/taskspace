import "server-only";

import { InMemoryTaskRepository } from "./repositories/in-memory-task.repository";
import { InMemoryProjectRepository } from "../projects/repositories/in-memory-project.repository";
import {
  createTask,
  getTasksByProject,
  type CreateTaskInput,
  type ProjectLookup,
} from "./services/task.service";

const taskRepository = new InMemoryTaskRepository();
const projectRepository = new InMemoryProjectRepository();

const projectLookup: ProjectLookup = {
  async exists(projectId) {
    const project = await projectRepository.getById(projectId);
    return project !== null;
  },
};

export async function getProjectTasks(projectId: string) {
  return getTasksByProject(taskRepository, projectId);
}

export async function createNewTask(input: CreateTaskInput) {
  return createTask(taskRepository, projectLookup, input);
}
