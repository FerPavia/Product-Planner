import Link from "next/link";
import { auth } from "@/auth";
import { getProjects, getMyTasks } from "@/lib/actions";
import { calculateProjectProgress } from "@/lib/progress";
import { ProgressBar } from "@/components/progress-bar";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";

export default async function HomePage() {
  const session = await auth();
  const role = session?.user?.role;

  if (role === "TEAM_MEMBER") {
    const tasks = await getMyTasks();
    const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
    const rework = tasks.filter((t) => t.status === "IN_REWORK").length;

    return (
      <main className="mx-auto max-w-6xl flex-1 p-4">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Mis tareas</h1>
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">Asignadas</p>
            <p className="text-2xl font-semibold">{tasks.length}</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">En progreso</p>
            <p className="text-2xl font-semibold">{inProgress}</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">Retrabajos</p>
            <p className="text-2xl font-semibold text-red-600">{rework}</p>
          </div>
        </div>
        <Link
          href="/my-tasks"
          className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Ver mis tareas
        </Link>
      </main>
    );
  }

  const projects = await getProjects();

  return (
    <main className="mx-auto max-w-6xl flex-1 p-4">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Proyectos</h1>
        <Link
          href="/projects/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Nuevo proyecto
        </Link>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          title="No hay proyectos todavía"
          description="Crea un nuevo proyecto de cliente para comenzar."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => {
            const progress = calculateProjectProgress(project);
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow"
              >
                <div className="mb-2 flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{project.name}</h2>
                    <p className="text-sm text-gray-500">{project.clientName}</p>
                  </div>
                  <StatusBadge status={project.status} />
                </div>
                {project.description && (
                  <p className="mb-4 line-clamp-2 text-sm text-gray-600">{project.description}</p>
                )}
                <div className="mt-2">
                  <ProgressBar progress={progress} />
                </div>
                <p className="mt-2 text-xs text-gray-400">
                  {project.aspects.length} aspecto{project.aspects.length !== 1 ? "s" : ""}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
