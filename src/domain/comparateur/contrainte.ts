/**
 * Catégorie de contrainte portée par une Garantie du comparateur. Miroir
 * local du type `CategorieContrainte` du contexte matching — redéclaré
 * volontairement pour respecter l'isolation des contextes (un contexte
 * domaine n'importe pas d'un autre).
 *
 *  - `plafond`     : limite chiffrée (montant ou durée).
 *  - `delai`       : temporalité (carence, bonus fidélité, renouvellement).
 *  - `formalite`   : acte administratif exigé (devis, justificatifs).
 *  - `eligibilite` : restriction d'accès (âge, liste fermée de praticiens).
 *  - `alerte`      : seule catégorie qui porte un jugement sur la
 *                    couverture — signale un reste à charge probable ou
 *                    une base de calcul défavorable. Toujours visible
 *                    côté UI (les autres catégories sont pliées).
 */
export type CategorieContrainte =
  | 'plafond'
  | 'delai'
  | 'formalite'
  | 'eligibilite'
  | 'alerte';

/**
 * Contrainte typée d'une Garantie. `libelle` est directement affichable
 * à l'utilisateur final — non vide.
 */
export interface Contrainte {
  readonly categorie: CategorieContrainte;
  readonly libelle: string;
}
