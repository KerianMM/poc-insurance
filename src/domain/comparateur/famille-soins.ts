/**
 * Famille de soins — maille de grouping d'affichage du comparateur. Tous
 * les postes (et leurs Garanties) d'une `OffreComparee` sont rattachés à
 * exactement une FamilleSoins. L'ordre de présentation des familles est
 * stable d'une session à l'autre (défini par la `Comparaison`, pas par
 * l'ordre des garanties dans l'offre).
 *
 *  - `EQUIPEMENTS_MEDICAUX` : matériel médical (petit et grand
 *    appareillage, fauteuil roulant, lit médicalisé, prothèses
 *    orthopédiques…). Distinct de SITUATIONS_PARTICULIERES.
 *  - `SOCLE` : garanties de base non rattachées à un poste spécifique
 *    (pharmacie, transport SS, dépenses à l'étranger…). Présentes dans
 *    toutes les offres.
 */
export type FamilleSoins =
  | 'DENTAIRE'
  | 'OPTIQUE'
  | 'HOSPITALISATION'
  | 'SOINS_COURANTS'
  | 'MEDECINES_DOUCES'
  | 'AUDITION'
  | 'SITUATIONS_PARTICULIERES'
  | 'EQUIPEMENTS_MEDICAUX'
  | 'SOCLE';
