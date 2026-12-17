"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { userSchema, type UserFormData } from "@/lib/schemas";
import { createUser } from "@/lib/actions";

export function UsersClient({
  users,
}: {
  users: { id: string; name: string | null; email: string; role: string }[];
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    defaultValues: { role: "TEAM_MEMBER" },
  });

  async function onSubmit(data: UserFormData) {
    setServerError(null);
    setCreated(false);
    const parsed = userSchema.safeParse(data);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      Object.entries(fieldErrors).forEach(([field, messages]) => {
        setError(field as keyof UserFormData, { message: messages?.[0] });
      });
      return;
    }
    const result = await createUser(parsed.data);
    if (result && !result.success) {
      setServerError("Verifica los campos e intenta de nuevo.");
    } else {
      setCreated(true);
      reset();
    }
  }

  return (
    <main className="mx-auto max-w-3xl flex-1 p-4">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Equipo</h1>

      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-gray-900">Agregar miembro del equipo</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-gray-700">Nombre</label>
              <input
                {...register("name")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-700">Correo</label>
              <input
                {...register("email")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-700">Contraseña</label>
              <input
                type="password"
                {...register("password")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-700">Rol</label>
              <select
                {...register("role")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="TEAM_MEMBER">Equipo</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>

          {serverError && <p className="text-sm text-red-600">{serverError}</p>}
          {created && <p className="text-sm text-green-600">Usuario creado correctamente.</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {isSubmitting ? "Creando..." : "Crear usuario"}
          </button>
        </form>
      </div>

      <div className="space-y-2">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3"
          >
            <div>
              <p className="font-medium text-gray-900">{user.name || user.email}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
              {user.role === "PM" ? "PM" : "Equipo"}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
