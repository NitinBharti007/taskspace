import { TaskApiError } from "../api/task-api";
import type { Task, TaskStatus } from "../types/task.types";

/** Replace only the matching entity; preserve every unrelated task. */
export function patchTaskStatus(
  tasks: readonly Task[] | undefined,
  taskId: string,
  status: TaskStatus,
): Task[] | undefined {
  return tasks?.map((task) =>
    task.id === taskId ? { ...task, status } : task,
  );
}

/** Restore only the failed task, not a stale snapshot of the entire list. */
export function restoreTaskStatus(
  tasks: readonly Task[] | undefined,
  previousTask: Task | undefined,
): Task[] | undefined {
  if (!previousTask) return tasks ? [...tasks] : undefined;
  return patchTaskStatus(tasks, previousTask.id, previousTask.status);
}

export function taskMutationErrorMessage(
  error: unknown,
  operation: "create" | "update",
): string {
  if (error instanceof TaskApiError) {
    if (error.status === 401) return "Your session has expired. Please sign in again.";
    if (error.status === 403) return "You do not have permission to change this task.";
    if (error.status === 404) return "This task or project no longer exists. Refresh and try again.";
    if (error.status === 409) return "This task changed elsewhere. Refresh to see the latest version.";
    if (error.status === 429) return "Too many requests. Wait a moment before trying again.";
    if (error.status >= 500) return "The server is unavailable. Check the latest task state before retrying.";
    return error.message;
  }
  if (error instanceof TypeError) {
    return operation === "create"
      ? "Connection lost. The task may have been created; refresh before submitting again."
      : "Connection lost. The change may have been saved; refresh to confirm its status.";
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
