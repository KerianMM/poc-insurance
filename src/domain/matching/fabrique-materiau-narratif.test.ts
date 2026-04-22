import { describe, expect, it } from 'vitest';
import { FabriqueMateriauNarratif } from './fabrique-materiau-narratif';
import type { Offre } from './offre';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import type { RegleNarratif } from './regle-narratif';
import type { Scenario } from './scenario';

const PONDERATIONS: Ponderations = { immediatete: 5, lisibilite: 0, evolutivite: 0 };

const OFFRE: Offre = {
  id: 't',
  nom: 't',
  assureur: 't',
  composants: [],
  caracteristiques: [],
  anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' },
};

function offreRecommandee(rang: 1 | 2): OffreRecommandee {
  return {
    offre: OFFRE,
    rang,
    evaluations: [],
    angle: '',
    pointsForts: [],
    friction: '',
    socle: '',
  };
}

function recommandation(scenario: Scenario): Recommandation {
  return { scenario, offres: [offreRecommandee(1)] };
}

function regleStub(scenario: Scenario): RegleNarratif {
  return {
    scenario,
    enrichir(reco) {
      return {
        ...reco,
        offres: reco.offres.map((o) => ({ ...o, angle: `angle-${scenario}` })),
      };
    },
  };
}

describe('FabriqueMateriauNarratif — construction', () => {
  it('accepte un catalogue vide', () => {
    expect(() => new FabriqueMateriauNarratif([])).not.toThrow();
  });

  it('rejette deux règles pour le même scenario', () => {
    expect(
      () =>
        new FabriqueMateriauNarratif([
          regleStub('NOMINAL'),
          regleStub('NOMINAL'),
        ]),
    ).toThrow(/scenario/i);
  });
});

describe('FabriqueMateriauNarratif.enrichir', () => {
  it('délègue à la règle du scenario de la recommandation', () => {
    const fabrique = new FabriqueMateriauNarratif([
      regleStub('NOMINAL'),
      regleStub('MINIMAL'),
    ]);
    const enrichie = fabrique.enrichir(recommandation('MINIMAL'), PONDERATIONS);
    expect(enrichie.offres[0].angle).toBe('angle-MINIMAL');
  });

  it("lève si aucune règle n'est enregistrée pour le scenario", () => {
    const fabrique = new FabriqueMateriauNarratif([regleStub('NOMINAL')]);
    expect(() =>
      fabrique.enrichir(recommandation('ATYPIQUE'), PONDERATIONS),
    ).toThrow(/scenario|règle/i);
  });

  it('ne mute pas la recommandation reçue', () => {
    const fabrique = new FabriqueMateriauNarratif([regleStub('NOMINAL')]);
    const reco = recommandation('NOMINAL');
    const snapshot = JSON.stringify(reco);
    fabrique.enrichir(reco, PONDERATIONS);
    expect(JSON.stringify(reco)).toBe(snapshot);
  });
});
