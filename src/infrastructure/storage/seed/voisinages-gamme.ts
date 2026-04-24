/**
 * Shape primitive partagée entre les seeds de gammes et les adaptateurs
 * comparateur. Exprimée en types primitifs (string, unions littérales)
 * pour respecter l'isolation des contextes infra : les seeds vivent dans
 * `infrastructure/storage/seed/` et ne peuvent pas importer depuis
 * `infrastructure/comparateur/` ni depuis `domain/comparateur/`.
 *
 * Le re-typage vers les types domaine (`Ajustement`) se fait côté
 * adaptateur à l'ingestion.
 */
export interface VoisinageOffre {
  /**
   * Identifiant du curseur (besoin) concerné par la transition. Valeurs
   * partagées entre domaine et infra via convention (ex. `DENTAIRE`,
   * `MEDECINES_DOUCES`). Voir `FamilleSoins` et la section Comparateur
   * de FEATURE.md.
   */
  readonly posteId: string;
  /** Sens de l'ajustement que cette transition matérialise. */
  readonly sens: '+' | '-';
  /** Identifiant de l'offre vers laquelle mène la transition. */
  readonly offreCibleId: string;
  /**
   * Présent uniquement sur les transitions qui activent un pack APICIL
   * depuis un état sans pack actif (ex. `MEDECINES_DOUCES+` sur une
   * offre à palier seul). Deux entrées coexistent alors pour la même
   * clé `(posteId, sens)`, l'une avec `JEUNES` et l'autre avec
   * `SENIORS`. L'adaptateur évalue son arbre de décision profil et
   * sélectionne l'entrée correspondante. Absent = transition
   * déterministe, une seule entrée pour cette clé.
   */
  readonly viaPackApicil?: 'JEUNES' | 'SENIORS';
}

/**
 * Voisinage d'une gamme : pour chaque offre, la liste des transitions
 * accessibles par ajustement d'un besoin. Calculée une fois au seed
 * time, passée à l'adaptateur à sa construction.
 */
export type VoisinagesGamme = ReadonlyMap<string, readonly VoisinageOffre[]>;
