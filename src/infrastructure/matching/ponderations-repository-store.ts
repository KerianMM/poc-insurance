import type { Ponderations } from '../../domain/matching/ponderations';
import type { PonderationsRepository } from '../../domain/matching/ponderations-repository';
import type { Store } from '../storage/store';

export class PonderationsRepositoryStore implements PonderationsRepository {
  constructor(private readonly store: Store) {}

  chargerPourProfil(profilId: string): Ponderations | null {
    const profil = this.store.profils.read(profilId);
    if (profil === undefined) return null;
    const reponseQ13 = profil.reponses.find((r) => r.question.cle === 'PRIORITES');
    if (reponseQ13 === undefined) return null;

    const parCle = new Map<string, number>();
    reponseQ13.question.options.forEach((option, index) => {
      const brut = reponseQ13.valeurs[index];
      if (brut === undefined) return;
      const valeur = Number.parseInt(brut, 10);
      if (!Number.isFinite(valeur)) return;
      parCle.set(option.cle, valeur);
    });
    return {
      immediatete: parCle.get('PRIORITES_IMMEDIATETE') ?? 0,
      lisibilite: parCle.get('PRIORITES_LISIBILITE') ?? 0,
      evolutivite: parCle.get('PRIORITES_EVOLUTIVITE') ?? 0,
    };
  }
}
