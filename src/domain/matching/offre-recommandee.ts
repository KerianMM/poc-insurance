import type { EvaluationBesoin } from './evaluation-besoin/evaluation-besoin';
import type { Friction } from './friction';
import type { Offre } from './offre';

/**
 * Offre retenue par le matching, accompagnée de ses évaluations figées
 * et de son matériau narratif (angle, pointsForts, friction).
 *
 * Invariants du matériau narratif :
 *  - `angle` : 1 phrase de positionnement pour ce profil, choisie parmi
 *    les angles pré-écrits de la gamme selon l'axe PRIORITES dominant.
 *  - `pointsForts` : 2 à 3 éléments qui différencient l'offre, extraits
 *    des garanties/subtilités les plus avantageuses face à l'autre offre.
 *    Vide pour les scénarios 1-offre où il n'y a pas de comparaison.
 *  - `friction` : 1 limite critique structurée (besoinId + état + subtilité +
 *    détail + veto). `null` si aucune limite à signaler.
 */
export interface OffreRecommandee {
  offre: Offre;
  rang: 1 | 2;
  evaluations: readonly EvaluationBesoin[];
  angle: string;
  pointsForts: readonly string[];
  friction: Friction | null;
}
