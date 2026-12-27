"use server";

import { revalidatePath } from "next/cache";
import { createProjectSchema } from "../schemas/create-project.schema";
import { createNewProject } from "../server";

export type CreateProjectActionState = {
  error?: string;
  success?: boolean;
  projectId?: string;
};

export async function createProjectAction(
  _previousState: CreateProjectActionState,
  formData: FormData,
): Promise<CreateProjectActionState> {
  const result = createProjectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  if (!result.success) {
    return { error: result.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const project = await createNewProject(result.data);
    revalidatePath("/projects");
    return { success: true, projectId: project.id };
  } catch {
    return { error: "Unable to create project" };
  }
}
