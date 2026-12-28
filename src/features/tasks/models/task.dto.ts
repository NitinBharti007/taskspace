import { z } from "zod";

// External transport contract. Validate before trusting any response.
export const taskDtoSchema = z.object({
  id: z.string().min(1),
  projectId: z.string().min(1),
  title: z.string(),
  status: z.enum(["todo", "in_progress", "done"]),
  createdAt: z.string().datetime(),
});
export const taskListDtoSchema = z.array(taskDtoSchema);
export type TaskDto = z.infer<typeof taskDtoSchema>;
