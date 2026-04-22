/** Type d'interaction d'une question du questionnaire. */
export type TypeQuestion =
  | 'CHOIX_UNIQUE'
  | 'CHOIX_MULTIPLE'
  | 'REPARTITION_POINTS';

/** Nature d'un composant d'offre. */
export type TypeComposant = 'BASE' | 'RENFORT';

/** Axes de préférence pondérés par PRIORITES et portés par CaracteristiqueStructurelle. */
export type AxePreference = 'IMMEDIATETE' | 'LISIBILITE' | 'EVOLUTIVITE';

/** Scénario de matching identifié lors de la recommandation. */
export type Scenario =
  | 'MINIMAL'
  | 'TENSION'
  | 'ATYPIQUE'
  | 'CONVERGENT'
  | 'NOMINAL';

/** État d'évaluation d'un besoin par une offre recommandée. */
export type EtatCouverture =
  | 'ADEQUAT'
  | 'SUR_COUVERT'
  | 'PARTIELLEMENT_COUVERT'
  | 'MAL_COUVERT';