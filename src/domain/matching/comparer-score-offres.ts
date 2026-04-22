import { ORDRE_AXES, type AxePreference } from './axe-preference';
import type { Ponderations } from './ponderations';
import type { ScoreOffre } from './score-offre';

const CLE_PONDERATION: Record<AxePreference, keyof Ponderations> = {
  IMMEDIATETE: 'immediatete',
  LISIBILITE: 'lisibilite',
  EVOLUTIVITE: 'evolutivite',
};

function axesTriesParPonderations(p: Ponderations): readonly AxePreference[] {
  return [...ORDRE_AXES].sort((a, b) => {
    const diff = p[CLE_PONDERATION[b]] - p[CLE_PONDERATION[a]];
    if (diff !== 0) return diff;
    return ORDRE_AXES.indexOf(a) - ORDRE_AXES.indexOf(b);
  });
}

export function comparerScoreOffres(
  a: ScoreOffre,
  b: ScoreOffre,
  ponderations: Ponderations,
): number {
  if (a.veto !== b.veto) return a.veto ? 1 : -1;

  if (a.scoreBesoin !== b.scoreBesoin) {
    return b.scoreBesoin - a.scoreBesoin;
  }

  for (const axe of axesTriesParPonderations(ponderations)) {
    if (a.couvertureParAxe[axe] !== b.couvertureParAxe[axe]) {
      return b.couvertureParAxe[axe] - a.couvertureParAxe[axe];
    }
  }

  const adequationA = a.nbSurCouvert + a.nbPartiellement;
  const adequationB = b.nbSurCouvert + b.nbPartiellement;
  if (adequationA !== adequationB) return adequationA - adequationB;

  if (a.nbMalCouvertNonVeto !== b.nbMalCouvertNonVeto) {
    return a.nbMalCouvertNonVeto - b.nbMalCouvertNonVeto;
  }

  return 0;
}
