import { describe, expect, it } from 'vitest';
import { humaniser, libelleBesoin } from './libelle-besoin';

describe('libelleBesoin', () => {
  it('traduit un BesoinId connu en libellé humain', () => {
    expect(libelleBesoin('OPTIQUE')).toBe('Optique');
    expect(libelleBesoin('PROTHESE_DENTAIRE')).toBe('Prothèses dentaires');
  });

  it("retourne l'identifiant tel quel pour un BesoinId inconnu", () => {
    expect(libelleBesoin('INCONNU_XXX')).toBe('INCONNU_XXX');
  });
});

describe('humaniser', () => {
  it('remplace chaque BesoinId en majuscules par son libellé', () => {
    expect(humaniser('OPTIQUE')).toBe('Optique');
    expect(humaniser('IMPLANT_DENTAIRE')).toBe('Implants dentaires');
  });

  it("n'altère pas les textes en minuscules", () => {
    expect(humaniser('garanties socle')).toBe('garanties socle');
  });

  it('traite les chaînes composites mélangeant ids et séparateurs', () => {
    expect(humaniser('OPTIQUE, IMPLANT_DENTAIRE · garanties socle')).toBe(
      'Optique, Implants dentaires · garanties socle',
    );
  });

  it("retourne la chaîne vide pour une entrée vide", () => {
    expect(humaniser('')).toBe('');
  });
});
