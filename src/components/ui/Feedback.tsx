import type { ReactNode } from "react";

export function Feedback({ id, kind, children }: {
  id?: string;
  kind: "error" | "success";
  children: ReactNode;
}) {
  return <p id={id} role={kind === "error" ? "alert" : "status"} className={`form-${kind}`}>{children}</p>;
}
