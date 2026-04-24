/**
 * État d'un curseur — un par besoin que la gamme sait effectivement faire
 * bouger via ses leviers internes. Deux gammes peuvent exposer des
 * ensembles différents de curseurs (cardinal, `posteId`) : une gamme ne
 * présente pas de curseur pour un besoin qu'elle n'a aucun moyen de
 * lever.
 *
 * Trois informations portées :
 *
 *  - `niveauCourant` : position actuelle dans la progression du besoin.
 *    `0` = base de la gamme pour ce besoin.
 *  - `niveauMax`     : nombre total de crans accessibles sur cette gamme
 *    pour ce besoin. **Figé par `(gamme, posteId)`** — indépendant de
 *    l'état des autres curseurs. Sert la jauge `niveauCourant / niveauMax`.
 *  - `sensDisponibles` : directions encore praticables à l'instant T,
 *    tenant compte des contraintes dynamiques (écarts inter-leviers,
 *    exclusivités entre options, dépendances, saturation). Un
 *    `'+' ∉ sensDisponibles` peut survenir avant `niveauCourant ===
 *    niveauMax` si une contrainte inter-curseurs bloque la transition.
 *
 * Invariants :
 *  - `niveauCourant ∈ [0, niveauMax]`
 *  - `libelle` non vide
 *  - si `niveauCourant === 0`, `'−' ∉ sensDisponibles`
 *  - si `niveauCourant === niveauMax`, `'+' ∉ sensDisponibles`
 */
export interface CurseurPoste {
  readonly posteId: string;
  readonly libelle: string;
  readonly niveauCourant: number;
  readonly niveauMax: number;
  readonly sensDisponibles: readonly ('+' | '-')[];
}

/**
 * Curseurs d'une colonne de comparaison. Structure uniforme entre les
 * gammes — c'est le **contenu** de `postes` qui varie d'une gamme à
 * l'autre (liste des besoins adressables, état propre à la
 * configuration courante). L'UI n'a pas à connaître la gamme pour
 * rendre les curseurs.
 */
export interface Curseurs {
  readonly postes: readonly CurseurPoste[];
}
