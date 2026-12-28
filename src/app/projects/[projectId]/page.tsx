import { notFound } from "next/navigation";
import Link from "next/link";

import { TaskBoard } from "@/features/tasks";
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

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-6">
      <Link href="/projects" className="text-sm text-slate-600 hover:underline">
        ← All projects
      </Link>

      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{project.name}</h1>

        <p className="text-slate-500">{project.description}</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Tasks</h2>

        <TaskBoard projectId={project.id} />
      </section>
    </main>
  );
}
