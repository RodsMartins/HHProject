export function InvalidLink() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--bg)] px-6">
      <div className="max-w-md text-center">
        <div className="text-3xl mb-4">🔗</div>
        <h1 className="font-serif text-2xl text-slate-900 mb-3">
          Ce lien n&apos;est plus valide
        </h1>
        <p className="text-[15px] leading-relaxed text-slate-600">
          Le questionnaire a peut-être déjà été rempli, ou le lien a été
          désactivé. Si tu penses qu&apos;il s&apos;agit d&apos;une erreur,
          contacte la personne qui t&apos;a envoyé ce lien.
        </p>
      </div>
    </main>
  );
}
