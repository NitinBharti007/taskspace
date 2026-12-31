import { useId } from "react";
import { TextField } from "@/components/ui/TextField";
import { taskStatuses, type TaskFilter } from "../models/task-board";
import { statusLabels } from "../models/task.viewmodel";

interface TaskToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: TaskFilter;
  onStatusChange: (value: TaskFilter) => void;
  compact: boolean;
  preferencesReady: boolean;
  onCompactChange: (value: boolean) => void;
}

export function TaskToolbar({ search, onSearchChange, status, onStatusChange, compact, preferencesReady, onCompactChange }: TaskToolbarProps) {
  const searchId = useId();
  const filters: TaskFilter[] = ["all", ...taskStatuses];
  return (
    <div className="space-y-3">
      <div className="task-toolbar">
        <div className="w-full max-w-sm">
          <TextField id={searchId} label="Search tasks" type="search" placeholder="Search tasks..."
            value={search} onChange={(event) => onSearchChange(event.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={compact} disabled={!preferencesReady}
            onChange={(event) => onCompactChange(event.target.checked)} />
          Compact view
        </label>
      </div>
      <div className="task-filters" role="group" aria-label="Filter tasks by status">
        {filters.map((value) => (
          <button key={value} type="button" className="task-filter" aria-pressed={status === value}
            onClick={() => onStatusChange(value)}>
            {value === "all" ? "All tasks" : statusLabels[value]}
          </button>
        ))}
      </div>
    </div>
  );
}
