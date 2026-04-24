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

const POURQUOI_SCENARIO: Record<Scenario, string> = {
  NOMINAL:
    'Vos réponses font émerger deux offres qui se différencient franchement. Aucune ne domine clairement l\'autre, aucune ne pose de limite bloquante.',
  TENSION:
    'Deux offres ressortent, mais chacune excelle sur une priorité différente parmi celles que vous avez valorisées. Le choix dépend de ce qui compte le plus pour vous.',
  CONVERGENT:
    'Les deux meilleures offres sur votre profil racontent la même histoire. Plutôt que de vous en proposer deux quasi identiques, nous basculons sur celle qui ressort.',
  ATYPIQUE:
    "Aucune offre de notre sélection ne couvre pleinement un de vos besoins importants. Plutôt que de faire semblant, nous vous l'indiquons clairement.",
  MINIMAL:
    "Vous n'avez pas exprimé de besoin particulier au-delà du socle. Deux offres au socle suffisent, mais nous vous les présentons sous deux angles opposés pour nourrir votre choix.",
};

const CE_QUE_VOUS_VOYEZ_SCENARIO: Record<Scenario, string> = {
  NOMINAL:
    "Deux offres, à comparer. Pour chacune, les points forts sont ce sur quoi elle fait mieux que l'autre, et nous affichons sa limite la plus gênante.",
  TENSION:
    'Deux offres. Pour chacune, nous mettons en avant la priorité sur laquelle elle est forte, pour rendre le partage tangible.',
  CONVERGENT:
    'Une seule offre. Ses points forts sont les besoins qu\'elle couvre bien, et nous affichons sa limite la plus gênante.',
  ATYPIQUE:
    "Une seule offre — celle qui s'en approche le plus. La limite affichée est précisément le besoin non couvert, pour que vous arbitriez en connaissance de cause.",
  MINIMAL:
    "Deux offres, l'une jouant la carte de la simplicité, l'autre celle de la modularité. Pas de points forts ni de limite à mettre en avant : aucun besoin spécifique à évaluer.",
};

export function SyntheseProfil({
  scenario,
}: {
  scenario: Scenario;
}): ReactElement {
  return (
    <div>
      <h2 className="card-title text-xl">{LIBELLE_SCENARIO[scenario]}</h2>
      <p className="mt-1 text-base-content/70">{PHRASE_SCENARIO[scenario]}</p>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-base-content/70 hover:text-base-content">
          En savoir plus
        </summary>
        <div className="mt-2 space-y-2 text-base-content/80">
          <p>
            <span className="font-semibold">Pourquoi ce profil ?</span>{' '}
            {POURQUOI_SCENARIO[scenario]}
          </p>
          <p>
            <span className="font-semibold">Ce que vous voyez dans la suite.</span>{' '}
            {CE_QUE_VOUS_VOYEZ_SCENARIO[scenario]}
          </p>
        </div>
      </details>
    </div>
  );
}

export function PrioritesProfil({
  ponderations,
}: {
  ponderations: Ponderations;
}): ReactElement {
  const axesOrdonnes = axesNonNulsTries(ponderations);
  return <p className="text-sm">{formaterPriorites(axesOrdonnes)}</p>;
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
