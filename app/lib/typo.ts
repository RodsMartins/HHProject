// Typographie française : empêche la ponctuation double ( : ; ! ? « » )
// de passer seule à la ligne en remplaçant l'espace qui la précède/suit
// par une espace fine insécable (U+202F) — invisible mais non sécable.
const NNBSP = " "; // espace fine insécable

export function fr(s: string | undefined | null): string {
  if (!s) return s ?? "";
  return s
    // espace (normal/insécable/fine) avant une ponctuation double -> espace fine insécable
    .replace(/[   ]+([:;!?»])/g, `${NNBSP}$1`)
    // guillemet ouvrant suivi d'un espace -> guillemet + espace fine insécable
    .replace(/(«)[   ]+/g, `$1${NNBSP}`);
}
