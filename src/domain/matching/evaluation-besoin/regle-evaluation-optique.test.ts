import { describe, expect, it } from 'vitest';
import type { BesoinExprime } from '../besoin-exprime';
import type { Composant, Garantie, Offre } from '../offre';
import { RegleEvaluationOptique } from './regle-evaluation-optique';

function besoin(contexte: string): BesoinExprime {
  return {
    besoinId: 'OPTIQUE',
    contexte,
    eventuel: false,
    questionOrigine: ['OPTIQUE', 'OPTIQUE_COMPLEXE'],
  };
}

function offreAvec(...garanties: Garantie[]): Offre {
  const composant: Composant = { nom: 'BASE', type: 'BASE', garanties };
  return { id: 't', nom: 't', assureur: 't', composants: [composant], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };
}

const G_POURCENT_BR: Garantie = {
  unite: '% BR',
  montant: '100% BR',
  conditions: '',
  subtilite: 'Base de remboursement très faible sur Classe B',
  besoinId: 'OPTIQUE',
};

const G_FORFAIT_EURO: Garantie = {
  unite: 'forfait €',
  montant: '200',
  conditions: '',
  subtilite: '',
  besoinId: 'OPTIQUE',
};

describe('RegleEvaluationOptique', () => {
  it('MAL_COUVERT si aucune garantie OPTIQUE', () => {
    const offreVide: Offre = { id: 't', nom: 't', assureur: 't', composants: [], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };
    expect(new RegleEvaluationOptique().evaluer(besoin('simples'), offreVide).etat).toBe(
      'MAL_COUVERT',
    );
  });

  it("contexte 'simples' → ADEQUAT même avec garantie % BR seule", () => {
    expect(new RegleEvaluationOptique().evaluer(besoin('simples'), offreAvec(G_POURCENT_BR)).etat).toBe(
      'ADEQUAT',
    );
  });

  it("contexte 'complexes' + uniquement % BR → PARTIELLEMENT_COUVERT", () => {
    expect(
      new RegleEvaluationOptique().evaluer(besoin('complexes'), offreAvec(G_POURCENT_BR)).etat,
    ).toBe('PARTIELLEMENT_COUVERT');
  });

  it("contexte 'complexes' + forfait € → ADEQUAT", () => {
    expect(
      new RegleEvaluationOptique().evaluer(besoin('complexes'), offreAvec(G_FORFAIT_EURO)).etat,
    ).toBe('ADEQUAT');
  });

  it("contexte 'complexes' + mix % BR et forfait → ADEQUAT", () => {
    expect(
      new RegleEvaluationOptique().evaluer(
        besoin('complexes'),
        offreAvec(G_POURCENT_BR, G_FORFAIT_EURO),
      ).etat,
    ).toBe('ADEQUAT');
  });

  it("contexte 'complexes' + pas de garantie OPTIQUE → MAL_COUVERT (pas PARTIELLEMENT)", () => {
    const offreVide: Offre = { id: 't', nom: 't', assureur: 't', composants: [], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };
    expect(new RegleEvaluationOptique().evaluer(besoin('complexes'), offreVide).etat).toBe(
      'MAL_COUVERT',
    );
  });

  it("contexte 'complexes' + uniquement signal 'forfait' dans l'unité (sans €, sans % élevé) → ADEQUAT", () => {
    const garantie = {
      unite: 'forfait dentaire',
      montant: '100',
      conditions: '',
      subtilite: '',
      besoinId: 'OPTIQUE' as const,
    };
    expect(
      new RegleEvaluationOptique().evaluer(besoin('complexes'), offreAvec(garantie)).etat,
    ).toBe('ADEQUAT');
  });

  it("contexte 'complexes' + signal '€' dans l'unité (sans forfait, sans % élevé) → ADEQUAT", () => {
    const garantie = {
      unite: '€/an',
      montant: '500',
      conditions: '',
      subtilite: '',
      besoinId: 'OPTIQUE' as const,
    };
    expect(
      new RegleEvaluationOptique().evaluer(besoin('complexes'), offreAvec(garantie)).etat,
    ).toBe('ADEQUAT');
  });

  it("contexte 'complexes' + unité '%% BR' avec montant scalaire ≥ 200 → ADEQUAT", () => {
    const garantie = {
      unite: '% BR',
      montant: '300',
      conditions: '',
      subtilite: '',
      besoinId: 'OPTIQUE' as const,
    };
    expect(
      new RegleEvaluationOptique().evaluer(besoin('complexes'), offreAvec(garantie)).etat,
    ).toBe('ADEQUAT');
  });

  it("contexte 'complexes' + unité '%% BR' avec montant scalaire < 200 → PARTIELLEMENT_COUVERT", () => {
    const garantie = {
      unite: '% BR',
      montant: '125',
      conditions: '',
      subtilite: '',
      besoinId: 'OPTIQUE' as const,
    };
    expect(
      new RegleEvaluationOptique().evaluer(besoin('complexes'), offreAvec(garantie)).etat,
    ).toBe('PARTIELLEMENT_COUVERT');
  });
});
