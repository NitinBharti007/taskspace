import type { Task, TaskStatus } from "../types/task.types";
import { toTaskViewModel } from "./task.viewmodel";

export type TaskFilter = "all" | TaskStatus;
export const taskStatuses = ["todo", "in_progress", "done"] as const satisfies readonly TaskStatus[];

export function parseTaskFilter(value: string | null): TaskFilter {
  return value === "todo" || value === "in_progress" || value === "done" ? value : "all";
}

export function filterTasks(tasks: readonly Task[], status: TaskFilter, search: string) {
  const term = search.trim().toLowerCase();
  return tasks.filter((task) =>
    (status === "all" || task.status === status) && task.title.toLowerCase().includes(term),
  ).map(toTaskViewModel);
}

export function getTaskProgress(tasks: readonly Task[]) {
  const completed = tasks.filter((task) => task.status === "done").length;
  return { completed, total: tasks.length, percent: tasks.length ? Math.round(completed / tasks.length * 100) : 0 };
}
