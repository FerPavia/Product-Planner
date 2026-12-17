"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { aspectSchema, type AspectFormData } from "@/lib/schemas";
import { createAspect } from "@/lib/actions";

export function CreateAspectForm({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AspectFormData>({
    defaultValues: { weight: 1, estimatedHours: 0, orderIndex: 0 },
  });

  async function onSubmit(data: AspectFormData) {
    const parsed = aspectSchema.safeParse(data);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      Object.entries(fieldErrors).forEach(([field, messages]) => {
        setError(field as keyof AspectFormData, { message: messages?.[0] });
      });
      return;
    }
    const result = await createAspect(projectId, parsed.data);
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
        + Agregar aspecto
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-gray-900">Nuevo aspecto</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm text-gray-700">Nombre</label>
          <input
            {...register("name")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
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
