import type { BesoinId } from '../besoin';
import type { BesoinExprime } from '../besoin-exprime';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Offre } from '../offre';

/**
 * Port interne au contexte Matching : règle d'évaluation d'une Offre face
 * à un BesoinExprime donné.
 *
 * Une règle par `besoinId`. Elle connaît :
 *  - comment trouver les Garantie pertinentes dans l'Offre
 *  - les seuils de couverture (ADEQUAT / SUR_COUVERT / PARTIELLEMENT /
 *    MAL_COUVERT) qui s'appliquent à son besoin
 *  - les conditions spécifiques de veto (carence applicable, contraintes
 *    rédhibitoires pour un besoin court-terme)
 *
 * Contrairement à RegleExpressionBesoin, `evaluer` retourne toujours une
 * EvaluationBesoin — l'absence de garantie n'est pas nulle, c'est l'état
 * MAL_COUVERT qui le porte.
 */
export interface RegleEvaluation {
  readonly besoinId: BesoinId;
  evaluer(besoin: BesoinExprime, offre: Offre): EvaluationBesoin;
}
