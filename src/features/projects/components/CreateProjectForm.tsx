"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createProjectAction, type CreateProjectActionState } from "../actions/create-project.action";

const initialState: CreateProjectActionState = {};

export function CreateProjectForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(createProjectAction, initialState);
  useEffect(() => {
    if (state.success && state.projectId) router.push(`/projects/${state.projectId}`);
  }, [router, state.success, state.projectId]);

  return (
    <form action={formAction} className="form-stack">
      <label className="field-label" htmlFor="project-name">Project name</label>
      <input id="project-name" name="name" placeholder="e.g. Frontend Mastery" required maxLength={100} className="field-input" />
      <label className="field-label" htmlFor="project-description">Description</label>
      <textarea id="project-description" name="description" placeholder="What will you work on?" rows={3} className="field-input" />
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
      {state.success && <p role="status" className="form-success">Project created. Opening project...</p>}
      <button type="submit" disabled={pending} className="button-primary">
        {pending ? "Creating..." : "Create project"}
      </button>
    </form>
  );
}
