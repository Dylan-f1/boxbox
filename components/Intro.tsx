// À l'arrivée, le nom couvre l'écran puis se démonte : six pièces, une par lettre, qui partent
// et découvrent la page. Tout est en CSS (app/globals.css) : rien à charger, la page est déjà là
// dessous, et sans animation (mouvement réduit) rien ne s'affiche.
import type { CSSProperties } from "react";
import { SITE } from "@/data/site";

export default function Intro() {
  return (
    <div className="intro" aria-hidden="true" data-intro>
      {[...SITE.nom].map((lettre, i) => (
        <span key={i} className="intro-piece" style={{ "--i": i } as CSSProperties}>
          <span className="intro-lettre titre">{lettre}</span>
        </span>
      ))}
    </div>
  );
}
