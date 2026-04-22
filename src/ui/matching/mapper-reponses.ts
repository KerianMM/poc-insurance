import type { CleOption } from '../../domain/questionnaire-cles';
import type { ReponseMatching } from '../../domain/matching/reponse-matching';
import type { Reponse } from '../../domain/profil/reponse';

/**
 * Adapte les Reponse du contexte Profil en ReponseMatching consommable
 * par le contexte Matching. Vit côté UI parce qu'elle connaît les deux
 * vocabulaires — ni le Profil ni le Matching n'ont à se connaître.
 *
 * Filtre défensivement les valeurs qui ne correspondent à aucune option
 * connue de la Question (situation non attendue pour un profil produit
 * par `Profil.repondre`, mais qui peut exister sur données corrompues).
 */
export function mapperReponses(
  reponses: readonly Reponse[],
): ReponseMatching[] {
  return reponses.map((r) => ({
    cleQuestion: r.question.cle,
    clesOptions: r.valeurs
      .map((v) => r.question.options.find((o) => o.id === v)?.cle)
      .filter((cle): cle is CleOption => cle !== undefined),
  }));
}
