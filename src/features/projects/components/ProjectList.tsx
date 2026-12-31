import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Project } from "../types/project.types";

interface ProjectListProps { projects: Project[] }

export function ProjectList({ projects }: ProjectListProps) {
  if (projects.length === 0) {
    return <EmptyState title="No projects yet" description="Create your first project using the form." />;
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
