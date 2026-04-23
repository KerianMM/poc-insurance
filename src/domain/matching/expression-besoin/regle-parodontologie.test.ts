import { describe, expect, it } from 'vitest';
import { RegleParodontologie } from './regle-parodontologie';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleParodontologie', () => {
  it('retourne null quand DENTAIRE absente', () => {
    expect(new RegleParodontologie().appliquer([])).toBeNull();
  });

  it('retourne null quand DENTAIRE ne contient pas DENTAIRE_PARODONTOLOGIE', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_PROTHESE'] }];
    expect(new RegleParodontologie().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand DENTAIRE contient DENTAIRE_PARODONTOLOGIE", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_PARODONTOLOGIE'] },
    ];
    expect(new RegleParodontologie().appliquer(reponses)).toEqual({
      besoinId: 'PARODONTOLOGIE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    });
  });

  it('déclenche avec plusieurs options incluant DENTAIRE_PARODONTOLOGIE', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_IMPLANT', 'DENTAIRE_PARODONTOLOGIE'] },
    ];
    expect(new RegleParodontologie().appliquer(reponses)).toEqual({
      besoinId: 'PARODONTOLOGIE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    });
  });
});
