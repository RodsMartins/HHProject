import Link from "next/link";
import { getSession, destroySession } from "@/lib/session";
import { redirect } from "next/navigation";

async function logoutAction() {
  "use server";
  await destroySession();
  redirect("/admin/login");
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <div className="min-h-svh">
      {session && (
        <header className="border-b border-[var(--border)] bg-white">
          <div className="mx-auto max-w-6xl px-6 py-3 flex items-center gap-6 text-sm">
            <Link href="/admin" className="font-serif text-lg text-slate-900">Procrastination — Admin</Link>
            <nav className="flex items-center gap-4 text-slate-700">
              <Link href="/admin/participants" className="hover:text-[var(--primary)]">Participants</Link>
              <Link href="/admin/responses" className="hover:text-[var(--primary)]">Réponses</Link>
              <Link href="/admin/audio" className="hover:text-[var(--primary)]">Audios</Link>
              <Link href="/admin/content" className="hover:text-[var(--primary)]">Contenu</Link>
              <Link href="/admin/reminders" className="hover:text-[var(--primary)]">Rappels</Link>
              <Link href="/admin/export" className="hover:text-[var(--primary)]">Export</Link>
              <Link href="/admin/admins" className="hover:text-[var(--primary)]">Comptes</Link>
            </nav>
            <div className="ml-auto flex items-center gap-3 text-slate-500">
              <span>{session.email}</span>
              <form action={logoutAction}>
                <button className="text-[var(--primary)] hover:underline">Déconnexion</button>
              </form>
            </div>
          </div>
        </header>
      )}
      <main className="mx-auto max-w-6xl px-6 py-6">{children}</main>
    </div>
  );
}
