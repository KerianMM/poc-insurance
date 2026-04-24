import { describe, expect, it } from 'vitest';
import type { Profil } from '../storage/profil.ts';
import { choisirPackApicil } from './arbre-decision-pack-apicil.ts';

function profilAvec(valeurs: readonly string[]): Profil {
  return {
    id: 'profil-test',
    dateCreation: new Date(),
    ponderationImmediatete: 0,
    ponderationLisibilite: 0,
    ponderationEvolutivite: 0,
    reponses: [
      {
        id: 'reponse-1',
        question: { id: 'q', cle: 'FOYER', libelle: '', type: 'CHOIX_UNIQUE', conditionAffichage: { type: 'TOUJOURS' }, options: [] },
        valeurs: [...valeurs],
      },
    ],
  };
}

describe('choisirPackApicil — priorités de l\'arbre', () => {
  it('null → Jeunes (défaut)', () => {
    expect(choisirPackApicil(null)).toBe('JEUNES');
  });

  it('PROJET_ENFANT_OUI → Jeunes (override absolu)', () => {
    expect(choisirPackApicil(profilAvec(['PROJET_ENFANT_OUI']))).toBe('JEUNES');
  });

  it('PROJET_ENFANT_OUI + CURE_THERMALE_OUI + AGE_65_PLUS → Jeunes (override)', () => {
    expect(
      choisirPackApicil(
        profilAvec(['PROJET_ENFANT_OUI', 'CURE_THERMALE_OUI', 'AGE_65_PLUS']),
      ),
    ).toBe('JEUNES');
  });

  it('SITUATION_GROSSESSE → Jeunes', () => {
    expect(choisirPackApicil(profilAvec(['SITUATION_GROSSESSE']))).toBe('JEUNES');
  });

  it('CURE_THERMALE_OUI → Seniors', () => {
    expect(choisirPackApicil(profilAvec(['CURE_THERMALE_OUI']))).toBe('SENIORS');
  });

  it('AGE_65_PLUS → Seniors', () => {
    expect(choisirPackApicil(profilAvec(['AGE_65_PLUS']))).toBe('SENIORS');
  });

  it('AGE_50_65 → Seniors', () => {
    expect(choisirPackApicil(profilAvec(['AGE_50_65']))).toBe('SENIORS');
  });

  it('AGE_30_50 → Jeunes', () => {
    expect(choisirPackApicil(profilAvec(['AGE_30_50']))).toBe('JEUNES');
  });

  it('AGE_MOINS_30 → Jeunes', () => {
    expect(choisirPackApicil(profilAvec(['AGE_MOINS_30']))).toBe('JEUNES');
  });

  it('ENFANT_MINEUR_OUI seul → Jeunes (défaut, ENFANT_MINEUR n\'est pas un signal)', () => {
    expect(choisirPackApicil(profilAvec(['ENFANT_MINEUR_OUI']))).toBe('JEUNES');
  });

  it('AGE_65_PLUS + ENFANT_MINEUR_OUI → Seniors (ENFANT_MINEUR ignoré)', () => {
    expect(
      choisirPackApicil(profilAvec(['AGE_65_PLUS', 'ENFANT_MINEUR_OUI'])),
    ).toBe('SENIORS');
  });

  it('FOYER_FAMILLE sans autre signal → Jeunes (FOYER n\'est pas un signal)', () => {
    expect(choisirPackApicil(profilAvec(['FOYER_FAMILLE']))).toBe('JEUNES');
  });

  it('AGE_MOINS_30 + CURE_THERMALE_OUI → Seniors (cure prime sur âge)', () => {
    expect(
      choisirPackApicil(profilAvec(['AGE_MOINS_30', 'CURE_THERMALE_OUI'])),
    ).toBe('SENIORS');
  });
});
