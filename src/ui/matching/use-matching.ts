import { useContext, useEffect, useMemo } from 'react';
import type { BesoinExprime } from '../../domain/matching/besoin-exprime';
import type { EvaluationBesoin } from '../../domain/matching/evaluation-besoin/evaluation-besoin';
import type { Offre } from '../../domain/matching/offre';
import type { Ponderations } from '../../domain/matching/ponderations';
import type { Recommandation } from '../../domain/matching/recommandation';
import type { ReponseMatching } from '../../domain/matching/reponse-matching';
import { MatchingContext } from './matching-context.tsx';

export interface UseMatching {
  reponses: readonly ReponseMatching[];
  ponderations: Ponderations | null;
  besoinsExprimes: readonly BesoinExprime[];
  offres: readonly Offre[];
  evaluerOffre(offre: Offre): EvaluationBesoin[];
  recommandation: Recommandation | null;
}

export function useMatching(profilId: string): UseMatching {
  const ctx = useContext(MatchingContext);
  if (ctx === null) {
    throw new Error('useMatching doit être utilisé dans un MatchingProvider');
  }
  const {
    expressionService,
    evaluationService,
    selectionService,
    fabriqueMateriauNarratif,
    reponsesRepository,
    ponderationsRepository,
    recommandationRepository,
    offres,
  } = ctx;

  const reponses = useMemo(
    () => reponsesRepository.chargerPourProfil(profilId),
    [reponsesRepository, profilId],
  );
  const ponderations = useMemo(
    () => ponderationsRepository.chargerPourProfil(profilId),
    [ponderationsRepository, profilId],
  );
  const besoinsExprimes = useMemo(
    () => expressionService.exprimer(reponses),
    [expressionService, reponses],
  );

  function evaluerOffre(offre: Offre): EvaluationBesoin[] {
    return evaluationService.evaluer(besoinsExprimes, offre);
  }

  const recommandation = useMemo<Recommandation | null>(() => {
    if (ponderations === null || offres.length === 0) return null;
    const brute = selectionService.selectionner(besoinsExprimes, offres, ponderations);
    return fabriqueMateriauNarratif.enrichir(brute, ponderations);
  }, [selectionService, fabriqueMateriauNarratif, besoinsExprimes, offres, ponderations]);

  useEffect(() => {
    if (recommandation !== null) {
      recommandationRepository.enregistrer(profilId, recommandation);
    }
  }, [recommandationRepository, profilId, recommandation]);

  return {
    reponses,
    ponderations,
    besoinsExprimes,
    offres,
    evaluerOffre,
    recommandation,
  };
}
