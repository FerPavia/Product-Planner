"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";
import { useState } from "react";
import { projectSchema, type ProjectFormData } from "@/lib/schemas";
import { updateProject } from "@/lib/actions";

export function EditProjectForm({ project }: { project: { id: string; name: string; clientName: string; description: string | null; status: string } }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormData>({
    defaultValues: {
      name: project.name,
      clientName: project.clientName,
      description: project.description || "",
      status: project.status as "ACTIVE" | "ARCHIVED",
    },
  });

  async function onSubmit(data: ProjectFormData) {
    setServerError(null);
    const parsed = projectSchema.safeParse(data);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      Object.entries(fieldErrors).forEach(([field, messages]) => {
        setError(field as keyof ProjectFormData, { message: messages?.[0] });
      });
      return;
    }
    const result = await updateProject(project.id, parsed.data);
    if (result && !result.success) {
      setServerError("Verifica los campos e intenta de nuevo.");
    }
  }

  return (
    <main className="mx-auto max-w-2xl flex-1 p-4">
      <div className="mb-6">
        <Link href={`/projects/${project.id}`} className="text-sm text-blue-600 hover:underline">
          ← Regresar
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-gray-900">Editar proyecto</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Nombre del proyecto</label>
          <input
            {...register("name")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Cliente</label>
          <input
            {...register("clientName")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          {errors.clientName && <p className="mt-1 text-xs text-red-600">{errors.clientName.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Descripción</label>
          <textarea
            {...register("description")}
            rows={4}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Estado</label>
          <select
            {...register("status")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="ACTIVE">Activo</option>
            <option value="ARCHIVED">Archivado</option>
          </select>
        </div>

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <Link
            href={`/projects/${project.id}`}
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
