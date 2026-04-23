import type { EtatCouverture } from './etat-couverture';
import type { EvaluationBesoin } from './evaluation-besoin/evaluation-besoin';
import type { Offre } from './offre';
import type { ScoreOffre } from './score-offre';

const BAREME_ETAT: Record<EtatCouverture, number> = {
  ADEQUAT: 3,
  SUR_COUVERT: 2,
  PARTIELLEMENT_COUVERT: 1,
  MAL_COUVERT: 0,
};

/**
 * Produit un ScoreOffre — pur comptage des évaluations et caractéristiques,
 * sans modulation pondérée.
 *
 * Les Ponderations PRIORITES interviennent ailleurs : dans comparerScoreOffres
 * (tie-breaker par axe le plus pondéré, cf. FEATURE.md §118).
 */
export class CompteurScoreOffre {
  scorer(
    evaluations: readonly EvaluationBesoin[],
    offre: Offre,
  ): ScoreOffre {
    const nonVetos = evaluations.filter((e) => !e.veto);
    const vetos = evaluations.filter((e) => e.veto);

    const couvertureParAxe = { IMMEDIATETE: 0, LISIBILITE: 0, EVOLUTIVITE: 0 };
    for (const c of offre.caracteristiques) {
      couvertureParAxe[c.axe]++;
    }

    return {
      offre,
      scoreBesoin: nonVetos.reduce((s, e) => s + BAREME_ETAT[e.etat], 0),
      scoreBesoinMax: nonVetos.length * 3,
      couvertureParAxe,
      nbSurCouvert: nonVetos.filter((e) => e.etat === 'SUR_COUVERT').length,
      nbPartiellement: nonVetos.filter((e) => e.etat === 'PARTIELLEMENT_COUVERT').length,
      nbMalCouvertNonVeto: nonVetos.filter((e) => e.etat === 'MAL_COUVERT').length,
      veto: vetos.length > 0,
      motifVeto: vetos.map((e) => e.besoinId),
    };
  }
}
