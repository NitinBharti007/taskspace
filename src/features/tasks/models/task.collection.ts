import type { Task } from "../types/task.types";

export interface TaskCollection {
  ids: string[];
  entities: Record<string, Task>;
}

export function normalizeTasks(tasks: readonly Task[]): TaskCollection {
  const ids: string[] = [];
  const entities: Record<string, Task> = Object.create(null) as Record<string, Task>;
  for (const task of tasks) {
    if (!Object.hasOwn(entities, task.id)) ids.push(task.id);
    entities[task.id] = { ...task };
  }
  return { ids, entities };
}

export function selectTasks(collection: TaskCollection): Task[] {
  return collection.ids.flatMap((id) => {
    const task = Object.hasOwn(collection.entities, id) ? collection.entities[id] : undefined;
    return task ? [task] : [];
  });
}

// A stable identity means incoming duplicate pages cannot duplicate visible tasks.
// Without a server version, the incoming record wins; this is not a stale-write guard.
export function mergeTaskPages(existing: readonly Task[], incoming: readonly Task[]): Task[] {
  return selectTasks(normalizeTasks([...existing, ...incoming]));
}

export interface VersionedTask { task: Task; version: number }

// Versioning is opt-in until the backend supplies authoritative versions.
export function mergeVersionedTasks(
  existing: readonly VersionedTask[],
  incoming: readonly VersionedTask[],
): VersionedTask[] {
  const merged = new Map<string, VersionedTask>();
  for (const record of [...existing, ...incoming]) {
    const previous = merged.get(record.task.id);
    if (!previous || record.version > previous.version) {
      merged.set(record.task.id, record);
    }
  }
  return [...merged.values()];
}
