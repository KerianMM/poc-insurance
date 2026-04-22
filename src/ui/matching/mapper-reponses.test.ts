import { describe, expect, it } from 'vitest';
import type { Question } from '../../domain/profil/question';
import type { Reponse } from '../../domain/profil/reponse';
import { mapperReponses } from './mapper-reponses';

const Q5: Question = {
  id: 'q5',
  cle: 'Q5',
  libelle: 'optique',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'q5-oui', cle: 'Q5_OUI', libelle: 'Oui' },
    { id: 'q5-non', cle: 'Q5_NON', libelle: 'Non' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const Q6: Question = {
  id: 'q6',
  cle: 'Q6',
  libelle: 'dentaire',
  type: 'CHOIX_MULTIPLE',
  options: [
    { id: 'q6-aucun', cle: 'Q6_AUCUN', libelle: 'Aucun' },
    { id: 'q6-prothese', cle: 'Q6_PROTHESE', libelle: 'Prothèse' },
    { id: 'q6-implant', cle: 'Q6_IMPLANT', libelle: 'Implant' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

describe('mapperReponses', () => {
  it('mappe une Reponse mono-valeur vers sa cleQuestion + cleOption', () => {
    const reponse: Reponse = { id: 'r1', question: Q5, valeurs: ['q5-oui'] };
    expect(mapperReponses([reponse])).toEqual([
      { cleQuestion: 'Q5', clesOptions: ['Q5_OUI'] },
    ]);
  });

  it('mappe une Reponse multi-valeur (CHOIX_MULTIPLE) vers plusieurs clesOptions', () => {
    const reponse: Reponse = {
      id: 'r1',
      question: Q6,
      valeurs: ['q6-prothese', 'q6-implant'],
    };
    expect(mapperReponses([reponse])).toEqual([
      { cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE', 'Q6_IMPLANT'] },
    ]);
  });

  it('mappe plusieurs Reponses en préservant leur ordre', () => {
    const r1: Reponse = { id: 'r1', question: Q5, valeurs: ['q5-oui'] };
    const r2: Reponse = { id: 'r2', question: Q6, valeurs: ['q6-aucun'] };
    expect(mapperReponses([r1, r2])).toEqual([
      { cleQuestion: 'Q5', clesOptions: ['Q5_OUI'] },
      { cleQuestion: 'Q6', clesOptions: ['Q6_AUCUN'] },
    ]);
  });

  it("filtre les valeurs qui ne correspondent à aucune option de la Question", () => {
    const reponse: Reponse = {
      id: 'r1',
      question: Q5,
      valeurs: ['q5-oui', 'id-inexistant'],
    };
    expect(mapperReponses([reponse])).toEqual([
      { cleQuestion: 'Q5', clesOptions: ['Q5_OUI'] },
    ]);
  });

  it('retourne une liste vide pour une entrée vide', () => {
    expect(mapperReponses([])).toEqual([]);
  });
});
