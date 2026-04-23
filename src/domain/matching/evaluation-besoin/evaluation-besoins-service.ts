import type { BesoinExprime } from '../besoin-exprime';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Offre } from '../offre';
import type { RegleEvaluation } from './regle-evaluation';

/**
 * Service du contexte Matching — Temps 1 (scoring par besoin).
 *
 * Pour chaque BesoinExprime en entrée, applique la règle d'évaluation
 * correspondante (match par `besoinId`) et produit une EvaluationBesoin.
 *
 * Invariants :
 *  - Unicité : au plus une règle par `besoinId`. Construire avec deux
 *    règles pour un même besoin est une erreur de configuration.
 *  - Complétude : chaque BesoinExprime dont le `besoinId` a une règle
 *    produit une EvaluationBesoin. Un BesoinExprime sans règle
 *    correspondante est ignoré silencieusement (pas d'exception).
 *  - Idempotence : appliqué deux fois sur les mêmes inputs, produit deux
 *    listes structurellement identiques.
 *  - Pas d'effet de bord : besoins et offre reçus ne sont ni mutés ni
 *    conservés.
 */
export class EvaluationBesoinsService {
  private readonly regles: ReadonlyMap<string, RegleEvaluation>;

  constructor(regles: readonly RegleEvaluation[]) {
    const ids = regles.map((r) => r.besoinId);
    if (new Set(ids).size !== ids.length) {
      throw new Error(
        'EvaluationBesoinsService : plusieurs règles pour un même besoinId',
      );
    }
    this.regles = new Map(regles.map((r) => [r.besoinId, r]));
  }

  evaluer(
    besoins: readonly BesoinExprime[],
    offre: Offre,
  ): EvaluationBesoin[] {
    const resultats: EvaluationBesoin[] = [];
    for (const besoin of besoins) {
      const regle = this.regles.get(besoin.besoinId);
      if (regle === undefined) continue;
      resultats.push(regle.evaluer(besoin, offre));
    }
    return resultats;
  }
}
