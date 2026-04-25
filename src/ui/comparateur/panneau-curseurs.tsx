import type { ReactElement } from 'react';
import type { Ajustement } from '../../domain/comparateur/ajustement.ts';
import type { ColonneComparaison } from '../../domain/comparateur/colonne-comparaison.ts';
import type { CurseurPoste } from '../../domain/comparateur/curseurs.ts';

export interface ProprietesPanneauCurseurs {
  readonly colonne: ColonneComparaison;
  readonly libelleReset: string;
  readonly onAjuster: (ajustement: Ajustement) => void;
  readonly onReset: () => void;
}

export function PanneauCurseurs({
  colonne,
  libelleReset,
  onAjuster,
  onReset,
}: ProprietesPanneauCurseurs): ReactElement {
  return (
    <div className="px-4 py-3">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-base-content/60">
        Ajuster {colonne.offreCourante.libelleGamme}
      </h3>
      <ul className="flex flex-col gap-1">
        {colonne.offreCourante.curseurs.postes.map((c) => (
          <CurseurView
            key={c.posteId}
            curseur={c}
            onPlus={() => onAjuster({ posteId: c.posteId, sens: '+' })}
            onMoins={() => onAjuster({ posteId: c.posteId, sens: '-' })}
          />
        ))}
      </ul>
      <button
        type="button"
        className="btn btn-ghost btn-sm mt-2"
        disabled={!colonne.estModifiee}
        onClick={onReset}
      >
        ↺ {libelleReset}
      </button>
    </div>
  );
}

function CurseurView({
  curseur,
  onPlus,
  onMoins,
}: {
  curseur: CurseurPoste;
  onPlus: () => void;
  onMoins: () => void;
}): ReactElement {
  const plusDisponible = curseur.sensDisponibles.includes('+');
  const moinsDisponible = curseur.sensDisponibles.includes('-');
  return (
    <li className="flex items-center justify-between gap-3 py-1">
      <span className="flex-1 text-sm">{curseur.libelle}</span>
      <span className="font-mono text-xs text-base-content/60" aria-label="progression">
        {curseur.niveauCourant} / {curseur.niveauMax}
      </span>
      <div className="join">
        <button
          type="button"
          className="btn btn-xs btn-outline join-item"
          disabled={!moinsDisponible}
          onClick={onMoins}
          aria-label={`Réduire ${curseur.libelle}`}
        >
          −
        </button>
        <button
          type="button"
          className="btn btn-xs btn-outline join-item"
          disabled={!plusDisponible}
          onClick={onPlus}
          aria-label={`Augmenter ${curseur.libelle}`}
        >
          +
        </button>
      </div>
    </li>
  );
}
