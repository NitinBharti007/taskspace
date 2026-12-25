"use client";

import { useActionState } from "react";
import {
  createProjectAction,
  type CreateProjectActionState,
} from "../actions/create-project.action";

const initialState: CreateProjectActionState = {};

export function CreateProjectForm() {
  const [state, formAction, pending] = useActionState(
    createProjectAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input
        name="name"
        placeholder="Project name"
        required
        className="w-full rounded border p-2"
      />

      <textarea
        name="description"
        placeholder="Description"
        className="w-full rounded border p-2"
      />

      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      {state.success && (
        <p className="text-sm text-green-700">Project created successfully.</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Creating..." : "Create Project"}
      </button>
    </form>
  );
}
