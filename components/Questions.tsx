import BoutonAction from "./BoutonAction";
import Traces from "./Traces";
import { questions } from "@/data/questions";

export default function Questions() {
  return (
    <section className="bg-fond text-texte">
      <div className="cadre grid gap-12 py-24 lg:grid-cols-[1fr_1.3fr] lg:py-36">
        <h2 className="titre h2">
          Avant <span className="serif">de commander</span>
        </h2>
        <div>
          {questions.map((q) => (
            <details key={q.question} className="question border-t border-texte/30">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-lg font-bold">
                {q.question}
              </summary>
              <p className="max-w-xl pb-6 text-doux">{q.reponse}</p>
            </details>
          ))}
        </div>
      </div>

      <div className="relative isolate overflow-hidden bg-accent text-sur-accent">
        <Traces className="-z-10 opacity-60 [--trace:#ffffff33]" />
        <div className="cadre py-24 lg:py-32">
          <p className="titre h2 max-w-4xl">
            Gardez le volant. <span className="serif">Changez la pièce.</span>
          </p>
          <div className="final mt-10">
            <BoutonAction />
          </div>
        </div>
      </div>
    </section>
  );
}
