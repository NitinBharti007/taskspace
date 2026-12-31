import type { ComponentPropsWithRef } from "react";
import { Feedback } from "./Feedback";

type TextFieldProps = ComponentPropsWithRef<"input"> & {
  id: string;
  label: string;
  error?: string;
};

export function TextField({ id, label, error, className = "", "aria-describedby": describedBy, ...props }: TextFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input {...props} id={id} className={`field-input ${className}`.trim()}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={[describedBy, error && errorId].filter(Boolean).join(" ") || undefined} />
      {error && <Feedback id={errorId} kind="error">{error}</Feedback>}
    </div>
  );
}
