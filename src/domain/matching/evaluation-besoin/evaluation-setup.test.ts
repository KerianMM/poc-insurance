import { describe, expect, it } from 'vitest';
import type { BesoinId } from '../besoin';
import type { BesoinExprime } from '../besoin-exprime';
import type { Composant, Garantie, Offre } from '../offre';
import {
  creerCatalogueEvaluations,
  creerEvaluationBesoinsService,
} from './evaluation-setup';

const TOUS_LES_BESOINS: readonly BesoinId[] = [
  'OPTIQUE',
  'LENTILLES',
  'CHIRURGIE_REFRACTIVE',
  'OPTIQUE_ENFANT',
  'PROTHESE_DENTAIRE',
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

describe('evaluation-setup', () => {
  it('le catalogue contient exactement une règle par BesoinId', () => {
    const regles = creerCatalogueEvaluations();
    const ids = regles.map((r) => r.besoinId);
    expect(ids).toHaveLength(TOUS_LES_BESOINS.length);
    expect(new Set(ids)).toEqual(new Set(TOUS_LES_BESOINS));
  });

  it('le service est instanciable (pas de doublon)', () => {
    expect(() => creerEvaluationBesoinsService()).not.toThrow();
  });

  it("scénario end-to-end : offre sans dentaire évaluée contre une prothèse court-terme → veto", () => {
    const besoin: BesoinExprime = {
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: true,
      questionOrigine: ['DENTAIRE', 'DENTAIRE_HORIZON_12M'],
    };
    const offreSansDentaire: Offre = {
      id: 'test',
      nom: 'test',
      assureur: 't',
      composants: [],
      caracteristiques: [],
      anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' },
    };
    const [evaluation] = creerEvaluationBesoinsService().evaluer(
      [besoin],
      offreSansDentaire,
    );
    expect(evaluation.etat).toBe('MAL_COUVERT');
    expect(evaluation.veto).toBe(true);
  });

  it("scénario end-to-end : offre à forfait € évaluée contre besoin OPTIQUE complexes → ADEQUAT", () => {
    const besoin: BesoinExprime = {
      besoinId: 'OPTIQUE',
      contexte: 'complexes',
      eventuel: false,
      questionOrigine: ['OPTIQUE', 'OPTIQUE_COMPLEXE'],
    };
    const garantie: Garantie = {
      unite: 'forfait €',
      montant: '450€',
      conditions: 'équipement optique Classe B',
      subtilite: '',
      besoinId: 'OPTIQUE',
    };
    const composant: Composant = { nom: 'BASE', type: 'BASE', garanties: [garantie] };
    const offre: Offre = { id: 'test', nom: 'test', assureur: 't', composants: [composant], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };

    const [evaluation] = creerEvaluationBesoinsService().evaluer([besoin], offre);
    expect(evaluation.etat).toBe('ADEQUAT');
  });
});
