export interface ProjectRow {
  id: string;
  name: string;
  description: string;
  status: "active" | "completed";
  created_at: string;
}
