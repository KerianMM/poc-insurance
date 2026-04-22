import type { AxePreference } from './axe-preference';
import type { BesoinId } from './besoin';
import type { Offre } from './offre';

/**
 * Snapshot du scoring d'une Offre face aux besoins exprimés d'un profil.
 *
 * Invariants :
 *  - scoreBesoin agrège les états de couverture SANS inclure les besoins
 *    en veto (une offre disqualifiée ne doit pas polluer l'écart numérique).
 *  - scoreBesoinMax === (nombre de besoins non-veto) × 3.
 *  - motifVeto est vide ssi veto === false.
 *  - couvertureParAxe compte les CaracteristiqueStructurelle de l'Offre
 *    consolidées par axe.
 *  - nbSurCouvert, nbPartiellement, nbMalCouvertNonVeto alimentent les
 *    tie-breakers "adéquation" et "moins de regrets" (cf. FEATURE.md).
 */
export interface ScoreOffre {
  offre: Offre;
  scoreBesoin: number;
  scoreBesoinMax: number;
  couvertureParAxe: Readonly<Record<AxePreference, number>>;
  nbSurCouvert: number;
  nbPartiellement: number;
  nbMalCouvertNonVeto: number;
  veto: boolean;
  motifVeto: readonly BesoinId[];
}
