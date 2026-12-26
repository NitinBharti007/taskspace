import { describe, expect, it, vi } from "vitest";

import type { ProjectRepository } from "../repositories/project.repository";
import { createProject } from "./project.service";

describe("createProject", () => {
  it("rejects an empty project name", async () => {
    const repository: ProjectRepository = {
      getAll: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
    };

    await expect(
      createProject(repository, {
        name: "   ",
        description: "Test",
      }),
    ).rejects.toThrow("Project name is required");

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("creates a project with normalized input", async () => {
    const repository: ProjectRepository = {
      getAll: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(async (project) => project),
    };

    const result = await createProject(repository, {
      name: "  Frontend Mastery  ",
      description: "  Learning architecture  ",
    });

    expect(result.name).toBe("Frontend Mastery");
    expect(result.description).toBe("Learning architecture");
    expect(result.status).toBe("active");
    expect(result.id).toBeTruthy();

    expect(repository.create).toHaveBeenCalledOnce();
  });
});
