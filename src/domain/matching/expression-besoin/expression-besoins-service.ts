import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';

/**
 * Service du contexte Matching. Orchestre l'application des règles
 * d'expression sur les réponses d'un Profil et retourne la liste
 * (potentiellement vide) des BesoinExprime produits.
 *
 * Invariants :
 *  - Unicité : au plus une règle par `besoinId` dans le catalogue injecté ;
 *    construire le service avec deux règles pour un même besoin est une
 *    erreur de configuration.
 *  - Idempotence : appliqué deux fois au même jeu de réponses, produit
 *    deux listes structurellement identiques (ordre des besoinId stable,
 *    valeurs identiques).
 *  - Pas d'effet de bord : les réponses reçues ne sont ni mutées ni
 *    conservées en interne.
 */
export class ExpressionBesoinsService {
  private readonly regles: readonly RegleExpressionBesoin[];

  constructor(regles: readonly RegleExpressionBesoin[]) {
    const ids = regles.map((r) => r.besoinId);
    if (new Set(ids).size !== ids.length) {
      throw new Error(
        'ExpressionBesoinsService : plusieurs règles pour un même besoinId',
      );
    }
    this.regles = regles;
  }

  exprimer(reponses: readonly ReponseMatching[]): BesoinExprime[] {
    const resultats: BesoinExprime[] = [];
    for (const regle of this.regles) {
      const besoin = regle.appliquer(reponses);
      if (besoin !== null) {
        resultats.push(besoin);
      }
    }
    return resultats;
  }
}
