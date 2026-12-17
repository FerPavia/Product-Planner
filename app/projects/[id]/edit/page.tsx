import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getProjectById } from "@/lib/actions";
import { EditProjectForm } from "@/components/edit-project-form";

export const instant = false;

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (session?.user?.role !== "PM") {
    return (
      <main className="mx-auto max-w-2xl flex-1 p-4">
        <p className="text-red-600">No autorizado.</p>
      </main>
    );
  }

  const project = await getProjectById(id);
  if (!project) notFound();

  return (
    <EditProjectForm
      project={{
        id: project.id,
        name: project.name,
        clientName: project.clientName,
        description: project.description,
        status: project.status,
      }}
    />
  );
}
