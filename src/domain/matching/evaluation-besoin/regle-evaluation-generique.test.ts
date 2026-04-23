import { describe, expect, it } from 'vitest';
import type { BesoinExprime } from '../besoin-exprime';
import type { Composant, Garantie, Offre } from '../offre';
import { RegleEvaluationGenerique } from './regle-evaluation-generique';

function besoin(eventuel: boolean): BesoinExprime {
  return {
    besoinId: 'MEDECINES_DOUCES',
    contexte: 'regulier',
    eventuel,
    questionOrigine: ['MEDECINES_DOUCES'],
  };
}

function offreAvecGaranties(...garanties: Garantie[]): Offre {
  const composant: Composant = {
    nom: 'BASE',
    type: 'BASE',
    garanties,
  };
  return { id: 'test', nom: 'test', assureur: 'test', composants: [composant], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };
}

const OFFRE_VIDE: Offre = { id: 'test', nom: 'test', assureur: 'test', composants: [], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };

describe('RegleEvaluationGenerique — absence de garantie', () => {
  it('retourne MAL_COUVERT et veto=false si besoin non eventuel', () => {
    const regle = new RegleEvaluationGenerique('MEDECINES_DOUCES');
    expect(regle.evaluer(besoin(false), OFFRE_VIDE)).toEqual({
      besoinId: 'MEDECINES_DOUCES',
      etat: 'MAL_COUVERT',
      detail: 'Aucune garantie identifiée pour ce besoin',
      subtilite: '',
      veto: false,
    });
  });

  it('retourne MAL_COUVERT et veto=true si besoin eventuel', () => {
    const regle = new RegleEvaluationGenerique('POST_CANCER');
    const besoinEv: BesoinExprime = {
      besoinId: 'POST_CANCER',
      contexte: 'actif',
      eventuel: true,
      questionOrigine: ['SITUATION'],
    };
    const r = regle.evaluer(besoinEv, OFFRE_VIDE);
    expect(r.etat).toBe('MAL_COUVERT');
    expect(r.veto).toBe(true);
  });

  it('ne prend en compte que les garanties du besoinId visé', () => {
    const regle = new RegleEvaluationGenerique('MEDECINES_DOUCES');
    const offre = offreAvecGaranties({
      unite: '€/an',
      montant: '200€',
      conditions: '',
      subtilite: '',
      besoinId: 'LENTILLES',
    });
    expect(regle.evaluer(besoin(false), offre).etat).toBe('MAL_COUVERT');
  });
});

describe('RegleEvaluationGenerique — présence de garantie', () => {
  it('retourne ADEQUAT quand au moins une garantie existe', () => {
    const regle = new RegleEvaluationGenerique('MEDECINES_DOUCES');
    const offre = offreAvecGaranties({
      unite: '€/an',
      montant: '200€',
      conditions: '14 praticiens éligibles',
      subtilite: '',
      besoinId: 'MEDECINES_DOUCES',
    });
    const r = regle.evaluer(besoin(false), offre);
    expect(r.etat).toBe('ADEQUAT');
    expect(r.veto).toBe(false);
    expect(r.detail).toBe('200€ (€/an)');
  });

  it('concatène les montants de plusieurs garanties', () => {
    const regle = new RegleEvaluationGenerique('MATERNITE');
    const besoinMat: BesoinExprime = {
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['SITUATION'],
    };
    const offre = offreAvecGaranties(
      {
        unite: '€',
        montant: '500€',
        conditions: 'honoraires chirurgicaux',
        subtilite: '',
        besoinId: 'MATERNITE',
      },
      {
        unite: '€',
        montant: '200€',
        conditions: 'chambre',
        subtilite: '',
        besoinId: 'MATERNITE',
      },
    );
    expect(regle.evaluer(besoinMat, offre).detail).toBe('500€ (€) + 200€ (€)');
  });

  it('propage la première subtilité non-vide', () => {
    const regle = new RegleEvaluationGenerique('MEDECINES_DOUCES');
    const offre = offreAvecGaranties(
      {
        unite: '€',
        montant: '100€',
        conditions: '',
        subtilite: '',
        besoinId: 'MEDECINES_DOUCES',
      },
      {
        unite: '€',
        montant: '200€',
        conditions: '',
        subtilite: 'Par séance, limité à 5/an',
        besoinId: 'MEDECINES_DOUCES',
      },
    );
    expect(regle.evaluer(besoin(false), offre).subtilite).toBe('Par séance, limité à 5/an');
  });
});

describe('RegleEvaluationGenerique — veto via carence', () => {
  it('retourne PARTIELLEMENT_COUVERT + veto=true si toutes les garanties mentionnent "carence" ET besoin eventuel', () => {
    const regle = new RegleEvaluationGenerique('PROTHESE_DENTAIRE');
    const besoinEv: BesoinExprime = {
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: true,
      questionOrigine: ['DENTAIRE', 'DENTAIRE_HORIZON_12M'],
    };
    const offre = offreAvecGaranties({
      unite: '% BR',
      montant: '300%',
      conditions: '',
      subtilite: 'Carence de 12 mois en 1ère année',
      besoinId: 'PROTHESE_DENTAIRE',
    });
    const r = regle.evaluer(besoinEv, offre);
    expect(r.etat).toBe('PARTIELLEMENT_COUVERT');
    expect(r.veto).toBe(true);
  });

  it("ne déclenche pas de veto carence si besoin non eventuel", () => {
    const regle = new RegleEvaluationGenerique('PROTHESE_DENTAIRE');
    const besoinNonEv: BesoinExprime = {
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    };
    const offre = offreAvecGaranties({
      unite: '% BR',
      montant: '300%',
      conditions: '',
      subtilite: 'Carence de 12 mois',
      besoinId: 'PROTHESE_DENTAIRE',
    });
    expect(regle.evaluer(besoinNonEv, offre).etat).toBe('ADEQUAT');
  });

  it("ne déclenche pas de veto carence si au moins une garantie est sans carence", () => {
    const regle = new RegleEvaluationGenerique('PROTHESE_DENTAIRE');
    const besoinEv: BesoinExprime = {
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: true,
      questionOrigine: ['DENTAIRE', 'DENTAIRE_HORIZON_12M'],
    };
    const offre = offreAvecGaranties(
      {
        unite: '% BR',
        montant: '300%',
        conditions: '',
        subtilite: 'Carence de 12 mois',
        besoinId: 'PROTHESE_DENTAIRE',
      },
      {
        unite: '% BR',
        montant: '400%',
        conditions: '',
        subtilite: '',
        besoinId: 'PROTHESE_DENTAIRE',
      },
    );
    expect(regle.evaluer(besoinEv, offre).etat).toBe('ADEQUAT');
  });
});

describe('RegleEvaluationGenerique — format du detail et subtilite', () => {
  it("concatène sans parenthèses d'unité quand une garantie a une unité vide", () => {
    const regle = new RegleEvaluationGenerique('MEDECINES_DOUCES');
    const offre = offreAvecGaranties(
      {
        unite: '€/an',
        montant: '150€',
        conditions: '',
        subtilite: '',
        besoinId: 'MEDECINES_DOUCES',
      },
      {
        unite: '',
        montant: '50€/séance',
        conditions: '',
        subtilite: '',
        besoinId: 'MEDECINES_DOUCES',
      },
    );
    expect(regle.evaluer(besoin(false), offre).detail).toBe('150€ (€/an) + 50€/séance');
  });

  it("retourne une subtilité vide quand aucune garantie n'a de subtilité", () => {
    const regle = new RegleEvaluationGenerique('MEDECINES_DOUCES');
    const offre = offreAvecGaranties({
      unite: '€',
      montant: '100€',
      conditions: '',
      subtilite: '',
      besoinId: 'MEDECINES_DOUCES',
    });
    expect(regle.evaluer(besoin(false), offre).subtilite).toBe('');
  });
});
