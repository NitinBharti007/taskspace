import { readLocalData, updateLocalData } from "../../../lib/local-data-store";
import type { Project } from "../types/project.types";
import type { ProjectRepository } from "./project.repository";

export class LocalProjectRepository implements ProjectRepository {
  async getAll(): Promise<Project[]> {
    return (await readLocalData()).projects.map((project) => ({ ...project }));
  }

  async getById(id: string): Promise<Project | null> {
    const project = (await readLocalData()).projects.find((item) => item.id === id);
    return project ? { ...project } : null;
  }

  async create(project: Project): Promise<Project> {
    return updateLocalData((data) => {
      data.projects.push({ ...project });
      return { ...project };
    });
  }
}
