import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Project } from "../features/projects/types/project.types";
import type { Task } from "../features/tasks/types/task.types";

type Data = { projects: Project[]; tasks: Task[] };
const filePath = join(process.cwd(), ".taskspace-data", "data.json");
const initialData: Data = {
  projects: [{
    id: "project-1",
    name: "TaskSpace Development",
    description: "Build our frontend system design project",
    status: "active",
    createdAt: "2026-12-25T00:00:00.000Z",
  }],
  tasks: [],
};

let writeQueue: Promise<void> = Promise.resolve();

async function readData(): Promise<Data> {
  try {
    return JSON.parse(await readFile(filePath, "utf8")) as Data;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return structuredClone(initialData);
    }
    throw error;
  }
}

export async function readLocalData(): Promise<Data> {
  await writeQueue;
  return readData();
}

export async function updateLocalData<T>(
  update: (data: Data) => T,
): Promise<T> {
  let result!: T;
  const operation = writeQueue.then(async () => {
    const data = await readData();
    result = update(data);
    await mkdir(join(process.cwd(), ".taskspace-data"), { recursive: true });
    await writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
  });
  writeQueue = operation.then(() => undefined, () => undefined);
  await operation;
  return result;
}
