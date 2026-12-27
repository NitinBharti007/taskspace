import { z } from "zod";

export const createTaskSchema = z.object({
  projectId: z.string().trim().min(1, "Project ID is required"),
  title: z.string().trim().min(1, "Task title is required"),
});

export type CreateTaskValues = z.infer<typeof createTaskSchema>;
