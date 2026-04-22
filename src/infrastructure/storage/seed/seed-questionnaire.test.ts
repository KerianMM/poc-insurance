import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion } from '../../../domain/profil/question.ts';
import type { TypeQuestion } from '../enums.ts';
import { seedQuestionnaire } from './seed-questionnaire.ts';
import { createStore } from '../store.ts';

const TOUTES_CLES_QUESTIONS: CleQuestion[] = [
  'Q1', 'Q2', 'Q3', 'Q4',
  'Q5', 'Q5_1', 'Q5_2', 'Q5_3',
  'Q6', 'Q6_1', 'Q7', 'Q8', 'Q9',
  'Q10', 'Q11', 'Q12', 'Q13',
];

const TYPE_PAR_CLE: Record<CleQuestion, TypeQuestion> = {
  Q1: 'CHOIX_UNIQUE',
  Q2: 'CHOIX_UNIQUE',
  Q3: 'CHOIX_UNIQUE',
  Q4: 'CHOIX_UNIQUE',
  Q5: 'CHOIX_UNIQUE',
  Q5_1: 'CHOIX_UNIQUE',
  Q5_2: 'CHOIX_UNIQUE',
  Q5_3: 'CHOIX_UNIQUE',
  Q6: 'CHOIX_MULTIPLE',
  Q6_1: 'CHOIX_UNIQUE',
  Q7: 'CHOIX_UNIQUE',
  Q8: 'CHOIX_UNIQUE',
  Q9: 'CHOIX_UNIQUE',
  Q10: 'CHOIX_UNIQUE',
  Q11: 'CHOIX_UNIQUE',
  Q12: 'CHOIX_UNIQUE',
  Q13: 'REPARTITION_POINTS',
};

const NB_OPTIONS_PAR_CLE: Record<CleQuestion, number> = {
  Q1: 4, Q2: 4, Q3: 2, Q4: 2,
  Q5: 2, Q5_1: 2, Q5_2: 2, Q5_3: 2,
  Q6: 6, Q6_1: 2, Q7: 3, Q8: 3, Q9: 3,
  Q10: 2, Q11: 2, Q12: 4, Q13: 3,
};

const CLES_OPTIONS_PAR_QUESTION: Record<CleQuestion, CleOption[]> = {
  Q1: ['Q1_SEUL', 'Q1_CONJOINT', 'Q1_ENFANTS', 'Q1_FAMILLE'],
  Q2: ['Q2_MOINS_30', 'Q2_30_50', 'Q2_50_65', 'Q2_65_PLUS'],
  Q3: ['Q3_OUI', 'Q3_NON'],
  Q4: ['Q4_OUI', 'Q4_NON'],
  Q5: ['Q5_OUI', 'Q5_NON'],
  Q5_1: ['Q5_1_OUI', 'Q5_1_NON'],
  Q5_2: ['Q5_2_OUI', 'Q5_2_NON'],
  Q5_3: ['Q5_3_OUI', 'Q5_3_NON'],
  Q6: [
    'Q6_AUCUN',
    'Q6_PROTHESE',
    'Q6_IMPLANT',
    'Q6_ORTHODONTIE',
    'Q6_PARODONTOLOGIE',
    'Q6_INCERTAIN',
  ],
  Q6_1: ['Q6_1_OUI', 'Q6_1_NON'],
  Q7: ['Q7_ESSENTIEL', 'Q7_CHAMBRE_SEULE', 'Q7_CONFORT_MAX'],
  Q8: ['Q8_JAMAIS', 'Q8_PARFOIS', 'Q8_REGULIEREMENT'],
  Q9: ['Q9_JAMAIS', 'Q9_OCCASIONNEL', 'Q9_REGULIER'],
  Q10: ['Q10_OUI', 'Q10_NON'],
  Q11: ['Q11_OUI', 'Q11_NON'],
  Q12: ['Q12_AUCUNE', 'Q12_GROSSESSE', 'Q12_ONCOLOGIE', 'Q12_APPAREILLAGE'],
  Q13: ['Q13_IMMEDIATETE', 'Q13_LISIBILITE', 'Q13_EVOLUTIVITE'],
};

describe('seedQuestionnaire — structure', () => {
  it('crée les 17 questions du catalogue', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);

    expect(catalogue.questions.size).toBe(17);
    for (const cle of TOUTES_CLES_QUESTIONS) {
      expect(catalogue.questions.get(cle)).toBeDefined();
    }
    expect(store.questions.list()).toHaveLength(17);
  });

  it('crée les 48 options de réponse du catalogue', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);

    expect(catalogue.options.size).toBe(48);
    expect(store.optionsReponse.list()).toHaveLength(48);
  });

  it('attribue le bon TypeQuestion à chaque question', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);

    for (const cle of TOUTES_CLES_QUESTIONS) {
      const question = catalogue.questions.get(cle)!;
      expect(question.type, `type de ${cle}`).toBe(TYPE_PAR_CLE[cle]);
    }
  });

  it('attache le bon nombre d\'options à chaque question', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);

    for (const cle of TOUTES_CLES_QUESTIONS) {
      const question = catalogue.questions.get(cle)!;
      expect(question.options, `options de ${cle}`).toHaveLength(NB_OPTIONS_PAR_CLE[cle]);
    }
  });

  it('partage les mêmes instances entre questions.options, catalogue.options et store.optionsReponse', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);

    for (const cle of TOUTES_CLES_QUESTIONS) {
      const question = catalogue.questions.get(cle)!;
      const clesAttendues = CLES_OPTIONS_PAR_QUESTION[cle];
      expect(question.options).toHaveLength(clesAttendues.length);
      clesAttendues.forEach((cleOption, index) => {
        const optionCatalogue = catalogue.options.get(cleOption)!;
        expect(optionCatalogue, `option ${cleOption}`).toBeDefined();
        expect(question.options[index]).toBe(optionCatalogue);
        expect(store.optionsReponse.read(optionCatalogue.id)).toBe(optionCatalogue);
      });
    }
  });

  it('seede chaque Question avec un libellé non vide', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);

    for (const cle of TOUTES_CLES_QUESTIONS) {
      const question = catalogue.questions.get(cle)!;
      expect(typeof question.libelle, `libellé de ${cle}`).toBe('string');
      expect(question.libelle.length, `libellé de ${cle}`).toBeGreaterThan(0);
    }
  });

  it('seede chaque OptionReponse avec un libellé non vide', () => {
    const store = createStore();
    seedQuestionnaire(store);

    for (const option of store.optionsReponse.list()) {
      expect(typeof option.libelle, `libellé de l'option ${option.id}`).toBe('string');
      expect(option.libelle.length, `libellé de l'option ${option.id}`).toBeGreaterThan(0);
    }
  });
});

describe('seedQuestionnaire — conditionAffichage', () => {
  it('marque comme TOUJOURS les questions toujours affichées', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);

    const toujoursAffichees: CleQuestion[] = [
      'Q1', 'Q2', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9', 'Q12', 'Q13',
    ];
    for (const cle of toujoursAffichees) {
      expect(catalogue.questions.get(cle)!.conditionAffichage, `condition de ${cle}`).toEqual({
        type: 'TOUJOURS',
      });
    }
  });

  it('conditionne Q3 à un foyer incluant un conjoint (couple ou famille)', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);
    expect(catalogue.questions.get('Q3')!.conditionAffichage).toEqual({
      type: 'REPONSE_PARMI',
      questionCle: 'Q1',
      optionsCles: ['Q1_CONJOINT', 'Q1_FAMILLE'],
    });
  });

  it('conditionne Q4 à un foyer incluant des enfants', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);
    expect(catalogue.questions.get('Q4')!.conditionAffichage).toEqual({
      type: 'REPONSE_PARMI',
      questionCle: 'Q1',
      optionsCles: ['Q1_ENFANTS', 'Q1_FAMILLE'],
    });
  });

  it('conditionne Q5.1, Q5.2 et Q5.3 au port de lunettes/lentilles', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);
    const attendu = {
      type: 'REPONSE_PARMI',
      questionCle: 'Q5',
      optionsCles: ['Q5_OUI'],
    };
    expect(catalogue.questions.get('Q5_1')!.conditionAffichage).toEqual(attendu);
    expect(catalogue.questions.get('Q5_2')!.conditionAffichage).toEqual(attendu);
    expect(catalogue.questions.get('Q5_3')!.conditionAffichage).toEqual(attendu);
  });

  it('conditionne Q10 et Q11 aux tranches 50 ans et plus', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);
    const attendu = {
      type: 'REPONSE_PARMI',
      questionCle: 'Q2',
      optionsCles: ['Q2_50_65', 'Q2_65_PLUS'],
    };
    expect(catalogue.questions.get('Q10')!.conditionAffichage).toEqual(attendu);
    expect(catalogue.questions.get('Q11')!.conditionAffichage).toEqual(attendu);
  });
});

describe('seedQuestionnaire — idempotence', () => {
  it('ne duplique ni questions ni options sur un second appel', () => {
    const store = createStore();
    const premier = seedQuestionnaire(store);
    const second = seedQuestionnaire(store);

    expect(store.questions.list()).toHaveLength(17);
    expect(store.optionsReponse.list()).toHaveLength(48);

    for (const cle of TOUTES_CLES_QUESTIONS) {
      expect(second.questions.get(cle)).toBe(premier.questions.get(cle));
    }
  });
});
