/** Type d'interaction d'une question du questionnaire. */
export type TypeQuestion =
  | 'CHOIX_UNIQUE'
  | 'CHOIX_MULTIPLE'
  | 'REPARTITION_POINTS';

/** Option sélectionnable d'une Question (référentiel catalogue). */
export interface OptionReponse {
  id: string;
  libelle: string;
}

/**
 * Question du questionnaire Q1–Q13 telle que vue par le domaine. Référentiel :
 * immuable côté édition de profil (alimentée par une source externe).
 *
 * Le branchage (conditions d'affichage) n'est pas porté par la Question
 * elle-même mais par `Profil.peutRepondre`, qui lit les réponses déjà
 * enregistrées dans l'aggregate.
 */
export interface Question {
  id: string;
  libelle: string;
  type: TypeQuestion;
  options: OptionReponse[];
}

/**
 * Clé métier stable d'une question du questionnaire Q1–Q13 (avec les
 * sous-questions Q5.1 / Q5.2 / Q5.3). Indépendante de `Question.id` (généré
 * par la Collection). Le point décimal de FEATURE.md est transposé en
 * underscore pour rester utilisable comme identifiant et dans les
 * expressions de `conditionAffichage`.
 */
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
  | 'Q7'
  | 'Q8'
  | 'Q9'
  | 'Q10'
  | 'Q11'
  | 'Q12'
  | 'Q13';

/**
 * Clé métier stable d'une option de réponse. Sert de valeur stable dans les
 * expressions `conditionAffichage` (ex : "Q1 IN (Q1_CONJOINT, Q1_FAMILLE)")
 * et de référence pour les `Reponse` quand le matching les exploitera.
 *
 * Q6 est modélisée comme CHOIX_MULTIPLE avec une option `Q6_AUCUN` explicite
 * (plutôt qu'une absence de sélection) : un écran de restitution du profil
 * peut alors afficher "soins dentaires : aucun" sans ambiguïté.
 */
export type CleOption =
  // Q1 — bénéficiaires
  | 'Q1_SEUL'
  | 'Q1_CONJOINT'
  | 'Q1_ENFANTS'
  | 'Q1_FAMILLE'
  // Q2 — tranche d'âge
  | 'Q2_MOINS_30'
  | 'Q2_30_50'
  | 'Q2_50_65'
  | 'Q2_65_PLUS'
  // Q3 — projet parental
  | 'Q3_OUI'
  | 'Q3_NON'
  // Q4 — enfant < 16 ans
  | 'Q4_OUI'
  | 'Q4_NON'
  // Q5 — port de lunettes / lentilles
  | 'Q5_OUI'
  | 'Q5_NON'
  // Q5.1 — type de correction
  | 'Q5_1_OUI'
  | 'Q5_1_NON'
  // Q5.2 — lentilles au quotidien
  | 'Q5_2_OUI'
  | 'Q5_2_NON'
  // Q5.3 — chirurgie réfractive
  | 'Q5_3_OUI'
  | 'Q5_3_NON'
  // Q6 — dentaire (CHOIX_MULTIPLE)
  | 'Q6_AUCUN'
  | 'Q6_PROTHESE'
  | 'Q6_IMPLANT'
  | 'Q6_ORTHODONTIE'
  | 'Q6_INCERTAIN'
  // Q7 — hospitalisation
  | 'Q7_ESSENTIEL'
  | 'Q7_CHAMBRE_SEULE'
  | 'Q7_CONFORT_MAX'
  // Q8 — spécialistes
  | 'Q8_JAMAIS'
  | 'Q8_PARFOIS'
  | 'Q8_REGULIEREMENT'
  // Q9 — médecines douces
  | 'Q9_JAMAIS'
  | 'Q9_OCCASIONNEL'
  | 'Q9_REGULIER'
  // Q10 — audition
  | 'Q10_OUI'
  | 'Q10_NON'
  // Q11 — cure thermale
  | 'Q11_OUI'
  | 'Q11_NON'
  // Q12 — situation particulière
  | 'Q12_AUCUNE'
  | 'Q12_GROSSESSE'
  | 'Q12_ONCOLOGIE'
  | 'Q12_APPAREILLAGE'
  // Q13 — répartition 5 points
  | 'Q13_IMMEDIATETE'
  | 'Q13_LISIBILITE'
  | 'Q13_EVOLUTIVITE';
