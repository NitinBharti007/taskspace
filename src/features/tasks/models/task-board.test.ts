import { describe, expect, it } from "vitest";
import { filterTasks, getTaskProgress, parseTaskFilter } from "./task-board";
import { createTaskSchema } from "../schemas/create-task.schema";
import type { Task } from "../types/task.types";

const tasks: Task[] = [
  { id: "a", projectId: "p", title: "Design UI", status: "todo", createdAt: "2026-01-01" },
  { id: "b", projectId: "p", title: "Review UI", status: "done", createdAt: "2026-01-01" },
  { id: "c", projectId: "p", title: "Write tests", status: "in_progress", createdAt: "2026-01-01" },
];

describe("task board presentation", () => {
  it("combines status and case-insensitive trimmed search, without changing the input", () => {
    expect(filterTasks(tasks, "done", " UI ").map((task) => task.id)).toEqual(["b"]);
    expect(filterTasks(tasks, "all", "ui").map((task) => task.id)).toEqual(["a", "b"]);
    expect(tasks).toHaveLength(3);
  });

  it("falls back to all tasks for unknown or absent URL filters", () => {
    expect(parseTaskFilter("unknown")).toBe("all");
    expect(parseTaskFilter(null)).toBe("all");
    expect(parseTaskFilter("in_progress")).toBe("in_progress");
  });

  it("returns a view model and detects no results", () => {
    expect(filterTasks(tasks, "done", "")[0]).toMatchObject({ statusLabel: "Done", isCompleted: true });
    expect(filterTasks(tasks, "all", "missing")).toEqual([]);
  });

  it("computes progress from the full collection, including empty projects", () => {
    expect(getTaskProgress(tasks)).toEqual({ completed: 1, total: 3, percent: 33 });
    expect(getTaskProgress([])).toEqual({ completed: 0, total: 0, percent: 0 });
    expect(getTaskProgress([tasks[1]])).toEqual({ completed: 1, total: 1, percent: 100 });
  });
});

describe("shared task form validation", () => {
  it("rejects empty and whitespace-only titles", () => {
    expect(createTaskSchema.safeParse({ projectId: "p", title: "" }).success).toBe(false);
    expect(createTaskSchema.safeParse({ projectId: "p", title: "   " }).success).toBe(false);
  });

  it("trims valid titles without inventing a new client-only policy", () => {
    expect(createTaskSchema.parse({ projectId: "p", title: "  New task  " })).toEqual({
      projectId: "p", title: "New task",
    });
  });
});
