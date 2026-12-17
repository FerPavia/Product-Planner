import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getTaskById, getUsers } from "@/lib/actions";
import { EditTaskForm } from "@/components/edit-task-form";

export const instant = false;

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (session?.user?.role !== "PM") {
    return (
      <main className="mx-auto max-w-2xl flex-1 p-4">
        <p className="text-red-600">No autorizado.</p>
      </main>
    );
  }

  const [task, users] = await Promise.all([getTaskById(id), getUsers()]);
  if (!task) notFound();

  return (
    <EditTaskForm
      task={{
        id: task.id,
        title: task.title,
        description: task.description,
        weight: task.weight,
        estimatedHours: task.estimatedHours,
        status: task.status,
        dueDate: task.dueDate,
        assigneeId: task.assigneeId,
      }}
      users={users}
    />
  );
}
