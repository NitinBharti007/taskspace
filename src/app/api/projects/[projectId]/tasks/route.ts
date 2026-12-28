import { NextResponse } from "next/server";

import { getProjectById } from "@/features/projects/server";

import { createNewTask, getProjectTasks } from "@/features/tasks/server";

import { createTaskSchema } from "@/features/tasks/schemas/create-task.schema";

type Context = {
  params: Promise<{ projectId: string }>;
};

export async function GET(_request: Request, context: Context) {
  const { projectId } = await context.params;

  const project = await getProjectById(projectId);

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const tasks = await getProjectTasks(projectId);

  return NextResponse.json(tasks, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request, context: Context) {
  const { projectId } = await context.params;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const title =
    typeof body === "object" && body !== null && "title" in body
      ? body.title
      : undefined;

  const parsed = createTaskSchema.safeParse({
    projectId,
    title,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message },
      { status: 400 },
    );
  }

  try {
    const task = await createNewTask(parsed.data);

    return NextResponse.json(task, {
      status: 201,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to create task",
      },
      { status: 400 },
    );
  }
}
