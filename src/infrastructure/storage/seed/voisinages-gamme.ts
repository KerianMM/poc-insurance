/**
 * Shape primitive partagée entre les seeds de gammes et les adaptateurs
 * comparateur. Exprimée en types primitifs (string, union littérale)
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
   * `MEDECINES_DOUCES`). Voir la section Comparateur de FEATURE.md.
   */
  readonly posteId: string;
  /** Sens de l'ajustement que cette transition matérialise. */
  readonly sens: '+' | '-';
  /** Identifiant de l'offre vers laquelle mène la transition. */
  readonly offreCibleId: string;
  /**
   * Discriminateur optionnel émis par le seed quand deux voisinages
   * coexistent pour la même clé `(offre, posteId, sens)`. Chaque
   * adaptateur de gamme connaît les valeurs possibles qu'il émet et
   * consomme (ex. adaptateur APICIL : `'JEUNES'` / `'SENIORS'` pour
   * résoudre `MEDECINES_DOUCES+` via un arbre de décision profil).
   * Absent = transition déterministe, un seul voisinage à cette clé.
   *
   * Type string générique : le shape reste gamme-neutre côté seed, le
   * sens est porté par l'adaptateur qui émet et lit.
   */
  readonly discriminant?: string;
}

/**
 * Voisinage d'une gamme : pour chaque offre, la liste des transitions
 * accessibles par ajustement d'un besoin. Calculée une fois au seed
 * time, passée à l'adaptateur à sa construction.
 */
export type VoisinagesGamme = ReadonlyMap<string, readonly VoisinageOffre[]>;
