"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Feedback } from "@/components/ui/Feedback";
import { useProjectTasks, useUpdateTaskStatus } from "../hooks/use-project-tasks";
import { useTaskFilters } from "../hooks/use-task-filters";
import { useTaskPreferences } from "../stores/task-preferences.store";
import type { Task, TaskStatus } from "../types/task.types";
import { filterTasks, getTaskProgress } from "../models/task-board";
import { taskMutationErrorMessage } from "../models/task-mutation";
import { CreateTaskForm } from "./CreateTaskForm";
import { TaskProgress } from "./TaskProgress";
import { TaskToolbar } from "./TaskToolbar";
import { TaskList } from "./TaskList";

const emptyTasks: Task[] = [];

export function TaskBoard({ projectId }: { projectId: string }) {
  const filters = useTaskFilters();
  const [hydrated, setHydrated] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const tasksQuery = useProjectTasks(projectId);
  const updateMutation = useUpdateTaskStatus(projectId);
  const previousStatusControl = useRef<HTMLSelectElement | null>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const compactView = useTaskPreferences((state) => state.compactView);
  const setCompactView = useTaskPreferences((state) => state.setCompactView);

  useEffect(() => {
    void Promise.resolve(useTaskPreferences.persist.rehydrate()).then(() => setHydrated(true), () => setHydrated(true));
  }, []);

  const tasks = tasksQuery.data ?? emptyTasks;
  const progress = getTaskProgress(tasks);
  const filteredTasks = useMemo(() => filterTasks(tasks, filters.status, filters.search),
    [tasks, filters.status, filters.search]);

  useEffect(() => {
    if (updateMutation.isPending || !previousStatusControl.current) return;
    const control = previousStatusControl.current;
    previousStatusControl.current = null;
    // A native disabled select can lose focus; a filtered task can also disappear.
    if (document.activeElement === document.body) {
      if (control.isConnected) control.focus();
      else resultsRef.current?.focus();
    }
  }, [updateMutation.isPending]);

  function changeTaskStatus(taskId: string, status: TaskStatus) {
    if (updateMutation.isPending) return;
    previousStatusControl.current = document.activeElement instanceof HTMLSelectElement
      ? document.activeElement : null;
    setUpdateError("");
    updateMutation.mutate({ taskId, status }, {
      onError: (cause) => setUpdateError(taskMutationErrorMessage(cause, "update")),
    });
  }

  return (
    <div className="space-y-6">
      <CreateTaskForm key={projectId} projectId={projectId} />
      <TaskProgress {...progress} />
      <TaskToolbar search={filters.searchInput} onSearchChange={filters.setSearchInput}
        status={filters.status} onStatusChange={filters.changeStatusFilter}
        compact={hydrated && compactView} preferencesReady={hydrated} onCompactChange={setCompactView} />
      {updateError && <Feedback kind="error">{updateError}</Feedback>}
      <p role="status" className="sr-only">
        {updateMutation.isPending ? "Updating task status..." : tasksQuery.isSuccess ? `${filteredTasks.length} tasks shown.` : ""}
      </p>
      <section ref={resultsRef} tabIndex={-1} aria-label="Task results">
        {tasksQuery.isPending ? (
          <p role="status" className="empty-state">Loading tasks...</p>
        ) : tasksQuery.isError ? (
          <EmptyState title="Unable to load tasks">
            <p role="alert">Check your connection and try again.</p>
            <Button variant="secondary" className="mt-3" disabled={tasksQuery.isFetching}
              onClick={() => void tasksQuery.refetch()}>Retry</Button>
          </EmptyState>
        ) : filteredTasks.length === 0 ? (
          <EmptyState title={tasks.length === 0 ? "No tasks yet" : "No matching tasks"}
            description={tasks.length === 0 ? "Add your first task above." : "Try a different search or status filter."} />
        ) : (
          <TaskList tasks={filteredTasks} compact={hydrated && compactView}
            updating={updateMutation.isPending} onStatusChange={changeTaskStatus} />
        )}
      </section>
    </div>
  );
}
