import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchTasks, TaskApiError } from "./task-api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("task API reliability", () => {
  it("forwards AbortSignal to fetch", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchTasks("project 1", controller.signal)).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/projects/project%201/tasks",
      { cache: "no-store", signal: controller.signal },
    );
  });

  it("preserves HTTP status for retry and UX decisions", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: "Service unavailable" }), {
        status: 503,
        headers: { "Content-Type": "application/json" },
      }),
    ));

    await expect(fetchTasks("p1")).rejects.toMatchObject({
      name: "TaskApiError",
      message: "Service unavailable",
      status: 503,
    } satisfies Partial<TaskApiError>);
  });
});
