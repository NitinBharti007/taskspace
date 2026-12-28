import { Suspense } from "react";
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
  if (!project) notFound();

  return (
    <main className="page-shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span>/</span><Link href="/projects">Projects</Link><span>/</span><span>{project.name}</span>
      </nav>
      <header className="project-heading">
        <span className="eyebrow">PROJECT WORKSPACE</span>
        <h1>{project.name}</h1>
        <p>{project.description || "Manage tasks and track progress in one place."}</p>
      </header>
      <section className="panel task-panel">
        <div className="panel-heading"><h2>Tasks</h2><p>Create, filter, and update your project tasks.</p></div>
        <Suspense fallback={<p role="status" className="empty-state">Loading task board...</p>}>
          <TaskBoard projectId={project.id} />
        </Suspense>
      </section>
    </main>
  );
}
