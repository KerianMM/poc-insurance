import type { Ponderations } from './ponderations';

/**
 * Port de chargement des pondérations Q13 du contexte Matching.
 * Retourne `null` si Q13 n'a pas été répondue (cas possible en cours de
 * parcours ; par construction, l'écran matching n'est affiché qu'après
 * la dernière question, donc ne devrait pas rencontrer ce cas en
 * nominal — la valeur null reste la réponse honnête du port).
 */
export interface PonderationsRepository {
  chargerPourProfil(profilId: string): Ponderations | null;
}
