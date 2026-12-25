import { Project } from "../types/project.types";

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
          <h2 className="font-semibold">{project.name}</h2>
          <p className="text-sm text-slate-600">{project.description}</p>
          <span className="text-xs">{project.status}</span>
        </li>
      ))}
    </ul>
  );
}
