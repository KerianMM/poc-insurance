import { describe, expect, it } from 'vitest';
import type { Ajustement } from './ajustement';
import type { CatalogueComparateur } from './catalogue-comparateur';
import type { CurseurPoste, Curseurs } from './curseurs';
import type { FamilleSoins } from './famille-soins';
import type { Gamme } from './gamme';
import type { OffreComparee } from './offre-comparee';
import type { PosteGarantie } from './garantie';
import {
  appliquerAjustement,
  ouvrirComparaison,
  reinitialiserColonne,
} from './comparaison-service';

// ────────────────────────────────────────────────────────────────────
// Fabriques d'exemples — formes minimales, juste de quoi faire parler
// les invariants du contrat. Les valeurs concrètes (montants, libellés
// de postes, valeurs de niveauMax) n'importent pas ici : elles sont du
// ressort de l'adaptateur de gamme côté infra.
// ────────────────────────────────────────────────────────────────────

const ORDRE_FAMILLES_DEFAUT: readonly FamilleSoins[] = [
  'DENTAIRE',
  'OPTIQUE',
  'HOSPITALISATION',
  'SOINS_COURANTS',
  'MEDECINES_DOUCES',
  'AUDITION',
  'EQUIPEMENTS_MEDICAUX',
  'SITUATIONS_PARTICULIERES',
  'SOCLE',
];

function poste(id: string, famille: FamilleSoins = 'DENTAIRE'): PosteGarantie {
  return {
    id,
    libelle: id,
    famille,
    garanties: [
      { libelle: id, unite: '%', montant: '100', perimetre: '', contraintes: [] },
    ],
  };
}

interface OptionsCurseur {
  readonly posteId: string;
  readonly niveauCourant?: number;
  readonly niveauMax?: number;
  readonly sensDisponibles?: readonly ('+' | '-')[];
}

function curseurs(options: readonly OptionsCurseur[]): Curseurs {
  return {
    postes: options.map(
      (o): CurseurPoste => ({
        posteId: o.posteId,
        libelle: o.posteId,
        niveauCourant: o.niveauCourant ?? 0,
        niveauMax: o.niveauMax ?? 5,
        sensDisponibles: o.sensDisponibles ?? ['+', '-'],
      }),
    ),
  };
}

function offre(
  id: string,
  gamme: Gamme,
  config: string,
  curseurs_: Curseurs,
  postes: readonly PosteGarantie[] = [poste('prothese', 'DENTAIRE')],
): OffreComparee {
  return {
    id,
    gamme,
    libelleGamme: gamme === 'APRIL' ? 'APRIL Flexi Santé' : 'APICIL Équilibre',
    libelleConfiguration: config,
    postes,
    curseurs: curseurs_,
  };
}

// Fabriques canoniques réutilisées dans les tests
const APRIL_RECO = offre(
  'april-reco',
  'APRIL',
  'ajustée',
  curseurs([
    { posteId: 'DENTAIRE' },
    { posteId: 'OPTIQUE' },
    { posteId: 'HOSPITALISATION' },
  ]),
);
const APRIL_BASE = offre(
  'april-base',
  'APRIL',
  'base',
  curseurs([
    { posteId: 'DENTAIRE' },
    { posteId: 'OPTIQUE' },
    { posteId: 'HOSPITALISATION' },
  ]),
);
const APRIL_APRES_OPTIQUE_PLUS = offre(
  'april-apres-optique-plus',
  'APRIL',
  'ajustée',
  curseurs([
    { posteId: 'DENTAIRE' },
    { posteId: 'OPTIQUE', niveauCourant: 1 },
    { posteId: 'HOSPITALISATION' },
  ]),
);

const APICIL_BASE = offre(
  'apicil-base',
  'APICIL',
  'base',
  curseurs([
    { posteId: 'DENTAIRE' },
    { posteId: 'OPTIQUE' },
    { posteId: 'HOSPITALISATION' },
  ]),
);
const APICIL_APRES_DENTAIRE_PLUS = offre(
  'apicil-apres-dentaire-plus',
  'APICIL',
  'ajustée',
  curseurs([
    { posteId: 'DENTAIRE', niveauCourant: 1 },
    { posteId: 'OPTIQUE' },
    { posteId: 'HOSPITALISATION' },
  ]),
);

// ────────────────────────────────────────────────────────────────────
// Fake `CatalogueComparateur` — table de lookup + règle d'ajustement
// injectée par le test.
// ────────────────────────────────────────────────────────────────────

interface CatalogueFakeOptions {
  offres?: readonly OffreComparee[];
  base?: Partial<Record<Gamme, OffreComparee>>;
  ajuster?: (offre: OffreComparee, ajustement: Ajustement) => OffreComparee | null;
}

function catalogueFake(opts: CatalogueFakeOptions = {}): CatalogueComparateur {
  const parId = new Map((opts.offres ?? []).map((o) => [o.id, o]));
  return {
    chargerOffre(offreId) {
      return parId.get(offreId) ?? null;
    },
    configurationDeBase(gamme) {
      const b = opts.base?.[gamme];
      if (!b) throw new Error(`pas de base fake pour la gamme ${gamme}`);
      return b;
    },
    appliquerAjustement(offre, ajustement) {
      return opts.ajuster ? opts.ajuster(offre, ajustement) : null;
    },
  };
}

// ────────────────────────────────────────────────────────────────────
// ouvrirComparaison
// ────────────────────────────────────────────────────────────────────

describe('ouvrirComparaison — structure initiale', () => {
  it("reco APRIL → colonne gauche APRIL, colonne droite APICIL (base)", () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
    });
    const c = ouvrirComparaison(APRIL_RECO.id, catalogue);
    expect(c.colonneGauche.offreReference.gamme).toBe('APRIL');
    expect(c.colonneDroite.offreReference.gamme).toBe('APICIL');
  });

  it("reco APICIL → colonne gauche APICIL, colonne droite APRIL (base)", () => {
    const APICIL_RECO = offre(
      'apicil-reco',
      'APICIL',
      'ajustée',
      curseurs([{ posteId: 'DENTAIRE' }]),
    );
    const catalogue = catalogueFake({
      offres: [APICIL_RECO],
      base: { APRIL: APRIL_BASE },
    });
    const c = ouvrirComparaison(APICIL_RECO.id, catalogue);
    expect(c.colonneGauche.offreReference.gamme).toBe('APICIL');
    expect(c.colonneDroite.offreReference.gamme).toBe('APRIL');
  });

  it('gauche = offre recommandée exacte (référence = courante)', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
    });
    const c = ouvrirComparaison(APRIL_RECO.id, catalogue);
    expect(c.colonneGauche.offreReference).toBe(APRIL_RECO);
    expect(c.colonneGauche.offreCourante).toBe(APRIL_RECO);
  });

  it('droite = configuration de base de l\'autre gamme (référence = courante)', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
    });
    const c = ouvrirComparaison(APRIL_RECO.id, catalogue);
    expect(c.colonneDroite.offreReference).toBe(APICIL_BASE);
    expect(c.colonneDroite.offreCourante).toBe(APICIL_BASE);
  });

  it('estModifiee = false sur les deux colonnes à l\'ouverture', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
    });
    const c = ouvrirComparaison(APRIL_RECO.id, catalogue);
    expect(c.colonneGauche.estModifiee).toBe(false);
    expect(c.colonneDroite.estModifiee).toBe(false);
  });

  it('gammeRecommandation aligné avec la colonne gauche', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
    });
    const c = ouvrirComparaison(APRIL_RECO.id, catalogue);
    expect(c.gammeRecommandation).toBe(c.colonneGauche.offreReference.gamme);
  });

  it('ordreFamilles non vide et stable', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
    });
    const c = ouvrirComparaison(APRIL_RECO.id, catalogue);
    expect(c.ordreFamilles.length).toBeGreaterThan(0);
    expect(c.ordreFamilles).toEqual(ORDRE_FAMILLES_DEFAUT);
  });

  it('lève si l\'offre recommandée est inconnue du catalogue', () => {
    const catalogue = catalogueFake({
      offres: [],
      base: { APICIL: APICIL_BASE, APRIL: APRIL_BASE },
    });
    expect(() => ouvrirComparaison('inconnue', catalogue)).toThrow(
      /inconnue|introuvable|catalogue/i,
    );
  });

  it('les deux colonnes couvrent les deux gammes du catalogue', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
    });
    const c = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const gammes = new Set([
      c.colonneGauche.offreReference.gamme,
      c.colonneDroite.offreReference.gamme,
    ]);
    expect(gammes).toEqual(new Set(['APRIL', 'APICIL']));
  });
});

// ────────────────────────────────────────────────────────────────────
// appliquerAjustement
// ────────────────────────────────────────────────────────────────────

describe('appliquerAjustement — effet sur la colonne visée', () => {
  it('ajustement sur la gamme gauche (APRIL) → offreCourante gauche change', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: (o, a) =>
        a.posteId === 'OPTIQUE' && a.sens === '+' && o.gamme === 'APRIL'
          ? APRIL_APRES_OPTIQUE_PLUS
          : null,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const apres = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '+' },
      catalogue,
    );
    expect(apres.colonneGauche.offreCourante).toBe(APRIL_APRES_OPTIQUE_PLUS);
  });

  it("l'offreReference ne change jamais sur ajustement", () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => APRIL_APRES_OPTIQUE_PLUS,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const apres = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '+' },
      catalogue,
    );
    expect(apres.colonneGauche.offreReference).toBe(APRIL_RECO);
  });

  it('estModifiee passe à true après un ajustement appliqué', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => APRIL_APRES_OPTIQUE_PLUS,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const apres = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '+' },
      catalogue,
    );
    expect(apres.colonneGauche.estModifiee).toBe(true);
  });

  it('ajustement sur la gamme droite (APICIL) → offreCourante droite change', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: (o, a) =>
        a.posteId === 'DENTAIRE' && a.sens === '+' && o.gamme === 'APICIL'
          ? APICIL_APRES_DENTAIRE_PLUS
          : null,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const apres = appliquerAjustement(
      initial,
      'APICIL',
      { posteId: 'DENTAIRE', sens: '+' },
      catalogue,
    );
    expect(apres.colonneDroite.offreCourante).toBe(APICIL_APRES_DENTAIRE_PLUS);
    expect(apres.colonneDroite.estModifiee).toBe(true);
  });

  it('ajustement `−` sur la gamme visée → passé au port inchangé', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: (o, a) =>
        a.sens === '-' && o.gamme === 'APRIL' ? APRIL_BASE : null,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const apres = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '-' },
      catalogue,
    );
    expect(apres.colonneGauche.offreCourante).toBe(APRIL_BASE);
  });
});

describe('appliquerAjustement — isolation des colonnes', () => {
  it("ajustement sur APRIL n'affecte pas la colonne APICIL", () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => APRIL_APRES_OPTIQUE_PLUS,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const apres = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '+' },
      catalogue,
    );
    expect(apres.colonneDroite).toBe(initial.colonneDroite);
  });

  it("ajustement sur APICIL n'affecte pas la colonne APRIL", () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => APICIL_APRES_DENTAIRE_PLUS,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const apres = appliquerAjustement(
      initial,
      'APICIL',
      { posteId: 'DENTAIRE', sens: '+' },
      catalogue,
    );
    expect(apres.colonneGauche).toBe(initial.colonneGauche);
  });
});

describe('appliquerAjustement — retour à la référence', () => {
  it("ajustement dont la cible rejoint l'offre de référence → estModifiee = false", () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: (o) =>
        o.id === APRIL_RECO.id ? APRIL_APRES_OPTIQUE_PLUS : APRIL_RECO,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const ajoute = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '+' },
      catalogue,
    );
    expect(ajoute.colonneGauche.estModifiee).toBe(true);
    const retire = appliquerAjustement(
      ajoute,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '-' },
      catalogue,
    );
    expect(retire.colonneGauche.offreCourante).toBe(APRIL_RECO);
    expect(retire.colonneGauche.estModifiee).toBe(false);
  });
});

describe('appliquerAjustement — refus du port', () => {
  it('ajustement refusé (port → null) → Comparaison identique', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => null,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const apres = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '+' },
      catalogue,
    );
    expect(apres).toBe(initial);
  });

  it('ajustement refusé ne lève pas', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => null,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    expect(() =>
      appliquerAjustement(
        initial,
        'APRIL',
        { posteId: 'INCONNU', sens: '+' },
        catalogue,
      ),
    ).not.toThrow();
  });
});

// ────────────────────────────────────────────────────────────────────
// reinitialiserColonne
// ────────────────────────────────────────────────────────────────────

describe('reinitialiserColonne', () => {
  it('colonne gauche ajustée → reset ramène offreCourante = offreReference', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => APRIL_APRES_OPTIQUE_PLUS,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const modifiee = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '+' },
      catalogue,
    );
    const reset = reinitialiserColonne(modifiee, 'APRIL');
    expect(reset.colonneGauche.offreCourante).toBe(reset.colonneGauche.offreReference);
    expect(reset.colonneGauche.estModifiee).toBe(false);
  });

  it("reset d'une colonne non modifiée → Comparaison inchangée par valeur", () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const reset = reinitialiserColonne(initial, 'APRIL');
    expect(reset.colonneGauche.offreCourante).toBe(initial.colonneGauche.offreCourante);
    expect(reset.colonneGauche.estModifiee).toBe(false);
  });

  it("reset sur APRIL n'affecte pas la colonne APICIL", () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => APRIL_APRES_OPTIQUE_PLUS,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const modifiee = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '+' },
      catalogue,
    );
    const reset = reinitialiserColonne(modifiee, 'APRIL');
    expect(reset.colonneDroite).toBe(modifiee.colonneDroite);
  });

  it('reset sur la gamme droite (base) ramène à la configuration de base', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => APICIL_APRES_DENTAIRE_PLUS,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const modifiee = appliquerAjustement(
      initial,
      'APICIL',
      { posteId: 'DENTAIRE', sens: '+' },
      catalogue,
    );
    const reset = reinitialiserColonne(modifiee, 'APICIL');
    expect(reset.colonneDroite.offreCourante).toBe(APICIL_BASE);
    expect(reset.colonneDroite.estModifiee).toBe(false);
  });

  it('reset sur gamme gauche préserve la référence gauche', () => {
    const catalogue = catalogueFake({
      offres: [APRIL_RECO],
      base: { APICIL: APICIL_BASE },
      ajuster: () => APRIL_APRES_OPTIQUE_PLUS,
    });
    const initial = ouvrirComparaison(APRIL_RECO.id, catalogue);
    const modifiee = appliquerAjustement(
      initial,
      'APRIL',
      { posteId: 'OPTIQUE', sens: '+' },
      catalogue,
    );
    const reset = reinitialiserColonne(modifiee, 'APRIL');
    expect(reset.colonneGauche.offreReference).toBe(APRIL_RECO);
  });
});
