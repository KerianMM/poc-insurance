import type { OffreComparee } from './offre-comparee';

/**
 * Une colonne de la `Comparaison` — une gamme + l'offre courante +
 * l'offre de référence de cette colonne (cible du reset).
 *
 *  - `offreCourante`   : configuration affichée et pilotée par les
 *    curseurs.
 *  - `offreReference`  : configuration initiale de la colonne.
 *    Colonne gauche = offre recommandée. Colonne droite = configuration
 *    de base de l'autre gamme. `reinitialiserColonne` ramène
 *    `offreCourante = offreReference`.
 *  - `estModifiee`     : vrai dès que `offreCourante.id !==
 *    offreReference.id`. Pilote l'affichage du bouton de reset.
 *
 * Invariant : `offreCourante.gamme === offreReference.gamme`.
 */
export interface ColonneComparaison {
  readonly offreReference: OffreComparee;
  readonly offreCourante: OffreComparee;
  readonly estModifiee: boolean;
}
