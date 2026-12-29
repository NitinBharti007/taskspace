import { describe, expect, it } from "vitest";
import { TaskApiError } from "../api/task-api";
import type { Task } from "../types/task.types";
import { patchTaskStatus, restoreTaskStatus, taskMutationErrorMessage } from "./task-mutation";

const original: Task[] = [
  { id: "a", projectId: "p", title: "First", status: "todo", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "b", projectId: "p", title: "Second", status: "todo", createdAt: "2026-01-01T00:00:00.000Z" },
];

describe("optimistic task status consistency", () => {
  it("updates only the targeted task without mutating the original list", () => {
    const next = patchTaskStatus(original, "a", "done");
    expect(next?.map((task) => task.status)).toEqual(["done", "todo"]);
    expect(original[0].status).toBe("todo");
    expect(next?.[1]).toBe(original[1]);
  });

  it("rolls back only the failed task while preserving another successful update", () => {
    const firstPending = patchTaskStatus(original, "a", "done");
    const secondSucceeded = patchTaskStatus(firstPending, "b", "in_progress");
    const rolledBack = restoreTaskStatus(secondSucceeded, original[0]);
    expect(rolledBack?.map((task) => task.status)).toEqual(["todo", "in_progress"]);
  });

  it("does not create an entry if the task is absent", () => {
    expect(patchTaskStatus(original, "missing", "done")).toEqual(original);
  });
});

describe("task mutation error messages", () => {
  it("explains permission failures", () => {
    expect(taskMutationErrorMessage(new TaskApiError("Forbidden", 403), "update"))
      .toMatch(/permission/);
  });

  it("explains version conflicts", () => {
    expect(taskMutationErrorMessage(new TaskApiError("Conflict", 409), "update"))
      .toMatch(/changed elsewhere/);
  });

  it("warns about ambiguous POST outcomes after network failures", () => {
    expect(taskMutationErrorMessage(new TypeError("Failed to fetch"), "create"))
      .toMatch(/may have been created/);
  });

  it("preserves useful validation messages", () => {
    expect(taskMutationErrorMessage(new TaskApiError("Title is required", 400), "create"))
      .toBe("Title is required");
  });
});
