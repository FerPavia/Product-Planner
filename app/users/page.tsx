import { auth } from "@/auth";
import { getUsers } from "@/lib/actions";
import { UsersClient } from "@/components/users-client";

export default async function UsersPage() {
  const session = await auth();
  if (session?.user?.role !== "PM") {
    return (
      <main className="mx-auto max-w-3xl flex-1 p-4">
        <p className="text-red-600">No autorizado.</p>
      </main>
    );
  }

  const users = await getUsers();
  return <UsersClient users={users} />;
}
