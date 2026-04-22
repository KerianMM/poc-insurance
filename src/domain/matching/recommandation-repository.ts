import type { Recommandation } from './recommandation';

/**
 * Port de persistance de la Recommandation produite pour un profil.
 * Cardinalité 0..1 (CONCEPTION.md) : enregistrer écrase la précédente.
 */
export interface RecommandationRepository {
  chargerPourProfil(profilId: string): Recommandation | null;
  enregistrer(profilId: string, recommandation: Recommandation): void;
}
