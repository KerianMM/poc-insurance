import { describe, expect, it } from 'vitest';
import { RegleParodontologie } from './regle-parodontologie';
import type { ReponseMatching } from './reponse-matching';

describe('RegleParodontologie', () => {
  it('retourne null quand Q6 absente', () => {
    expect(new RegleParodontologie().appliquer([])).toBeNull();
  });

  it('retourne null quand Q6 ne contient pas Q6_PARODONTOLOGIE', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE'] }];
    expect(new RegleParodontologie().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand Q6 contient Q6_PARODONTOLOGIE", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q6', clesOptions: ['Q6_PARODONTOLOGIE'] },
    ];
    expect(new RegleParodontologie().appliquer(reponses)).toEqual({
      besoinId: 'PARODONTOLOGIE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it('déclenche avec plusieurs options incluant Q6_PARODONTOLOGIE', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q6', clesOptions: ['Q6_IMPLANT', 'Q6_PARODONTOLOGIE'] },
    ];
    expect(new RegleParodontologie().appliquer(reponses)).toEqual({
      besoinId: 'PARODONTOLOGIE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });
});
