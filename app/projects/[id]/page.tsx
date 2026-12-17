import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getProjectById, deleteProject } from "@/lib/actions";
import { calculateProjectProgress, calculateAspectProgress, formatProgress } from "@/lib/progress";
import { ProgressBar } from "@/components/progress-bar";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { CreateAspectForm } from "@/components/create-aspect-form";

export const instant = false;

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const isPM = session?.user?.role === "PM";
  const project = await getProjectById(id);

  if (!project) notFound();

  const projectProgress = calculateProjectProgress(project);

  return (
    <main className="mx-auto max-w-6xl flex-1 p-4">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            ← Proyectos
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">{project.name}</h1>
          <p className="text-sm text-gray-500">
            Cliente: {project.clientName} · PM: {project.owner.name || project.owner.email}
          </p>
        </div>
        {isPM && (
          <div className="flex items-center gap-2">
            <Link
              href={`/projects/${project.id}/edit`}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Editar
            </Link>
            <form action={deleteProject.bind(null, project.id)}>
              <button
                type="submit"
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Eliminar
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Avance general</h2>
          <span className="text-sm font-medium text-gray-700">{formatProgress(projectProgress)}</span>
        </div>
        <ProgressBar progress={projectProgress} size="lg" />
        {project.description && <p className="mt-4 text-sm text-gray-600">{project.description}</p>}
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Aspectos</h2>
        <StatusBadge status={project.status} />
      </div>

      {isPM && (
        <div className="mb-6">
          <CreateAspectForm projectId={project.id} />
        </div>
      )}

      {project.aspects.length === 0 ? (
        <EmptyState
          title="No hay aspectos"
          description={isPM ? "Agrega el primer aspecto del producto arriba." : "El PM aún no ha definido aspectos."}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {project.aspects.map((aspect) => {
            const aspectProgress = calculateAspectProgress(aspect);
            const doneTasks = aspect.tasks.filter((t) => t.status === "DONE").length;
            return (
              <Link
                key={aspect.id}
                href={`/aspects/${aspect.id}`}
                className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow"
              >
                <div className="mb-2 flex items-start justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">{aspect.name}</h3>
                  <span className="text-xs text-gray-500">Peso {aspect.weight}</span>
                </div>
                {aspect.description && (
                  <p className="mb-3 line-clamp-2 text-sm text-gray-600">{aspect.description}</p>
                )}
                <ProgressBar progress={aspectProgress} />
                <p className="mt-2 text-xs text-gray-500">
                  {aspect.tasks.length} tarea{aspect.tasks.length !== 1 ? "s" : ""} · {doneTasks} completada
                  {doneTasks !== 1 ? "s" : ""} · {aspect.estimatedHours}h estimadas
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
