import { notFound } from "next/navigation";

import { CreateTaskForm, TaskList } from "@/features/tasks";
import { getProjectTasks } from "@/features/tasks/server";
import { getProjectById } from "@/features/projects/server";

interface ProjectPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { projectId } = await params;

  const project = await getProjectById(projectId);

  if (!project) {
    notFound();
  }

  const tasks = await getProjectTasks(projectId);

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-bold">{project.name}</h1>
        <p className="text-gray-500">{project.description}</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Tasks</h2>

        <CreateTaskForm projectId={project.id} />
        <TaskList tasks={tasks} />
      </section>
    </main>
  );
}
