import type { Task } from "../types/task.types";
import type { TaskRepository } from "../repositories/task.repository";

export interface CreateTaskInput {
  projectId: string;
  title: string;
}

export interface ProjectLookup {
  exists(projectId: string): Promise<boolean>;
}

export async function getTasksByProject(
  repository: TaskRepository,
  projectId: string,
): Promise<Task[]> {
  return repository.getByProjectId(projectId);
}

export async function createTask(
  repository: TaskRepository,
  projectLookup: ProjectLookup,
  input: CreateTaskInput,
): Promise<Task> {
  const title = input.title.trim();

  if (!title) {
    throw new Error("Task title is required");
  }

  const projectExists = await projectLookup.exists(input.projectId);

  if (!projectExists) {
    throw new Error("Project not found");
  }

  const task: Task = {
    id: crypto.randomUUID(),
    projectId: input.projectId,
    title,
    status: "todo",
    createdAt: new Date().toISOString(),
  };

  return repository.create(task);
}
