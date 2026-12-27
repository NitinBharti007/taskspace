import { readLocalData, updateLocalData } from "../../../lib/local-data-store";
import type { Task } from "../types/task.types";
import type { TaskRepository } from "./task.repository";

export class LocalTaskRepository implements TaskRepository {
  async getByProjectId(projectId: string): Promise<Task[]> {
    return (await readLocalData()).tasks
      .filter((task) => task.projectId === projectId)
      .map((task) => ({ ...task }));
  }

  async getById(id: string): Promise<Task | null> {
    const task = (await readLocalData()).tasks.find((item) => item.id === id);
    return task ? { ...task } : null;
  }

  async create(task: Task): Promise<Task> {
    return updateLocalData((data) => {
      data.tasks.push({ ...task });
      return { ...task };
    });
  }
}
