import type {
  CleOption,
  CleQuestion,
  ConditionAffichage,
} from '../../../domain/profil/question.ts';
import type { TypeQuestion } from '../enums.ts';
import type { CatalogueQuestionnaire, OptionReponse, Question } from '../questionnaire.ts';
import type { Store } from '../store.ts';

const LIBELLE_OPTION: Record<CleOption, string> = {
  Q1_SEUL: 'Moi seul',
  Q1_CONJOINT: 'Moi + conjoint(e)',
  Q1_ENFANTS: 'Moi + enfant(s)',
  Q1_FAMILLE: 'Toute la famille',
  Q2_MOINS_30: 'Moins de 30 ans',
  Q2_30_50: '30–50 ans',
  Q2_50_65: '50–65 ans',
  Q2_65_PLUS: '65 ans et plus',
  Q3_OUI: 'Oui ou peut-être',
  Q3_NON: 'Non',
  Q4_OUI: 'Oui',
  Q4_NON: 'Non',
  Q5_OUI: 'Oui',
  Q5_NON: 'Non',
  Q5_1_OUI: 'Oui',
  Q5_1_NON: 'Non',
  Q5_2_OUI: 'Oui',
  Q5_2_NON: 'Non',
  Q5_3_OUI: 'Oui',
  Q5_3_NON: 'Non',
  Q6_AUCUN: 'Aucun soin important prévu',
  Q6_PROTHESE: 'Couronne, bridge ou prothèse',
  Q6_IMPLANT: 'Implant',
  Q6_ORTHODONTIE: 'Appareil dentaire',
  Q6_PARODONTOLOGIE: 'Soins de parodontologie (hors Sécurité sociale)',
  Q6_INCERTAIN: 'Je ne sais pas encore',
  Q6_1_OUI: 'Oui, dans les 12 prochains mois',
  Q6_1_NON: 'Non, à plus long terme',
  Q7_ESSENTIEL: "L'essentiel, peu importe le confort",
  Q7_CHAMBRE_SEULE: 'Une chambre pour moi seul',
  Q7_CONFORT_MAX: 'Le confort maximum (chambre + accompagnant)',
  Q8_JAMAIS: 'Jamais ou rarement',
  Q8_PARFOIS: 'De temps en temps',
  Q8_REGULIEREMENT: 'Régulièrement',
  Q9_JAMAIS: 'Jamais',
  Q9_OCCASIONNEL: 'Occasionnellement',
  Q9_REGULIER: 'Régulièrement',
  Q10_OUI: 'Oui',
  Q10_NON: 'Non',
  Q11_OUI: 'Oui',
  Q11_NON: 'Non',
  Q12_AUCUNE: 'Aucune',
  Q12_GROSSESSE: 'Grossesse en cours',
  Q12_ONCOLOGIE: 'Traitement oncologique récent ou en cours',
  Q12_APPAREILLAGE: 'Appareillage médical lourd (fauteuil, lit médicalisé…)',
  Q13_IMMEDIATETE: 'Immédiateté',
  Q13_LISIBILITE: 'Lisibilité',
  Q13_EVOLUTIVITE: 'Évolutivité',
};

interface DefinitionQuestion {
  libelle: string;
  type: TypeQuestion;
  conditionAffichage: ConditionAffichage;
  options: CleOption[];
}

const TOUJOURS: ConditionAffichage = { type: 'TOUJOURS' };

const DEFINITION_QUESTION: Record<CleQuestion, DefinitionQuestion> = {
  Q1: {
    libelle: 'Qui voulez-vous couvrir ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['Q1_SEUL', 'Q1_CONJOINT', 'Q1_ENFANTS', 'Q1_FAMILLE'],
  },
  Q2: {
    libelle: "Votre tranche d'âge ?",
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['Q2_MOINS_30', 'Q2_30_50', 'Q2_50_65', 'Q2_65_PLUS'],
  },
  Q3: {
    libelle: 'Un enfant dans les 2 prochaines années ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'Q1',
      optionsCles: ['Q1_CONJOINT', 'Q1_FAMILLE'],
    },
    options: ['Q3_OUI', 'Q3_NON'],
  },
  Q4: {
    libelle: 'Un enfant a moins de 16 ans ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'Q1',
      optionsCles: ['Q1_ENFANTS', 'Q1_FAMILLE'],
    },
    options: ['Q4_OUI', 'Q4_NON'],
  },
  Q5: {
    libelle: 'Portez-vous des lunettes ou des lentilles ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['Q5_OUI', 'Q5_NON'],
  },
  Q5_1: {
    libelle: 'Verres progressifs ou forte correction ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'Q5',
      optionsCles: ['Q5_OUI'],
    },
    options: ['Q5_1_OUI', 'Q5_1_NON'],
  },
  Q5_2: {
    libelle: 'Lentilles au quotidien ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'Q5',
      optionsCles: ['Q5_OUI'],
    },
    options: ['Q5_2_OUI', 'Q5_2_NON'],
  },
  Q5_3: {
    libelle: 'Opération des yeux envisagée ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'Q5',
      optionsCles: ['Q5_OUI'],
    },
    options: ['Q5_3_OUI', 'Q5_3_NON'],
  },
  Q6: {
    libelle: 'Soins dentaires importants prévus ?',
    type: 'CHOIX_MULTIPLE',
    conditionAffichage: TOUJOURS,
    options: [
      'Q6_AUCUN',
      'Q6_PROTHESE',
      'Q6_IMPLANT',
      'Q6_ORTHODONTIE',
      'Q6_PARODONTOLOGIE',
      'Q6_INCERTAIN',
    ],
  },
  Q6_1: {
    libelle: 'Envisagez-vous une prothèse dans les 12 prochains mois ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'Q6',
      optionsCles: ['Q6_PROTHESE'],
    },
    options: ['Q6_1_OUI', 'Q6_1_NON'],
  },
  Q7: {
    libelle: "En cas d'hospitalisation, vous préférez :",
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['Q7_ESSENTIEL', 'Q7_CHAMBRE_SEULE', 'Q7_CONFORT_MAX'],
  },
  Q8: {
    libelle: 'Consultez-vous des spécialistes (dermato, gynéco, ophtalmo…) ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['Q8_JAMAIS', 'Q8_PARFOIS', 'Q8_REGULIEREMENT'],
  },
  Q9: {
    libelle: 'Ostéopathe, psychologue, acupuncteur… vous y allez ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['Q9_JAMAIS', 'Q9_OCCASIONNEL', 'Q9_REGULIER'],
  },
  Q10: {
    libelle: 'Appareil auditif, actuel ou à prévoir ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'Q2',
      optionsCles: ['Q2_50_65', 'Q2_65_PLUS'],
    },
    options: ['Q10_OUI', 'Q10_NON'],
  },
  Q11: {
    libelle: 'Cure thermale prescrite ou envisagée ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'Q2',
      optionsCles: ['Q2_50_65', 'Q2_65_PLUS'],
    },
    options: ['Q11_OUI', 'Q11_NON'],
  },
  Q12: {
    libelle: 'Une situation particulière à signaler ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['Q12_AUCUNE', 'Q12_GROSSESSE', 'Q12_ONCOLOGIE', 'Q12_APPAREILLAGE'],
  },
  Q13: {
    libelle:
      'Répartissez 5 points entre ces trois aspects selon ce qui compte le plus pour vous',
    type: 'REPARTITION_POINTS',
    conditionAffichage: TOUJOURS,
    options: ['Q13_IMMEDIATETE', 'Q13_LISIBILITE', 'Q13_EVOLUTIVITE'],
  },
};

export function seedQuestionnaire(store: Store): CatalogueQuestionnaire {
  const existantParLibelle = new Map(
    store.questions.list().map((q) => [q.libelle, q]),
  );
  const questions = new Map<CleQuestion, Question>();
  const options = new Map<CleOption, OptionReponse>();

  for (const cleQuestion of Object.keys(DEFINITION_QUESTION) as CleQuestion[]) {
    const definition = DEFINITION_QUESTION[cleQuestion];
    const existante = existantParLibelle.get(definition.libelle);

    if (existante !== undefined) {
      // Réassociation CleOption → OptionReponse existante via l'ordre d'insertion stable.
      definition.options.forEach((cleOption, index) => {
        options.set(cleOption, existante.options[index]!);
      });
      questions.set(cleQuestion, existante);
      continue;
    }

    const optionsDeLaQuestion: OptionReponse[] = definition.options.map((cleOption) => {
      const option = store.optionsReponse.create({
        cle: cleOption,
        libelle: LIBELLE_OPTION[cleOption],
      });
      options.set(cleOption, option);
      return option;
    });

    const question = store.questions.create({
      cle: cleQuestion,
      libelle: definition.libelle,
      type: definition.type,
      conditionAffichage: definition.conditionAffichage,
      options: optionsDeLaQuestion,
    });
    questions.set(cleQuestion, question);
  }

  return { questions, options };
}
