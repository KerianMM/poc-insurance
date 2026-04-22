import { FabriqueMateriauNarratif } from './fabrique-materiau-narratif';
import { RegleNarratifAtypique } from './regle-narratif-atypique';
import { RegleNarratifConvergent } from './regle-narratif-convergent';
import { RegleNarratifMinimal } from './regle-narratif-minimal';
import { RegleNarratifNominal } from './regle-narratif-nominal';
import { RegleNarratifTension } from './regle-narratif-tension';

/**
 * Catalogue complet des règles narratives — une par Scenario.
 * Nominal est pleinement implémentée ; les autres sont des placeholders
 * qui retournent les 4 champs vides en attendant leur itération dédiée.
 */
export function creerFabriqueMateriauNarratif(): FabriqueMateriauNarratif {
  return new FabriqueMateriauNarratif([
    new RegleNarratifNominal(),
    new RegleNarratifMinimal(),
    new RegleNarratifAtypique(),
    new RegleNarratifConvergent(),
    new RegleNarratifTension(),
  ]);
}
