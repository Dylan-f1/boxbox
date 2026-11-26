import { ACTION, REASSURANCES } from "@/data/site";

// Le même bouton partout. Il ouvre la fenêtre <Commande /> grâce à l'attribut HTML popover.
export default function BoutonAction({
  reassurance = true,
  compact = false,
}: {
  reassurance?: boolean;
  compact?: boolean;
}) {
  return (
    <div>
      <button
        type="button"
        popoverTarget="commande"
        className={`bouton inline-flex items-stretch bg-accent font-bold text-sur-accent ${
          compact ? "text-sm" : "text-base sm:text-lg"
        }`}
      >
        <span className={compact ? "px-4 py-2.5" : "px-4 py-4 sm:px-7"}>{ACTION.texte}</span>
        <span
          className={`flex items-center whitespace-nowrap border-l border-sur-accent/40 tabular-nums ${
            compact ? "px-3" : "px-3.5 sm:px-5"
          }`}
        >
          {ACTION.prix}
        </span>
      </button>
      {reassurance && (
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-doux">
          {REASSURANCES.map((ligne) => (
            <li key={ligne} className="puce">
              {ligne}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
