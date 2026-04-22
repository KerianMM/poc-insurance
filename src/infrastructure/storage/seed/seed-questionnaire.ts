import type {
  CleOption,
  CleQuestion,
  ConditionAffichage,
} from '../../../domain/profil/question.ts';
import type { TypeQuestion } from '../enums.ts';
import type { CatalogueQuestionnaire, OptionReponse, Question } from '../questionnaire.ts';
import type { Store } from '../store.ts';

const LIBELLE_OPTION: Record<CleOption, string> = {
  FOYER_SEUL: 'Moi seul',
  FOYER_CONJOINT: 'Moi + conjoint(e)',
  FOYER_ENFANTS: 'Moi + enfant(s)',
  FOYER_FAMILLE: 'Toute la famille',
  AGE_MOINS_30: 'Moins de 30 ans',
  AGE_30_50: '30–50 ans',
  AGE_50_65: '50–65 ans',
  AGE_65_PLUS: '65 ans et plus',
  PROJET_ENFANT_OUI: 'Oui ou peut-être',
  PROJET_ENFANT_NON: 'Non',
  ENFANT_MINEUR_OUI: 'Oui',
  ENFANT_MINEUR_NON: 'Non',
  OPTIQUE_OUI: 'Oui',
  OPTIQUE_NON: 'Non',
  OPTIQUE_COMPLEXE_OUI: 'Oui',
  OPTIQUE_COMPLEXE_NON: 'Non',
  OPTIQUE_LENTILLES_OUI: 'Oui',
  OPTIQUE_LENTILLES_NON: 'Non',
  OPTIQUE_CHIRURGIE_OUI: 'Oui',
  OPTIQUE_CHIRURGIE_NON: 'Non',
  DENTAIRE_AUCUN: 'Aucun soin important prévu',
  DENTAIRE_PROTHESE: 'Couronne, bridge ou prothèse',
  DENTAIRE_IMPLANT: 'Implant',
  DENTAIRE_ORTHODONTIE: 'Appareil dentaire',
  DENTAIRE_PARODONTOLOGIE: 'Soins de parodontologie (hors Sécurité sociale)',
  DENTAIRE_INCERTAIN: 'Je ne sais pas encore',
  DENTAIRE_HORIZON_12M_OUI: 'Oui, dans les 12 prochains mois',
  DENTAIRE_HORIZON_12M_NON: 'Non, à plus long terme',
  HOSPITALISATION_ESSENTIEL: "L'essentiel, peu importe le confort",
  HOSPITALISATION_CHAMBRE_SEULE: 'Une chambre pour moi seul',
  HOSPITALISATION_CONFORT_MAX: 'Le confort maximum (chambre + accompagnant)',
  SPECIALISTES_JAMAIS: 'Jamais ou rarement',
  SPECIALISTES_PARFOIS: 'De temps en temps',
  SPECIALISTES_REGULIEREMENT: 'Régulièrement',
  MEDECINES_DOUCES_JAMAIS: 'Jamais',
  MEDECINES_DOUCES_OCCASIONNEL: 'Occasionnellement',
  MEDECINES_DOUCES_REGULIER: 'Régulièrement',
  AUDITIF_OUI: 'Oui',
  AUDITIF_NON: 'Non',
  CURE_THERMALE_OUI: 'Oui',
  CURE_THERMALE_NON: 'Non',
  SITUATION_AUCUNE: 'Aucune',
  SITUATION_GROSSESSE: 'Grossesse en cours',
  SITUATION_ONCOLOGIE: 'Traitement oncologique récent ou en cours',
  SITUATION_APPAREILLAGE: 'Appareillage médical lourd (fauteuil, lit médicalisé…)',
  PRIORITES_IMMEDIATETE: 'Immédiateté',
  PRIORITES_LISIBILITE: 'Lisibilité',
  PRIORITES_EVOLUTIVITE: 'Évolutivité',
};

interface DefinitionQuestion {
  libelle: string;
  type: TypeQuestion;
  conditionAffichage: ConditionAffichage;
  options: CleOption[];
}

const TOUJOURS: ConditionAffichage = { type: 'TOUJOURS' };

const DEFINITION_QUESTION: Record<CleQuestion, DefinitionQuestion> = {
  FOYER: {
    libelle: 'Qui voulez-vous couvrir ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['FOYER_SEUL', 'FOYER_CONJOINT', 'FOYER_ENFANTS', 'FOYER_FAMILLE'],
  },
  AGE: {
    libelle: "Votre tranche d'âge ?",
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['AGE_MOINS_30', 'AGE_30_50', 'AGE_50_65', 'AGE_65_PLUS'],
  },
  PROJET_ENFANT: {
    libelle: 'Un enfant dans les 2 prochaines années ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'FOYER',
      optionsCles: ['FOYER_CONJOINT', 'FOYER_FAMILLE'],
    },
    options: ['PROJET_ENFANT_OUI', 'PROJET_ENFANT_NON'],
  },
  ENFANT_MINEUR: {
    libelle: 'Un enfant a moins de 16 ans ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'FOYER',
      optionsCles: ['FOYER_ENFANTS', 'FOYER_FAMILLE'],
    },
    options: ['ENFANT_MINEUR_OUI', 'ENFANT_MINEUR_NON'],
  },
  OPTIQUE: {
    libelle: 'Portez-vous des lunettes ou des lentilles ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['OPTIQUE_OUI', 'OPTIQUE_NON'],
  },
  OPTIQUE_COMPLEXE: {
    libelle: 'Verres progressifs ou forte correction ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'OPTIQUE',
      optionsCles: ['OPTIQUE_OUI'],
    },
    options: ['OPTIQUE_COMPLEXE_OUI', 'OPTIQUE_COMPLEXE_NON'],
  },
  OPTIQUE_LENTILLES: {
    libelle: 'Lentilles au quotidien ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'OPTIQUE',
      optionsCles: ['OPTIQUE_OUI'],
    },
    options: ['OPTIQUE_LENTILLES_OUI', 'OPTIQUE_LENTILLES_NON'],
  },
  OPTIQUE_CHIRURGIE: {
    libelle: 'Opération des yeux envisagée ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'OPTIQUE',
      optionsCles: ['OPTIQUE_OUI'],
    },
    options: ['OPTIQUE_CHIRURGIE_OUI', 'OPTIQUE_CHIRURGIE_NON'],
  },
  DENTAIRE: {
    libelle: 'Soins dentaires importants prévus ?',
    type: 'CHOIX_MULTIPLE',
    conditionAffichage: TOUJOURS,
    options: [
      'DENTAIRE_AUCUN',
      'DENTAIRE_PROTHESE',
      'DENTAIRE_IMPLANT',
      'DENTAIRE_ORTHODONTIE',
      'DENTAIRE_PARODONTOLOGIE',
      'DENTAIRE_INCERTAIN',
    ],
  },
  DENTAIRE_HORIZON_12M: {
    libelle: 'Envisagez-vous une prothèse dans les 12 prochains mois ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'DENTAIRE',
      optionsCles: ['DENTAIRE_PROTHESE'],
    },
    options: ['DENTAIRE_HORIZON_12M_OUI', 'DENTAIRE_HORIZON_12M_NON'],
  },
  HOSPITALISATION: {
    libelle: "En cas d'hospitalisation, vous préférez :",
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['HOSPITALISATION_ESSENTIEL', 'HOSPITALISATION_CHAMBRE_SEULE', 'HOSPITALISATION_CONFORT_MAX'],
  },
  SPECIALISTES: {
    libelle: 'Consultez-vous des spécialistes (dermato, gynéco, ophtalmo…) ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['SPECIALISTES_JAMAIS', 'SPECIALISTES_PARFOIS', 'SPECIALISTES_REGULIEREMENT'],
  },
  MEDECINES_DOUCES: {
    libelle: 'Ostéopathe, psychologue, acupuncteur… vous y allez ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['MEDECINES_DOUCES_JAMAIS', 'MEDECINES_DOUCES_OCCASIONNEL', 'MEDECINES_DOUCES_REGULIER'],
  },
  AUDITIF: {
    libelle: 'Appareil auditif, actuel ou à prévoir ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'AGE',
      optionsCles: ['AGE_50_65', 'AGE_65_PLUS'],
    },
    options: ['AUDITIF_OUI', 'AUDITIF_NON'],
  },
  CURE_THERMALE: {
    libelle: 'Cure thermale prescrite ou envisagée ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'AGE',
      optionsCles: ['AGE_50_65', 'AGE_65_PLUS'],
    },
    options: ['CURE_THERMALE_OUI', 'CURE_THERMALE_NON'],
  },
  SITUATION: {
    libelle: 'Une situation particulière à signaler ?',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: TOUJOURS,
    options: ['SITUATION_AUCUNE', 'SITUATION_GROSSESSE', 'SITUATION_ONCOLOGIE', 'SITUATION_APPAREILLAGE'],
  },
  PRIORITES: {
    libelle:
      'Répartissez 5 points entre ces trois aspects selon ce qui compte le plus pour vous',
    type: 'REPARTITION_POINTS',
    conditionAffichage: TOUJOURS,
    options: ['PRIORITES_IMMEDIATETE', 'PRIORITES_LISIBILITE', 'PRIORITES_EVOLUTIVITE'],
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
