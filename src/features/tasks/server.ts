import "server-only";

import { getProjectById } from "../projects/server";
import { InMemoryTaskRepository } from "./repositories/in-memory-task.repository";
import {
  createTask,
  getTasksByProject,
  type CreateTaskInput,
  type ProjectLookup,
} from "./services/task.service";

const taskRepository = new InMemoryTaskRepository();

const projectLookup: ProjectLookup = {
  async exists(projectId) {
    return (await getProjectById(projectId)) !== null;
  },
};

export async function getProjectTasks(projectId: string) {
  return getTasksByProject(taskRepository, projectId);
}

export async function createNewTask(input: CreateTaskInput) {
  return createTask(taskRepository, projectLookup, input);
}
