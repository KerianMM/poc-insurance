import type { BesoinId } from './besoin';
import {
  SEVERITE_FRICTION,
  aGarantiesSansBesoinId,
  axesTriesParPonderations,
} from './narratif-helpers';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import type { RegleNarratif } from './regle-narratif';

const MAX_POINTS_FORTS = 3;

/**
 * Règle narrative pour le scénario CONVERGENT — les 2 meilleures offres
 * racontent la même histoire, on bascule sur 1 offre dominante
 * (FEATURE.md §131).
 *
 * Produit :
 *  - angle : anglesParAxe[axe le plus pondéré]
 *  - pointsForts : 2-3 besoins ADEQUAT de l'offre (non-veto)
 *  - friction : pire état non-veto (MAL > SUR > PARTIEL)
 *  - socle : 'garanties socle' si l'offre en porte
 */
export class RegleNarratifConvergent implements RegleNarratif {
  readonly scenario = 'CONVERGENT' as const;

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
    if (ev.veto) continue;
    const severite = SEVERITE_FRICTION[ev.etat];
    if (severite === 0) continue;
    if (pire === null || severite > pire.severite) {
      pire = { besoinId: ev.besoinId, severite };
    }
  }
  return pire === null ? '' : pire.besoinId;
}
