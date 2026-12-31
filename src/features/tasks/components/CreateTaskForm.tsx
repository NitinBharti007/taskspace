"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Feedback } from "@/components/ui/Feedback";
import { TextField } from "@/components/ui/TextField";
import { useCreateTask } from "../hooks/use-project-tasks";
import { taskMutationErrorMessage } from "../models/task-mutation";
import { createTaskSchema } from "../schemas/create-task.schema";

export function CreateTaskForm({ projectId }: { projectId: string }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);
  const [title, setTitle] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState("");
  const mutation = useCreateTask(projectId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    setFieldError("");
    setSubmitError("");
    setSuccess("");
    const parsed = createTaskSchema.safeParse({ projectId, title });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? "Invalid task title");
      inputRef.current?.focus();
      return;
    }

    submitting.current = true;
    try {
      await mutation.mutateAsync(parsed.data.title);
      setTitle("");
      setSuccess("Task added.");
    } catch (cause) {
      setSubmitError(taskMutationErrorMessage(cause, "create"));
    } finally {
      submitting.current = false;
      // Restore focus after submission without interrupting someone who moved elsewhere.
      if (document.activeElement === document.body || formRef.current?.contains(document.activeElement)) {
        inputRef.current?.focus();
      }
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <TextField ref={inputRef} id={id} label="New task title" placeholder="What needs to be done?"
            required value={title} readOnly={mutation.isPending} error={fieldError || undefined}
            onChange={(event) => { setTitle(event.target.value); setFieldError(""); setSuccess(""); }} />
        </div>
        <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Adding..." : "Add task"}</Button>
      </div>
      {submitError && <Feedback kind="error">{submitError}</Feedback>}
      <p role="status" className={success ? "form-success" : "sr-only"}>{mutation.isPending ? "Adding task..." : success}</p>
    </form>
  );
}
