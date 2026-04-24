import type { Besoin } from './offre';
import type { Store } from './store';

/**
 * Clé métier stable des 20 besoins du catalogue. 19 sont exprimables par
 * le matching via `src/domain/matching/`. FIV est présent au catalogue
 * pour rattacher les `Garantie` mais n'est pas exprimé par le
 * questionnaire — il est valorisé comme "plus" à la présentation d'offre.
 * Indépendante de `Besoin.id` (généré par la Collection).
 *
 * Chaque besoin correspond à un poste de couverture évaluable. Règle de
 * seed : au moins une `Garantie` par `(Composant, Besoin)` concerné.
 * Plusieurs garanties peuvent coexister sur un même croisement quand le
 * poste se décline par sous-cas (DPTAM / non OPTAM / non conventionné,
 * 1ère année / années suivantes…). L'absence de Garantie sur un
 * croisement signifie que le composant ne couvre pas ce besoin.
 *
 * L'intensité et l'urgence (court-terme / long-terme) ne sont pas
 * portées par le catalogue mais par `BesoinExprime.contexte` et
 * `BesoinExprime.eventuel` côté domaine Matching.
 */
export type CleBesoin =
  | 'OPTIQUE'
  | 'LENTILLES'
  | 'CHIRURGIE_REFRACTIVE'
  | 'OPTIQUE_ENFANT'
  | 'PROTHESE_DENTAIRE'
  | 'IMPLANT_DENTAIRE'
  | 'ORTHODONTIE'
  | 'PARODONTOLOGIE'
  | 'CHAMBRE_PARTICULIERE'
  | 'LIT_ACCOMPAGNANT'
  | 'DEPASSEMENTS_HONORAIRES'
  | 'MEDECINES_DOUCES'
  | 'AUDITION_CLASSE_II'
  | 'CURE_THERMALE'
  | 'MATERNITE'
  | 'CONTRACEPTION_HORS_SS'
  | 'FIV'
  | 'ALLOCATION_NAISSANCE'
  | 'POST_CANCER'
  | 'GRAND_APPAREILLAGE';

/**
 * Catalogue indexé par clé métier. Les seeds d'offres rattachent leurs
 * `Garantie` à un `Besoin` via `catalogue.get('CHAMBRE_PARTICULIERE')` — la
 * clé est contrainte à la compilation.
 */
export type BesoinCatalogue = Map<CleBesoin, Besoin>;

const DEFINITIONS: Record<CleBesoin, { nom: string; categorie: string }> = {
  OPTIQUE: { nom: 'Correction optique', categorie: 'Optique' },
  LENTILLES: { nom: 'Lentilles de contact', categorie: 'Optique' },
  CHIRURGIE_REFRACTIVE: { nom: 'Chirurgie réfractive', categorie: 'Optique' },
  OPTIQUE_ENFANT: { nom: 'Renouvellement optique enfant', categorie: 'Optique' },
  PROTHESE_DENTAIRE: { nom: 'Prothèse dentaire', categorie: 'Dentaire' },
  IMPLANT_DENTAIRE: { nom: 'Implant dentaire', categorie: 'Dentaire' },
  ORTHODONTIE: { nom: 'Orthodontie', categorie: 'Dentaire' },
  PARODONTOLOGIE: { nom: 'Parodontologie hors Sécurité sociale', categorie: 'Dentaire' },
  CHAMBRE_PARTICULIERE: { nom: 'Chambre particulière', categorie: 'Hospitalisation' },
  LIT_ACCOMPAGNANT: { nom: 'Lit accompagnant', categorie: 'Hospitalisation' },
  DEPASSEMENTS_HONORAIRES: { nom: "Dépassements d'honoraires", categorie: 'Médecine courante' },
  MEDECINES_DOUCES: { nom: 'Médecines douces', categorie: 'Bien-être' },
  AUDITION_CLASSE_II: { nom: 'Audition Classe II', categorie: 'Audition' },
  CURE_THERMALE: { nom: 'Cure thermale', categorie: 'Cure' },
  MATERNITE: { nom: 'Maternité', categorie: 'Parentalité' },
  CONTRACEPTION_HORS_SS: { nom: 'Contraception hors Sécurité sociale', categorie: 'Parentalité' },
  FIV: { nom: 'Fécondation in vitro', categorie: 'Parentalité' },
  ALLOCATION_NAISSANCE: { nom: 'Allocation naissance', categorie: 'Parentalité' },
  POST_CANCER: { nom: 'Post-traitement oncologique', categorie: 'Situation' },
  GRAND_APPAREILLAGE: { nom: 'Grand appareillage', categorie: 'Appareillage' },
};

/**
 * Seed idempotent du catalogue des 20 Besoin dans `store.besoins`.
 * Un besoin déjà présent (match sur `nom`) est réutilisé plutôt que recréé.
 */
export function seedBesoinCatalogue(store: Store): BesoinCatalogue {
  const existingByNom = new Map(store.besoins.list().map((b) => [b.nom, b]));
  const catalogue = new Map<CleBesoin, Besoin>();
  for (const cle of Object.keys(DEFINITIONS) as CleBesoin[]) {
    const def = DEFINITIONS[cle];
    const besoin = existingByNom.get(def.nom) ?? store.besoins.create(def);
    catalogue.set(cle, besoin);
  }
  return catalogue;
}