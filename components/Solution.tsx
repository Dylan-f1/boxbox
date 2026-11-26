import Montage from "./Montage";

const benefices = [
  {
    titre: "Une panne coûte le prix d'une pièce",
    preuve: "Palettes, boutons et jantes se rachètent seuls. Une palette vaut 12 €.",
  },
  {
    titre: "Le volant suit votre niveau",
    preuve: "Le même moyeu reçoit la jante ronde pour débuter, puis la jante monoplace.",
  },
  {
    titre: "Vous savez le réparer",
    preuve: "Vous l'avez monté en une soirée : des vis, des connecteurs, aucune soudure.",
  },
];

export default function Solution() {
  // Pas d'overflow caché ici : il empêcherait la scène de montage de rester fixe.
  return (
    <section className="sombre bg-fond text-texte">
      <div className="cadre pt-24 lg:pt-36">
        <h2 className="titre h2 max-w-4xl">
          Un volant <span className="serif">qui se répare au tournevis</span>
        </h2>
      </div>
      <Montage />
      <div className="cadre grid gap-10 pb-24 md:grid-cols-3 lg:pb-36">
        {benefices.map((benefice) => (
          <div key={benefice.titre} className="border-t-4 border-accent pt-5">
            <h3 className="serif text-3xl leading-tight">{benefice.titre}</h3>
            <p className="mt-3 text-doux">{benefice.preuve}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
