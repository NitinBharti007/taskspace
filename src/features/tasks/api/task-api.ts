import type { Task, TaskStatus } from "../types/task.types";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);

    const message =
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
        ? body.error
        : "Request failed";

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export async function fetchTasks(projectId: string): Promise<Task[]> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks`,
    { cache: "no-store" },
  );

  return handleResponse<Task[]>(response);
}

export async function createTaskRequest(
  projectId: string,
  title: string,
): Promise<Task> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    },
  );

  return handleResponse<Task>(response);
}

export async function updateTaskRequest(
  projectId: string,
  taskId: string,
  status: TaskStatus,
): Promise<Task> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    },
  );

  return handleResponse<Task>(response);
}
