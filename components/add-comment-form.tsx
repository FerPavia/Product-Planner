"use client";

import { useState } from "react";
import { addComment } from "@/lib/actions";

export function AddCommentForm({ taskId }: { taskId: string }) {
  const [content, setContent] = useState("");
  const [type, setType] = useState("OBSERVATION");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    await addComment(taskId, { content, type: type as "OBSERVATION" | "REWORK" | "PROGRESS" });
    setContent("");
    setType("OBSERVATION");
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        placeholder="Escribe una observación o actualización..."
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
      />
      <div className="flex items-center justify-between gap-3">
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
        >
          <option value="OBSERVATION">Observación</option>
          <option value="PROGRESS">Avance</option>
          <option value="REWORK">Solicitar retrabajo</option>
        </select>
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Enviando..." : "Agregar comentario"}
        </button>
      </div>
    </form>
  );
}
