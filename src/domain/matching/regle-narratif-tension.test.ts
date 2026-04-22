import { describe, expect, it } from 'vitest';
import type { BesoinId } from './besoin';
import type { CaracteristiqueStructurelle } from './caracteristique-structurelle';
import type { EtatCouverture } from './etat-couverture';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Garantie, Offre } from './offre';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import { RegleNarratifTension } from './regle-narratif-tension';

const ANGLES_A = {
  IMMEDIATETE: 'A-imme',
  LISIBILITE: 'A-lisi',
  EVOLUTIVITE: 'A-evol',
};
const ANGLES_B = {
  IMMEDIATETE: 'B-imme',
  LISIBILITE: 'B-lisi',
  EVOLUTIVITE: 'B-evol',
};

const C_IMME: CaracteristiqueStructurelle = {
  axe: 'IMMEDIATETE',
  cle: 'pas_de_carence',
  valeur: 'oui',
};
const C_EVOL: CaracteristiqueStructurelle = {
  axe: 'EVOLUTIVITE',
  cle: 'modulable',
  valeur: 'oui',
};

function offre(
  id: string,
  angles: Offre['anglesParAxe'],
  caracteristiques: readonly CaracteristiqueStructurelle[] = [],
  garanties: readonly Garantie[] = [],
): Offre {
  return {
    id,
    nom: id,
    assureur: 'TEST',
    composants: [{ nom: 'BASE', type: 'BASE', garanties }],
    caracteristiques,
    anglesParAxe: angles,
  };
}

function evaluation(
  besoinId: BesoinId,
  etat: EtatCouverture,
  veto: boolean = false,
): EvaluationBesoin {
  return { besoinId, etat, detail: '', subtilite: '', veto };
}

function offreRecommandee(
  offreArg: Offre,
  rang: 1 | 2,
  evaluations: readonly EvaluationBesoin[] = [],
): OffreRecommandee {
  return {
    offre: offreArg,
    rang,
    evaluations,
    angle: '',
    pointsForts: [],
    friction: '',
    socle: '',
  };
}

function reco(offres: readonly OffreRecommandee[]): Recommandation {
  return { scenario: 'TENSION', offres };
}

const PONDERATIONS_TENSION: Ponderations = {
  immediatete: 3,
  lisibilite: 0,
  evolutivite: 2,
};

describe('RegleNarratifTension', () => {
  const regle = new RegleNarratifTension();

  it('scenario === TENSION', () => {
    expect(regle.scenario).toBe('TENSION');
  });

  it('préserve scenario, offre, rang, evaluations', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const evA = [evaluation('OPTIQUE', 'ADEQUAT')];
    const r = reco([offreRecommandee(oA, 1, evA), offreRecommandee(oB, 2)]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.scenario).toBe('TENSION');
    expect(enrichie.offres[0].offre).toBe(oA);
    expect(enrichie.offres[0].rang).toBe(1);
    expect(enrichie.offres[0].evaluations).toBe(evA);
  });

  it('ne mute pas la recommandation', () => {
    const r = reco([
      offreRecommandee(offre('A', ANGLES_A, [C_IMME]), 1),
      offreRecommandee(offre('B', ANGLES_B, [C_EVOL]), 2),
    ]);
    const snapshot = JSON.stringify(r);
    regle.enrichir(r, PONDERATIONS_TENSION);
    expect(JSON.stringify(r)).toBe(snapshot);
  });
});

describe('RegleNarratifTension — angle', () => {
  const regle = new RegleNarratifTension();

  it("chaque offre prend l'angle de SON axe dominant (pas de l'utilisateur)", () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([offreRecommandee(oA, 1), offreRecommandee(oB, 2)]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].angle).toBe('A-imme');
    expect(enrichie.offres[1].angle).toBe('B-evol');
  });
});

describe('RegleNarratifTension — pointsForts', () => {
  const regle = new RegleNarratifTension();

  it("liste les besoinId où cette offre est strictement meilleure que l'autre", () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [evaluation('OPTIQUE', 'ADEQUAT')]),
      offreRecommandee(oB, 2, [evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].pointsForts).toEqual(['OPTIQUE']);
    expect(enrichie.offres[1].pointsForts).toEqual([]);
  });

  it('exclut les besoins où les offres convergent', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [evaluation('OPTIQUE', 'ADEQUAT')]),
      offreRecommandee(oB, 2, [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].pointsForts).toEqual([]);
  });

  it('ignore les évaluations en veto', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [evaluation('PROTHESE_DENTAIRE', 'ADEQUAT', true)]),
      offreRecommandee(oB, 2, [evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].pointsForts).toEqual([]);
  });

  it("ignore un besoin absent de l'autre offre", () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'ADEQUAT'),
      ]),
      offreRecommandee(oB, 2, [evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].pointsForts).toEqual(['LENTILLES']);
  });

  it('cap à 3 éléments maximum', () => {
    const besoinsA = [
      evaluation('OPTIQUE', 'ADEQUAT'),
      evaluation('LENTILLES', 'ADEQUAT'),
      evaluation('IMPLANT_DENTAIRE', 'ADEQUAT'),
      evaluation('ORTHODONTIE', 'ADEQUAT'),
      evaluation('AUDITION_CLASSE_II', 'ADEQUAT'),
    ];
    const besoinsB = besoinsA.map((e) => evaluation(e.besoinId, 'PARTIELLEMENT_COUVERT'));
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, besoinsA),
      offreRecommandee(oB, 2, besoinsB),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].pointsForts).toHaveLength(3);
  });

  it('trie par écart décroissant', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [
        evaluation('LENTILLES', 'ADEQUAT'),
        evaluation('OPTIQUE', 'ADEQUAT'),
      ]),
      offreRecommandee(oB, 2, [
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
        evaluation('OPTIQUE', 'MAL_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].pointsForts).toEqual(['OPTIQUE', 'LENTILLES']);
  });
});

describe('RegleNarratifTension — friction', () => {
  const regle = new RegleNarratifTension();

  it('friction = pire état non-veto', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
      ]),
      offreRecommandee(oB, 2, [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].friction).toBe('LENTILLES');
    expect(enrichie.offres[1].friction).toBe('');
  });

  it('priorité MAL_COUVERT > SUR_COUVERT > PARTIELLEMENT', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [
        evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT'),
        evaluation('LENTILLES', 'SUR_COUVERT'),
        evaluation('IMPLANT_DENTAIRE', 'MAL_COUVERT'),
      ]),
      offreRecommandee(oB, 2, []),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].friction).toBe('IMPLANT_DENTAIRE');
  });

  it('ignore les évaluations en veto', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [
        evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT'),
        evaluation('MATERNITE', 'MAL_COUVERT', true),
      ]),
      offreRecommandee(oB, 2, []),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].friction).toBe('OPTIQUE');
  });

  it('garde le pire rencontré quand une évaluation suivante est moins sévère', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [
        evaluation('OPTIQUE', 'MAL_COUVERT'),
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
      ]),
      offreRecommandee(oB, 2, []),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].friction).toBe('OPTIQUE');
  });
});

describe('RegleNarratifTension — socle', () => {
  const regle = new RegleNarratifTension();

  it('liste les besoinId convergents entre les 2 offres', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
      ]),
      offreRecommandee(oB, 2, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'ADEQUAT'),
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].socle).toBe('OPTIQUE');
  });

  it('mentionne "garanties socle" si garanties sans besoinId', () => {
    const garantieSocle: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: 'Pharma',
      subtilite: '',
    };
    const oA = offre('A', ANGLES_A, [C_IMME], [garantieSocle]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([offreRecommandee(oA, 1), offreRecommandee(oB, 2)]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].socle).toContain('garanties socle');
    expect(enrichie.offres[1].socle).not.toContain('garanties socle');
  });

  it("ignore un besoin absent de l'autre offre (pas de convergence faussée)", () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'ADEQUAT'),
      ]),
      offreRecommandee(oB, 2, [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].socle).toBe('OPTIQUE');
  });

  it('ne converge pas si les subtilités diffèrent (même état)', () => {
    const oA = offre('A', ANGLES_A, [C_IMME]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [
        { besoinId: 'OPTIQUE', etat: 'ADEQUAT', detail: '', subtilite: 'A-sub', veto: false },
      ]),
      offreRecommandee(oB, 2, [
        { besoinId: 'OPTIQUE', etat: 'ADEQUAT', detail: '', subtilite: 'B-sub', veto: false },
      ]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].socle).toBe('');
  });

  it('socle = "garanties socle" seul (sans préfixe) si pas de convergence mais garanties socle', () => {
    const garantieSocle: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: 'Pharma',
      subtilite: '',
    };
    const oA = offre('A', ANGLES_A, [C_IMME], [garantieSocle]);
    const oB = offre('B', ANGLES_B, [C_EVOL]);
    const r = reco([
      offreRecommandee(oA, 1, [evaluation('OPTIQUE', 'ADEQUAT')]),
      offreRecommandee(oB, 2, [evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT')]),
    ]);
    const enrichie = regle.enrichir(r, PONDERATIONS_TENSION);
    expect(enrichie.offres[0].socle).toBe('garanties socle');
  });
});
