import type { EvaluationBesoin } from './evaluation-besoin';
import type { Offre } from './offre';

/**
 * Offre retenue par le matching, accompagnée de ses évaluations figées
 * et de son matériau narratif (angle, pointsForts, friction, socle).
 *
 * Invariants du matériau narratif (vague 2) :
 *  - `angle` : 1 phrase de positionnement pour ce profil, choisie parmi
 *    les angles pré-écrits de la gamme selon l'axe PRIORITES dominant.
 *  - `pointsForts` : 2 à 3 éléments qui différencient l'offre, extraits
 *    des garanties/subtilités les plus avantageuses face à l'autre offre.
 *    Vide pour les scénarios 1-offre où il n'y a pas de comparaison.
 *  - `friction` : 1 limite critique. Vide si aucune limite à signaler.
 *  - `socle` : condensé des garanties/besoins qui ne différencient pas
 *    (garanties sans besoinId + besoins où l'évaluation converge).
 *
 * Scénarios autres que NOMINAL (MINIMAL, ATYPIQUE, CONVERGENT) peuvent
 * renvoyer des placeholders vides en attendant leur règle narrative dédiée.
 */
export interface OffreRecommandee {
  offre: Offre;
  rang: 1 | 2;
  evaluations: readonly EvaluationBesoin[];
  angle: string;
  pointsForts: readonly string[];
  friction: string;
  socle: string;
}
