import Avis from "@/components/Avis";
import BoutonAction from "@/components/BoutonAction";
import Commande from "@/components/Commande";
import DonneesProduit from "@/components/DonneesProduit";
import Hero from "@/components/Hero";
import Histoire from "@/components/Histoire";
import Intro from "@/components/Intro";
import Probleme from "@/components/Probleme";
import Questions from "@/components/Questions";
import Solution from "@/components/Solution";
import Tarifs from "@/components/Tarifs";
import { SITE } from "@/data/site";

export default function Page() {
  return (
    <>
      <Intro />

      <header className="bg-fond text-texte">
        <div className="cadre flex min-h-[5.5rem] items-center justify-between gap-4">
          <p className="titre text-2xl">{SITE.nom}</p>
          <div className="hidden sm:block">
            <BoutonAction compact reassurance={false} />
          </div>
        </div>
      </header>

      <main>
        <Hero />
        <Probleme />
        <Histoire />
        <Solution />
        <Tarifs />
        <Avis />
        <Questions />
      </main>

      <footer className="sombre bg-fond text-texte">
        <div className="cadre py-10 text-sm text-doux">
          <p>
            {SITE.nom} : produit, prix et avis fictifs. Page réalisée pour un projet de cours.
          </p>
        </div>
      </footer>

      <Commande />
      <DonneesProduit />
    </>
  );
}
