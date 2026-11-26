import { SITE } from "@/data/site";

const tours = [
  { tour: 38, temps: "1:32.614", note: "" },
  { tour: 39, temps: "1:32.208", note: "" },
  { tour: 40, temps: "1:32.097", note: "meilleur tour" },
  { tour: 41, temps: "1:58.730", note: "palette droite hors service" },
];

export default function Histoire() {
  return (
    <section className="bg-fond text-texte">
      <div className="cadre grid gap-14 py-24 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:py-36">
        <div>
          <h2 className="titre h2">
            La panne <span className="serif">du 41ᵉ tour</span>
          </h2>
          <div className="mt-8 max-w-xl space-y-5 text-lg">
            <p>
              Une course d&apos;endurance en ligne, un mardi soir. Noa roule en troisième position
              quand sa palette droite cesse de répondre. Le fabricant ne vend pas la pièce.
            </p>
            <p>
              Trois soirées plus tard, le volant est en morceaux sur la table de la cuisine. Noa
              dessine alors un moyeu où chaque pièce tient avec des vis et se branche sans soudure.
              {" "}
              {SITE.nom} est né de ce plan.
            </p>
          </div>
        </div>

        <table className="w-full border-collapse text-left tabular-nums lg:mt-24">
          <caption className="sr-only">Les quatre derniers tours de la course de Noa</caption>
          <thead>
            <tr className="text-sm text-doux">
              <th scope="col" className="pb-3 font-normal">Tour</th>
              <th scope="col" className="pb-3 font-normal">Temps</th>
              <th scope="col" className="pb-3 font-normal">En piste</th>
            </tr>
          </thead>
          <tbody>
            {tours.map(({ tour, temps, note }) => (
              <tr
                key={tour}
                className={
                  tour === 41
                    ? "bg-accent font-bold text-sur-accent"
                    : "border-t border-texte/20"
                }
              >
                <th scope="row" className="titre py-5 pl-3 text-3xl sm:text-5xl">{tour}</th>
                <td className="py-5 pr-3 text-xl sm:text-2xl">{temps}</td>
                <td className="py-5 pr-3 text-sm sm:text-base">{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
