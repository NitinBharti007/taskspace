import type { Task, TaskStatus } from "../types/task.types";

export interface TaskRepository {
  getByProjectId(projectId: string): Promise<Task[]>;
  getById(id: string): Promise<Task | null>;
  create(task: Task): Promise<Task>;

  updateStatus(id: string, status: TaskStatus): Promise<Task | null>;
}
