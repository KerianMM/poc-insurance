import type { BesoinExprime } from './besoin-exprime';
import type { BesoinId } from './besoin';
import { comparerScoreOffres } from './comparer-score-offres';
import type { EvaluationBesoin } from './evaluation-besoin/evaluation-besoin';
import type { EvaluationBesoinsService } from './evaluation-besoin/evaluation-besoins-service';
import { CLE_PONDERATION, axeDominantOffre } from './narratif/narratif-helpers';
import type { Offre } from './offre';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import type { Scenario } from './scenario';
import type { ScoreOffre } from './score-offre';
import { CompteurScoreOffre } from './compteur-score-offre';

interface OffreEvaluee {
  readonly offre: Offre;
  readonly evaluations: readonly EvaluationBesoin[];
  readonly score: ScoreOffre;
}

export class SelectionService {
  private readonly compteurScoreOffre = new CompteurScoreOffre();

  constructor(private readonly evaluationService: EvaluationBesoinsService) {}

  selectionner(
    besoinsExprimes: readonly BesoinExprime[],
    offres: readonly Offre[],
    ponderations: Ponderations,
  ): Recommandation {
    if (offres.length === 0) {
      throw new Error('SelectionService.selectionner : corpus d\'offres vide');
    }

    const offresEvaluees = offres.map((offre) => {
      const evaluations = this.evaluationService.evaluer(besoinsExprimes, offre);
      return {
        offre,
        evaluations,
        score: this.compteurScoreOffre.scorer(evaluations, offre),
      };
    });

    if (besoinsExprimes.length === 0) {
      return construireMinimal(offresEvaluees);
    }

    const triees = [...offresEvaluees].sort((a, b) =>
      comparerScoreOffres(a.score, b.score, ponderations),
    );

    if (toutesEnVeto(triees)) {
      return construireAtypique(triees);
    }

    if (unBesoinMalCouvertPartout(besoinsExprimes, triees)) {
      return construireAtypique(triees);
    }

    if (
      triees.length >= 2 &&
      !triees[0].score.veto &&
      !triees[1].score.veto &&
      tensionDetectee(triees[0], triees[1], ponderations)
    ) {
      return construireTension(triees);
    }

    if (
      triees.length >= 2 &&
      !triees[0].score.veto &&
      !triees[1].score.veto &&
      scoresConvergents(triees[0].score, triees[1].score)
    ) {
      return construireConvergent(triees);
    }

    return construireNominal(triees);
  }
}

function tensionDetectee(
  a: OffreEvaluee,
  b: OffreEvaluee,
  ponderations: Ponderations,
): boolean {
  const axeA = axeDominantOffre(a.offre);
  const axeB = axeDominantOffre(b.offre);
  if (axeA === null || axeB === null || axeA === axeB) return false;
  return (
    ponderations[CLE_PONDERATION[axeA]] > 0 &&
    ponderations[CLE_PONDERATION[axeB]] > 0
  );
}

function toutesEnVeto(evaluees: readonly OffreEvaluee[]): boolean {
  return evaluees.every((e) => e.score.veto);
}

function unBesoinMalCouvertPartout(
  besoins: readonly BesoinExprime[],
  evaluees: readonly OffreEvaluee[],
): boolean {
  return besoins.some((besoin) => tousMalCouvert(besoin.besoinId, evaluees));
}

function tousMalCouvert(besoinId: BesoinId, evaluees: readonly OffreEvaluee[]): boolean {
  return evaluees.every((e) =>
    e.evaluations.some((ev) => ev.besoinId === besoinId && ev.etat === 'MAL_COUVERT'),
  );
}

// Précondition appelant : a.veto === false && b.veto === false
// → scoreBesoinMax identique (= 3 × N besoins exprimés) pour les deux scores.
// Sous cette contrainte, scoreBesoin + nbSurCouvert + nbPartiellement
// déterminent nbMalCouvertNonVeto et nbAdequat par la relation linéaire
// scoreBesoin = 3·nbAdequat + 2·nbSur + nbPartiel avec
// nbAdequat + nbSur + nbPartiel + nbMal = N.
function scoresConvergents(a: ScoreOffre, b: ScoreOffre): boolean {
  return (
    a.scoreBesoin === b.scoreBesoin &&
    a.nbSurCouvert === b.nbSurCouvert &&
    a.nbPartiellement === b.nbPartiellement
  );
}

function offreRecommandee(evaluee: OffreEvaluee, rang: 1 | 2): OffreRecommandee {
  return {
    offre: evaluee.offre,
    rang,
    evaluations: evaluee.evaluations,
    angle: '',
    pointsForts: [],
    friction: null,
  };
}

function construireMinimal(
  evaluees: readonly OffreEvaluee[],
): Recommandation {
  const offres: OffreRecommandee[] = [offreRecommandee(evaluees[0], 1)];
  if (evaluees.length >= 2) {
    offres.push(offreRecommandee(evaluees[1], 2));
  }
  return { scenario: 'MINIMAL', offres };
}

function construireAtypique(
  triees: readonly OffreEvaluee[],
): Recommandation {
  return { scenario: 'ATYPIQUE', offres: [offreRecommandee(triees[0], 1)] };
}

function construireConvergent(
  triees: readonly OffreEvaluee[],
): Recommandation {
  return { scenario: 'CONVERGENT', offres: [offreRecommandee(triees[0], 1)] };
}

function construireNominal(
  triees: readonly OffreEvaluee[],
): Recommandation {
  const nonVetos = triees.filter((t) => !t.score.veto);
  const offres: OffreRecommandee[] = [offreRecommandee(nonVetos[0], 1)];
  if (nonVetos.length >= 2) {
    offres.push(offreRecommandee(nonVetos[1], 2));
  }
  const scenario: Scenario = 'NOMINAL';
  return { scenario, offres };
}

function construireTension(
  triees: readonly OffreEvaluee[],
): Recommandation {
  const nonVetos = triees.filter((t) => !t.score.veto);
  const offres: OffreRecommandee[] = [
    offreRecommandee(nonVetos[0], 1),
    offreRecommandee(nonVetos[1], 2),
  ];
  return { scenario: 'TENSION', offres };
}
