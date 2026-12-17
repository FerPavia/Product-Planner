"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";
import { useState } from "react";
import { taskSchema, type TaskFormData } from "@/lib/schemas";
import { updateTask } from "@/lib/actions";

export function EditTaskForm({
  task,
  users,
}: {
  task: {
    id: string;
    title: string;
    description: string | null;
    weight: number;
    estimatedHours: number;
    status: string;
    dueDate: Date | null;
    assigneeId: string | null;
  };
  users: { id: string; name: string | null; email: string }[];
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    defaultValues: {
      title: task.title,
      description: task.description || "",
      weight: task.weight,
      estimatedHours: task.estimatedHours,
      status: task.status as TaskFormData["status"],
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "",
      assigneeId: task.assigneeId || "",
    },
  });

  async function onSubmit(data: TaskFormData) {
    setServerError(null);
    const parsed = taskSchema.safeParse(data);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      Object.entries(fieldErrors).forEach(([field, messages]) => {
        setError(field as keyof TaskFormData, { message: messages?.[0] });
      });
      return;
    }
    const result = await updateTask(task.id, parsed.data);
    if (result && !result.success) {
      setServerError("Verifica los campos e intenta de nuevo.");
    }
  }

  return (
    <main className="mx-auto max-w-2xl flex-1 p-4">
      <div className="mb-6">
        <Link href={`/tasks/${task.id}`} className="text-sm text-blue-600 hover:underline">
          ← Regresar
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-gray-900">Editar tarea</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Título</label>
          <input
            {...register("title")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Descripción</label>
          <textarea
            {...register("description")}
            rows={4}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Peso</label>
            <input
              type="number"
              {...register("weight")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            {errors.weight && <p className="mt-1 text-xs text-red-600">{errors.weight.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Horas estimadas</label>
            <input
              type="number"
              {...register("estimatedHours")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            {errors.estimatedHours && <p className="mt-1 text-xs text-red-600">{errors.estimatedHours.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Fecha límite</label>
            <input
              type="date"
              {...register("dueDate")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Responsable</label>
            <select
              {...register("assigneeId")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Sin asignar</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name || u.email}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Estado</label>
            <select
              {...register("status")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="TODO">Por hacer</option>
              <option value="IN_PROGRESS">En progreso</option>
              <option value="DONE">Completada</option>
              <option value="IN_REWORK">En retrabajo</option>
            </select>
          </div>
        </div>

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <Link
            href={`/tasks/${task.id}`}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {isSubmitting ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </main>
  );
}
