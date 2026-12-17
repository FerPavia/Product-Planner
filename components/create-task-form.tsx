"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { taskSchema, type TaskFormData } from "@/lib/schemas";
import { createTask } from "@/lib/actions";

export function CreateTaskForm({
  aspectId,
  users,
}: {
  aspectId: string;
  users: { id: string; name: string | null; email: string }[];
}) {
  const [open, setOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    defaultValues: { weight: 1, estimatedHours: 0, status: "TODO" },
  });

  async function onSubmit(data: TaskFormData) {
    const parsed = taskSchema.safeParse(data);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      Object.entries(fieldErrors).forEach(([field, messages]) => {
        setError(field as keyof TaskFormData, { message: messages?.[0] });
      });
      return;
    }
    const result = await createTask(aspectId, parsed.data);
    if (result && !result.success) {
      return;
    }
    reset();
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg border border-dashed border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:border-blue-400 hover:text-blue-600"
      >
        + Agregar tarea
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-gray-900">Nueva tarea</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm text-gray-700">Título</label>
          <input
            {...register("title")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm text-gray-700">Descripción</label>
          <textarea
            {...register("description")}
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-700">Peso / importancia</label>
          <input
            type="number"
            {...register("weight")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          {errors.weight && <p className="mt-1 text-xs text-red-600">{errors.weight.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-700">Horas estimadas</label>
          <input
            type="number"
            {...register("estimatedHours")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          {errors.estimatedHours && <p className="mt-1 text-xs text-red-600">{errors.estimatedHours.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-700">Fecha límite</label>
          <input
            type="date"
            {...register("dueDate")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-700">Responsable</label>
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
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isSubmitting ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}
