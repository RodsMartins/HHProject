import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { adminUser } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { hashPassword } from "@/lib/password";

async function addAdmin(formData: FormData) {
  "use server";
  await requireSession();
  const s = await getSession();
  if (!s) redirect("/admin/login");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const pw = String(formData.get("password") ?? "");
  if (!email || pw.length < 8) throw new Error("email + mot de passe (8 caractères min)");
  const hash = await hashPassword(pw);
  await db.insert(adminUser).values({ email, passwordHash: hash });
  revalidatePath("/admin/admins");
}

async function deleteAdmin(formData: FormData) {
  "use server";
  await requireSession();
  const s = await getSession();
  if (!s) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  if (id === s.id) throw new Error("impossible de se supprimer soi-même");
  await db.delete(adminUser).where(eq(adminUser.id, id));
  revalidatePath("/admin/admins");
}

export default async function AdminsPage() {
  await requireSession();
  const me = await getSession();
  const rows = await db.select().from(adminUser).orderBy(desc(adminUser.createdAt));
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-slate-900">Comptes admin</h1>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
        <h2 className="text-sm font-medium text-slate-700 mb-3">Ajouter un compte</h2>
        <form action={addAdmin} className="flex flex-wrap items-end gap-3">
          <input name="email" type="email" placeholder="email@…" required className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]" />
          <input name="password" type="password" placeholder="mot de passe (8+)" required className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]" />
          <button className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white hover:bg-[var(--primary-hover)]">
            Ajouter
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
        <table className="adm-table">
          <thead><tr><th>Email</th><th>Créé</th><th></th></tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td>{u.email} {me?.id === u.id && <span className="text-xs text-slate-400">(vous)</span>}</td>
                <td className="font-mono text-xs">{u.createdAt?.toISOString().slice(0, 16).replace("T", " ")}</td>
                <td>
                  {me?.id !== u.id && (
                    <form action={deleteAdmin}>
                      <input type="hidden" name="id" value={u.id} />
                      <button className="text-sm text-red-600 hover:underline">Supprimer</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
