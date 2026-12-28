import Link from "next/link";
import type { Project } from "../types/project.types";

interface ProjectListProps { projects: Project[] }

export function ProjectList({ projects }: ProjectListProps) {
  if (projects.length === 0) {
    return <div className="empty-state"><strong>No projects yet</strong><p>Create your first project using the form.</p></div>;
  }
  return (
    <ul className="project-list">
      {projects.map((project) => (
        <li key={project.id}>
          <Link href={`/projects/${project.id}`} className="project-item">
            <div className="project-item-copy">
              <span className="project-item-title">{project.name}</span>
              <span className="project-item-description">{project.description || "No description provided"}</span>
              <span className="status-label">{project.status}</span>
            </div>
            <span className="project-arrow" aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
