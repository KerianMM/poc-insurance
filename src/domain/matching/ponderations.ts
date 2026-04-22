/**
 * Pondérations issues de PRIORITES (répartition de 5 points sur trois axes).
 *
 * Consommées par le Temps 2 du matching (modulation des scores).
 * Distinguées de `ReponseMatching` parce que PRIORITES ne produit pas de
 * `CleOption` exploitable — elle porte des entiers par axe.
 *
 * Invariants (côté source, garantis par `Profil.repondre`) :
 *  - chaque champ ≥ 0
 *  - somme `immediatete + lisibilite + evolutivite === 5`
 */
export interface Ponderations {
  immediatete: number;
  lisibilite: number;
  evolutivite: number;
}
