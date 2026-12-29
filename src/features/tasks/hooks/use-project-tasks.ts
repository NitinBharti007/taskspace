"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTaskRequest, fetchTasks, TaskApiError, updateTaskRequest } from "../api/task-api";
import { mergeTaskPages } from "../models/task.collection";
import type { Task, TaskStatus } from "../types/task.types";

export const taskKeys = { byProject: (projectId: string) => ["tasks", projectId] as const };

export function shouldRetryTaskRead(failureCount: number, error: Error): boolean {
  if (failureCount >= 2) return false;
  if (error instanceof TaskApiError) {
    return [429, 502, 503, 504].includes(error.status);
  }
  // fetch() network errors generally reject with TypeError. Never retry cancellations.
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
    // Creating tasks is not safe to retry until the backend supports durable idempotency.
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
    mutationFn: ({ taskId, status }: UpdateInput) => updateTaskRequest(projectId, taskId, status),
    retry: false,
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey });
      const previousTasks = queryClient.getQueryData<Task[]>(queryKey);
      queryClient.setQueryData<Task[]>(queryKey, (oldTasks) =>
        oldTasks?.map((task) => task.id === taskId ? { ...task, status } : task),
      );
      return { previousTasks };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousTasks) queryClient.setQueryData(queryKey, context.previousTasks);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey });
    },
  });
}
