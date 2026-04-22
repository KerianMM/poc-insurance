import { useContext, useMemo } from 'react';
import type { BesoinExprime } from '../../domain/matching/besoin-exprime';
import type { EvaluationBesoin } from '../../domain/matching/evaluation-besoin';
import type { Offre } from '../../domain/matching/offre';
import type { Profil } from '../../domain/profil/profil';
import { MatchingContext } from './matching-context.tsx';
import { mapperReponses } from './mapper-reponses.ts';

export interface UseMatching {
  besoinsExprimes: readonly BesoinExprime[];
  offres: readonly Offre[];
  evaluerOffre(offre: Offre): EvaluationBesoin[];
}

export function useMatching(profil: Profil): UseMatching {
  const ctx = useContext(MatchingContext);
  if (ctx === null) {
    throw new Error('useMatching doit être utilisé dans un MatchingProvider');
  }
  const { expressionService, evaluationService, offres } = ctx;
  const reponses = profil.toutesLesReponses();

  const besoinsExprimes = useMemo(
    () => expressionService.exprimer(mapperReponses(reponses)),
    [expressionService, reponses],
  );

  function evaluerOffre(offre: Offre): EvaluationBesoin[] {
    return evaluationService.evaluer(besoinsExprimes, offre);
  }

  return { besoinsExprimes, offres, evaluerOffre };
}
