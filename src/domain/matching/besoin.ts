/**
 * Identifiants du catalogue des Besoins. Chaque valeur correspond à un
 * poste de couverture évaluable par le matching. Voir
 * `src/infrastructure/storage/catalogue-besoins.ts` pour le catalogue
 * complet (y compris FIV, présent côté storage mais pas exprimable).
 */
export type BesoinId =
  | 'OPTIQUE'
  | 'LENTILLES'
  | 'CHIRURGIE_REFRACTIVE'
  | 'OPTIQUE_ENFANT'
  | 'PROTHESE_DENTAIRE'
  | 'IMPLANT_DENTAIRE'
  | 'ORTHODONTIE'
  | 'PARODONTOLOGIE'
  | 'CHAMBRE_PARTICULIERE'
  | 'LIT_ACCOMPAGNANT'
  | 'DEPASSEMENTS_HONORAIRES'
  | 'MEDECINES_DOUCES'
  | 'AUDITION_CLASSE_II'
  | 'CURE_THERMALE'
  | 'MATERNITE'
  | 'CONTRACEPTION_HORS_SS'
  | 'ALLOCATION_NAISSANCE'
  | 'POST_CANCER'
  | 'GRAND_APPAREILLAGE';
