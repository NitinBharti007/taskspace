import type { Task, TaskStatus } from "../types/task.types";

export const statusLabels: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

export interface TaskViewModel {
  id: string;
  title: string;
  status: TaskStatus;
  statusLabel: string;
  isCompleted: boolean;
}

export function toTaskViewModel(task: Task): TaskViewModel {
  return {
    id: task.id,
    title: task.title,
    status: task.status,
    statusLabel: statusLabels[task.status],
    isCompleted: task.status === "done",
  };
}
