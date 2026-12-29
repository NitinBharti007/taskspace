"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTaskRequest, fetchTasks, TaskApiError, updateTaskRequest } from "../api/task-api";
import { mergeTaskPages } from "../models/task.collection";
import { patchTaskStatus, restoreTaskStatus } from "../models/task-mutation";
import type { Task, TaskStatus } from "../types/task.types";

export const taskKeys = { byProject: (projectId: string) => ["tasks", projectId] as const };
const updateMutationKey = (projectId: string) => ["task-status-update", projectId] as const;

export function shouldRetryTaskRead(failureCount: number, error: Error): boolean {
  if (failureCount >= 2) return false;
  if (error instanceof TaskApiError) {
    return [429, 502, 503, 504].includes(error.status);
  }
  return error instanceof TypeError;
}

export function useProjectTasks(projectId: string) {
  return useQuery({
    queryKey: taskKeys.byProject(projectId),
    queryFn: async ({ signal }) => mergeTaskPages([], await fetchTasks(projectId, signal)),
    enabled: Boolean(projectId),
    staleTime: 30_000,
    gcTime: 300_000,
    retry: shouldRetryTaskRead,
  });
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (title: string) => createTaskRequest(projectId, title),
    // No automatic POST retry without backend-enforced idempotency.
    retry: false,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: taskKeys.byProject(projectId) });
    },
  });
}

type UpdateInput = { taskId: string; status: TaskStatus };
export function useUpdateTaskStatus(projectId: string) {
  const queryClient = useQueryClient();
  const queryKey = taskKeys.byProject(projectId);
  return useMutation({
    mutationKey: updateMutationKey(projectId),
    mutationFn: ({ taskId, status }: UpdateInput) => updateTaskRequest(projectId, taskId, status),
    retry: false,
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey });
      const previousTask = queryClient.getQueryData<Task[]>(queryKey)?.find((task) => task.id === taskId);
      queryClient.setQueryData<Task[]>(queryKey, (tasks) => patchTaskStatus(tasks, taskId, status));
      return { previousTask };
    },
    onSuccess: (updatedTask) => {
      // Use the server's authoritative status, not the optimistic assumption.
      queryClient.setQueryData<Task[]>(queryKey, (tasks) =>
        patchTaskStatus(tasks, updatedTask.id, updatedTask.status),
      );
    },
    onError: (_error, _variables, context) => {
      // Roll back only the failed task: other successful optimistic changes survive.
      queryClient.setQueryData<Task[]>(queryKey, (tasks) =>
        restoreTaskStatus(tasks, context?.previousTask),
      );
    },
    onSettled: async () => {
      // Do not refetch over another still-pending optimistic status mutation.
      if (queryClient.isMutating({ mutationKey: updateMutationKey(projectId) }) === 1) {
        await queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}
