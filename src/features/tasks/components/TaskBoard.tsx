"use client";

import { useEffect, useMemo, useState } from "react";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  useCreateTask,
  useProjectTasks,
  useUpdateTaskStatus,
} from "../hooks/use-project-tasks";

import { useTaskPreferences } from "../stores/task-preferences.store";

import type { TaskStatus } from "../types/task.types";

type Filter = "all" | TaskStatus;

const statuses: TaskStatus[] = ["todo", "in_progress", "done"];

const labels: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

export function TaskBoard({ projectId }: { projectId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Local state: only this form needs the title.
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  // URL state: filters and search are shareable.
  const search = searchParams.get("search") ?? "";
  const rawStatus = searchParams.get("status");

  const status: Filter =
    rawStatus === "todo" || rawStatus === "in_progress" || rawStatus === "done"
      ? rawStatus
      : "all";

  const [searchInput, setSearchInput] = useState(search);

  // Server state.
  const tasksQuery = useProjectTasks(projectId);
  const createMutation = useCreateTask(projectId);
  const updateMutation = useUpdateTaskStatus(projectId);

  // Shared UI preference.
  const compactView = useTaskPreferences((state) => state.compactView);

  const setCompactView = useTaskPreferences((state) => state.setCompactView);

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    useTaskPreferences.persist.rehydrate();
    setHydrated(true);
  }, []);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  function updateUrl(key: "search" | "status", value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    const query = params.toString();

    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  // Debounce search to avoid URL updates on every keypress.
  useEffect(() => {
    if (searchInput === search) return;

    const timeout = setTimeout(() => {
      updateUrl("search", searchInput.trim());
    }, 350);

    return () => clearTimeout(timeout);
    // URL state is the source of truth for committed search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, search]);

  const tasks = tasksQuery.data ?? [];

  // Derived state: never store these counts separately.
  const completed = tasks.filter((task) => task.status === "done").length;

  const progress =
    tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  const filteredTasks = useMemo(() => {
    const normalized = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesStatus = status === "all" || task.status === status;

      const matchesSearch = task.title.toLowerCase().includes(normalized);

      return matchesStatus && matchesSearch;
    });
  }, [tasks, search, status]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmed = title.trim();

    if (!trimmed) {
      setError("Task title is required");
      return;
    }

    try {
      await createMutation.mutateAsync(trimmed);
      setTitle("");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to create task",
      );
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Enter task title"
          className="min-w-0 flex-1 rounded-lg border px-3 py-2"
          required
        />

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="rounded-lg bg-slate-900 px-5 py-2 text-white disabled:opacity-50"
        >
          {createMutation.isPending ? "Creating..." : "Add task"}
        </button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <section className="rounded-xl border p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">Project progress</h3>

          <span className="text-sm text-slate-600">
            {completed} / {tasks.length} completed
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-green-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-2 text-sm text-slate-500">{progress}% complete</p>
      </section>

      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="min-w-0 flex-1 rounded-lg border px-3 py-2"
          />

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={hydrated && compactView}
              onChange={(event) => setCompactView(event.target.checked)}
            />
            Compact view
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", ...statuses] as Filter[]).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => updateUrl("status", value)}
              aria-pressed={status === value}
              className={`rounded-lg border px-3 py-2 text-sm ${
                status === value
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-700"
              }`}
            >
              {value === "all" ? "All" : labels[value]}
            </button>
          ))}
        </div>
      </section>

      {tasksQuery.isPending ? (
        <p role="status">Loading tasks...</p>
      ) : tasksQuery.isError ? (
        <div role="alert" className="space-y-2">
          <p className="text-red-600">Unable to load tasks.</p>
          <button
            onClick={() => tasksQuery.refetch()}
            className="rounded border px-3 py-2"
          >
            Retry
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredTasks.map((task) => (
            <li
              key={task.id}
              className={`flex flex-col gap-3 rounded-xl border sm:flex-row sm:items-center sm:justify-between ${
                hydrated && compactView ? "p-2" : "p-4"
              }`}
            >
              <div className="min-w-0">
                <p className="break-words font-medium">{task.title}</p>

                <p className="text-xs text-slate-500">{labels[task.status]}</p>
              </div>

              <select
                aria-label={`Status for ${task.title}`}
                value={task.status}
                disabled={updateMutation.isPending}
                onChange={(event) => {
                  setError("");

                  updateMutation.mutate(
                    {
                      taskId: task.id,
                      status: event.target.value as TaskStatus,
                    },
                    {
                      onError: (error) => {
                        setError(error.message);
                      },
                    },
                  );
                }}
                className="rounded-lg border px-3 py-2 text-sm"
              >
                {statuses.map((value) => (
                  <option key={value} value={value}>
                    {labels[value]}
                  </option>
                ))}
              </select>
            </li>
          ))}

          {filteredTasks.length === 0 && (
            <li className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">
              {tasks.length === 0
                ? "No tasks yet. Create your first task."
                : "No tasks match your filters."}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
