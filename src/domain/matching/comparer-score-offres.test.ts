import { describe, expect, it } from 'vitest';
import { comparerScoreOffres } from './comparer-score-offres';
import type { Offre } from './offre';
import type { Ponderations } from './ponderations';
import type { ScoreOffre } from './score-offre';

const OFFRE: Offre = { id: 't', nom: 't', assureur: 't', composants: [], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };

function score(partial: Partial<ScoreOffre> = {}): ScoreOffre {
  return {
    offre: OFFRE,
    scoreBesoin: 0,
    scoreBesoinMax: 0,
    couvertureParAxe: { IMMEDIATETE: 0, LISIBILITE: 0, EVOLUTIVITE: 0 },
    nbSurCouvert: 0,
    nbPartiellement: 0,
    nbMalCouvertNonVeto: 0,
    veto: false,
    motifVeto: [],
    ...partial,
  };
}

const EQUILIBRE: Ponderations = { immediatete: 2, lisibilite: 2, evolutivite: 1 };

describe('comparerScoreOffres', () => {
  it('offre sans veto classée avant offre avec veto (même scoreBesoin)', () => {
    const a = score({ scoreBesoin: 3 });
    const b = score({ scoreBesoin: 3, veto: true, motifVeto: ['OPTIQUE'] });
    expect(comparerScoreOffres(a, b, EQUILIBRE)).toBeLessThan(0);
    expect(comparerScoreOffres(b, a, EQUILIBRE)).toBeGreaterThan(0);
  });

  it('à statut veto égal, scoreBesoin plus haut classé avant', () => {
    const a = score({ scoreBesoin: 9 });
    const b = score({ scoreBesoin: 3 });
    expect(comparerScoreOffres(a, b, EQUILIBRE)).toBeLessThan(0);
  });

  it("à scoreBesoin égal, l'axe le plus pondéré décide", () => {
    const ponderations: Ponderations = { immediatete: 5, lisibilite: 0, evolutivite: 0 };
    const a = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 3, LISIBILITE: 0, EVOLUTIVITE: 0 },
    });
    const b = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 1, LISIBILITE: 5, EVOLUTIVITE: 5 },
    });
    expect(comparerScoreOffres(a, b, ponderations)).toBeLessThan(0);
  });

  it('axes ex-æquo de points départagés par ORDRE_AXES (IMMEDIATETE > LISIBILITE > EVOLUTIVITE)', () => {
    const ponderations: Ponderations = { immediatete: 0, lisibilite: 2, evolutivite: 2 };
    const a = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 0, LISIBILITE: 2, EVOLUTIVITE: 0 },
    });
    const b = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 0, LISIBILITE: 0, EVOLUTIVITE: 2 },
    });
    expect(comparerScoreOffres(a, b, ponderations)).toBeLessThan(0);
  });

  it("axe moins pondéré ignoré si un axe plus pondéré tranche déjà", () => {
    const ponderations: Ponderations = { immediatete: 3, lisibilite: 2, evolutivite: 0 };
    const a = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 3, LISIBILITE: 0, EVOLUTIVITE: 0 },
    });
    const b = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 0, LISIBILITE: 5, EVOLUTIVITE: 5 },
    });
    expect(comparerScoreOffres(a, b, ponderations)).toBeLessThan(0);
  });

  it("tie-break adéquation : moins de (SUR_COUVERT + PARTIELLEMENT) classé avant", () => {
    const a = score({ scoreBesoin: 3, nbSurCouvert: 0, nbPartiellement: 1 });
    const b = score({ scoreBesoin: 3, nbSurCouvert: 2, nbPartiellement: 1 });
    expect(comparerScoreOffres(a, b, EQUILIBRE)).toBeLessThan(0);
  });

  it('tie-break "moins de regrets" : moins de MAL_COUVERT non-veto classé avant', () => {
    const a = score({ scoreBesoin: 3, nbMalCouvertNonVeto: 0 });
    const b = score({ scoreBesoin: 3, nbMalCouvertNonVeto: 2 });
    expect(comparerScoreOffres(a, b, EQUILIBRE)).toBeLessThan(0);
  });

  it('égalité stricte sur tous les critères → 0', () => {
    const a = score({ scoreBesoin: 3 });
    const b = score({ scoreBesoin: 3 });
    expect(comparerScoreOffres(a, b, EQUILIBRE)).toBe(0);
  });

  it('comparaison symétrique : comparer(a,b) === -comparer(b,a)', () => {
    const a = score({ scoreBesoin: 6 });
    const b = score({ scoreBesoin: 3 });
    expect(comparerScoreOffres(a, b, EQUILIBRE)).toBe(-comparerScoreOffres(b, a, EQUILIBRE));
  });

  it('ponderations 0/0/5 → axe EVOLUTIVITE décide', () => {
    const ponderations: Ponderations = { immediatete: 0, lisibilite: 0, evolutivite: 5 };
    const a = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 0, LISIBILITE: 0, EVOLUTIVITE: 3 },
    });
    const b = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 5, LISIBILITE: 5, EVOLUTIVITE: 0 },
    });
    expect(comparerScoreOffres(a, b, ponderations)).toBeLessThan(0);
  });

  it('tie-break adéquation est la somme SUR + PARTIELLEMENT (pas la différence)', () => {
    const a = score({ scoreBesoin: 3, nbSurCouvert: 4, nbPartiellement: 1 });
    const b = score({ scoreBesoin: 3, nbSurCouvert: 2, nbPartiellement: 2 });
    expect(comparerScoreOffres(a, b, EQUILIBRE)).toBeGreaterThan(0);
  });

  it('PRIORITES 1/2/2 → LISIBILITE avant EVOLUTIVITE (ex-aequo résolu par ORDRE_AXES)', () => {
    const ponderations: Ponderations = { immediatete: 1, lisibilite: 2, evolutivite: 2 };
    const a = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 0, LISIBILITE: 1, EVOLUTIVITE: 0 },
    });
    const b = score({
      scoreBesoin: 3,
      couvertureParAxe: { IMMEDIATETE: 5, LISIBILITE: 0, EVOLUTIVITE: 5 },
    });
    expect(comparerScoreOffres(a, b, ponderations)).toBeLessThan(0);
  });
});
