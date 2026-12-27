import type { Task } from "../types/task.types";

interface TaskListProps {
  tasks: Task[];
}

export function TaskList({ tasks }: TaskListProps) {
  if (tasks.length === 0) {
    return <p className="text-sm text-gray-500">No tasks yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <li key={task.id} className="rounded border p-3">
          <p className="font-medium">{task.title}</p>
          <p className="text-sm text-gray-500">{task.status}</p>
        </li>
      ))}
    </ul>
  );
}
