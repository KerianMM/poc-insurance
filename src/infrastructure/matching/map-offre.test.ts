import { describe, expect, it } from 'vitest';
import { seedBesoinCatalogue } from '../storage/catalogue-besoins';
import { createStore } from '../storage/store';
import { mapperGarantie, mapperOffre } from './map-offre';

describe('mapperGarantie', () => {
  it('mappe une garantie avec besoin vers le besoinId correspondant', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const garantieInfra = store.garanties.create({
      unite: '€',
      montant: '100€',
      conditions: '',
      subtilite: '',
      besoin: catalogue.get('OPTIQUE'),
    });
    expect(mapperGarantie(garantieInfra, catalogue).besoinId).toBe('OPTIQUE');
  });

  it('retourne undefined pour besoin FIV (hors matching)', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const garantieInfra = store.garanties.create({
      unite: '€',
      montant: '100€',
      conditions: '',
      subtilite: '',
      besoin: catalogue.get('FIV'),
    });
    expect(mapperGarantie(garantieInfra, catalogue).besoinId).toBeUndefined();
  });

  it('retourne undefined pour une garantie sans besoin (socle)', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const garantieInfra = store.garanties.create({
      unite: '%',
      montant: '100% BR',
      conditions: 'pharmacie',
      subtilite: '',
    });
    expect(mapperGarantie(garantieInfra, catalogue).besoinId).toBeUndefined();
  });

  it('préserve unite, montant, conditions et subtilite', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const garantieInfra = store.garanties.create({
      unite: 'forfait €',
      montant: '450€',
      conditions: 'classe B',
      subtilite: 'progression sur 2 ans',
      besoin: catalogue.get('OPTIQUE'),
    });
    expect(mapperGarantie(garantieInfra, catalogue)).toEqual({
      unite: 'forfait €',
      montant: '450€',
      conditions: 'classe B',
      subtilite: 'progression sur 2 ans',
      besoinId: 'OPTIQUE',
    });
  });
});

describe('mapperOffre', () => {
  it('projette la hiérarchie Offre → Composant → Garantie', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const g = store.garanties.create({
      unite: '€',
      montant: '100€',
      conditions: '',
      subtilite: '',
      besoin: catalogue.get('MEDECINES_DOUCES'),
    });
    const c = store.composants.create({
      nom: 'BASE',
      type: 'BASE',
      garanties: [g],
      caracteristiques: [],
    });
    const o = store.offres.create({
      nom: 'Test Offre',
      assureur: 'ASSURTEST',
      composants: [c],
      caracteristiques: [],
    });
    expect(mapperOffre(o, catalogue)).toEqual({
      id: o.id,
      nom: 'Test Offre',
      assureur: 'ASSURTEST',
      composants: [
        {
          nom: 'BASE',
          type: 'BASE',
          garanties: [
            {
              unite: '€',
              montant: '100€',
              conditions: '',
              subtilite: '',
              besoinId: 'MEDECINES_DOUCES',
            },
          ],
        },
      ],
      caracteristiques: [],
      anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' },
    });
  });
});
