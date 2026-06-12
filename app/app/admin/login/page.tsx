import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { adminUser } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { verifyPassword } from "@/lib/password";
import { createSession, getSession } from "@/lib/session";
import { ensureAdminSeed } from "@/lib/seed";

async function loginAction(formData: FormData) {
  "use server";
  await ensureAdminSeed();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return redirect("/admin/login?e=missing");
  const rows = await db.select().from(adminUser).where(eq(adminUser.email, email)).limit(1);
  const u = rows[0];
  if (!u) return redirect("/admin/login?e=bad");
  const ok = await verifyPassword(password, u.passwordHash);
  if (!ok) return redirect("/admin/login?e=bad");
  await createSession(u.id);
  redirect("/admin/participants");
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  await ensureAdminSeed();
  const s = await getSession();
  if (s) redirect("/admin/participants");
  const { e } = await searchParams;
  return (
    <div className="min-h-svh flex items-center justify-center px-5 bg-[var(--bg)]">
      <form
        action={loginAction}
        className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-white p-6 shadow-sm"
      >
        <h1 className="font-serif text-2xl mb-4 text-slate-900">Connexion admin</h1>
        <label className="block text-sm text-slate-600 mb-1">Email</label>
        <input
          name="email"
          type="email"
          required
          className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] outline-none focus:border-[var(--primary)] mb-3"
        />
        <label className="block text-sm text-slate-600 mb-1">Mot de passe</label>
        <input
          name="password"
          type="password"
          required
          className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] outline-none focus:border-[var(--primary)] mb-4"
        />
        {e && (
          <p className="text-sm text-red-600 mb-3">
            {e === "bad" ? "Identifiants invalides." : "Champs manquants."}
          </p>
        )}
        <button className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-base font-medium text-white hover:bg-[var(--primary-hover)]">
          Se connecter
        </button>
      </form>
    </div>
  );
}
