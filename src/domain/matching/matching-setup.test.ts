import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question, TypeQuestion } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import type { BesoinId } from './besoin';
import {
  creerCatalogueRegles,
  creerExpressionBesoinsService,
} from './matching-setup';

function questionAvecOptions(
  cle: CleQuestion,
  optionsCles: readonly CleOption[],
  type: TypeQuestion = 'CHOIX_UNIQUE',
): Question {
  return {
    id: `id-${cle}`,
    cle,
    libelle: cle,
    type,
    options: optionsCles.map((ocle) => ({
      id: `id-${ocle}`,
      cle: ocle,
      libelle: ocle,
    })),
    conditionAffichage: { type: 'TOUJOURS' },
  };
}

function reponseA(question: Question, ...optionCles: CleOption[]): Reponse {
  const valeurs = optionCles.map((ocle) => {
    const o = question.options.find((op) => op.cle === ocle);
    if (!o) throw new Error(`Option ${ocle} absente`);
    return o.id;
  });
  return { id: `r-${question.cle}-${optionCles.join('-')}`, question, valeurs };
}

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
    const Q1 = questionAvecOptions('Q1', ['Q1_SEUL', 'Q1_FAMILLE']);
    const Q3 = questionAvecOptions('Q3', ['Q3_OUI', 'Q3_NON']);
    const Q6 = questionAvecOptions(
      'Q6',
      [
        'Q6_AUCUN',
        'Q6_PROTHESE',
        'Q6_IMPLANT',
        'Q6_ORTHODONTIE',
        'Q6_PARODONTOLOGIE',
        'Q6_INCERTAIN',
      ],
      'CHOIX_MULTIPLE',
    );
    const Q6_1 = questionAvecOptions('Q6_1', ['Q6_1_OUI', 'Q6_1_NON']);
    const Q9 = questionAvecOptions('Q9', ['Q9_JAMAIS', 'Q9_OCCASIONNEL', 'Q9_REGULIER']);
    const Q12 = questionAvecOptions('Q12', [
      'Q12_AUCUNE',
      'Q12_GROSSESSE',
      'Q12_ONCOLOGIE',
      'Q12_APPAREILLAGE',
    ]);

    const reponses: Reponse[] = [
      reponseA(Q1, 'Q1_FAMILLE'),
      reponseA(Q3, 'Q3_OUI'),
      reponseA(Q6, 'Q6_PROTHESE'),
      reponseA(Q6_1, 'Q6_1_OUI'),
      reponseA(Q9, 'Q9_REGULIER'),
      reponseA(Q12, 'Q12_GROSSESSE'),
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
