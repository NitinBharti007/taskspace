import { NextResponse } from "next/server";
import { z } from "zod";

import { updateTaskStatus } from "@/features/tasks/server";

const updateSchema = z.object({
  status: z.enum(["todo", "in_progress", "done"]),
});

type Context = {
  params: Promise<{
    projectId: string;
    taskId: string;
  }>;
};

export async function PATCH(request: Request, context: Context) {
  const { projectId, taskId } = await context.params;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task status" }, { status: 400 });
  }

  try {
    const task = await updateTaskStatus(projectId, taskId, parsed.data.status);

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json(task);
  } catch {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
}
