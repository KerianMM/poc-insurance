import { useContext } from 'react';
import type { BesoinExprime } from '../../domain/matching/besoin-exprime';
import type { EvaluationBesoin } from '../../domain/matching/evaluation-besoin';
import type { Offre } from '../../domain/matching/offre';
import type { Ponderations } from '../../domain/matching/ponderations';
import type { ReponseMatching } from '../../domain/matching/reponse-matching';
import { MatchingContext } from './matching-context.tsx';

export interface UseMatching {
  reponses: readonly ReponseMatching[];
  ponderations: Ponderations | null;
  besoinsExprimes: readonly BesoinExprime[];
  offres: readonly Offre[];
  evaluerOffre(offre: Offre): EvaluationBesoin[];
}

export function useMatching(profilId: string): UseMatching {
  const ctx = useContext(MatchingContext);
  if (ctx === null) {
    throw new Error('useMatching doit être utilisé dans un MatchingProvider');
  }
  const {
    expressionService,
    evaluationService,
    reponsesRepository,
    ponderationsRepository,
    offres,
  } = ctx;

  const reponses = reponsesRepository.chargerPourProfil(profilId);
  const ponderations = ponderationsRepository.chargerPourProfil(profilId);
  const besoinsExprimes = expressionService.exprimer(reponses);

  function evaluerOffre(offre: Offre): EvaluationBesoin[] {
    return evaluationService.evaluer(besoinsExprimes, offre);
  }

  return { reponses, ponderations, besoinsExprimes, offres, evaluerOffre };
}
