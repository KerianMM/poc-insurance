import { createContext, useMemo } from 'react';
import type { ReactElement, ReactNode } from 'react';
import type { EvaluationBesoinsService } from '../../domain/matching/evaluation-besoins-service';
import type { ExpressionBesoinsService } from '../../domain/matching/expression-besoins-service';
import type { Offre } from '../../domain/matching/offre';
import type { PonderationsRepository } from '../../domain/matching/ponderations-repository';
import type { ReponsesMatchingRepository } from '../../domain/matching/reponses-matching-repository';

export interface MatchingContextValue {
  expressionService: ExpressionBesoinsService;
  evaluationService: EvaluationBesoinsService;
  reponsesRepository: ReponsesMatchingRepository;
  ponderationsRepository: PonderationsRepository;
  offres: readonly Offre[];
}

export const MatchingContext = createContext<MatchingContextValue | null>(null);

export interface ProprietesMatchingProvider extends MatchingContextValue {
  children: ReactNode;
}

export function MatchingProvider({
  expressionService,
  evaluationService,
  reponsesRepository,
  ponderationsRepository,
  offres,
  children,
}: ProprietesMatchingProvider): ReactElement {
  const value = useMemo<MatchingContextValue>(
    () => ({
      expressionService,
      evaluationService,
      reponsesRepository,
      ponderationsRepository,
      offres,
    }),
    [
      expressionService,
      evaluationService,
      reponsesRepository,
      ponderationsRepository,
      offres,
    ],
  );
  return <MatchingContext.Provider value={value}>{children}</MatchingContext.Provider>;
}
