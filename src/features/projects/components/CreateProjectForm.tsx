"use client";

import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { Feedback } from "@/components/ui/Feedback";
import { useRouter } from "next/navigation";
import { createProjectAction, type CreateProjectActionState } from "../actions/create-project.action";

const initialState: CreateProjectActionState = {};

export function CreateProjectForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [state, formAction, pending] = useActionState(createProjectAction, initialState);
  useEffect(() => {
    if (state.success && state.projectId) router.push(`/projects/${state.projectId}`);
  }, [router, state.success, state.projectId]);

  return (
    <form action={formAction} className="form-stack">
      <TextField id="project-name" label="Project name" name="name" placeholder="e.g. Frontend Mastery" required maxLength={100} value={name} readOnly={pending} onChange={(event) => setName(event.target.value)} />
      <label className="field-label" htmlFor="project-description">Description</label>
      <textarea id="project-description" name="description" placeholder="What will you work on?" rows={3} className="field-input" value={description} readOnly={pending} onChange={(event) => setDescription(event.target.value)} />
      {state.error && <Feedback kind="error">{state.error}</Feedback>}
      {state.success && <Feedback kind="success">Project created. Opening project...</Feedback>}
      <Button type="submit" disabled={pending || state.success}>
        {pending ? "Creating..." : "Create project"}
      </Button>
    </form>
  );
}
