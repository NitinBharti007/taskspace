import { Project } from "../types/project.types";
import { ProjectRepository } from "./project.repository";

const projects: Project[] = [
  {
    id: "project-1",
    name: "TaskSpace Development",
    description: "Build our frontend system design project",
    status: "active",
    createdAt: "2026-12-25T00:00:00.000Z",
  },
];

export class InMemoryProjectRepository implements ProjectRepository {
  async getAll(): Promise<Project[]> {
    return [...projects];
  }

  async getById(id: string): Promise<Project | null> {
    return projects.find((project) => project.id === id) ?? null;
  }
  async create(project: Project): Promise<Project> {
    projects.push({ ...project });
    return { ...project };
  }
}
