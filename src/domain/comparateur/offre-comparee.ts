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
 * `composants` énumère les briques constitutives de la configuration
 * souscriptible courante (BASE + renforts/packs activés). Affiché à
 * l'utilisateur sous forme de badges en en-tête de colonne, en parité
 * avec le drawer de détail d'offre côté matching, en complément de
 * l'indicateur d'état dérivé (« recommandation » / « base » /
 * « ajustée »). Deux configurations distinctes d'une même gamme ont
 * des `composants` différents — c'est précisément ce qui justifie
 * deux `id` distincts.
 *
 * Invariants :
 *  - `postes` non vide ; chaque `PosteGarantie` contient au moins une
 *    garantie (cf. `garantie.ts`).
 *  - La structure des `curseurs` est homogène : c'est toujours la même
 *    forme `{ postes: readonly CurseurPoste[] }`. Le contenu varie par
 *    gamme (curseurs exposés, `niveauMax`, etc.).
 *  - `composants` non vide (au moins une brique BASE) ; chaque entrée
 *    non vide ; ordre stable entre projections d'une même configuration.
 */
export interface OffreComparee {
  readonly id: string;
  readonly gamme: Gamme;
  readonly libelleGamme: string;
  readonly postes: readonly PosteGarantie[];
  readonly curseurs: Curseurs;
  readonly composants: readonly string[];
}
