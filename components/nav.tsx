import Link from "next/link";
import { auth } from "@/auth";
import { SignOutButton } from "@/components/sign-out-button";

export async function Nav() {
  const session = await auth();
  const user = session?.user;
  const isPM = user?.role === "PM";

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-gray-900">
          Product Planner
        </Link>

        {user && (
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-gray-600 hover:text-gray-900">
              Dashboard
            </Link>
            {isPM ? (
              <Link href="/users" className="text-gray-600 hover:text-gray-900">
                Equipo
              </Link>
            ) : (
              <Link href="/my-tasks" className="text-gray-600 hover:text-gray-900">
                Mis tareas
              </Link>
            )}
            <span className="hidden text-gray-400 sm:inline">
              {user.name || user.email} · {isPM ? "PM" : "Equipo"}
            </span>
            <SignOutButton />
          </nav>
        )}
      </div>
    </header>
  );
}
