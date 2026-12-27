import Link from "next/link";
import type { Project } from "../types/project.types";

interface ProjectListProps {
  projects: Project[];
}

export function ProjectList({ projects }: ProjectListProps) {
  if (projects.length === 0) {
    return <p>No projects available yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {projects.map((project) => (
        <li key={project.id} className="rounded-lg border p-4">
          <Link
            href={`/projects/${project.id}`}
            className="font-semibold underline underline-offset-4 hover:text-blue-700"
          >
            {project.name}
          </Link>
          <p className="text-sm text-slate-600">{project.description}</p>
          <span className="text-xs">{project.status}</span>
          <div className="mt-2">
            <Link href={`/projects/${project.id}`} className="text-sm text-blue-700 hover:underline">
              View tasks
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
