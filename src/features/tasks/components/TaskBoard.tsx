"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCreateTask, useProjectTasks, useUpdateTaskStatus } from "../hooks/use-project-tasks";
import { useTaskPreferences } from "../stores/task-preferences.store";
import type { TaskStatus } from "../types/task.types";
import { toTaskViewModel } from "../models/task.viewmodel";
import { taskMutationErrorMessage } from "../models/task-mutation";

type Filter = "all" | TaskStatus;
const statuses: TaskStatus[] = ["todo", "in_progress", "done"];
const labels: Record<TaskStatus, string> = { todo: "To do", in_progress: "In progress", done: "Done" };

export function TaskBoard({ projectId }: { projectId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const rawStatus = searchParams.get("status");
  const status: Filter = rawStatus === "todo" || rawStatus === "in_progress" || rawStatus === "done" ? rawStatus : "all";

  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState(search);
  const [hydrated, setHydrated] = useState(false);
  const tasksQuery = useProjectTasks(projectId);
  const createMutation = useCreateTask(projectId);
  const updateMutation = useUpdateTaskStatus(projectId);
  const compactView = useTaskPreferences((state) => state.compactView);
  const setCompactView = useTaskPreferences((state) => state.setCompactView);

  useEffect(() => {
    void useTaskPreferences.persist.rehydrate().then(() => setHydrated(true));
  }, []);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Debounce only the search field; status filters remain immediately responsive.
  useEffect(() => {
    if (searchInput.trim() === search) return;
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      if (searchInput.trim()) params.set("search", searchInput.trim());
      else params.delete("search");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }, 350);
    return () => clearTimeout(timeout);
  }, [searchInput, search, pathname, router]);

  function changeStatusFilter(value: Filter) {
    const params = new URLSearchParams(window.location.search);
    if (value === "all") params.delete("status");
    else params.set("status", value);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  const tasks = tasksQuery.data ?? [];
  const completed = tasks.filter((task) => task.status === "done").length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const filteredTasks = useMemo(() => tasks.filter((task) =>
    (status === "all" || task.status === status) &&
    task.title.toLowerCase().includes(search.trim().toLowerCase())
  ).map(toTaskViewModel), [tasks, status, search]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!title.trim()) { setError("Task title is required"); return; }
    try { await createMutation.mutateAsync(title.trim()); setTitle(""); }
    catch (cause) { setError(taskMutationErrorMessage(cause, "create")); }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="flex flex-col gap-3 sm:flex-row">
        <input aria-label="New task title" className="field-input flex-1" placeholder="What needs to be done?" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <button className="button-primary" type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? "Adding..." : "Add task"}</button>
      </form>
      {error && <p role="alert" className="form-error">{error}</p>}
      <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Project progress</h3>
          <span className="text-sm text-slate-500">{completed} of {tasks.length} completed</span>
        </div>
        <div className="progress-track" role="progressbar" aria-label="Project completion" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs text-slate-500">{progress}% complete</p>
      </section>
      <div className="task-toolbar">
        <input className="field-input max-w-sm" aria-label="Search tasks" placeholder="Search tasks..." value={searchInput} onChange={(event) => setSearchInput(event.target.value)} />
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={hydrated && compactView} disabled={!hydrated} onChange={(event) => setCompactView(event.target.checked)} />
          Compact view
        </label>
      </div>
      <div className="task-filters" role="group" aria-label="Filter tasks by status">
        {(["all", ...statuses] as Filter[]).map((value) => (
          <button className="task-filter" type="button" key={value} aria-pressed={status === value} onClick={() => changeStatusFilter(value)}>
            {value === "all" ? "All tasks" : labels[value]}
          </button>
        ))}
      </div>
      {tasksQuery.isPending ? (
        <p role="status" className="empty-state">Loading tasks...</p>
      ) : tasksQuery.isError ? (
        <div className="empty-state" role="alert">
          <strong>Unable to load tasks</strong>
          <p>Check your connection and try again.</p>
          <button type="button" className="button-secondary mt-3" onClick={() => void tasksQuery.refetch()}>Retry</button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          <strong>{tasks.length === 0 ? "No tasks yet" : "No matching tasks"}</strong>
          <p>{tasks.length === 0 ? "Add your first task above." : "Try a different search or status filter."}</p>
        </div>
      ) : (
        <ul className="task-list">
          {filteredTasks.map((task) => (
            <li key={task.id} className={`task-item ${hydrated && compactView ? "compact" : ""}`}>
              <div className="min-w-0">
                <p className="task-title">{task.title}</p>
                <p className="task-meta">{task.statusLabel}</p>
              </div>
              <select className="task-status" aria-label={`Status for ${task.title}`} value={task.status} disabled={updateMutation.isPending}
                onChange={(event) => {
                  setError("");
                  updateMutation.mutate({ taskId: task.id, status: event.target.value as TaskStatus }, {
                    onError: (cause) => setError(taskMutationErrorMessage(cause, "update")),
                  });
                }}>
                {statuses.map((value) => <option key={value} value={value}>{labels[value]}</option>)}
              </select>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
