import { describe, expect, it } from 'vitest';
import type { BesoinId } from './besoin';
import type { EtatCouverture } from './etat-couverture';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Garantie, Offre } from './offre';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import { RegleNarratifAtypique } from './regle-narratif-atypique';

const ANGLES = {
  IMMEDIATETE: 'imme',
  LISIBILITE: 'lisi',
  EVOLUTIVITE: 'evol',
};

function offre(
  id: string = 'A',
  garanties: readonly Garantie[] = [],
): Offre {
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
  return { scenario: 'ATYPIQUE', offres };
}

const PONDERATIONS_LISI: Ponderations = {
  immediatete: 0,
  lisibilite: 5,
  evolutivite: 0,
};

describe('RegleNarratifAtypique', () => {
  const regle = new RegleNarratifAtypique();

  it('scenario === ATYPIQUE', () => {
    expect(regle.scenario).toBe('ATYPIQUE');
  });

  it('préserve offre, rang, evaluations', () => {
    const oA = offre();
    const evA = [evaluation('OPTIQUE', 'ADEQUAT')];
    const r = reco([offreRecommandee(oA, evA)]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].offre).toBe(oA);
    expect(enrichie.offres[0].evaluations).toBe(evA);
  });

  it('préserve le scenario ATYPIQUE', () => {
    const r = reco([offreRecommandee(offre())]);
    expect(regle.enrichir(r, PONDERATIONS_LISI).scenario).toBe('ATYPIQUE');
  });

  it('ne mute pas la recommandation', () => {
    const r = reco([offreRecommandee(offre(), [evaluation('OPTIQUE', 'ADEQUAT')])]);
    const snapshot = JSON.stringify(r);
    regle.enrichir(r, PONDERATIONS_LISI);
    expect(JSON.stringify(r)).toBe(snapshot);
  });
});

describe('RegleNarratifAtypique — angle', () => {
  const regle = new RegleNarratifAtypique();

  it("angle = axe le plus pondéré", () => {
    const r = reco([offreRecommandee(offre())]);
    expect(regle.enrichir(r, PONDERATIONS_LISI).offres[0].angle).toBe('lisi');
  });
});

describe('RegleNarratifAtypique — pointsForts', () => {
  const regle = new RegleNarratifAtypique();

  it('liste les besoins ADEQUAT (max 3)', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'ADEQUAT'),
        evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
        evaluation('CHIRURGIE_REFRACTIVE', 'MAL_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].pointsForts).toEqual([
      'OPTIQUE',
      'LENTILLES',
      'MEDECINES_DOUCES',
    ]);
  });

  it('cap à 3 éléments même si plus de besoins ADEQUAT', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'ADEQUAT'),
        evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
        evaluation('IMPLANT_DENTAIRE', 'ADEQUAT'),
        evaluation('ORTHODONTIE', 'ADEQUAT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].pointsForts).toHaveLength(3);
  });

  it('ignore les évaluations veto', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('PROTHESE_DENTAIRE', 'ADEQUAT', true),
        evaluation('OPTIQUE', 'ADEQUAT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].pointsForts).toEqual(['OPTIQUE']);
  });

  it('vide si aucun besoin ADEQUAT', () => {
    const r = reco([
      offreRecommandee(offre(), [evaluation('OPTIQUE', 'MAL_COUVERT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].pointsForts).toEqual([]);
  });
});

describe('RegleNarratifAtypique — friction', () => {
  const regle = new RegleNarratifAtypique();

  it('friction = le besoin MAL_COUVERT (raison de l\'ATYPIQUE)', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('CHIRURGIE_REFRACTIVE', 'MAL_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].friction).toBe('CHIRURGIE_REFRACTIVE');
  });

  it('priorité MAL > veto > SUR > PARTIELLEMENT', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT'),
        evaluation('LENTILLES', 'SUR_COUVERT'),
        evaluation('MEDECINES_DOUCES', 'MAL_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].friction).toBe('MEDECINES_DOUCES');
  });

  it('si aucun MAL ni SUR ni PARTIEL, friction = le premier veto', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].friction).toBe('PROTHESE_DENTAIRE');
  });

  it('vide si tout ADEQUAT', () => {
    const r = reco([
      offreRecommandee(offre(), [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].friction).toBe('');
  });

  it('garde le pire rencontré quand une évaluation suivante est moins sévère', () => {
    const r = reco([
      offreRecommandee(offre(), [
        evaluation('OPTIQUE', 'MAL_COUVERT'),
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].friction).toBe('OPTIQUE');
  });
});

describe('RegleNarratifAtypique — socle', () => {
  const regle = new RegleNarratifAtypique();

  it('mention "garanties socle" si garanties sans besoinId', () => {
    const garantieSocle: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: 'Pharmacie',
      subtilite: '',
    };
    const r = reco([
      offreRecommandee(offre('A', [garantieSocle])),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].socle).toBe('garanties socle');
  });

  it('vide si aucune garantie socle', () => {
    const r = reco([offreRecommandee(offre())]);
    const enrichie = regle.enrichir(r, PONDERATIONS_LISI);
    expect(enrichie.offres[0].socle).toBe('');
  });
});
