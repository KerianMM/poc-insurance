/**
 * État d'évaluation d'un BesoinExprime face à une Offre.
 *
 * Sémantique (cf. FEATURE.md § mécanique en trois temps) :
 *  - ADEQUAT : garanties alignées avec le besoin exprimé
 *  - SUR_COUVERT : garanties très au-dessus — pénalisé au même titre que
 *    l'insuffisance (surpaiement perçu)
 *  - PARTIELLEMENT_COUVERT : garanties présentes mais limites (ex : carence
 *    applicable, plafond bas)
 *  - MAL_COUVERT : pas ou peu de garantie pour ce besoin
 */
export type EtatCouverture =
  | 'ADEQUAT'
  | 'SUR_COUVERT'
  | 'PARTIELLEMENT_COUVERT'
  | 'MAL_COUVERT';
