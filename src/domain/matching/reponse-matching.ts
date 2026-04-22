import type { CleOption, CleQuestion } from '../shared/questionnaire-cles';

/**
 * Représentation interne d'une réponse du profil, vue du contexte Matching.
 *
 * Ne porte que ce que les règles d'expression ont besoin pour lire une
 * réponse : la clé stable de la question et les clés des options
 * sélectionnées. Pas de `Question` complète, pas d'`OptionReponse`, pas de
 * règle d'affichage conditionnel — ces préoccupations appartiennent au
 * contexte Profil et n'ont pas lieu d'être ici.
 *
 * Invariants :
 *  - Une réponse concerne exactement une question, identifiée par sa `cleQuestion`.
 *  - `clesOptions` peut être vide (cas théorique) ou contenir une ou
 *    plusieurs clés selon le type de question (CHOIX_UNIQUE → 1, CHOIX_MULTIPLE → 1..n).
 *  - Aucune clé option dupliquée dans `clesOptions`.
 *
 * Note : le type `REPARTITION_POINTS` (PRIORITES) ne produit pas de `CleOption`
 * exploitable pour le matching des besoins — les pondérations sont lues
 * autrement (dénormalisation sur le Profil). PRIORITES ne passe donc pas par
 * `ReponseMatching`.
 */
export interface ReponseMatching {
  cleQuestion: CleQuestion;
  clesOptions: readonly CleOption[];
}
