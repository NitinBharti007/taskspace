import { CreateProjectForm, ProjectList } from "@/features/projects";
import { getProjectList } from "@/features/projects/server";

export default async function ProjectsPage() {
  const projects = await getProjectList();

  return (
    <main className="mx-auto max-w-4xl space-y-8 p-8">
      <h1 className="text-3xl font-bold">Projects</h1>

      <CreateProjectForm />

      <ProjectList projects={projects} />
    </main>
  );
}
