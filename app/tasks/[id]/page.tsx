import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getTaskById, deleteTask } from "@/lib/actions";
import { StatusBadge } from "@/components/status-badge";
import { TaskStatusUpdater } from "@/components/task-status-updater";
import { AddCommentForm } from "@/components/add-comment-form";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export const instant = false;

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const isPM = session?.user?.role === "PM";
  const task = await getTaskById(id);

  if (!task) notFound();

  const canUpdateStatus = isPM || task.assigneeId === session?.user?.id;

  return (
    <main className="mx-auto max-w-3xl flex-1 p-4">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href={`/aspects/${task.aspectId}`} className="text-sm text-blue-600 hover:underline">
            ← {task.aspect.name}
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">{task.title}</h1>
          <p className="text-sm text-gray-500">
            Proyecto: {task.aspect.project.name} · Peso {task.weight} · {task.estimatedHours}h estimadas
          </p>
        </div>
        {isPM && (
          <div className="flex items-center gap-2">
            <Link
              href={`/tasks/${task.id}/edit`}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Editar
            </Link>
            <form action={deleteTask.bind(null, task.id)}>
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

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <StatusBadge status={task.status} />
          {task.dueDate && (
            <span className="text-sm text-gray-600">
              Fecha límite: {format(new Date(task.dueDate), "dd MMM yyyy", { locale: es })}
            </span>
          )}
          {task.assignee ? (
            <span className="text-sm text-gray-600">Responsable: {task.assignee.name || task.assignee.email}</span>
          ) : (
            <span className="text-sm text-gray-500">Sin responsable</span>
          )}
        </div>
        {task.description ? (
          <p className="whitespace-pre-line text-sm text-gray-700">{task.description}</p>
        ) : (
          <p className="text-sm text-gray-500">Sin descripción.</p>
        )}
      </div>

      {canUpdateStatus && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-gray-900">Actualizar estado</h2>
          <TaskStatusUpdater taskId={task.id} currentStatus={task.status} />
        </div>
      )}

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">Observaciones y seguimiento</h2>
        <AddCommentForm taskId={task.id} />

        <div className="mt-4 space-y-3">
          {task.comments.length === 0 ? (
            <p className="text-sm text-gray-500">Aún no hay observaciones.</p>
          ) : (
            task.comments.map((comment) => (
              <div key={comment.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                <div className="mb-1 flex items-center gap-2 text-xs text-gray-500">
                  <span className="font-medium text-gray-700">{comment.author.name || comment.author.id}</span>
                  <span>·</span>
                  <span>{format(new Date(comment.createdAt), "dd MMM yyyy HH:mm", { locale: es })}</span>
                  <span>·</span>
                  <span className="uppercase tracking-wide">{comment.type}</span>
                </div>
                <p className="whitespace-pre-line text-sm text-gray-800">{comment.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
