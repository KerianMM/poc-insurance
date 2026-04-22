import type { CleQuestion } from '../shared/questionnaire-cles';
import type { BesoinId } from './besoin';

/**
 * Fait qualifié par le matching à partir des réponses d'un Profil.
 * Produit exclusivement par le service d'expression — n'existe jamais en
 * dehors du contexte Matching.
 *
 * Invariants :
 *  - `questionOrigine` non vide : un besoin exprimé doit être traçable à
 *    au moins une question du parcours (transparence argumentaire, cf.
 *    FEATURE.md § "Principes directeurs").
 *  - `contexte` non vide, valeur normalisée en snake_case par la règle
 *    qui l'a produit ; les valeurs possibles sont documentées par chaque
 *    règle d'expression.
 *  - `eventuel === true` réservé aux besoins court-terme déclencheurs de
 *    veto : MATERNITE en cours, PROTHESE_DENTAIRE < 12 mois, POST_CANCER,
 *    GRAND_APPAREILLAGE. Contrainte portée par la règle du besoin,
 *    pas par le type.
 */
export interface BesoinExprime {
  besoinId: BesoinId;
  contexte: string;
  eventuel: boolean;
  questionOrigine: CleQuestion[];
}
