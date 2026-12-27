"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  createProjectAction,
  type CreateProjectActionState,
} from "../actions/create-project.action";

const initialState: CreateProjectActionState = {};

export function CreateProjectForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    createProjectAction,
    initialState,
  );

  useEffect(() => {
    if (state.success && state.projectId) {
      router.push(`/projects/${state.projectId}`);
    }
  }, [router, state.success, state.projectId]);

  return (
    <form action={formAction} className="space-y-3">
      <input name="name" placeholder="Project name" required className="w-full rounded border p-2" />
      <textarea name="description" placeholder="Description" className="w-full rounded border p-2" />
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">Project created. Opening project...</p>}
      <button type="submit" disabled={pending} className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50">
        {pending ? "Creating..." : "Create Project"}
      </button>
    </form>
  );
}
