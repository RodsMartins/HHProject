import { getSession, destroySession } from "@/lib/session";
import { redirect } from "next/navigation";
import { AdminNav } from "./AdminNav";

async function logoutAction() {
  "use server";
  await destroySession();
  redirect("/admin/login");
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <div className="min-h-svh">
      {session && <AdminNav email={session.email} logoutAction={logoutAction} />}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6">{children}</main>
    </div>
  );
}
