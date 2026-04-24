/**
 * Hint de catégorisation d'affichage porté côté storage sur une Garantie,
 * à destination du comparateur. Valeur opaque pour le reste de l'infra et
 * pour le domaine matching : seul l'adaptateur `CatalogueComparateurStore`
 * la lit et la traduit vers `FamilleSoins` (domaine comparateur).
 *
 * Usage : renseigné uniquement quand la catégorie déduite du `Besoin`
 * (via `Besoin.categorie`) ne correspond pas à la famille d'affichage
 * attendue dans le comparateur — soit parce que la Garantie n'a pas de
 * Besoin (socle hospi / dentaire SS / paramédical / biologie…), soit
 * parce que son Besoin porte une catégorie inadaptée à l'affichage (ex :
 * honoraires d'hospitalisation rattachés à DEPASSEMENTS_HONORAIRES dont
 * la catégorie métier est « Médecine courante »).
 *
 * Quand le champ est absent, l'adaptateur retombe sur la traduction par
 * `Besoin.categorie`. Quand il est présent, il prime.
 */
export type FamilleAffichageComparateur =
  | 'DENTAIRE'
  | 'OPTIQUE'
  | 'HOSPITALISATION'
  | 'SOINS_COURANTS'
  | 'MEDECINES_DOUCES'
  | 'AUDITION'
  | 'SITUATIONS_PARTICULIERES'
  | 'EQUIPEMENTS_MEDICAUX'
  | 'SOCLE';
