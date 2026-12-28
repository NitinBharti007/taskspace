import type { Task } from "../types/task.types";
import type { TaskDto } from "./task.dto";
import { taskDtoSchema, taskListDtoSchema } from "./task.dto";

// Keep transport and domain types independent, even while their fields match.
export function toTaskDomain(value: unknown): Task {
  const dto = taskDtoSchema.parse(value);
  return {
    id: dto.id,
    projectId: dto.projectId,
    title: dto.title,
    status: dto.status,
    createdAt: dto.createdAt,
  };
}

export function toTaskDomains(value: unknown): Task[] {
  return taskListDtoSchema.parse(value).map(toTaskDomain);
}

export function toTaskDto(task: Task): TaskDto {
  return taskDtoSchema.parse(task);
}
