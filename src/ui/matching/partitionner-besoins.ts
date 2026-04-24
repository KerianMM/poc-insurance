import type { BesoinExprime } from '../../domain/matching/besoin-exprime';
import type { BesoinId } from '../../domain/matching/besoin';
import type { EvaluationBesoin } from '../../domain/matching/evaluation-besoin/evaluation-besoin';
import type { Offre } from '../../domain/matching/offre';

export interface PartitionBesoins {
  readonly aExaminer: readonly BesoinExprime[];
  readonly autresCouverts: readonly BesoinExprime[];
}

export function partitionnerBesoins(
  besoinsExprimes: readonly BesoinExprime[],
  offre: Offre,
  evaluations: readonly EvaluationBesoin[],
): PartitionBesoins {
  const evaluationsParBesoin = new Map(
    evaluations.map((e) => [e.besoinId, e]),
  );
  const aExaminer: BesoinExprime[] = [];
  const autresCouverts: BesoinExprime[] = [];

  for (const besoin of besoinsExprimes) {
    const evaluation = evaluationsParBesoin.get(besoin.besoinId);
    if (doitEtreExamine(besoin.besoinId, offre, evaluation)) {
      aExaminer.push(besoin);
    } else {
      autresCouverts.push(besoin);
    }
  }

  return { aExaminer, autresCouverts };
}

function doitEtreExamine(
  besoinId: BesoinId,
  offre: Offre,
  evaluation: EvaluationBesoin | undefined,
): boolean {
  if (evaluation?.veto === true) return true;
  if (evaluation?.etat === 'MAL_COUVERT') return true;
  return offre.composants.some((c) =>
    c.garanties.some(
      (g) =>
        g.besoinId === besoinId &&
        g.contraintes.some((k) => k.categorie === 'alerte'),
    ),
  );
}
