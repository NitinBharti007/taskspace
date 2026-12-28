"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createTaskRequest,
  fetchTasks,
  updateTaskRequest,
} from "../api/task-api";

import type { Task, TaskStatus } from "../types/task.types";

export const taskKeys = {
  byProject: (projectId: string) => ["tasks", projectId] as const,
};

export function useProjectTasks(projectId: string) {
  return useQuery({
    queryKey: taskKeys.byProject(projectId),
    queryFn: () => fetchTasks(projectId),
  });
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (title: string) => createTaskRequest(projectId, title),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: taskKeys.byProject(projectId),
      });
    },
  });
}

type UpdateInput = {
  taskId: string;
  status: TaskStatus;
};

export function useUpdateTaskStatus(projectId: string) {
  const queryClient = useQueryClient();
  const queryKey = taskKeys.byProject(projectId);

  return useMutation({
    mutationFn: ({ taskId, status }: UpdateInput) =>
      updateTaskRequest(projectId, taskId, status),

    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({
        queryKey,
      });

      const previousTasks = queryClient.getQueryData<Task[]>(queryKey);

      queryClient.setQueryData<Task[]>(queryKey, (oldTasks) =>
        oldTasks?.map((task) =>
          task.id === taskId ? { ...task, status } : task,
        ),
      );

      return { previousTasks };
    },

    onError: (_error, _variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(queryKey, context.previousTasks);
      }
    },

    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey,
      });
    },
  });
}
