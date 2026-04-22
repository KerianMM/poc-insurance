import type { BesoinId } from './besoin';
import type { EtatCouverture } from './etat-couverture';
import {
  aGarantiesSansBesoinId,
  axesTriesParPonderations,
} from './narratif-helpers';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import type { RegleNarratif } from './regle-narratif';

const MAX_POINTS_FORTS = 3;

/**
 * Classement de sévérité spécifique à ATYPIQUE — intègre les vetos
 * entre MAL_COUVERT et SUR_COUVERT. Plus c'est haut, pire c'est.
 * Ordre : MAL > veto > SUR > PARTIEL > ADEQUAT.
 */
function niveauFriction(evaluation: EvaluationBesoin): number {
  if (evaluation.etat === 'MAL_COUVERT') return 4;
  if (evaluation.veto) return 3;
  const parEtat: Record<EtatCouverture, number> = {
    MAL_COUVERT: 4,
    SUR_COUVERT: 2,
    PARTIELLEMENT_COUVERT: 1,
    ADEQUAT: 0,
  };
  return parEtat[evaluation.etat];
}

/**
 * Règle narrative pour le scénario ATYPIQUE — 1 offre recommandée
 * car aucune offre du corpus ne couvre pleinement un besoin clé
 * (FEATURE.md §130). Matching honnête : on signale la limite.
 *
 * Produit :
 *  - angle : anglesParAxe[axe le plus pondéré]
 *  - pointsForts : 2-3 besoins ADEQUAT de cette offre (non-veto)
 *  - friction : le besoin qui a déclenché l'ATYPIQUE (pire état ; priorité
 *    MAL > veto > SUR > PARTIELLEMENT)
 *  - socle : 'garanties socle' si l'offre en porte
 */
export class RegleNarratifAtypique implements RegleNarratif {
  readonly scenario = 'ATYPIQUE' as const;

  enrichir(
    recommandation: Recommandation,
    ponderations: Ponderations,
  ): Recommandation {
    const axe = axesTriesParPonderations(ponderations)[0];
    return {
      ...recommandation,
      offres: recommandation.offres.map((or) => ({
        ...or,
        angle: or.offre.anglesParAxe[axe],
        pointsForts: pointsForts(or),
        friction: friction(or),
        socle: aGarantiesSansBesoinId(or.offre) ? 'garanties socle' : '',
      })),
    };
  }
}

function pointsForts(or: OffreRecommandee): readonly string[] {
  const besoins: BesoinId[] = [];
  for (const ev of or.evaluations) {
    if (ev.veto) continue;
    if (ev.etat === 'ADEQUAT') besoins.push(ev.besoinId);
  }
  return besoins.slice(0, MAX_POINTS_FORTS);
}

function friction(or: OffreRecommandee): string {
  let pire: { besoinId: BesoinId; severite: number } | null = null;
  for (const ev of or.evaluations) {
    const severite = niveauFriction(ev);
    if (severite === 0) continue;
    if (pire === null || severite > pire.severite) {
      pire = { besoinId: ev.besoinId, severite };
    }
  }
  return pire === null ? '' : pire.besoinId;
}
