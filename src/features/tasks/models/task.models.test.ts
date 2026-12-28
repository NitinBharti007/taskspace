import { describe, expect, it } from "vitest";
import { toTaskDomain, toTaskDomains } from "./task.mapper";
import { mergeTaskPages, mergeVersionedTasks, normalizeTasks, selectTasks } from "./task.collection";
import { toTaskViewModel } from "./task.viewmodel";
import type { Task } from "../types/task.types";

const first: Task = {
  id: "task-1", projectId: "project-1", title: "Plan", status: "todo",
  createdAt: "2026-12-28T00:00:00.000Z",
};

describe("task data modeling", () => {
  it("validates and maps an API task", () => {
    expect(toTaskDomain(first)).toEqual(first);
    expect(toTaskDomains([first])).toEqual([first]);
  });
  it("rejects invalid server data", () => {
    expect(() => toTaskDomain({ ...first, status: "unknown" })).toThrow();
    expect(() => toTaskDomains([{ ...first, createdAt: "not-a-date" }])).toThrow();
  });
  it("creates display-specific fields without mutating the task", () => {
    expect(toTaskViewModel(first)).toMatchObject({ statusLabel: "To do", isCompleted: false });
    expect(first).not.toHaveProperty("statusLabel");
  });
  it("normalizes overlapping task pages by ID", () => {
    const second = { ...first, title: "Updated" };
    const collection = normalizeTasks([first, second]);
    expect(collection.ids).toEqual(["task-1"]);
    expect(selectTasks(collection)).toEqual([second]);
    expect(mergeTaskPages([first], [second])).toEqual([second]);
  });
  it("rejects older versioned records", () => {
    const newer = { task: { ...first, title: "New" }, version: 3 };
    const older = { task: { ...first, title: "Old" }, version: 2 };
    expect(mergeVersionedTasks([newer], [older])).toEqual([newer]);
  });
});
