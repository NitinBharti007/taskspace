import Link from "next/link";
import { CreateProjectForm, ProjectList } from "@/features/projects";
import { getProjectList } from "@/features/projects/server";

export default async function ProjectsPage() {
  const projects = await getProjectList();

  return (
    <main className="page-shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Projects</span></nav>
      <div className="section-heading">
        <div><span className="eyebrow">YOUR WORKSPACE</span><h1>Projects</h1><p>Keep your work organized, one project at a time.</p></div>
        <span className="count-pill">{projects.length} {projects.length === 1 ? "project" : "projects"}</span>
      </div>
      <div className="workspace-grid">
        <section className="panel"><div className="panel-heading"><h2>Create a project</h2><p>Give your next piece of work a home.</p></div><CreateProjectForm /></section>
        <section className="panel"><div className="panel-heading"><h2>Your projects</h2><p>Open a project to manage its tasks.</p></div><ProjectList projects={projects} /></section>
      </div>
    </main>
  );
}
