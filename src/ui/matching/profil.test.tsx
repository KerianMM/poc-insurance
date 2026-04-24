import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Ponderations } from '../../domain/matching/ponderations';
import type { Scenario } from '../../domain/matching/scenario';
import { PrioritesProfil, SyntheseProfil } from './profil';

function rendre(scenario: Scenario, ponderations: Ponderations) {
  return render(
    <>
      <SyntheseProfil scenario={scenario} />
      <PrioritesProfil ponderations={ponderations} />
    </>,
  );
}

describe('BandeauProfil — priorités', () => {
  it('liste les axes par pondération décroissante', () => {
    rendre('NOMINAL', { immediatete: 3, lisibilite: 2, evolutivite: 0 });
    expect(screen.getByText(/immédiateté/i)).toBeDefined();
    expect(screen.getByText(/lisibilité/i)).toBeDefined();
  });

  it('masque les axes dont la pondération est 0', () => {
    rendre('NOMINAL', { immediatete: 3, lisibilite: 2, evolutivite: 0 });
    expect(screen.queryByText(/évolutivité/i)).toBeNull();
  });

  it('IMMEDIATETE > LISIBILITE > EVOLUTIVITE en cas d\'ex-æquo', () => {
    rendre('NOMINAL', { immediatete: 0, lisibilite: 2, evolutivite: 2 });
    const container = screen.getByText(/lisibilité/i).parentElement as HTMLElement;
    const texte = container.textContent ?? '';
    const posLisi = texte.toLowerCase().indexOf('lisibilité');
    const posEvol = texte.toLowerCase().indexOf('évolutivité');
    expect(posLisi).toBeGreaterThan(-1);
    expect(posEvol).toBeGreaterThan(-1);
    expect(posLisi).toBeLessThan(posEvol);
  });

  it('message de repli si toutes les pondérations sont à 0', () => {
    rendre('MINIMAL', { immediatete: 0, lisibilite: 0, evolutivite: 0 });
    expect(screen.getByText(/priorité.*non exprimée|aucune priorité/i)).toBeDefined();
  });
});

describe('BandeauProfil — scénario', () => {
  const P: Ponderations = { immediatete: 5, lisibilite: 0, evolutivite: 0 };

  it('NOMINAL : deux offres se distinguent', () => {
    rendre('NOMINAL', P);
    expect(screen.getByText(/deux offres se distinguent/i)).toBeDefined();
  });

  it('TENSION : deux offres tirent sur des priorités différentes', () => {
    rendre('TENSION', P);
    expect(screen.getAllByText(/priorité différente|compromis/i).length).toBeGreaterThan(0);
  });

  it('CONVERGENT : une seule offre, jumelles', () => {
    rendre('CONVERGENT', P);
    expect(screen.getAllByText(/même histoire|une offre/i).length).toBeGreaterThan(0);
  });

  it('ATYPIQUE : aucune offre ne couvre pleinement', () => {
    rendre('ATYPIQUE', P);
    expect(screen.getAllByText(/aucune offre.*ne couvre/i).length).toBeGreaterThan(0);
  });

  it('MINIMAL : aucun besoin au-delà du socle', () => {
    rendre('MINIMAL', P);
    expect(screen.getAllByText(/aucun besoin|socle/i).length).toBeGreaterThan(0);
  });

  it("affiche le nom du scénario en étiquette", () => {
    rendre('TENSION', P);
    expect(screen.getByText(/tension/i)).toBeDefined();
  });
});
