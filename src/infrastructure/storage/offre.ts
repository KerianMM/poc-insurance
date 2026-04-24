import type { AxePreference, TypeComposant } from './enums';
import type { FamilleAffichageComparateur } from './famille-affichage-comparateur';

type AnglesParAxe = Record<AxePreference, string>;

export interface Besoin {
  id: string;
  nom: string;
  categorie: string;
}

/**
 * Catégorie de contrainte portée par une Garantie (miroir storage du type
 * domain `CategorieContrainte`). Voir `src/domain/matching/contrainte.ts`
 * pour la sémantique complète de chaque catégorie.
 */
export type CategorieContrainte =
  | 'plafond'
  | 'delai'
  | 'formalite'
  | 'eligibilite'
  | 'alerte';

/**
 * Contrainte typée d'une Garantie. Le `libelle` est directement affichable
 * à l'utilisateur final.
 */
export interface Contrainte {
  categorie: CategorieContrainte;
  libelle: string;
}

/**
 * Fait brut du catalogue. L'état de couverture n'est PAS précalculé — il est
 * évalué par le métier au moment du matching.
 *
 * `besoin` absent = garantie socle (pharmacie, biologie, transport…) non
 * interrogée par le questionnaire.
 *
 * Plusieurs Garantie peuvent coexister sur un même (Composant, Besoin) quand
 * le poste se décline par sous-cas (OPTAM / non OPTAM, 1ère année / années
 * suivantes, honoraires + chambre + allocation pour la maternité…).
 */
export interface Garantie {
  id: string;
  unite: string;
  montant: string;
  /**
   * Description du périmètre de la garantie (type d'acte, régime praticien,
   * classe d'équipement). Chaîne vide admise si pas de périmètre distinctif.
   */
  perimetre: string;
  /**
   * Contraintes typées (plafond, délai, formalité, éligibilité, alerte).
   * Tableau vide si aucune contrainte.
   */
  contraintes: Contrainte[];
  besoin?: Besoin;
  /**
   * Override de la famille d'affichage utilisée par le comparateur. Quand
   * présent, l'adaptateur `CatalogueComparateurStore` l'utilise en priorité
   * au lieu de déduire la famille via `Besoin.categorie`. À renseigner
   * uniquement pour corriger les cas où la catégorie métier du Besoin ne
   * coïncide pas avec la famille d'affichage attendue, ou quand la Garantie
   * n'a pas de Besoin mais a malgré tout une famille d'affichage naturelle.
   */
  familleAffichageComparateur?: FamilleAffichageComparateur;
}

/**
 * Trait structurel pondéré par PRIORITES. Double accroche : à `Offre` pour
 * les traits globaux (modulabilité, bonus fidélité), à `Composant` pour
 * les traits spécifiques (condition d'accès d'un renfort, carence propre
 * à un niveau).
 *
 * Dette conceptuelle assumée : les traits de niveau gamme (bonus fidélité,
 * modularité, carence globale) sont dupliqués par référence sur toutes
 * les Offres d'une même gamme. Une entité `Gamme` au-dessus d'`Offre`
 * serait le refactor naturel si le catalogue devient dynamique.
 */
export interface CaracteristiqueStructurelle {
  id: string;
  axe: AxePreference;
  cle: string;
  valeur: string;
}

/**
 * Un Composant représente un niveau (module ou renfort) seedé une seule
 * fois par gamme et partagé par référence entre toutes les Offres qui
 * l'incluent. `HSC_N3` apparaît dans plusieurs configurations APRIL sans
 * être recréé.
 *
 * Invariant : chaque Offre contient au moins un Composant `BASE`. Le
 * nombre exact de BASE varie par gamme (APICIL : 1 par Offre ; APRIL :
 * 2, un HSC et un ODA co-obligatoires).
 */
export interface Composant {
  id: string;
  nom: string;
  type: TypeComposant;
  garanties: Garantie[];
  caracteristiques: CaracteristiqueStructurelle[];
}

/**
 * Une Offre représente **une configuration souscriptible**, pas une gamme
 * commerciale. Une gamme donne plusieurs Offres partageant des Composants
 * par référence : APICIL Équilibre donne ~42 Offres (6 niveaux × packs
 * optionnels), APRIL Flexi Santé en donne ~180 (paires HSC × ODA +
 * renforts Confort / Senior conditionnels).
 *
 * Chaque Offre nomme sa configuration (ex : « APICIL Équilibre E3 + Pack
 * Jeunes PC2 ») et la matérialise via son tableau `composants`. Le
 * matching score N Offres figées plutôt que de composer à la volée — pas
 * de règle de combinaison dans le modèle.
 */
export interface Offre {
  id: string;
  nom: string;
  assureur: string;
  composants: Composant[];
  caracteristiques: CaracteristiqueStructurelle[];
  /**
   * Angles pré-écrits par axe PRIORITES. Optionnel côté storage pour ne
   * pas casser les seeds APICIL/APRIL existants ; le mapper fournit des
   * placeholders vides si absent.
   */
  anglesParAxe?: AnglesParAxe;
}