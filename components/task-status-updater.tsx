"use client";

import { useState } from "react";
import { updateTaskStatus } from "@/lib/actions";
import { taskStatusSchema } from "@/lib/schemas";

const statusOptions = [
  { value: "TODO", label: "Por hacer" },
  { value: "IN_PROGRESS", label: "En progreso" },
  { value: "DONE", label: "Completada" },
  { value: "IN_REWORK", label: "En retrabajo" },
];

export function TaskStatusUpdater({ taskId, currentStatus }: { taskId: string; currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  async function handleChange(newStatus: string) {
    const parsed = taskStatusSchema.safeParse(newStatus);
    if (!parsed.success) return;

    setLoading(true);
    await updateTaskStatus(taskId, parsed.data);
    setStatus(parsed.data);
    setLoading(false);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {statusOptions.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={loading}
          onClick={() => handleChange(option.value)}
          className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
            status === option.value
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
          } disabled:opacity-60`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
