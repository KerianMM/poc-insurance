import { describe, expect, it } from 'vitest';
import { createStore } from '../storage/store';
import { ReponsesMatchingRepositoryStore } from './reponses-matching-repository-store';

function storeAvecProfilRepondu() {
  const store = createStore();
  const q5 = store.questions.list().find((q) => q.cle === 'Q5')!;
  const q6 = store.questions.list().find((q) => q.cle === 'Q6')!;
  const q5oui = q5.options.find((o) => o.cle === 'Q5_OUI')!;
  const q6prothese = q6.options.find((o) => o.cle === 'Q6_PROTHESE')!;
  const q6implant = q6.options.find((o) => o.cle === 'Q6_IMPLANT')!;

  const reponseQ5 = store.reponses.create({
    question: q5,
    valeurs: [q5oui.id],
  });
  const reponseQ6 = store.reponses.create({
    question: q6,
    valeurs: [q6prothese.id, q6implant.id],
  });
  const profil = store.profils.create({
    dateCreation: new Date(),
    ponderationImmediatete: 0,
    ponderationLisibilite: 0,
    ponderationEvolutivite: 0,
    reponses: [reponseQ5, reponseQ6],
    besoinsExprimes: [],
  });
  return { store, profilId: profil.id };
}

describe('ReponsesMatchingRepositoryStore', () => {
  it('projette chaque Reponse stockée en ReponseMatching (clés cleQuestion + clesOptions)', () => {
    const { store, profilId } = storeAvecProfilRepondu();
    const repo = new ReponsesMatchingRepositoryStore(store);
    expect(repo.chargerPourProfil(profilId)).toEqual([
      { cleQuestion: 'Q5', clesOptions: ['Q5_OUI'] },
      { cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE', 'Q6_IMPLANT'] },
    ]);
  });

  it('retourne une liste vide pour un profil inconnu', () => {
    const store = createStore();
    const repo = new ReponsesMatchingRepositoryStore(store);
    expect(repo.chargerPourProfil('inconnu')).toEqual([]);
  });

  it('retourne une liste vide pour un profil sans réponse', () => {
    const store = createStore();
    const profil = store.profils.create({
      dateCreation: new Date(),
      ponderationImmediatete: 0,
      ponderationLisibilite: 0,
      ponderationEvolutivite: 0,
      reponses: [],
      besoinsExprimes: [],
    });
    const repo = new ReponsesMatchingRepositoryStore(store);
    expect(repo.chargerPourProfil(profil.id)).toEqual([]);
  });
});
