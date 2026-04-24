import { describe, expect, it } from 'vitest';
import type { BesoinExprime } from '../besoin-exprime';
import type { Composant, Garantie, Offre } from '../offre';
import { RegleEvaluationProtheseDentaire } from './regle-evaluation-prothese-dentaire';

function besoin(eventuel: boolean): BesoinExprime {
  return {
    besoinId: 'PROTHESE_DENTAIRE',
    contexte: 'envisage',
    eventuel,
    questionOrigine: eventuel ? ['DENTAIRE', 'DENTAIRE_HORIZON_12M'] : ['DENTAIRE'],
  };
}

function offreAvec(...garanties: Garantie[]): Offre {
  const composant: Composant = { nom: 'BASE', type: 'BASE', garanties };
  return { id: 't', nom: 't', assureur: 't', composants: [composant], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };
}

const G_STANDARD: Garantie = {
  unite: '% BR',
  montant: '400% BR',
  perimetre: '',
  contraintes: [],
  besoinId: 'PROTHESE_DENTAIRE',
};

const G_PLAFOND_1ERE_ANNEE: Garantie = {
  unite: '€/an',
  montant: '1000€/an',
  perimetre: '',
  contraintes: [{ categorie: 'delai', libelle: 'Plafond réduit à 700€ la 1ère année' }],
  besoinId: 'PROTHESE_DENTAIRE',
};

const OFFRE_VIDE: Offre = { id: 't', nom: 't', assureur: 't', composants: [], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };

describe('RegleEvaluationProtheseDentaire', () => {
  it('MAL_COUVERT si aucune garantie', () => {
    const r = new RegleEvaluationProtheseDentaire().evaluer(besoin(true), OFFRE_VIDE);
    expect(r.etat).toBe('MAL_COUVERT');
    expect(r.veto).toBe(true);
  });

  it('ADEQUAT quand garantie standard et besoin non eventuel', () => {
    expect(
      new RegleEvaluationProtheseDentaire().evaluer(besoin(false), offreAvec(G_STANDARD)).etat,
    ).toBe('ADEQUAT');
  });

  it('ADEQUAT quand garantie standard et besoin eventuel sans mention 1ère année', () => {
    const r = new RegleEvaluationProtheseDentaire().evaluer(besoin(true), offreAvec(G_STANDARD));
    expect(r.etat).toBe('ADEQUAT');
    expect(r.veto).toBe(false);
  });

  it('PARTIELLEMENT_COUVERT + veto quand besoin eventuel et contrainte délai mentionne la 1ère année', () => {
    const r = new RegleEvaluationProtheseDentaire().evaluer(
      besoin(true),
      offreAvec(G_PLAFOND_1ERE_ANNEE),
    );
    expect(r.etat).toBe('PARTIELLEMENT_COUVERT');
    expect(r.veto).toBe(true);
  });

  it('ADEQUAT quand mention 1ère année mais besoin non eventuel (plafond acceptable à long terme)', () => {
    const r = new RegleEvaluationProtheseDentaire().evaluer(
      besoin(false),
      offreAvec(G_PLAFOND_1ERE_ANNEE),
    );
    expect(r.etat).toBe('ADEQUAT');
    expect(r.veto).toBe(false);
  });

  it('déclenche PARTIELLEMENT + veto dès qu\'UNE SEULE garantie mentionne la 1ère année (même si d\'autres sont neutres)', () => {
    const r = new RegleEvaluationProtheseDentaire().evaluer(
      besoin(true),
      offreAvec(G_STANDARD, G_PLAFOND_1ERE_ANNEE),
    );
    expect(r.etat).toBe('PARTIELLEMENT_COUVERT');
    expect(r.veto).toBe(true);
  });

  it('reconnaît la variante "première année" dans une contrainte délai', () => {
    const garantie = {
      unite: '€/an',
      montant: '1000€',
      perimetre: '',
      contraintes: [
        { categorie: 'delai' as const, libelle: 'Plafond réduit en première année' },
      ],
      besoinId: 'PROTHESE_DENTAIRE' as const,
    };
    const r = new RegleEvaluationProtheseDentaire().evaluer(besoin(true), offreAvec(garantie));
    expect(r.etat).toBe('PARTIELLEMENT_COUVERT');
    expect(r.veto).toBe(true);
  });
});
