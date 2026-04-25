import { describe, expect, it } from 'vitest';
import { seedBesoinCatalogue } from '../storage/catalogue-besoins.ts';
import { seedApicilEquilibre } from '../storage/seed/seed-apicil-equilibre.ts';
import { seedAprilFlexiSante } from '../storage/seed/seed-april-flexi-sante.ts';
import { createStore } from '../storage/store.ts';
import { CatalogueComparateurStore } from './catalogue-comparateur-store.ts';

function construireAdaptateur(profilSupplier: () => null = () => null) {
  const store = createStore();
  const catalogue = seedBesoinCatalogue(store);
  const seedApril = seedAprilFlexiSante(store, catalogue);
  const seedApicil = seedApicilEquilibre(store, catalogue);
  const adaptateur = new CatalogueComparateurStore({
    store,
    catalogue,
    seedApril,
    seedApicil,
    profilSupplier,
  });
  return { adaptateur, seedApril, seedApicil };
}

describe('CatalogueComparateurStore — chargerOffre', () => {
  it('renvoie null pour un id inconnu', () => {
    const { adaptateur } = construireAdaptateur();
    expect(adaptateur.chargerOffre('id-inconnu')).toBeNull();
  });

  it('projette la gamme APRIL depuis son offre de base', () => {
    const { adaptateur, seedApril } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApril.baseOffreId);
    expect(offre).not.toBeNull();
    expect(offre!.gamme).toBe('APRIL');
    expect(offre!.libelleGamme).toBe('APRIL Flexi Santé');
  });

  it('projette la gamme APICIL depuis son offre de base', () => {
    const { adaptateur, seedApicil } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApicil.baseOffreId);
    expect(offre!.gamme).toBe('APICIL');
    expect(offre!.libelleGamme).toBe('APICIL Équilibre');
  });

  it('expose les 8 curseurs APRIL avec niveauMax attendu', () => {
    const { adaptateur, seedApril } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApril.baseOffreId)!;
    const parPoste = new Map(offre.curseurs.postes.map((p) => [p.posteId, p]));
    expect(parPoste.size).toBe(8);
    expect(parPoste.get('HOSPITALISATION')!.niveauMax).toBe(5);
    expect(parPoste.get('DENTAIRE')!.niveauMax).toBe(7);
    expect(parPoste.get('MEDECINES_DOUCES')!.niveauMax).toBe(2);
    expect(parPoste.get('CURE_THERMALE')!.niveauMax).toBe(2);
  });

  it('expose les 8 curseurs APICIL avec niveauMax attendu', () => {
    const { adaptateur, seedApicil } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApicil.baseOffreId)!;
    const parPoste = new Map(offre.curseurs.postes.map((p) => [p.posteId, p]));
    expect(parPoste.size).toBe(8);
    expect(parPoste.get('HOSPITALISATION')!.niveauMax).toBe(5);
    expect(parPoste.get('DENTAIRE')!.niveauMax).toBe(5);
    expect(parPoste.get('MEDECINES_DOUCES')!.niveauMax).toBe(3);
    expect(parPoste.get('MATERNITE_FAMILLES')!.niveauMax).toBe(3);
  });

  it('niveauCourant = 0 sur tous les curseurs de l\'offre de base', () => {
    const { adaptateur, seedApril } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApril.baseOffreId)!;
    for (const poste of offre.curseurs.postes) {
      expect(poste.niveauCourant).toBe(0);
    }
  });

  it('sensDisponibles sur la base n\'inclut pas "−"', () => {
    const { adaptateur, seedApril } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApril.baseOffreId)!;
    for (const poste of offre.curseurs.postes) {
      expect(poste.sensDisponibles).not.toContain('-');
    }
  });
});

describe('CatalogueComparateurStore — configurationDeBase', () => {
  it('APRIL → offre correspondant à seedApril.baseOffreId', () => {
    const { adaptateur, seedApril } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APRIL');
    expect(base.id).toBe(seedApril.baseOffreId);
  });

  it('APICIL → offre correspondant à seedApicil.baseOffreId', () => {
    const { adaptateur, seedApicil } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APICIL');
    expect(base.id).toBe(seedApicil.baseOffreId);
  });
});

describe('CatalogueComparateurStore — appliquerAjustement', () => {
  it('APRIL HOSPITALISATION+ depuis la base monte de 1 cran', () => {
    const { adaptateur } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APRIL');
    const apres = adaptateur.appliquerAjustement(base, {
      posteId: 'HOSPITALISATION',
      sens: '+',
    });
    expect(apres).not.toBeNull();
    const curseur = apres!.curseurs.postes.find((p) => p.posteId === 'HOSPITALISATION')!;
    expect(curseur.niveauCourant).toBe(1);
  });

  it('APRIL DENTAIRE+ depuis la base monte de 1 cran', () => {
    const { adaptateur } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APRIL');
    const apres = adaptateur.appliquerAjustement(base, {
      posteId: 'DENTAIRE',
      sens: '+',
    });
    expect(apres).not.toBeNull();
    const curseur = apres!.curseurs.postes.find((p) => p.posteId === 'DENTAIRE')!;
    expect(curseur.niveauCourant).toBe(1);
  });

  it('APICIL DENTAIRE+ depuis la base monte le palier (DENTAIRE = 1)', () => {
    const { adaptateur } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APICIL');
    const apres = adaptateur.appliquerAjustement(base, {
      posteId: 'DENTAIRE',
      sens: '+',
    });
    expect(apres).not.toBeNull();
    const curseur = apres!.curseurs.postes.find((p) => p.posteId === 'DENTAIRE')!;
    expect(curseur.niveauCourant).toBe(1);
  });

  it('APICIL DENTAIRE+ fait bouger aussi OPTIQUE et HOSPI (palier commun)', () => {
    const { adaptateur } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APICIL');
    const apres = adaptateur.appliquerAjustement(base, {
      posteId: 'DENTAIRE',
      sens: '+',
    })!;
    expect(apres.curseurs.postes.find((p) => p.posteId === 'OPTIQUE')!.niveauCourant).toBe(1);
    expect(apres.curseurs.postes.find((p) => p.posteId === 'HOSPITALISATION')!.niveauCourant).toBe(1);
  });

  it('APICIL MEDECINES_DOUCES+ avec profil null → Pack Jeunes (défaut)', () => {
    const { adaptateur } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APICIL');
    const apres = adaptateur.appliquerAjustement(base, {
      posteId: 'MEDECINES_DOUCES',
      sens: '+',
    })!;
    // Le pack Jeunes active MATERNITE_FAMILLES, pas CURE_THERMALE
    const mat = apres.curseurs.postes.find((p) => p.posteId === 'MATERNITE_FAMILLES')!;
    const cure = apres.curseurs.postes.find((p) => p.posteId === 'CURE_THERMALE')!;
    expect(mat.niveauCourant).toBe(1);
    expect(cure.niveauCourant).toBe(0);
  });

  it('APICIL MEDECINES_DOUCES+ avec AGE_65_PLUS → Pack Seniors', () => {
    const { adaptateur } = construireAdaptateur(() =>
      ({
        id: 'p',
        dateCreation: new Date(),
        ponderationImmediatete: 0,
        ponderationLisibilite: 0,
        ponderationEvolutivite: 0,
        reponses: [
          {
            id: 'r',
            question: { id: 'q', cle: 'AGE', libelle: '', type: 'CHOIX_UNIQUE', conditionAffichage: { type: 'TOUJOURS' }, options: [] },
            valeurs: ['AGE_65_PLUS'],
          },
        ],
      }) as unknown as null,
    );
    const base = adaptateur.configurationDeBase('APICIL');
    const apres = adaptateur.appliquerAjustement(base, {
      posteId: 'MEDECINES_DOUCES',
      sens: '+',
    })!;
    const mat = apres.curseurs.postes.find((p) => p.posteId === 'MATERNITE_FAMILLES')!;
    const cure = apres.curseurs.postes.find((p) => p.posteId === 'CURE_THERMALE')!;
    expect(mat.niveauCourant).toBe(0);
    expect(cure.niveauCourant).toBe(1);
  });

  it('renvoie null pour un ajustement inconnu', () => {
    const { adaptateur } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APRIL');
    expect(
      adaptateur.appliquerAjustement(base, { posteId: 'POSTE_INCONNU', sens: '+' }),
    ).toBeNull();
  });

  it('renvoie null pour un `−` sur la base (saturé)', () => {
    const { adaptateur } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APRIL');
    expect(
      adaptateur.appliquerAjustement(base, { posteId: 'HOSPITALISATION', sens: '-' }),
    ).toBeNull();
  });
});

describe('CatalogueComparateurStore — composants exposés', () => {
  it('expose les noms des composants de la configuration courante (APRIL base)', () => {
    const { adaptateur, seedApril } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApril.baseOffreId)!;
    expect(offre.composants).toContain(
      'Module Hospitalisation / Soins Courants - Niveau 1',
    );
    expect(offre.composants).toContain(
      'Module Optique / Dentaire / Audiologie - Niveau 1',
    );
  });

  it('expose les noms des composants de la configuration courante (APICIL base)', () => {
    const { adaptateur, seedApicil } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApicil.baseOffreId)!;
    expect(offre.composants).toContain('APICIL Équilibre 1');
  });

  it('chaque entrée du tableau composants est non vide', () => {
    const { adaptateur, seedApril } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApril.baseOffreId)!;
    expect(offre.composants.length).toBeGreaterThanOrEqual(1);
    expect(offre.composants.every((nom) => nom.length > 0)).toBe(true);
  });

  it('après HOSPITALISATION+ sur APRIL, le HSC dans composants reflète le nouveau niveau', () => {
    const { adaptateur } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APRIL');
    const apres = adaptateur.appliquerAjustement(base, {
      posteId: 'HOSPITALISATION',
      sens: '+',
    })!;
    expect(apres.composants).toContain(
      'Module Hospitalisation / Soins Courants - Niveau 2',
    );
    expect(apres.composants).not.toContain(
      'Module Hospitalisation / Soins Courants - Niveau 1',
    );
  });

  it('après DENTAIRE+ sur APICIL (palier commun), le BASE Équilibre dans composants suit le palier', () => {
    const { adaptateur } = construireAdaptateur();
    const base = adaptateur.configurationDeBase('APICIL');
    const apres = adaptateur.appliquerAjustement(base, {
      posteId: 'DENTAIRE',
      sens: '+',
    })!;
    expect(apres.composants).toContain('APICIL Équilibre 2');
    expect(apres.composants).not.toContain('APICIL Équilibre 1');
  });
});

describe('CatalogueComparateurStore — projection des postes', () => {
  it('APRIL base expose des PosteGarantie groupés par famille de soins', () => {
    const { adaptateur, seedApril } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApril.baseOffreId)!;
    const familles = new Set(offre.postes.map((p) => p.famille));
    // La base N1 n'exerce pas toutes les familles (ex : CHAMBRE_PARTICULIERE
    // est "non couvert" à N1, donc pas de garantie → pas de poste
    // HOSPITALISATION). On valide qu'au moins DENTAIRE et OPTIQUE sont là —
    // toujours présents sur la base APRIL.
    expect(familles).toContain('DENTAIRE');
    expect(familles).toContain('OPTIQUE');
    expect(familles.size).toBeGreaterThanOrEqual(2);
  });

  it('chaque poste a au moins une garantie', () => {
    const { adaptateur, seedApril } = construireAdaptateur();
    const offre = adaptateur.chargerOffre(seedApril.baseOffreId)!;
    for (const poste of offre.postes) {
      expect(poste.garanties.length).toBeGreaterThan(0);
    }
  });
});
