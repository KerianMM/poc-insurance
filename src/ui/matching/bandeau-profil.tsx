import type { ReactElement } from 'react';
import { ORDRE_AXES, type AxePreference } from '../../domain/matching/axe-preference';
import { CLE_PONDERATION } from '../../domain/matching/narratif/narratif-helpers';
import type { Ponderations } from '../../domain/matching/ponderations';
import type { Scenario } from '../../domain/matching/scenario';

const LIBELLE_AXE: Record<AxePreference, string> = {
  IMMEDIATETE: 'immédiateté',
  LISIBILITE: 'lisibilité',
  EVOLUTIVITE: 'évolutivité',
};

const LIBELLE_SCENARIO: Record<Scenario, string> = {
  NOMINAL: 'Profil distinctif',
  TENSION: 'Profil en tension',
  CONVERGENT: 'Profil convergent',
  ATYPIQUE: 'Profil atypique',
  MINIMAL: 'Profil minimal',
};

const PHRASE_SCENARIO: Record<Scenario, string> = {
  NOMINAL:
    'Deux offres se distinguent sur votre profil — voici ce que chacune apporte.',
  TENSION:
    'Deux offres tirent chacune sur une priorité différente — le choix relève de votre compromis.',
  CONVERGENT:
    "Nous n'avons retenu qu'une offre : les deux premières racontaient la même histoire.",
  ATYPIQUE:
    "Aucune offre ne couvre pleinement un de vos besoins — nous proposons celle qui s'en approche le plus.",
  MINIMAL:
    "Vous n'avez exprimé aucun besoin au-delà du socle — deux angles différents pour démarrer.",
};

export interface ProprietesBandeauProfil {
  scenario: Scenario;
  ponderations: Ponderations;
}

export function BandeauProfil({
  scenario,
  ponderations,
}: ProprietesBandeauProfil): ReactElement {
  const axesOrdonnes = axesNonNulsTries(ponderations);
  return (
    <section className="card bg-base-100">
      <div className="card-body gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {LIBELLE_SCENARIO[scenario]}
          </h2>
          <p className="text-base-content/70">
            {PHRASE_SCENARIO[scenario]}
          </p>
        </div>
        <p className="text-sm">{formaterPriorites(axesOrdonnes)}</p>
      </div>
    </section>
  );
}

function axesNonNulsTries(p: Ponderations): readonly AxePreference[] {
  return [...ORDRE_AXES]
    .filter((axe) => p[CLE_PONDERATION[axe]] > 0)
    .sort((a, b) => {
      const diff = p[CLE_PONDERATION[b]] - p[CLE_PONDERATION[a]];
      if (diff !== 0) return diff;
      return ORDRE_AXES.indexOf(a) - ORDRE_AXES.indexOf(b);
    });
}

function formaterPriorites(axes: readonly AxePreference[]): string {
  if (axes.length === 0) return 'Aucune priorité exprimée — profil neutre sur les trois axes.';
  if (axes.length === 1) return `Vous privilégiez : ${LIBELLE_AXE[axes[0]]}.`;
  const [premier, ...reste] = axes;
  const suite = reste.map((a) => LIBELLE_AXE[a]).join(', puis ');
  return `Vous privilégiez : ${LIBELLE_AXE[premier]}, puis ${suite}.`;
}
