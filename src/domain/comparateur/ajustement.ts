/**
 * Intention d'ajustement déclenchée par l'utilisateur sur une colonne :
 * bumper (`+`) ou réduire (`−`) la couverture d'un besoin d'un cran.
 *
 * Le `posteId` référence un `CurseurPoste` présent dans la colonne
 * ciblée. L'adaptateur de la gamme résout, via son chaînage interne de
 * leviers (modules, renforts, paliers, packs…), l'offre voisine
 * correspondante — les leviers eux-mêmes ne sont jamais exposés au
 * domaine ni à l'UI.
 *
 * Un ajustement dont la cible n'existe pas — sens saturé, posteId
 * inconnu pour la gamme, contrainte inter-leviers bloquante — est
 * refusé par le port `CatalogueComparateur` (voir
 * `catalogue-comparateur.ts`). Le service renvoie alors la
 * `Comparaison` inchangée.
 */
export interface Ajustement {
  readonly posteId: string;
  readonly sens: '+' | '-';
}
