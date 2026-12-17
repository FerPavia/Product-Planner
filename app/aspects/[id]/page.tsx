import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getAspectById, deleteAspect, getUsers } from "@/lib/actions";
import { calculateAspectProgress, formatProgress } from "@/lib/progress";
import { ProgressBar } from "@/components/progress-bar";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { CreateTaskForm } from "@/components/create-task-form";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export const instant = false;

export default async function AspectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const isPM = session?.user?.role === "PM";
  const [aspect, users] = await Promise.all([getAspectById(id), getUsers()]);

  if (!aspect) notFound();

  const aspectProgress = calculateAspectProgress(aspect);

  return (
    <main className="mx-auto max-w-6xl flex-1 p-4">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href={`/projects/${aspect.projectId}`} className="text-sm text-blue-600 hover:underline">
            ← {aspect.project.name}
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">{aspect.name}</h1>
          <p className="text-sm text-gray-500">
            Peso {aspect.weight} · {aspect.estimatedHours}h estimadas
          </p>
        </div>
        {isPM && (
          <div className="flex items-center gap-2">
            <Link
              href={`/aspects/${aspect.id}/edit`}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Editar aspecto
            </Link>
            <form action={deleteAspect.bind(null, aspect.id)}>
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
          <h2 className="font-semibold text-gray-900">Avance del aspecto</h2>
          <span className="text-sm font-medium text-gray-700">{formatProgress(aspectProgress)}</span>
        </div>
        <ProgressBar progress={aspectProgress} size="lg" />
        {aspect.description && <p className="mt-4 text-sm text-gray-600">{aspect.description}</p>}
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Tareas</h2>
      </div>

      {isPM && (
        <div className="mb-6">
          <CreateTaskForm aspectId={aspect.id} users={users} />
        </div>
      )}

      {aspect.tasks.length === 0 ? (
        <EmptyState
          title="No hay tareas"
          description={isPM ? "Crea la primera tarea arriba." : "El PM aún no ha asignado tareas."}
        />
      ) : (
        <div className="space-y-3">
          {aspect.tasks.map((task) => (
            <Link
              key={task.id}
              href={`/tasks/${task.id}`}
              className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-300 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{task.title}</h3>
                  <StatusBadge status={task.status} />
                </div>
                {task.description && <p className="line-clamp-1 text-sm text-gray-600">{task.description}</p>}
                <p className="mt-1 text-xs text-gray-500">
                  Peso {task.weight} · {task.estimatedHours}h ·{" "}
                  {task.dueDate
                    ? `Entrega ${format(new Date(task.dueDate), "dd MMM yyyy", { locale: es })}`
                    : "Sin fecha límite"}
                  {task.assignee && ` · ${task.assignee.name || task.assignee.email}`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
