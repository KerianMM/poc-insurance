import { describe, expect, it } from 'vitest';
import type { BesoinId } from './besoin';
import type { EtatCouverture } from './etat-couverture';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Garantie, Offre } from './offre';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import { RegleNarratifConvergent } from './regle-narratif-convergent';

const ANGLES = {
  IMMEDIATETE: 'imme',
  LISIBILITE: 'lisi',
  EVOLUTIVITE: 'evol',
};

function offre(id: string = 'A', garanties: readonly Garantie[] = []): Offre {
  return {
    id,
    nom: id,
    assureur: 'TEST',
    composants: [{ nom: 'BASE', type: 'BASE', garanties }],
    caracteristiques: [],
    anglesParAxe: ANGLES,
  };
}

function evaluation(
  besoinId: BesoinId,
  etat: EtatCouverture,
  veto: boolean = false,
): EvaluationBesoin {
  return { besoinId, etat, detail: '', subtilite: '', veto };
}

function offreRecommandee(
  offreArg: Offre,
  evaluations: readonly EvaluationBesoin[] = [],
): OffreRecommandee {
  return {
    offre: offreArg,
    rang: 1,
    evaluations,
    angle: '',
    pointsForts: [],
    friction: '',
    socle: '',
  };
}

function reco(offres: readonly OffreRecommandee[]): Recommandation {
  return { scenario: 'CONVERGENT', offres };
}

const PONDERATIONS_EVOL: Ponderations = {
  immediatete: 0,
  lisibilite: 0,
  evolutivite: 5,
};

describe('RegleNarratifConvergent', () => {
  const regle = new RegleNarratifConvergent();

  it('scenario === CONVERGENT', () => {
    expect(regle.scenario).toBe('CONVERGENT');
  });

  it('préserve scenario, offre, rang, evaluations', () => {
    const oA = offre();
    const evA = [evaluation('OPTIQUE', 'ADEQUAT')];
    const r = reco([offreRecommandee(oA, evA)]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.scenario).toBe('CONVERGENT');
    expect(enrichie.offres[0].offre).toBe(oA);
    expect(enrichie.offres[0].rang).toBe(1);
    expect(enrichie.offres[0].evaluations).toBe(evA);
  });

  it('ne mute pas la recommandation', () => {
    const r = reco([offreRecommandee(offre(), [evaluation('OPTIQUE', 'ADEQUAT')])]);
    const snapshot = JSON.stringify(r);
    regle.enrichir(r, PONDERATIONS_EVOL);
    expect(JSON.stringify(r)).toBe(snapshot);
  });
});

describe('RegleNarratifConvergent — angle', () => {
  const regle = new RegleNarratifConvergent();

  it("angle = axe le plus pondéré", () => {
    const r = reco([offreRecommandee(offre())]);
    expect(regle.enrichir(r, PONDERATIONS_EVOL).offres[0].angle).toBe('evol');
  });
});

describe('RegleNarratifConvergent — pointsForts', () => {
  const regle = new RegleNarratifConvergent();

  it('liste les besoins ADEQUAT (max 3)', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'ADEQUAT'),
        evaluation('MEDECINES_DOUCES', 'PARTIELLEMENT_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].pointsForts).toEqual(['OPTIQUE', 'LENTILLES']);
  });

  it('cap à 3 éléments', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'ADEQUAT'),
        evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
        evaluation('IMPLANT_DENTAIRE', 'ADEQUAT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].pointsForts).toHaveLength(3);
  });

  it('ignore les veto', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('PROTHESE_DENTAIRE', 'ADEQUAT', true),
        evaluation('OPTIQUE', 'ADEQUAT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].pointsForts).toEqual(['OPTIQUE']);
  });

  it('vide si aucun besoin ADEQUAT', () => {
    const r = reco([
      offreRecommandee(offre(), [evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].pointsForts).toEqual([]);
  });
});

describe('RegleNarratifConvergent — friction', () => {
  const regle = new RegleNarratifConvergent();

  it('friction = pire état non-veto', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
        evaluation('IMPLANT_DENTAIRE', 'MAL_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].friction).toBe('IMPLANT_DENTAIRE');
  });

  it('ignore les veto dans la friction', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT'),
        evaluation('MATERNITE', 'MAL_COUVERT', true),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].friction).toBe('OPTIQUE');
  });

  it('vide si tout ADEQUAT', () => {
    const r = reco([
      offreRecommandee(offre(), [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].friction).toBe('');
  });

  it('garde le pire rencontré quand une évaluation suivante est moins sévère', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'MAL_COUVERT'),
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].friction).toBe('OPTIQUE');
  });
});

describe('RegleNarratifConvergent — socle', () => {
  const regle = new RegleNarratifConvergent();

  it('mention "garanties socle" si garanties sans besoinId', () => {
    const garantieSocle: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: 'Pharma',
      subtilite: '',
    };
    const r = reco([offreRecommandee(offre('A', [garantieSocle]))]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].socle).toBe('garanties socle');
  });

  it('vide si aucune garantie socle', () => {
    const r = reco([offreRecommandee(offre())]);
    const enrichie = regle.enrichir(r, PONDERATIONS_EVOL);
    expect(enrichie.offres[0].socle).toBe('');
  });
});
