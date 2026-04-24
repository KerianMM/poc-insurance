import type { Curseurs } from './curseurs';
import type { Gamme } from './gamme';
import type { PosteGarantie } from './garantie';

/**
 * Offre telle que vue par le comparateur : configuration souscriptible
 * concrète + curseurs reflétant les ajustements encore possibles sur
 * cette configuration.
 *
 * `id` identifie la configuration exacte (pas la gamme) — deux offres de
 * la même gamme ont des `id` distincts. `libelleConfiguration` est un
 * résumé lisible (« Base + Renfort Dentaire », « E1 + Pack Jeunes »…)
 * affiché dans le header sticky de la colonne.
 *
 * Invariants :
 *  - `postes` non vide ; chaque `PosteGarantie` contient au moins une
 *    garantie (cf. `garantie.ts`).
 *  - Le `kind` des `curseurs` est homogène à la gamme (une même gamme
 *    ne change pas de mécanique d'ajustement d'une offre à l'autre).
 */
export interface OffreComparee {
  readonly id: string;
  readonly gamme: Gamme;
  readonly libelleGamme: string;
  readonly libelleConfiguration: string;
  readonly postes: readonly PosteGarantie[];
  readonly curseurs: Curseurs;
}
