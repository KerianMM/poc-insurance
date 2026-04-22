import { describe, expect, it } from 'vitest';
import type { EvaluationBesoin } from '../../domain/matching/evaluation-besoin';
import type { Offre as OffreDomain } from '../../domain/matching/offre';
import type { Recommandation } from '../../domain/matching/recommandation';
import { seedBesoinCatalogue } from '../storage/catalogue-besoins';
import type { Offre as OffreInfra } from '../storage/offre';
import { createStore, type Store } from '../storage/store';
import { mapperOffre } from './map-offre';
import { RecommandationRepositoryStore } from './recommandation-repository-store';

function storeAvecProfil(): { store: Store; profilId: string } {
  const store = createStore();
  const profil = store.profils.create({
    dateCreation: new Date(),
    ponderationImmediatete: 0,
    ponderationLisibilite: 0,
    ponderationEvolutivite: 0,
    reponses: [],
  });
  return { store, profilId: profil.id };
}

function offreMEDInfra(store: Store, nom: string): OffreInfra {
  const catalogue = seedBesoinCatalogue(store);
  const besoinMED = catalogue.get('MEDECINES_DOUCES')!;
  const garantie = store.garanties.create({
    unite: '€/an',
    montant: '200€/an',
    conditions: '',
    subtilite: '',
    besoin: besoinMED,
  });
  const composant = store.composants.create({
    nom: 'BASE',
    type: 'BASE',
    garanties: [garantie],
    caracteristiques: [],
  });
  return store.offres.create({
    nom,
    assureur: 'ASSURTEST',
    composants: [composant],
    caracteristiques: [],
  });
}

function offreDomain(store: Store, infra: OffreInfra): OffreDomain {
  return mapperOffre(infra, seedBesoinCatalogue(store));
}

function evaluation(
  besoinId: EvaluationBesoin['besoinId'],
  etat: EvaluationBesoin['etat'],
  veto: boolean = false,
): EvaluationBesoin {
  return { besoinId, etat, detail: 'd', subtilite: 's', veto };
}

describe('RecommandationRepositoryStore.chargerPourProfil', () => {
  it('retourne null pour un profil inconnu', () => {
    const store = createStore();
    expect(
      new RecommandationRepositoryStore(store).chargerPourProfil('inconnu'),
    ).toBeNull();
  });

  it('retourne null si le profil n\'a pas de recommandation', () => {
    const { store, profilId } = storeAvecProfil();
    expect(
      new RecommandationRepositoryStore(store).chargerPourProfil(profilId),
    ).toBeNull();
  });

  it('retourne la Recommandation projetée après enregistrement', () => {
    const { store, profilId } = storeAvecProfil();
    const oInfra = offreMEDInfra(store, 'OffreA');
    const reco: Recommandation = {
      scenario: 'NOMINAL',
      offres: [
        {
          offre: offreDomain(store, oInfra),
          rang: 1,
          evaluations: [evaluation('MEDECINES_DOUCES', 'ADEQUAT')],
          angle: '',
          pointsForts: [],
          friction: '',
          socle: '',
        },
      ],
    };
    const repository = new RecommandationRepositoryStore(store);
    repository.enregistrer(profilId, reco);
    const charge = repository.chargerPourProfil(profilId);
    expect(charge).not.toBeNull();
    expect(charge!.scenario).toBe('NOMINAL');
    expect(charge!.offres).toHaveLength(1);
    expect(charge!.offres[0].offre.nom).toBe('OffreA');
    expect(charge!.offres[0].offre.assureur).toBe('ASSURTEST');
    expect(charge!.offres[0].rang).toBe(1);
    expect(charge!.offres[0].evaluations).toEqual([
      evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
    ]);
  });
});

describe('RecommandationRepositoryStore.enregistrer', () => {
  it('attache la recommandation au profil', () => {
    const { store, profilId } = storeAvecProfil();
    const oInfra = offreMEDInfra(store, 'OffreA');
    const reco: Recommandation = {
      scenario: 'MINIMAL',
      offres: [{ offre: offreDomain(store, oInfra), rang: 1, evaluations: [], angle: '', pointsForts: [], friction: '', socle: '' }],
    };
    new RecommandationRepositoryStore(store).enregistrer(profilId, reco);
    expect(store.profils.read(profilId)!.recommandation).toBeDefined();
  });

  it('écrase la recommandation précédente (cardinalité 0..1)', () => {
    const { store, profilId } = storeAvecProfil();
    const oInfraA = offreMEDInfra(store, 'OffreA');
    const oInfraB = offreMEDInfra(store, 'OffreB');
    const repository = new RecommandationRepositoryStore(store);

    repository.enregistrer(profilId, {
      scenario: 'NOMINAL',
      offres: [{ offre: offreDomain(store, oInfraA), rang: 1, evaluations: [], angle: '', pointsForts: [], friction: '', socle: '' }],
    });
    repository.enregistrer(profilId, {
      scenario: 'ATYPIQUE',
      offres: [{ offre: offreDomain(store, oInfraB), rang: 1, evaluations: [], angle: '', pointsForts: [], friction: '', socle: '' }],
    });

    const charge = repository.chargerPourProfil(profilId);
    expect(charge!.scenario).toBe('ATYPIQUE');
    expect(charge!.offres[0].offre.nom).toBe('OffreB');
  });

  it('persiste 2 offres avec leur rang', () => {
    const { store, profilId } = storeAvecProfil();
    const oA = offreMEDInfra(store, 'A');
    const oB = offreMEDInfra(store, 'B');
    const reco: Recommandation = {
      scenario: 'NOMINAL',
      offres: [
        { offre: offreDomain(store, oA), rang: 1, evaluations: [], angle: '', pointsForts: [], friction: '', socle: '' },
        { offre: offreDomain(store, oB), rang: 2, evaluations: [], angle: '', pointsForts: [], friction: '', socle: '' },
      ],
    };
    const repository = new RecommandationRepositoryStore(store);
    repository.enregistrer(profilId, reco);
    const charge = repository.chargerPourProfil(profilId);
    expect(charge!.offres.map((o) => ({ nom: o.offre.nom, rang: o.rang }))).toEqual([
      { nom: 'A', rang: 1 },
      { nom: 'B', rang: 2 },
    ]);
  });

  it('persiste les évaluations avec besoinId, état, veto', () => {
    const { store, profilId } = storeAvecProfil();
    const o = offreMEDInfra(store, 'A');
    const evaluations: EvaluationBesoin[] = [
      evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
      evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
    ];
    const reco: Recommandation = {
      scenario: 'NOMINAL',
      offres: [{ offre: offreDomain(store, o), rang: 1, evaluations, angle: '', pointsForts: [], friction: '', socle: '' }],
    };
    const repository = new RecommandationRepositoryStore(store);
    repository.enregistrer(profilId, reco);
    const charge = repository.chargerPourProfil(profilId);
    expect(charge!.offres[0].evaluations).toEqual(evaluations);
  });

  it('lève si le profil est inconnu', () => {
    const store = createStore();
    const oInfra = offreMEDInfra(store, 'A');
    const reco: Recommandation = {
      scenario: 'NOMINAL',
      offres: [{ offre: offreDomain(store, oInfra), rang: 1, evaluations: [], angle: '', pointsForts: [], friction: '', socle: '' }],
    };
    expect(() =>
      new RecommandationRepositoryStore(store).enregistrer('inconnu', reco),
    ).toThrow(/profil.*inconnu|inconnu.*profil/i);
  });
});

