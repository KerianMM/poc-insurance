import { describe, expect, it } from 'vitest';
import { RegleOrthodontie } from './regle-orthodontie';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleOrthodontie', () => {
  it('retourne null quand ni ENFANT_MINEUR ni DENTAIRE ne déclenchent', () => {
    expect(new RegleOrthodontie().appliquer([])).toBeNull();
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'ENFANT_MINEUR', clesOptions: ['ENFANT_MINEUR_NON'] },
      { cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_PROTHESE'] },
    ];
    expect(new RegleOrthodontie().appliquer(reponses)).toBeNull();
  });

  it("exprime 'enfant' quand ENFANT_MINEUR = ENFANT_MINEUR_OUI seul", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'ENFANT_MINEUR', clesOptions: ['ENFANT_MINEUR_OUI'] }];
    expect(new RegleOrthodontie().appliquer(reponses)).toEqual({
      besoinId: 'ORTHODONTIE',
      contexte: 'enfant',
      eventuel: false,
      questionOrigine: ['ENFANT_MINEUR'],
    });
  });

  it("exprime 'adulte' quand DENTAIRE contient DENTAIRE_ORTHODONTIE seul", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_ORTHODONTIE'] }];
    expect(new RegleOrthodontie().appliquer(reponses)).toEqual({
      besoinId: 'ORTHODONTIE',
      contexte: 'adulte',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    });
  });

  it("exprime 'mixte' avec origine ['ENFANT_MINEUR', 'DENTAIRE'] quand les deux déclenchent", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'ENFANT_MINEUR', clesOptions: ['ENFANT_MINEUR_OUI'] },
      { cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_ORTHODONTIE'] },
    ];
    expect(new RegleOrthodontie().appliquer(reponses)).toEqual({
      besoinId: 'ORTHODONTIE',
      contexte: 'mixte',
      eventuel: false,
      questionOrigine: ['ENFANT_MINEUR', 'DENTAIRE'],
    });
  });
});
