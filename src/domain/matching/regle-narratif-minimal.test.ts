import { describe, expect, it } from 'vitest';
import type { Garantie, Offre } from './offre';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import { RegleNarratifMinimal } from './regle-narratif-minimal';

const ANGLES_A = {
  IMMEDIATETE: 'A-imme',
  LISIBILITE: 'A-lisi',
  EVOLUTIVITE: 'A-evol',
};
const ANGLES_B = {
  IMMEDIATETE: 'B-imme',
  LISIBILITE: 'B-lisi',
  EVOLUTIVITE: 'B-evol',
};

function offre(
  id: string,
  angles: Offre['anglesParAxe'] = ANGLES_A,
  garanties: readonly Garantie[] = [],
): Offre {
  return {
    id,
    nom: id,
    assureur: 'TEST',
    composants: [{ nom: 'BASE', type: 'BASE', garanties }],
    caracteristiques: [],
    anglesParAxe: angles,
  };
}

function offreRecommandee(offreArg: Offre, rang: 1 | 2): OffreRecommandee {
  return {
    offre: offreArg,
    rang,
    evaluations: [],
    angle: '',
    pointsForts: [],
    friction: '',
    socle: '',
  };
}

function reco(offres: readonly OffreRecommandee[]): Recommandation {
  return { scenario: 'MINIMAL', offres };
}

const PONDERATIONS_IMME: Ponderations = {
  immediatete: 5,
  lisibilite: 0,
  evolutivite: 0,
};

describe('RegleNarratifMinimal', () => {
  const regle = new RegleNarratifMinimal();

  it('scenario === MINIMAL', () => {
    expect(regle.scenario).toBe('MINIMAL');
  });

  it('préserve le scenario MINIMAL', () => {
    const r = reco([offreRecommandee(offre('A'), 1)]);
    expect(regle.enrichir(r, PONDERATIONS_IMME).scenario).toBe('MINIMAL');
  });

  it('préserve offre, rang, evaluations', () => {
    const oA = offre('A');
    const r = reco([offreRecommandee(oA, 1)]);
    const enrichie = regle.enrichir(r, PONDERATIONS_IMME);
    expect(enrichie.offres[0].offre).toBe(oA);
    expect(enrichie.offres[0].rang).toBe(1);
  });

  it('ne mute pas la recommandation reçue', () => {
    const r = reco([offreRecommandee(offre('A'), 1)]);
    const snapshot = JSON.stringify(r);
    regle.enrichir(r, PONDERATIONS_IMME);
    expect(JSON.stringify(r)).toBe(snapshot);
  });
});

describe('RegleNarratifMinimal — angle', () => {
  const regle = new RegleNarratifMinimal();

  it('rang 1 : angle de l\'axe le plus pondéré', () => {
    const r = reco([
      offreRecommandee(offre('A', ANGLES_A), 1),
      offreRecommandee(offre('B', ANGLES_B), 2),
    ]);
    const enrichie = regle.enrichir(r, { immediatete: 5, lisibilite: 0, evolutivite: 0 });
    expect(enrichie.offres[0].angle).toBe('A-imme');
  });

  it('rang 2 : angle de l\'axe le MOINS pondéré (pour opposer)', () => {
    const r = reco([
      offreRecommandee(offre('A', ANGLES_A), 1),
      offreRecommandee(offre('B', ANGLES_B), 2),
    ]);
    // Ponderations 3/2/0 → tri: IMME(3), LISI(2), EVOL(0). Rang 2 prend EVOL.
    const enrichie = regle.enrichir(r, { immediatete: 3, lisibilite: 2, evolutivite: 0 });
    expect(enrichie.offres[1].angle).toBe('B-evol');
  });

  it('1 seule offre : rang 1 = axe dominant', () => {
    const r = reco([offreRecommandee(offre('A', ANGLES_A), 1)]);
    const enrichie = regle.enrichir(r, { immediatete: 0, lisibilite: 5, evolutivite: 0 });
    expect(enrichie.offres[0].angle).toBe('A-lisi');
  });

  it('rang 1 et rang 2 doivent être sur des axes distincts', () => {
    const r = reco([
      offreRecommandee(offre('A', ANGLES_A), 1),
      offreRecommandee(offre('B', ANGLES_B), 2),
    ]);
    const enrichie = regle.enrichir(r, { immediatete: 2, lisibilite: 2, evolutivite: 1 });
    // Angle rang 1 issu d'un axe, rang 2 d'un autre axe (axes distincts)
    expect(enrichie.offres[0].angle).not.toBe(enrichie.offres[1].angle.replace('B-', 'A-'));
  });
});

describe('RegleNarratifMinimal — pointsForts / friction', () => {
  const regle = new RegleNarratifMinimal();

  it('pointsForts toujours vides en scenario MINIMAL', () => {
    const r = reco([
      offreRecommandee(offre('A'), 1),
      offreRecommandee(offre('B'), 2),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_IMME);
    expect(enrichie.offres[0].pointsForts).toEqual([]);
    expect(enrichie.offres[1].pointsForts).toEqual([]);
  });

  it('friction toujours vide en scenario MINIMAL', () => {
    const r = reco([
      offreRecommandee(offre('A'), 1),
      offreRecommandee(offre('B'), 2),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_IMME);
    expect(enrichie.offres[0].friction).toBe('');
    expect(enrichie.offres[1].friction).toBe('');
  });
});

describe('RegleNarratifMinimal — socle', () => {
  const regle = new RegleNarratifMinimal();

  it('mentionne "garanties socle" si garanties sans besoinId', () => {
    const garantieSocle: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: 'Pharmacie',
      subtilite: '',
    };
    const r = reco([
      offreRecommandee(offre('A', ANGLES_A, [garantieSocle]), 1),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('garanties socle');
  });

  it('vide si aucune garantie socle', () => {
    const r = reco([offreRecommandee(offre('A'), 1)]);
    const enrichie = regle.enrichir(r, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('');
  });

  it('garantie rattachée (avec besoinId) ne déclenche pas la mention', () => {
    const garantieRattachee: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: '',
      subtilite: '',
      besoinId: 'OPTIQUE',
    };
    const r = reco([
      offreRecommandee(offre('A', ANGLES_A, [garantieRattachee]), 1),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('');
  });
});
