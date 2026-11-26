import BoutonAction from "./BoutonAction";
import { offres } from "@/data/offres";

export default function Tarifs() {
  return (
    <section id="tarifs" className="bg-fond text-texte">
      <div className="cadre py-24 lg:py-36">
        <h2 className="titre h2 max-w-4xl">
          Choisissez <span className="serif">votre kit</span>
        </h2>
        <div className="mt-16 grid items-end gap-6 lg:grid-cols-[1fr_1.2fr_1fr] lg:gap-0">
          {offres.map((offre) => (
            <article
              key={offre.id}
              className={
                offre.vedette
                  ? "sombre border-t-8 border-accent bg-fond p-8 text-texte sm:p-10 lg:py-16"
                  : "border-y-2 border-texte p-8"
              }
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="serif text-3xl">{offre.nom}</h3>
                {offre.vedette && (
                  <p className="bg-accent px-3 py-1 text-sm font-bold text-sur-accent">
                    Celui que nous conseillons
                  </p>
                )}
              </div>
              <p className="titre mt-4 text-6xl tabular-nums">{offre.prix} €</p>
              <p className="mt-3 text-doux">{offre.resume}</p>
              <ul className="mt-6">
                {offre.contenu.map((ligne) => (
                  <li key={ligne} className="border-t border-texte/20 py-3">
                    {ligne}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                popoverTarget="commande"
                className="mt-6 w-full border-2 border-texte px-5 py-3 font-bold hover:bg-texte hover:text-fond"
              >
                Choisir {offre.nom}
              </button>
            </article>
          ))}
        </div>
        <div className="mt-16">
          <BoutonAction />
        </div>
      </div>
    </section>
  );
}
