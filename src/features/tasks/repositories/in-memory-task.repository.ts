import type { Task, TaskStatus } from "../types/task.types";

import type { TaskRepository } from "./task.repository";

const tasks: Task[] = [];

export class InMemoryTaskRepository implements TaskRepository {
  async getByProjectId(projectId: string): Promise<Task[]> {
    return tasks
      .filter((task) => task.projectId === projectId)
      .map((task) => ({ ...task }));
  }

  async getById(id: string): Promise<Task | null> {
    const task = tasks.find((item) => item.id === id);

    return task ? { ...task } : null;
  }

  async create(task: Task): Promise<Task> {
    tasks.push({ ...task });
    return { ...task };
  }

  async updateStatus(id: string, status: TaskStatus): Promise<Task | null> {
    const task = tasks.find((item) => item.id === id);

    if (!task) return null;

    task.status = status;
    return { ...task };
  }
}
