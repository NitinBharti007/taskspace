import "server-only";

import { getProjectById } from "../projects/server";

import { LocalTaskRepository } from "./repositories/local-task.repository";

import {
  createTask,
  getTasksByProject,
  type CreateTaskInput,
  type ProjectLookup,
} from "./services/task.service";

import type { TaskStatus } from "./types/task.types";

const taskRepository = new LocalTaskRepository();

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

export async function updateTaskStatus(
  projectId: string,
  taskId: string,
  status: TaskStatus,
) {
  const task = await taskRepository.getById(taskId);

  if (!task || task.projectId !== projectId) {
    throw new Error("Task not found");
  }

  return taskRepository.updateStatus(taskId, status);
}
