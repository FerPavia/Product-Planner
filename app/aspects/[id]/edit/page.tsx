import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getAspectById } from "@/lib/actions";
import { EditAspectForm } from "@/components/edit-aspect-form";

export const instant = false;

export default async function EditAspectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (session?.user?.role !== "PM") {
    return (
      <main className="mx-auto max-w-2xl flex-1 p-4">
        <p className="text-red-600">No autorizado.</p>
      </main>
    );
  }

  const aspect = await getAspectById(id);
  if (!aspect) notFound();

  return (
    <EditAspectForm
      aspect={{
        id: aspect.id,
        name: aspect.name,
        description: aspect.description,
        weight: aspect.weight,
        estimatedHours: aspect.estimatedHours,
        orderIndex: aspect.orderIndex,
      }}
    />
  );
}
