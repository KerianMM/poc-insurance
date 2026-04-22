import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion } from '../../../domain/profil/question.ts';
import type { TypeQuestion } from '../enums.ts';
import { seedQuestionnaire } from './seed-questionnaire.ts';
import { createStore } from '../store.ts';

const TOUTES_CLES_QUESTIONS: CleQuestion[] = [
  'FOYER', 'AGE', 'PROJET_ENFANT', 'ENFANT_MINEUR',
  'OPTIQUE', 'OPTIQUE_COMPLEXE', 'OPTIQUE_LENTILLES', 'OPTIQUE_CHIRURGIE',
  'DENTAIRE', 'DENTAIRE_HORIZON_12M', 'HOSPITALISATION', 'SPECIALISTES', 'MEDECINES_DOUCES',
  'AUDITIF', 'CURE_THERMALE', 'SITUATION', 'PRIORITES',
];

const TYPE_PAR_CLE: Record<CleQuestion, TypeQuestion> = {
  FOYER: 'CHOIX_UNIQUE',
  AGE: 'CHOIX_UNIQUE',
  PROJET_ENFANT: 'CHOIX_UNIQUE',
  ENFANT_MINEUR: 'CHOIX_UNIQUE',
  OPTIQUE: 'CHOIX_UNIQUE',
  OPTIQUE_COMPLEXE: 'CHOIX_UNIQUE',
  OPTIQUE_LENTILLES: 'CHOIX_UNIQUE',
  OPTIQUE_CHIRURGIE: 'CHOIX_UNIQUE',
  DENTAIRE: 'CHOIX_MULTIPLE',
  DENTAIRE_HORIZON_12M: 'CHOIX_UNIQUE',
  HOSPITALISATION: 'CHOIX_UNIQUE',
  SPECIALISTES: 'CHOIX_UNIQUE',
  MEDECINES_DOUCES: 'CHOIX_UNIQUE',
  AUDITIF: 'CHOIX_UNIQUE',
  CURE_THERMALE: 'CHOIX_UNIQUE',
  SITUATION: 'CHOIX_UNIQUE',
  PRIORITES: 'REPARTITION_POINTS',
};

const NB_OPTIONS_PAR_CLE: Record<CleQuestion, number> = {
  FOYER: 4, AGE: 4, PROJET_ENFANT: 2, ENFANT_MINEUR: 2,
  OPTIQUE: 2, OPTIQUE_COMPLEXE: 2, OPTIQUE_LENTILLES: 2, OPTIQUE_CHIRURGIE: 2,
  DENTAIRE: 6, DENTAIRE_HORIZON_12M: 2, HOSPITALISATION: 3, SPECIALISTES: 3, MEDECINES_DOUCES: 3,
  AUDITIF: 2, CURE_THERMALE: 2, SITUATION: 4, PRIORITES: 3,
};

const CLES_OPTIONS_PAR_QUESTION: Record<CleQuestion, CleOption[]> = {
  FOYER: ['FOYER_SEUL', 'FOYER_CONJOINT', 'FOYER_ENFANTS', 'FOYER_FAMILLE'],
  AGE: ['AGE_MOINS_30', 'AGE_30_50', 'AGE_50_65', 'AGE_65_PLUS'],
  PROJET_ENFANT: ['PROJET_ENFANT_OUI', 'PROJET_ENFANT_NON'],
  ENFANT_MINEUR: ['ENFANT_MINEUR_OUI', 'ENFANT_MINEUR_NON'],
  OPTIQUE: ['OPTIQUE_OUI', 'OPTIQUE_NON'],
  OPTIQUE_COMPLEXE: ['OPTIQUE_COMPLEXE_OUI', 'OPTIQUE_COMPLEXE_NON'],
  OPTIQUE_LENTILLES: ['OPTIQUE_LENTILLES_OUI', 'OPTIQUE_LENTILLES_NON'],
  OPTIQUE_CHIRURGIE: ['OPTIQUE_CHIRURGIE_OUI', 'OPTIQUE_CHIRURGIE_NON'],
  DENTAIRE: [
    'DENTAIRE_AUCUN',
    'DENTAIRE_PROTHESE',
    'DENTAIRE_IMPLANT',
    'DENTAIRE_ORTHODONTIE',
    'DENTAIRE_PARODONTOLOGIE',
    'DENTAIRE_INCERTAIN',
  ],
  DENTAIRE_HORIZON_12M: ['DENTAIRE_HORIZON_12M_OUI', 'DENTAIRE_HORIZON_12M_NON'],
  HOSPITALISATION: ['HOSPITALISATION_ESSENTIEL', 'HOSPITALISATION_CHAMBRE_SEULE', 'HOSPITALISATION_CONFORT_MAX'],
  SPECIALISTES: ['SPECIALISTES_JAMAIS', 'SPECIALISTES_PARFOIS', 'SPECIALISTES_REGULIEREMENT'],
  MEDECINES_DOUCES: ['MEDECINES_DOUCES_JAMAIS', 'MEDECINES_DOUCES_OCCASIONNEL', 'MEDECINES_DOUCES_REGULIER'],
  AUDITIF: ['AUDITIF_OUI', 'AUDITIF_NON'],
  CURE_THERMALE: ['CURE_THERMALE_OUI', 'CURE_THERMALE_NON'],
  SITUATION: ['SITUATION_AUCUNE', 'SITUATION_GROSSESSE', 'SITUATION_ONCOLOGIE', 'SITUATION_APPAREILLAGE'],
  PRIORITES: ['PRIORITES_IMMEDIATETE', 'PRIORITES_LISIBILITE', 'PRIORITES_EVOLUTIVITE'],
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
      'FOYER', 'AGE', 'OPTIQUE', 'DENTAIRE', 'HOSPITALISATION', 'SPECIALISTES', 'MEDECINES_DOUCES', 'SITUATION', 'PRIORITES',
    ];
    for (const cle of toujoursAffichees) {
      expect(catalogue.questions.get(cle)!.conditionAffichage, `condition de ${cle}`).toEqual({
        type: 'TOUJOURS',
      });
    }
  });

  it('conditionne PROJET_ENFANT à un foyer incluant un conjoint (couple ou famille)', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);
    expect(catalogue.questions.get('PROJET_ENFANT')!.conditionAffichage).toEqual({
      type: 'REPONSE_PARMI',
      questionCle: 'FOYER',
      optionsCles: ['FOYER_CONJOINT', 'FOYER_FAMILLE'],
    });
  });

  it('conditionne ENFANT_MINEUR à un foyer incluant des enfants', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);
    expect(catalogue.questions.get('ENFANT_MINEUR')!.conditionAffichage).toEqual({
      type: 'REPONSE_PARMI',
      questionCle: 'FOYER',
      optionsCles: ['FOYER_ENFANTS', 'FOYER_FAMILLE'],
    });
  });

  it('conditionne OPTIQUE.1, OPTIQUE.2 et OPTIQUE.3 au port de lunettes/lentilles', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);
    const attendu = {
      type: 'REPONSE_PARMI',
      questionCle: 'OPTIQUE',
      optionsCles: ['OPTIQUE_OUI'],
    };
    expect(catalogue.questions.get('OPTIQUE_COMPLEXE')!.conditionAffichage).toEqual(attendu);
    expect(catalogue.questions.get('OPTIQUE_LENTILLES')!.conditionAffichage).toEqual(attendu);
    expect(catalogue.questions.get('OPTIQUE_CHIRURGIE')!.conditionAffichage).toEqual(attendu);
  });

  it('conditionne AUDITIF et CURE_THERMALE aux tranches 50 ans et plus', () => {
    const store = createStore();
    const catalogue = seedQuestionnaire(store);
    const attendu = {
      type: 'REPONSE_PARMI',
      questionCle: 'AGE',
      optionsCles: ['AGE_50_65', 'AGE_65_PLUS'],
    };
    expect(catalogue.questions.get('AUDITIF')!.conditionAffichage).toEqual(attendu);
    expect(catalogue.questions.get('CURE_THERMALE')!.conditionAffichage).toEqual(attendu);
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
