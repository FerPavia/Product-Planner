import Link from "next/link";
import { auth } from "@/auth";
import { getMyTasks } from "@/lib/actions";
import { StatusBadge } from "@/components/status-badge";
import { TaskStatusUpdater } from "@/components/task-status-updater";
import { EmptyState } from "@/components/empty-state";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default async function MyTasksPage() {
  const session = await auth();
  if (session?.user?.role !== "TEAM_MEMBER") {
    return (
      <main className="mx-auto max-w-6xl flex-1 p-4">
        <p className="text-red-600">Esta página es solo para el equipo.</p>
      </main>
    );
  }

  const tasks = await getMyTasks();

  return (
    <main className="mx-auto max-w-6xl flex-1 p-4">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Mis tareas</h1>

      {tasks.length === 0 ? (
        <EmptyState title="No tienes tareas asignadas" description="Cuando el PM te asigne tareas aparecerán aquí." />
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <Link href={`/tasks/${task.id}`} className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                    {task.title}
                  </Link>
                  <p className="text-sm text-gray-500">
                    {task.aspect.project.name} · {task.aspect.name} · Peso {task.weight} ·{" "}
                    {task.dueDate
                      ? `Entrega ${format(new Date(task.dueDate), "dd MMM yyyy", { locale: es })}`
                      : "Sin fecha límite"}
                  </p>
                </div>
                <StatusBadge status={task.status} />
              </div>
              <div className="mt-3">
                <TaskStatusUpdater taskId={task.id} currentStatus={task.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
