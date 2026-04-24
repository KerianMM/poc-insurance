import type { Curseurs } from './curseurs';
import type { Gamme } from './gamme';
import type { PosteGarantie } from './garantie';

/**
 * Offre telle que vue par le comparateur : configuration souscriptible
 * concrète + curseurs reflétant les ajustements encore possibles sur
 * cette configuration.
 *
 * `id` identifie la configuration exacte (pas la gamme) — deux offres de
 * la même gamme ont des `id` distincts. `libelleGamme` est le nom
 * commercial affiché en tête de colonne (« APRIL Flexi Santé »,
 * « APICIL Équilibre »).
 *
 * Pas de `libelleConfiguration` : l'indicateur d'état présenté à
 * l'utilisateur (« recommandation » / « base » / « ajustée ») est dérivé
 * côté UI depuis `ColonneComparaison.estModifiee` et la position de la
 * colonne ; aucun détail interne de configuration n'est exposé au
 * domaine.
 *
 * Invariants :
 *  - `postes` non vide ; chaque `PosteGarantie` contient au moins une
 *    garantie (cf. `garantie.ts`).
 *  - La structure des `curseurs` est homogène : c'est toujours la même
 *    forme `{ postes: readonly CurseurPoste[] }`. Le contenu varie par
 *    gamme (curseurs exposés, `niveauMax`, etc.).
 */
export interface OffreComparee {
  readonly id: string;
  readonly gamme: Gamme;
  readonly libelleGamme: string;
  readonly postes: readonly PosteGarantie[];
  readonly curseurs: Curseurs;
}
