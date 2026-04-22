import type { ReponseMatching } from '../../domain/matching/reponse-matching';
import type { ReponsesMatchingRepository } from '../../domain/matching/reponses-matching-repository';
import type { CleOption } from '../../domain/shared/questionnaire-cles';
import type { Store } from '../storage/store';

/**
 * Projette les Reponse stockées d'un profil vers des ReponseMatching.
 * Filtre défensivement les valeurs qui ne correspondent à aucune option
 * connue de la Question (donnée corrompue, pas attendu en nominal).
 */
export class ReponsesMatchingRepositoryStore
  implements ReponsesMatchingRepository
{
  constructor(private readonly store: Store) {}

  chargerPourProfil(profilId: string): readonly ReponseMatching[] {
    const profil = this.store.profils.read(profilId);
    if (profil === undefined) return [];
    return profil.reponses.map((r) => ({
      cleQuestion: r.question.cle,
      clesOptions: r.valeurs
        .map((v) => r.question.options.find((o) => o.id === v)?.cle)
        .filter((c): c is CleOption => c !== undefined),
    }));
  }
}
