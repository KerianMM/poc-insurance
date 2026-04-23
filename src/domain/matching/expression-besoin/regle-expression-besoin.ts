import type { BesoinExprime } from '../besoin-exprime';
import type { BesoinId } from '../besoin';
import type { ReponseMatching } from '../reponse-matching';

/**
 * Port interne au contexte Matching : règle d'expression d'un Besoin
 * catalogue à partir des réponses du profil.
 *
 * Une règle par `besoinId` (invariant enforce par `ExpressionBesoinsService`).
 * Elle connaît ses questions d'intérêt, ses valeurs normalisées de
 * `contexte`, et la condition qui positionne `eventuel`.
 *
 * Retourne `null` quand le besoin n'est pas exprimé par le jeu de
 * réponses reçu (question non posée, option non déclenchante, branche
 * conditionnelle non activée).
 */
export interface RegleExpressionBesoin {
  readonly besoinId: BesoinId;
  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null;
}
