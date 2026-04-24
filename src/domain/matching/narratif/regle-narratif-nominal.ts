import type { AxePreference } from '../axe-preference';
import type { BesoinId } from '../besoin';
import type { EvaluationBesoin } from '../evaluation-besoin/evaluation-besoin';
import type { Friction } from '../friction';
import {
  QUALITE_ETAT,
  SEVERITE_FRICTION,
  axesTriesParPonderations,
  toFriction,
} from './narratif-helpers';
import type { OffreRecommandee } from '../offre-recommandee';
import type { Ponderations } from '../ponderations';
import type { Recommandation } from '../recommandation';
import type { RegleNarratif } from './regle-narratif';

const MAX_POINTS_FORTS = 3;

/**
 * Règle narrative pour le scénario NOMINAL — 2 offres qui se différencient.
 *
 * Produit :
 *  - angle : choisi dans Offre.anglesParAxe selon l'axe le plus pondéré
 *  - pointsForts : 2-3 besoins où CETTE offre est meilleure que l'AUTRE
 *    (état supérieur ou contraintes plus avantageuses)
 *  - friction : limite la plus impactante pour le profil (pire état non-veto)
 */
export class RegleNarratifNominal implements RegleNarratif {
  readonly scenario = 'NOMINAL' as const;

  enrichir(
    recommandation: Recommandation,
    ponderations: Ponderations,
  ): Recommandation {
    const axe = axesTriesParPonderations(ponderations)[0];
    const offres = recommandation.offres.map((or) =>
      enrichirOffre(or, recommandation.offres, axe),
    );
    return { ...recommandation, offres };
  }
}

function enrichirOffre(
  or: OffreRecommandee,
  toutes: readonly OffreRecommandee[],
  axe: AxePreference,
): OffreRecommandee {
  const autres = toutes.filter((o) => o !== or);
  return {
    ...or,
    angle: or.offre.anglesParAxe[axe],
    pointsForts: pointsForts(or, autres),
    friction: friction(or),
  };
}

function pointsForts(
  or: OffreRecommandee,
  autres: readonly OffreRecommandee[],
): readonly string[] {
  if (autres.length === 0) return [];
  const autre = autres[0];
  const gains: Array<{ besoinId: BesoinId; ecart: number }> = [];
  for (const ev of or.evaluations) {
    if (ev.veto) continue;
    const autreEv = autre.evaluations.find((e) => e.besoinId === ev.besoinId);
    if (autreEv === undefined || autreEv.veto) continue;
    const ecart = QUALITE_ETAT[ev.etat] - QUALITE_ETAT[autreEv.etat];
    if (ecart > 0) gains.push({ besoinId: ev.besoinId, ecart });
  }
  gains.sort((a, b) => b.ecart - a.ecart);
  return gains.slice(0, MAX_POINTS_FORTS).map((g) => g.besoinId);
}

function friction(or: OffreRecommandee): Friction | null {
  let pire: EvaluationBesoin | null = null;
  for (const ev of or.evaluations) {
    if (ev.veto) continue;
    if (ev.etat === 'ADEQUAT') continue;
    if (pire === null || SEVERITE_FRICTION[ev.etat] > SEVERITE_FRICTION[pire.etat]) {
      pire = ev;
    }
  }
  return pire === null ? null : toFriction(pire);
}

