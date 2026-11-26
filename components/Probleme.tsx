const genes = [
  {
    titre: "La pièce ne se vend pas seule",
    texte: "Un contacteur de quelques euros lâche, et la solution proposée est un volant neuf.",
  },
  {
    titre: "Rien ne s'ouvre sans abîmer",
    texte: "Coque clipsée, colle, vis cachées : réparer devient une opération à risque.",
  },
  {
    titre: "Vous progressez, votre jante non",
    texte: "Passer d'une jante ronde à une monoplace revient souvent à tout racheter.",
  },
];

export default function Probleme() {
  return (
    <section className="sombre bg-fond text-texte">
      <div className="cadre py-24 lg:py-36">
        <h2 className="titre h2 max-w-5xl">
          Une palette lâche, <span className="serif">et tout le volant finit au placard</span>
        </h2>
        <ul className="mt-16 lg:ml-[18%]">
          {genes.map((gene) => (
            <li
              key={gene.titre}
              className="grid gap-3 border-t border-texte/20 py-8 md:grid-cols-2 md:gap-10"
            >
              <h3 className="serif text-3xl leading-tight">{gene.titre}</h3>
              <p className="max-w-md text-lg text-doux">{gene.texte}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
