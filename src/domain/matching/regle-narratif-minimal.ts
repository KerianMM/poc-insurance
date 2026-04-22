import type { AxePreference } from './axe-preference';
import {
  aGarantiesSansBesoinId,
  axesTriesParPonderations,
} from './narratif-helpers';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import type { RegleNarratif } from './regle-narratif';

/**
 * Règle narrative pour le scénario MINIMAL — profil sans besoin au-delà
 * du socle. Deux offres au socle avec des angles opposés pour nourrir
 * la décision (FEATURE.md §128).
 *
 * Produit :
 *  - angle rang 1 : anglesParAxe[axe le plus pondéré]
 *  - angle rang 2 : anglesParAxe[axe le moins pondéré] (opposer)
 *  - pointsForts : [] (aucun besoin exprimé → rien à valoriser)
 *  - friction : '' (aucun besoin exprimé → rien à signaler)
 *  - socle : 'garanties socle' si l'offre en porte, sinon vide
 */
export class RegleNarratifMinimal implements RegleNarratif {
  readonly scenario = 'MINIMAL' as const;

  enrichir(
    recommandation: Recommandation,
    ponderations: Ponderations,
  ): Recommandation {
    const axes = axesTriesParPonderations(ponderations);
    const axePremier = axes[0];
    const axeDernier = axes[axes.length - 1];
    return {
      ...recommandation,
      offres: recommandation.offres.map((or) => enrichirOffre(or, axePremier, axeDernier)),
    };
  }
}

function enrichirOffre(
  or: OffreRecommandee,
  axePremier: AxePreference,
  axeDernier: AxePreference,
): OffreRecommandee {
  const axe = or.rang === 1 ? axePremier : axeDernier;
  return {
    ...or,
    angle: or.offre.anglesParAxe[axe],
    pointsForts: [],
    friction: '',
    socle: aGarantiesSansBesoinId(or.offre) ? 'garanties socle' : '',
  };
}
