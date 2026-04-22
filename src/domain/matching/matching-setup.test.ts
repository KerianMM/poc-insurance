import { describe, expect, it } from 'vitest';
import type { BesoinId } from './besoin';
import {
  creerCatalogueRegles,
  creerExpressionBesoinsService,
} from './matching-setup';
import type { ReponseMatching } from './reponse-matching';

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

describe('matching-setup', () => {
  it('le catalogue contient exactement une règle par BesoinId', () => {
    const regles = creerCatalogueRegles();
    const besoinIds = regles.map((r) => r.besoinId);
    expect(besoinIds).toHaveLength(TOUS_LES_BESOINS.length);
    expect(new Set(besoinIds)).toEqual(new Set(TOUS_LES_BESOINS));
  });

  it('le service est instanciable (pas de doublon de besoinId)', () => {
    expect(() => creerExpressionBesoinsService()).not.toThrow();
  });

  it('exprimer sur réponses vides retourne une liste vide', () => {
    const service = creerExpressionBesoinsService();
    expect(service.exprimer([])).toEqual([]);
  });

  it('scénario end-to-end : famille avec prothèse court-terme, ostéo régulier et grossesse', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q1', clesOptions: ['Q1_FAMILLE'] },
      { cleQuestion: 'Q3', clesOptions: ['Q3_OUI'] },
      { cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE'] },
      { cleQuestion: 'Q6_1', clesOptions: ['Q6_1_OUI'] },
      { cleQuestion: 'Q9', clesOptions: ['Q9_REGULIER'] },
      { cleQuestion: 'Q12', clesOptions: ['Q12_GROSSESSE'] },
    ];

    const besoins = creerExpressionBesoinsService().exprimer(reponses);
    const parBesoinId = new Map(besoins.map((b) => [b.besoinId, b]));

    expect(parBesoinId.get('PROTHESE_DENTAIRE')).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: true,
      questionOrigine: ['Q6', 'Q6_1'],
    });
    expect(parBesoinId.get('MEDECINES_DOUCES')).toEqual({
      besoinId: 'MEDECINES_DOUCES',
      contexte: 'regulier',
      eventuel: false,
      questionOrigine: ['Q9'],
    });
    expect(parBesoinId.get('MATERNITE')).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['Q12'],
    });
    expect(parBesoinId.get('CONTRACEPTION_HORS_SS')).toEqual({
      besoinId: 'CONTRACEPTION_HORS_SS',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
    expect(parBesoinId.has('OPTIQUE')).toBe(false);
    expect(parBesoinId.has('AUDITION_CLASSE_II')).toBe(false);
  });
});
