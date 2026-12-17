"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";
import { useState } from "react";
import { aspectSchema, type AspectFormData } from "@/lib/schemas";
import { updateAspect } from "@/lib/actions";

export function EditAspectForm({
  aspect,
}: {
  aspect: {
    id: string;
    name: string;
    description: string | null;
    weight: number;
    estimatedHours: number;
    orderIndex: number;
  };
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AspectFormData>({
    defaultValues: {
      name: aspect.name,
      description: aspect.description || "",
      weight: aspect.weight,
      estimatedHours: aspect.estimatedHours,
      orderIndex: aspect.orderIndex,
    },
  });

  async function onSubmit(data: AspectFormData) {
    setServerError(null);
    const parsed = aspectSchema.safeParse(data);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      Object.entries(fieldErrors).forEach(([field, messages]) => {
        setError(field as keyof AspectFormData, { message: messages?.[0] });
      });
      return;
    }
    const result = await updateAspect(aspect.id, parsed.data);
    if (result && !result.success) {
      setServerError("Verifica los campos e intenta de nuevo.");
    }
  }

  return (
    <main className="mx-auto max-w-2xl flex-1 p-4">
      <div className="mb-6">
        <Link href={`/aspects/${aspect.id}`} className="text-sm text-blue-600 hover:underline">
          ← Regresar
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-gray-900">Editar aspecto</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Nombre</label>
          <input
            {...register("name")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Descripción</label>
          <textarea
            {...register("description")}
            rows={4}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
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
            <label className="mb-1 block text-sm font-medium text-gray-700">Orden</label>
            <input
              type="number"
              {...register("orderIndex")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <Link
            href={`/aspects/${aspect.id}`}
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
