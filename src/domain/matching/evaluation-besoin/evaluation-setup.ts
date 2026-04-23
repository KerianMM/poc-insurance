import type { BesoinId } from '../besoin';
import { EvaluationBesoinsService } from './evaluation-besoins-service';
import { RegleEvaluationGenerique } from './regle-evaluation-generique';
import { RegleEvaluationOptique } from './regle-evaluation-optique';
import { RegleEvaluationProtheseDentaire } from './regle-evaluation-prothese-dentaire';
import type { RegleEvaluation } from './regle-evaluation';

const BESOIN_IDS_GENERIQUES: readonly BesoinId[] = [
  'LENTILLES',
  'CHIRURGIE_REFRACTIVE',
  'OPTIQUE_ENFANT',
  'IMPLANT_DENTAIRE',
  'ORTHODONTIE',
  'PARODONTOLOGIE',
  'CHAMBRE_PARTICULIERE',
  'LIT_ACCOMPAGNANT',
  'DEPASSEMENTS_HONORAIRES',
  'MEDECINES_DOUCES',
  'AUDITION_CLASSE_II',
  'CURE_THERMALE',
  'MATERNITE',
  'CONTRACEPTION_HORS_SS',
  'ALLOCATION_NAISSANCE',
  'POST_CANCER',
  'GRAND_APPAREILLAGE',
];

/**
 * Catalogue complet des règles d'évaluation — une par BesoinId du
 * catalogue matching. 19 besoins couverts (pas de FIV, cf. décision POC).
 *
 * Règles spécialisées : OPTIQUE (contexte 'complexes' → seuil forfait)
 * et PROTHESE_DENTAIRE (eventuel + carence/plafond 1ère année → veto).
 * Les 17 autres besoins utilisent le baseline générique — les seuils
 * fins restent à calibrer par le métier.
 */
export function creerCatalogueEvaluations(): RegleEvaluation[] {
  return [
    new RegleEvaluationOptique(),
    new RegleEvaluationProtheseDentaire(),
    ...BESOIN_IDS_GENERIQUES.map((id) => new RegleEvaluationGenerique(id)),
  ];
}

export function creerEvaluationBesoinsService(): EvaluationBesoinsService {
  return new EvaluationBesoinsService(creerCatalogueEvaluations());
}
