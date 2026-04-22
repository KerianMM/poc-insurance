export type TypeQuestion =
  | 'CHOIX_UNIQUE'
  | 'CHOIX_MULTIPLE'
  | 'REPARTITION_POINTS';

export interface OptionReponse {
  id: string;
  cle: CleOption;
  libelle: string;
}

export type ConditionAffichage =
  | { type: 'TOUJOURS' }
  | {
      type: 'REPONSE_PARMI';
      questionCle: CleQuestion;
      optionsCles: CleOption[];
    };

export interface Question {
  id: string;
  cle: CleQuestion;
  libelle: string;
  type: TypeQuestion;
  options: OptionReponse[];
  conditionAffichage: ConditionAffichage;
}

export type CleQuestion =
  | 'Q1'
  | 'Q2'
  | 'Q3'
  | 'Q4'
  | 'Q5'
  | 'Q5_1'
  | 'Q5_2'
  | 'Q5_3'
  | 'Q6'
  | 'Q6_1'
  | 'Q7'
  | 'Q8'
  | 'Q9'
  | 'Q10'
  | 'Q11'
  | 'Q12'
  | 'Q13';

export type CleOption =
  | 'Q1_SEUL'
  | 'Q1_CONJOINT'
  | 'Q1_ENFANTS'
  | 'Q1_FAMILLE'
  | 'Q2_MOINS_30'
  | 'Q2_30_50'
  | 'Q2_50_65'
  | 'Q2_65_PLUS'
  | 'Q3_OUI'
  | 'Q3_NON'
  | 'Q4_OUI'
  | 'Q4_NON'
  | 'Q5_OUI'
  | 'Q5_NON'
  | 'Q5_1_OUI'
  | 'Q5_1_NON'
  | 'Q5_2_OUI'
  | 'Q5_2_NON'
  | 'Q5_3_OUI'
  | 'Q5_3_NON'
  | 'Q6_AUCUN'
  | 'Q6_PROTHESE'
  | 'Q6_IMPLANT'
  | 'Q6_ORTHODONTIE'
  | 'Q6_PARODONTOLOGIE'
  | 'Q6_INCERTAIN'
  | 'Q6_1_OUI'
  | 'Q6_1_NON'
  | 'Q7_ESSENTIEL'
  | 'Q7_CHAMBRE_SEULE'
  | 'Q7_CONFORT_MAX'
  | 'Q8_JAMAIS'
  | 'Q8_PARFOIS'
  | 'Q8_REGULIEREMENT'
  | 'Q9_JAMAIS'
  | 'Q9_OCCASIONNEL'
  | 'Q9_REGULIER'
  | 'Q10_OUI'
  | 'Q10_NON'
  | 'Q11_OUI'
  | 'Q11_NON'
  | 'Q12_AUCUNE'
  | 'Q12_GROSSESSE'
  | 'Q12_ONCOLOGIE'
  | 'Q12_APPAREILLAGE'
  | 'Q13_IMMEDIATETE'
  | 'Q13_LISIBILITE'
  | 'Q13_EVOLUTIVITE';
