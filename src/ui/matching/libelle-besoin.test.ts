import { describe, expect, it } from 'vitest';
import type { Friction } from '../../domain/matching/friction';
import { formaterFriction, libelleBesoin } from './libelle-besoin';

function friction(overrides: Partial<Friction> = {}): Friction {
  return {
    besoinId: 'OPTIQUE_ENFANT',
    etat: 'MAL_COUVERT',
    detail: '',
    veto: false,
    ...overrides,
  };
}

describe('libelleBesoin', () => {
  it('traduit un BesoinId connu en libellé humain', () => {
    expect(libelleBesoin('OPTIQUE')).toBe('Optique');
    expect(libelleBesoin('PROTHESE_DENTAIRE')).toBe('Prothèses dentaires');
  });

  it("retourne l'identifiant tel quel pour un BesoinId inconnu", () => {
    expect(libelleBesoin('INCONNU_XXX')).toBe('INCONNU_XXX');
  });
});

describe('formaterFriction', () => {
  it('MAL_COUVERT : libellé + motif insuffisante', () => {
    expect(formaterFriction(friction({ etat: 'MAL_COUVERT' }))).toBe(
      'Optique enfant — couverture insuffisante',
    );
  });

  it('SUR_COUVERT : motif sur-couverture', () => {
    expect(formaterFriction(friction({ etat: 'SUR_COUVERT' }))).toBe(
      'Optique enfant — sur-couverture payée pour rien',
    );
  });

  it('PARTIELLEMENT_COUVERT : motif couverture partielle', () => {
    expect(formaterFriction(friction({ etat: 'PARTIELLEMENT_COUVERT' }))).toBe(
      'Optique enfant — couverture partielle',
    );
  });

  it('veto : motif incompatible à court terme (prioritaire sur l\'état)', () => {
    expect(
      formaterFriction(friction({ etat: 'ADEQUAT', veto: true })),
    ).toBe('Optique enfant — incompatible à court terme');
  });

  it('ajoute le détail après « : » si non vide', () => {
    expect(
      formaterFriction(friction({ detail: 'plafond 100€/an' })),
    ).toBe('Optique enfant — couverture insuffisante : plafond 100€/an');
  });
});
