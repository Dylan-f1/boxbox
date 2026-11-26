import { avis } from "@/data/avis";

// Chaque avis est décalé : une grille de départ plutôt que trois cartes alignées.
const DECALAGES = ["lg:mr-[34%]", "lg:ml-[26%] lg:mr-[8%]", "lg:ml-[48%]"];

export default function Avis() {
  return (
    <section className="sombre bg-fond text-texte">
      <div className="cadre py-24 lg:py-36">
        <h2 className="titre h2 max-w-4xl">
          Après <span className="serif">le premier montage</span>
        </h2>
        <p className="mt-8 inline-block border-2 border-accent px-4 py-2 font-bold">
          Avis fictifs, écrits pour ce projet de cours.
        </p>
        <ul className="mt-16 space-y-14">
          {avis.map((temoin, i) => (
            <li key={temoin.prenom} className={DECALAGES[i % DECALAGES.length]}>
              <figure className="border-l-4 border-accent pl-6">
                <blockquote className="serif text-2xl leading-snug sm:text-3xl">
                  «&nbsp;{temoin.texte}&nbsp;»
                </blockquote>
                <figcaption className="mt-4 text-doux">
                  <strong className="text-texte">{temoin.prenom}</strong>, {temoin.contexte} (avis
                  fictif)
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
