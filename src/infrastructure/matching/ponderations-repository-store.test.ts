import { describe, expect, it } from 'vitest';
import { createStore } from '../storage/store';
import { PonderationsRepositoryStore } from './ponderations-repository-store';

function storeAvecProfilRepondu(valeurs: [string, string, string]) {
  const store = createStore();
  const q13 = store.questions.list().find((q) => q.cle === 'PRIORITES')!;
  const reponse = store.reponses.create({ question: q13, valeurs });
  const profil = store.profils.create({
    dateCreation: new Date(),
    ponderationImmediatete: 0,
    ponderationLisibilite: 0,
    ponderationEvolutivite: 0,
    reponses: [reponse],
    besoinsExprimes: [],
  });
  return { store, profilId: profil.id };
}

describe('PonderationsRepositoryStore', () => {
  it('projette les 3 valeurs de PRIORITES vers immediatete / lisibilite / evolutivite', () => {
    const { store, profilId } = storeAvecProfilRepondu(['5', '0', '0']);
    expect(new PonderationsRepositoryStore(store).chargerPourProfil(profilId)).toEqual({
      immediatete: 5,
      lisibilite: 0,
      evolutivite: 0,
    });
  });

  it('projette une répartition équilibrée', () => {
    const { store, profilId } = storeAvecProfilRepondu(['2', '2', '1']);
    expect(new PonderationsRepositoryStore(store).chargerPourProfil(profilId)).toEqual({
      immediatete: 2,
      lisibilite: 2,
      evolutivite: 1,
    });
  });

  it('retourne null pour un profil inconnu', () => {
    const store = createStore();
    expect(
      new PonderationsRepositoryStore(store).chargerPourProfil('inconnu'),
    ).toBeNull();
  });

  it('retourne null si PRIORITES pas encore répondue', () => {
    const store = createStore();
    const profil = store.profils.create({
      dateCreation: new Date(),
      ponderationImmediatete: 0,
      ponderationLisibilite: 0,
      ponderationEvolutivite: 0,
      reponses: [],
      besoinsExprimes: [],
    });
    expect(
      new PonderationsRepositoryStore(store).chargerPourProfil(profil.id),
    ).toBeNull();
  });
});
