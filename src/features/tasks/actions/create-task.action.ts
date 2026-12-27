"use server";

import { revalidatePath } from "next/cache";
import { createTaskSchema } from "../schemas/create-task.schema";
import { createNewTask } from "../server";

export interface CreateTaskActionState {
  success: boolean;
  message: string;
}

export async function createTaskAction(
  _previousState: CreateTaskActionState,
  formData: FormData,
): Promise<CreateTaskActionState> {
  const parsed = createTaskSchema.safeParse({
    projectId: formData.get("projectId"),
    title: formData.get("title"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid task data",
    };
  }

  try {
    await createNewTask(parsed.data);

    revalidatePath(`/projects/${parsed.data.projectId}`);

    return {
      success: true,
      message: "Task created successfully",
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unable to create task",
    };
  }
}
