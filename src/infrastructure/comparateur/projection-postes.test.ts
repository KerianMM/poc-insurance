import { describe, expect, it } from 'vitest';
import type { Besoin, Composant, Garantie, Offre } from '../storage/offre.ts';
import type { FamilleAffichageComparateur } from '../storage/famille-affichage-comparateur.ts';
import type { FamilleSoins } from '../../domain/comparateur/famille-soins.ts';
import { projeterPostes, traduireFamilleAffichage } from './projection-postes.ts';

const besoinDepassements: Besoin = {
  id: 'b-depass',
  nom: "Dépassements d'honoraires",
  categorie: 'Médecine courante',
};

const besoinGrandAppareillage: Besoin = {
  id: 'b-grand-app',
  nom: 'Grand appareillage',
  categorie: 'Appareillage',
};

const besoinMaternite: Besoin = {
  id: 'b-maternite',
  nom: 'Maternité',
  categorie: 'Parentalité',
};

const besoinChambre: Besoin = {
  id: 'b-chambre',
  nom: 'Chambre particulière',
  categorie: 'Hospitalisation',
};

function garantie(
  id: string,
  partial: Partial<Garantie> = {},
): Garantie {
  return {
    id,
    unite: '%',
    montant: '100',
    perimetre: partial.perimetre ?? '',
    contraintes: partial.contraintes ?? [],
    besoin: partial.besoin,
    familleAffichageComparateur: partial.familleAffichageComparateur,
  };
}

function offreAvecGaranties(garanties: readonly Garantie[]): Offre {
  const composant: Composant = {
    id: 'c1',
    nom: 'Composant',
    type: 'BASE',
    garanties: [...garanties],
    caracteristiques: [],
  };
  return {
    id: 'o1',
    nom: 'Offre',
    assureur: 'APRIL',
    composants: [composant],
    caracteristiques: [],
  };
}

describe('projeterPostes — sans familleAffichageComparateur', () => {
  it("garantie sans besoin tombe dans un PosteGarantie SOCLE", () => {
    const offre = offreAvecGaranties([
      garantie('g1', { perimetre: 'Médicaments vignette blanche' }),
    ]);
    const postes = projeterPostes(offre);
    expect(postes).toHaveLength(1);
    expect(postes[0]!.famille).toBe('SOCLE');
    expect(postes[0]!.id).toBe('SOCLE');
  });

  it("garantie avec besoin 'Hospitalisation' → famille HOSPITALISATION", () => {
    const offre = offreAvecGaranties([
      garantie('g1', { besoin: besoinChambre, perimetre: 'chambre' }),
    ]);
    const postes = projeterPostes(offre);
    expect(postes).toHaveLength(1);
    expect(postes[0]!.famille).toBe('HOSPITALISATION');
  });

  it("garantie besoin DEPASSEMENTS_HONORAIRES → famille SOINS_COURANTS (via catégorie)", () => {
    const offre = offreAvecGaranties([
      garantie('g1', { besoin: besoinDepassements }),
    ]);
    const postes = projeterPostes(offre);
    expect(postes).toHaveLength(1);
    expect(postes[0]!.famille).toBe('SOINS_COURANTS');
  });

  it("garantie besoin GRAND_APPAREILLAGE catégorie 'Appareillage' → famille EQUIPEMENTS_MEDICAUX", () => {
    const offre = offreAvecGaranties([
      garantie('g1', { besoin: besoinGrandAppareillage }),
    ]);
    const postes = projeterPostes(offre);
    expect(postes).toHaveLength(1);
    expect(postes[0]!.famille).toBe('EQUIPEMENTS_MEDICAUX');
  });
});

describe('projeterPostes — override par familleAffichageComparateur', () => {
  it("garantie sans besoin + familleAffichageComparateur HOSPITALISATION → poste HOSPITALISATION séparé du SOCLE", () => {
    const offre = offreAvecGaranties([
      garantie('g1', {
        perimetre: 'Forfait journalier hospitalier',
        familleAffichageComparateur: 'HOSPITALISATION',
      }),
      garantie('g2', { perimetre: 'Transport SS' }),
    ]);
    const postes = projeterPostes(offre);
    const familles = new Set(postes.map((p) => p.famille));
    expect(familles).toContain('HOSPITALISATION');
    expect(familles).toContain('SOCLE');
  });

  it("les garanties orphelines d'une même famille d'affichage sont regroupées dans un poste unique", () => {
    const offre = offreAvecGaranties([
      garantie('g1', {
        perimetre: 'Forfait journalier hospitalier',
        familleAffichageComparateur: 'HOSPITALISATION',
      }),
      garantie('g2', {
        perimetre: 'Frais de séjour en établissement conventionné',
        familleAffichageComparateur: 'HOSPITALISATION',
      }),
    ]);
    const postes = projeterPostes(offre).filter((p) => p.famille === 'HOSPITALISATION');
    expect(postes).toHaveLength(1);
    expect(postes[0]!.garanties).toHaveLength(2);
  });

  it("familleAffichageComparateur prime sur la catégorie du besoin", () => {
    const offre = offreAvecGaranties([
      garantie('g1', {
        besoin: besoinDepassements,
        familleAffichageComparateur: 'HOSPITALISATION',
        perimetre: 'Honoraires chirurgicaux en hospitalisation',
      }),
    ]);
    const postes = projeterPostes(offre);
    expect(postes).toHaveLength(1);
    expect(postes[0]!.famille).toBe('HOSPITALISATION');
  });
});

describe('projeterPostes — grouping (famille, besoin)', () => {
  it("un même besoin dont les garanties ont des familles différentes produit plusieurs PosteGarantie", () => {
    const offre = offreAvecGaranties([
      garantie('g1', {
        besoin: besoinDepassements,
        perimetre: "Consultations ville",
      }),
      garantie('g2', {
        besoin: besoinDepassements,
        familleAffichageComparateur: 'HOSPITALISATION',
        perimetre: "Honoraires chirurgicaux en hospitalisation",
      }),
    ]);
    const postes = projeterPostes(offre);
    const parFamille = new Map(postes.map((p) => [p.famille, p]));
    expect(parFamille.has('SOINS_COURANTS')).toBe(true);
    expect(parFamille.has('HOSPITALISATION')).toBe(true);
    expect(parFamille.get('SOINS_COURANTS')!.garanties).toHaveLength(1);
    expect(parFamille.get('HOSPITALISATION')!.garanties).toHaveLength(1);
  });

  it("deux postes produits pour un même besoin portent le même libellé (nom du besoin)", () => {
    const offre = offreAvecGaranties([
      garantie('g1', { besoin: besoinDepassements, perimetre: 'ville' }),
      garantie('g2', {
        besoin: besoinDepassements,
        familleAffichageComparateur: 'HOSPITALISATION',
        perimetre: 'hospi',
      }),
    ]);
    const postes = projeterPostes(offre);
    expect(postes.every((p) => p.libelle === besoinDepassements.nom)).toBe(true);
  });

  it("garanties de même besoin et même famille sont bien regroupées", () => {
    const offre = offreAvecGaranties([
      garantie('g1', { besoin: besoinDepassements, perimetre: 'DPTAM' }),
      garantie('g2', { besoin: besoinDepassements, perimetre: 'non DPTAM' }),
    ]);
    const postes = projeterPostes(offre);
    expect(postes).toHaveLength(1);
    expect(postes[0]!.garanties).toHaveLength(2);
  });
});

describe('projeterPostes — famille EQUIPEMENTS_MEDICAUX', () => {
  it("garantie sans besoin + familleAffichageComparateur EQUIPEMENTS_MEDICAUX → poste EQUIPEMENTS_MEDICAUX", () => {
    const offre = offreAvecGaranties([
      garantie('g1', {
        perimetre: 'Petit appareillage',
        familleAffichageComparateur: 'EQUIPEMENTS_MEDICAUX',
      }),
    ]);
    const postes = projeterPostes(offre);
    expect(postes.some((p) => p.famille === 'EQUIPEMENTS_MEDICAUX')).toBe(true);
  });
});

describe('projeterPostes — cas MATERNITE conservés en SITUATIONS_PARTICULIERES', () => {
  it("garantie besoin MATERNITE reste dans SITUATIONS_PARTICULIERES", () => {
    const offre = offreAvecGaranties([
      garantie('g1', {
        besoin: besoinMaternite,
        perimetre: 'Forfait naissance',
      }),
    ]);
    const postes = projeterPostes(offre);
    expect(postes).toHaveLength(1);
    expect(postes[0]!.famille).toBe('SITUATIONS_PARTICULIERES');
  });
});

describe('traduireFamilleAffichage — bijection entre les deux enums', () => {
  it.each<[FamilleAffichageComparateur, FamilleSoins]>([
    ['DENTAIRE', 'DENTAIRE'],
    ['OPTIQUE', 'OPTIQUE'],
    ['HOSPITALISATION', 'HOSPITALISATION'],
    ['SOINS_COURANTS', 'SOINS_COURANTS'],
    ['MEDECINES_DOUCES', 'MEDECINES_DOUCES'],
    ['AUDITION', 'AUDITION'],
    ['SITUATIONS_PARTICULIERES', 'SITUATIONS_PARTICULIERES'],
    ['EQUIPEMENTS_MEDICAUX', 'EQUIPEMENTS_MEDICAUX'],
    ['SOCLE', 'SOCLE'],
  ])("'%s' (storage) → '%s' (domain)", (storage, domaine) => {
    expect(traduireFamilleAffichage(storage)).toBe(domaine);
  });
});

describe('projeterPostes — mapping des catégories de Besoin (fallback)', () => {
  function cas(categorie: string): FamilleSoins {
    const b: Besoin = { id: `b-${categorie}`, nom: `besoin ${categorie}`, categorie };
    const offre = offreAvecGaranties([garantie('g1', { besoin: b })]);
    return projeterPostes(offre)[0]!.famille;
  }

  it.each<[string, FamilleSoins]>([
    ['Dentaire', 'DENTAIRE'],
    ['Optique', 'OPTIQUE'],
    ['Hospitalisation', 'HOSPITALISATION'],
    ['Médecine courante', 'SOINS_COURANTS'],
    ['Bien-être', 'MEDECINES_DOUCES'],
    ['Audition', 'AUDITION'],
    ['Appareillage', 'EQUIPEMENTS_MEDICAUX'],
    ['Cure', 'SITUATIONS_PARTICULIERES'],
    ['Parentalité', 'SITUATIONS_PARTICULIERES'],
    ['Situation', 'SITUATIONS_PARTICULIERES'],
  ])("catégorie '%s' → famille '%s'", (categorie, attendue) => {
    expect(cas(categorie)).toBe(attendue);
  });

  it("catégorie inconnue → SOCLE", () => {
    expect(cas('Quelque chose inconnu')).toBe('SOCLE');
  });
});
