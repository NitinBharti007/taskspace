import { describe, expect, it, vi } from "vitest";
import { createTask } from "./task.service";
import type { TaskRepository } from "../repositories/task.repository";

describe("createTask", () => {
  const createRepository = (): TaskRepository => ({
    getByProjectId: vi.fn().mockResolvedValue([]),
    getById: vi.fn().mockResolvedValue(null),
    create: vi.fn(async (task) => task),
    updateStatus: vi.fn().mockResolvedValue(null),
  });

  it("rejects an empty task title", async () => {
    const repository = createRepository();
    const projectLookup = {
      exists: vi.fn().mockResolvedValue(true),
    };

    await expect(
      createTask(repository, projectLookup, {
        projectId: "project-1",
        title: "   ",
      }),
    ).rejects.toThrow("Task title is required");

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rejects a task for a missing project", async () => {
    const repository = createRepository();
    const projectLookup = {
      exists: vi.fn().mockResolvedValue(false),
    };

    await expect(
      createTask(repository, projectLookup, {
        projectId: "missing-project",
        title: "Write tests",
      }),
    ).rejects.toThrow("Project not found");

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("creates a task with default status", async () => {
    const repository = createRepository();
    const projectLookup = {
      exists: vi.fn().mockResolvedValue(true),
    };

    const task = await createTask(repository, projectLookup, {
      projectId: "project-1",
      title: "  Write tests  ",
    });

    expect(task.title).toBe("Write tests");
    expect(task.status).toBe("todo");
    expect(task.projectId).toBe("project-1");
    expect(repository.create).toHaveBeenCalledOnce();
  });
});
