/**
 * Catégorie de contrainte portée par une Garantie.
 *
 *  - `plafond`     : limite chiffrée (montant ou durée) — "1 500€/an", "15 jours/séjour"
 *  - `delai`       : temporalité — carence, bonus fidélité progressif, renouvellement
 *  - `formalite`   : acte administratif exigé — devis, justificatifs
 *  - `eligibilite` : restriction d'accès — âge, liste fermée de praticiens
 *  - `alerte`      : alerte sur un reste à charge probable ou une base de calcul
 *                    défavorable — seule catégorie qui porte un jugement sur
 *                    l'insuffisance de la couverture
 */
export type CategorieContrainte =
  | 'plafond'
  | 'delai'
  | 'formalite'
  | 'eligibilite'
  | 'alerte';

/**
 * Contrainte typée d'une Garantie — liste catégorisée attachée à chaque
 * garantie. Le `libelle` est directement affichable à l'utilisateur final.
 *
 * Invariants :
 *  - `categorie` : une des valeurs de `CategorieContrainte`.
 *  - `libelle` : non vide (une chaîne blanche n'est pas un libellé valide).
 */
export interface Contrainte {
  readonly categorie: CategorieContrainte;
  readonly libelle: string;
}
