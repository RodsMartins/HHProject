import { getSession, requireSession, destroySession } from "@/lib/session";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { AdminNav } from "./AdminNav";

async function logoutAction() {
  "use server";
  await destroySession();
  redirect("/admin/login");
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Blocks unauthenticated page renders (middleware only checks cookie presence). Skip on the
  // login page — it lives under this layout too, and guarding it would loop redirect→login→…
  const pathname = (await headers()).get("x-pathname") ?? "";
  if (!pathname.startsWith("/admin/login")) {
    await requireSession();
  }
  const session = await getSession();
  return (
    <div className="min-h-svh">
      {session && <AdminNav email={session.email} logoutAction={logoutAction} />}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6">{children}</main>
    </div>
  );
}
