export default function Commande() {
  return (
    <div
      id="commande"
      popover="auto"
      role="dialog"
      aria-labelledby="commande-titre"
      className="sombre commande m-auto w-[min(92vw,28rem)] border-t-8 border-accent bg-fond p-8 text-texte"
    >
      <p id="commande-titre" className="titre text-2xl">
        Boutique fictive
      </p>
      <p className="mt-4 text-doux">
        Ce volant est un produit inventé pour un projet de cours. Aucune commande n&apos;est
        enregistrée et aucun paiement n&apos;est demandé.
      </p>
      <button
        type="button"
        popoverTarget="commande"
        popoverTargetAction="hide"
        className="mt-6 border-2 border-texte px-5 py-2.5 font-bold hover:bg-texte hover:text-fond"
      >
        Revenir à la page
      </button>
    </div>
  );
}
