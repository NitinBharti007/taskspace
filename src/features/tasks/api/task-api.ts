import type { Task, TaskStatus } from "../types/task.types";
import { toTaskDomain, toTaskDomains } from "../models/task.mapper";

async function handleResponse(response: Response): Promise<unknown> {
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message = typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
      ? body.error : "Request failed";
    throw new Error(message);
  }
  return response.json() as Promise<unknown>;
}

export async function fetchTasks(projectId: string): Promise<Task[]> {
  const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}/tasks`, { cache: "no-store" });
  return toTaskDomains(await handleResponse(response));
}

export async function createTaskRequest(projectId: string, title: string): Promise<Task> {
  const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  return toTaskDomain(await handleResponse(response));
}

export async function updateTaskRequest(projectId: string, taskId: string, status: TaskStatus): Promise<Task> {
  const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return toTaskDomain(await handleResponse(response));
}
