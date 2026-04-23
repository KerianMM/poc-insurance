import { createContext, useMemo } from 'react';
import type { ReactElement, ReactNode } from 'react';
import type { EvaluationBesoinsService } from '../../domain/matching/evaluation-besoin/evaluation-besoins-service';
import type { ExpressionBesoinsService } from '../../domain/matching/expression-besoin/expression-besoins-service';
import type { FabriqueMateriauNarratif } from '../../domain/matching/narratif/fabrique-materiau-narratif';
import type { Offre } from '../../domain/matching/offre';
import type { PonderationsRepository } from '../../domain/matching/ponderations-repository';
import type { RecommandationRepository } from '../../domain/matching/recommandation-repository';
import type { ReponsesMatchingRepository } from '../../domain/matching/reponses-matching-repository';
import type { SelectionService } from '../../domain/matching/selection-service';

export interface MatchingContextValue {
  expressionService: ExpressionBesoinsService;
  evaluationService: EvaluationBesoinsService;
  selectionService: SelectionService;
  fabriqueMateriauNarratif: FabriqueMateriauNarratif;
  reponsesRepository: ReponsesMatchingRepository;
  ponderationsRepository: PonderationsRepository;
  recommandationRepository: RecommandationRepository;
  offres: readonly Offre[];
}

export const MatchingContext = createContext<MatchingContextValue | null>(null);

export interface ProprietesMatchingProvider extends MatchingContextValue {
  children: ReactNode;
}

export function MatchingProvider({
  expressionService,
  evaluationService,
  selectionService,
  fabriqueMateriauNarratif,
  reponsesRepository,
  ponderationsRepository,
  recommandationRepository,
  offres,
  children,
}: ProprietesMatchingProvider): ReactElement {
  const value = useMemo<MatchingContextValue>(
    () => ({
      expressionService,
      evaluationService,
      selectionService,
      fabriqueMateriauNarratif,
      reponsesRepository,
      ponderationsRepository,
      recommandationRepository,
      offres,
    }),
    [
      expressionService,
      evaluationService,
      selectionService,
      fabriqueMateriauNarratif,
      reponsesRepository,
      ponderationsRepository,
      recommandationRepository,
      offres,
    ],
  );
  return <MatchingContext.Provider value={value}>{children}</MatchingContext.Provider>;
}
