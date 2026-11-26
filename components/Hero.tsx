import BoutonAction from "./BoutonAction";
import Traces from "./Traces";
import Volant3D from "./Volant3D";
import { ACCENT, SITE } from "@/data/site";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-fond text-texte">
      <Traces className="-z-10" />
      <div className="cadre grid items-center gap-y-6 pb-16 pt-6 lg:min-h-[calc(100svh-5.5rem)] lg:grid-cols-[1.05fr_1fr] lg:pb-20">
        <div className="relative z-10">
          <h1 className="hero-titre">
            <span className="titre block">Une pièce casse&nbsp;?</span>
            <span className="serif block">Changez-la,</span>
            <span className="serif block">pas le volant.</span>
          </h1>
          <p className="mb-8 mt-7 max-w-md text-lg">
            {SITE.nom} est un volant de simulation de course à monter vous-même. Chaque pièce se
            dévisse, se remplace et se rachète seule.
          </p>
          <BoutonAction />
        </div>
        <Volant3D
          mode="hero"
          jante="monoplace"
          couleur={ACCENT}
          titre={`Le volant ${SITE.nom} en 3D, avec sa jante monoplace en carbone`}
          className="aspect-[6/5] w-full lg:-ml-10"
        />
      </div>
    </section>
  );
}
