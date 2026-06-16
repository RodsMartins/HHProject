export const metadata = { title: "À bientôt" };

export default function AuRevoirPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--bg)] px-6">
      <div className="max-w-md text-center">
        <div className="text-3xl mb-4">👋</div>
        <h1 className="font-serif text-2xl text-slate-900 mb-3">À bientôt</h1>
        <p className="text-[15px] leading-relaxed text-slate-600">
          Tu es déconnecté·e. Pour revenir, ouvre à nouveau le lien personnel qui
          t&apos;a été envoyé, puis saisis ton mot de passe.
        </p>
      </div>
    </main>
  );
}
