"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  createTaskAction,
  type CreateTaskActionState,
} from "../actions/create-task.action";

const initialState: CreateTaskActionState = {
  success: false,
  message: "",
};

interface CreateTaskFormProps {
  projectId: string;
}

export function CreateTaskForm({ projectId }: CreateTaskFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    createTaskAction,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <input type="hidden" name="projectId" value={projectId} />
      <input name="title" placeholder="Enter task title" required className="w-full rounded border px-3 py-2" />
      <button type="submit" disabled={isPending} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
        {isPending ? "Creating..." : "Create Task"}
      </button>
      {state.message && (
        <p role={state.success ? "status" : "alert"} className="text-sm">
          {state.message}
        </p>
      )}
    </form>
  );
}
