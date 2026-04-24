import type { ColonneComparaison } from './colonne-comparaison';
import type { FamilleSoins } from './famille-soins';
import type { Gamme } from './gamme';

/**
 * Root aggregate du contexte comparateur. Exactement **deux colonnes**,
 * une par gamme du catalogue, ordonnées de façon stable pour la session :
 *
 *  - `colonneGauche` : colonne de la gamme de la recommandation.
 *  - `colonneDroite` : colonne de l'autre gamme.
 *
 * Cette convention d'ordre est portée par le type (et non par une règle
 * externe) : la gamme de la recommandation est toujours à gauche, quelle
 * qu'elle soit. Elle ancre visuellement « ma recommandation » face à
 * « l'autre option ».
 *
 * `ordreFamilles` fige l'ordre de présentation des sections pour la
 * session — les deux colonnes l'utilisent à l'identique, ce qui aligne
 * les blocs homologues d'une colonne à l'autre.
 *
 * Invariants :
 *  - `colonneGauche.offreReference.gamme !== colonneDroite.offreReference.gamme`.
 *  - `colonneGauche.offreReference.gamme === gammeRecommandation`.
 *  - Les deux colonnes couvrent les deux gammes du catalogue.
 */
export interface Comparaison {
  readonly gammeRecommandation: Gamme;
  readonly colonneGauche: ColonneComparaison;
  readonly colonneDroite: ColonneComparaison;
  readonly ordreFamilles: readonly FamilleSoins[];
}
