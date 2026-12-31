import type { TaskStatus } from "../types/task.types";
import { taskStatuses } from "../models/task-board";
import { statusLabels, type TaskViewModel } from "../models/task.viewmodel";

interface TaskListProps {
  tasks: readonly TaskViewModel[];
  compact: boolean;
  updating: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export function TaskList({ tasks, compact, updating, onStatusChange }: TaskListProps) {
  return (
    <ul className="task-list" aria-label="Tasks">
      {tasks.map((task) => (
        <li key={task.id} className={`task-item ${compact ? "compact" : ""}`}>
          <div className="min-w-0">
            <p className="task-title">{task.title}</p>
            <p className="task-meta">{task.statusLabel}</p>
          </div>
          <select className="task-status" aria-label={`Status for ${task.title}`} value={task.status}
            disabled={updating} onChange={(event) => {
              const status = taskStatuses.find((value) => value === event.target.value);
              if (status) onStatusChange(task.id, status);
            }}>
            {taskStatuses.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
          </select>
        </li>
      ))}
    </ul>
  );
}
