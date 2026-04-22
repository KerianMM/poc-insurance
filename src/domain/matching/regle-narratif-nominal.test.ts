import { describe, expect, it } from 'vitest';
import type { BesoinId } from './besoin';
import type { EtatCouverture } from './etat-couverture';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Garantie, Offre } from './offre';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import { RegleNarratifNominal } from './regle-narratif-nominal';

const ANGLES_VIDES = { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } as const;

function offre(
  id: string,
  anglesParAxe: Offre['anglesParAxe'] = ANGLES_VIDES,
  garanties: readonly Garantie[] = [],
): Offre {
  return {
    id,
    nom: id,
    assureur: 'TEST',
    composants: [{ nom: 'BASE', type: 'BASE', garanties }],
    caracteristiques: [],
    anglesParAxe,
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

function recommandation(
  offresReco: readonly OffreRecommandee[],
): Recommandation {
  return { scenario: 'NOMINAL', offres: offresReco };
}

const PONDERATIONS_IMME: Ponderations = {
  immediatete: 5,
  lisibilite: 0,
  evolutivite: 0,
};

describe('RegleNarratifNominal', () => {
  const regle = new RegleNarratifNominal();

  it('scenario === NOMINAL', () => {
    expect(regle.scenario).toBe('NOMINAL');
  });

  it('préserve le scenario de la recommandation', () => {
    const reco = recommandation([offreRecommandee(offre('A'), 1)]);
    expect(regle.enrichir(reco, PONDERATIONS_IMME).scenario).toBe('NOMINAL');
  });

  it('préserve offre, rang, evaluations sur chaque OffreRecommandee', () => {
    const oA = offre('A');
    const evalA = [evaluation('OPTIQUE', 'ADEQUAT')];
    const reco = recommandation([offreRecommandee(oA, 1, evalA)]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].offre).toBe(oA);
    expect(enrichie.offres[0].rang).toBe(1);
    expect(enrichie.offres[0].evaluations).toBe(evalA);
  });

  it('ne mute pas la recommandation reçue', () => {
    const reco = recommandation([offreRecommandee(offre('A'), 1)]);
    const snapshot = JSON.stringify(reco);
    regle.enrichir(reco, PONDERATIONS_IMME);
    expect(JSON.stringify(reco)).toBe(snapshot);
  });
});

describe('RegleNarratifNominal — angle', () => {
  const regle = new RegleNarratifNominal();

  it("choisit l'angle de l'axe le plus pondéré (IMMEDIATETE)", () => {
    const angles = { IMMEDIATETE: 'a-imme', LISIBILITE: 'a-lisi', EVOLUTIVITE: 'a-evol' };
    const reco = recommandation([offreRecommandee(offre('A', angles), 1)]);
    const enrichie = regle.enrichir(reco, { immediatete: 5, lisibilite: 0, evolutivite: 0 });
    expect(enrichie.offres[0].angle).toBe('a-imme');
  });

  it("choisit l'angle LISIBILITE si dominant", () => {
    const angles = { IMMEDIATETE: 'a-imme', LISIBILITE: 'a-lisi', EVOLUTIVITE: 'a-evol' };
    const reco = recommandation([offreRecommandee(offre('A', angles), 1)]);
    const enrichie = regle.enrichir(reco, { immediatete: 0, lisibilite: 5, evolutivite: 0 });
    expect(enrichie.offres[0].angle).toBe('a-lisi');
  });

  it("choisit l'angle EVOLUTIVITE si dominant", () => {
    const angles = { IMMEDIATETE: 'a-imme', LISIBILITE: 'a-lisi', EVOLUTIVITE: 'a-evol' };
    const reco = recommandation([offreRecommandee(offre('A', angles), 1)]);
    const enrichie = regle.enrichir(reco, { immediatete: 0, lisibilite: 0, evolutivite: 5 });
    expect(enrichie.offres[0].angle).toBe('a-evol');
  });

  it('axes ex-aequo : IMMEDIATETE > LISIBILITE > EVOLUTIVITE (ORDRE_AXES)', () => {
    const angles = { IMMEDIATETE: 'a-imme', LISIBILITE: 'a-lisi', EVOLUTIVITE: 'a-evol' };
    const reco = recommandation([offreRecommandee(offre('A', angles), 1)]);
    // LISI et EVOL ex-aequo à 2 : ORDRE_AXES ⇒ LISI
    const enrichie = regle.enrichir(reco, { immediatete: 0, lisibilite: 2, evolutivite: 2 });
    expect(enrichie.offres[0].angle).toBe('a-lisi');
  });
});

describe('RegleNarratifNominal — pointsForts', () => {
  const regle = new RegleNarratifNominal();

  it('liste exactement les besoinId où cette offre est strictement meilleure que l\'autre', () => {
    const oA = offre('A');
    const oB = offre('B');
    const reco = recommandation([
      offreRecommandee(oA, 1, [evaluation('OPTIQUE', 'ADEQUAT')]),
      offreRecommandee(oB, 2, [evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT')]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].pointsForts).toEqual(['OPTIQUE']);
    expect(enrichie.offres[1].pointsForts).toEqual([]);
  });

  it('exclut les besoins où les offres convergent (même état)', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [evaluation('OPTIQUE', 'ADEQUAT')]),
      offreRecommandee(offre('B'), 2, [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].pointsForts).toEqual([]);
  });

  it('limite à 3 éléments maximum', () => {
    const besoinsA = [
      evaluation('OPTIQUE', 'ADEQUAT'),
      evaluation('LENTILLES', 'ADEQUAT'),
      evaluation('IMPLANT_DENTAIRE', 'ADEQUAT'),
      evaluation('ORTHODONTIE', 'ADEQUAT'),
      evaluation('AUDITION_CLASSE_II', 'ADEQUAT'),
    ];
    const besoinsB = besoinsA.map((e) => evaluation(e.besoinId, 'PARTIELLEMENT_COUVERT'));
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, besoinsA),
      offreRecommandee(offre('B'), 2, besoinsB),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].pointsForts).toHaveLength(3);
  });

  it('vide quand il n\'y a qu\'une seule offre recommandée', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].pointsForts).toEqual([]);
  });

  it('trie par écart décroissant (plus grand gain devant)', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [
        evaluation('LENTILLES', 'ADEQUAT'),
        evaluation('OPTIQUE', 'ADEQUAT'),
      ]),
      offreRecommandee(offre('B'), 2, [
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
        evaluation('OPTIQUE', 'MAL_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].pointsForts).toEqual(['OPTIQUE', 'LENTILLES']);
  });

  it('ignore une évaluation en veto (pas de point fort sur un besoin disqualifié)', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [evaluation('PROTHESE_DENTAIRE', 'ADEQUAT', true)]),
      offreRecommandee(offre('B'), 2, [evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT')]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].pointsForts).toEqual([]);
  });

  it("ignore un besoin dont l'autre offre n'a pas d'évaluation", () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'ADEQUAT'),
      ]),
      offreRecommandee(offre('B'), 2, [
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].pointsForts).toEqual(['LENTILLES']);
  });

  it("ignore un besoin dont l'autre offre a l'évaluation en veto", () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [evaluation('PROTHESE_DENTAIRE', 'ADEQUAT')]),
      offreRecommandee(offre('B'), 2, [
        evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
      ]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].pointsForts).toEqual([]);
  });
});

describe('RegleNarratifNominal — friction', () => {
  const regle = new RegleNarratifNominal();

  it("le besoinId au pire état non-veto", () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].friction).toBe('PROTHESE_DENTAIRE');
  });

  it('vide si tous les besoins sont ADEQUAT', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].friction).toBe('');
  });

  it('ignore les évaluations en veto', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [
        evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT'),
        evaluation('MATERNITE', 'MAL_COUVERT', true),
      ]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].friction).toBe('OPTIQUE');
  });

  it('priorité MAL_COUVERT > SUR_COUVERT > PARTIELLEMENT', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [
        evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT'),
        evaluation('LENTILLES', 'SUR_COUVERT'),
        evaluation('IMPLANT_DENTAIRE', 'MAL_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].friction).toBe('IMPLANT_DENTAIRE');
  });

  it('garde le pire rencontré quand une évaluation suivante est moins sévère', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [
        evaluation('OPTIQUE', 'MAL_COUVERT'),
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
      ]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].friction).toBe('OPTIQUE');
  });
});

describe('RegleNarratifNominal — socle', () => {
  const regle = new RegleNarratifNominal();

  it('liste exactement les besoinId où les 2 offres convergent', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('IMPLANT_DENTAIRE', 'PARTIELLEMENT_COUVERT'),
      ]),
      offreRecommandee(offre('B'), 2, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('IMPLANT_DENTAIRE', 'ADEQUAT'),
      ]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('OPTIQUE');
  });

  it('mentionne "garanties socle" si l\'offre a des garanties sans besoinId', () => {
    const garantiePharmacie: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: 'Pharmacie',
      subtilite: '',
    };
    const reco = recommandation([
      offreRecommandee(offre('A', ANGLES_VIDES, [garantiePharmacie]), 1),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('garanties socle');
  });

  it('vide si ni convergence ni garanties socle', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('');
  });

  it("ignore un besoin absent de l'autre offre dans le socle", () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'ADEQUAT'),
      ]),
      offreRecommandee(offre('B'), 2, [evaluation('OPTIQUE', 'ADEQUAT')]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('OPTIQUE');
  });

  it('ne converge pas si les subtilités diffèrent même avec même état', () => {
    const reco = recommandation([
      offreRecommandee(offre('A'), 1, [
        { besoinId: 'OPTIQUE', etat: 'ADEQUAT', detail: '', subtilite: 'A-subtile', veto: false },
      ]),
      offreRecommandee(offre('B'), 2, [
        { besoinId: 'OPTIQUE', etat: 'ADEQUAT', detail: '', subtilite: 'B-subtile', veto: false },
      ]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('');
  });

  it('ne mentionne pas "garanties socle" si toutes les garanties ont un besoinId', () => {
    const garantieRattachee: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: '',
      subtilite: '',
      besoinId: 'OPTIQUE',
    };
    const reco = recommandation([
      offreRecommandee(offre('A', ANGLES_VIDES, [garantieRattachee]), 1),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('');
  });

  it('socle = "garanties socle" seul (sans préfixe) si pas de convergence mais garanties socle', () => {
    const garantieSocle: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: 'Pharmacie',
      subtilite: '',
    };
    const reco = recommandation([
      offreRecommandee(offre('A', ANGLES_VIDES, [garantieSocle]), 1, [
        evaluation('OPTIQUE', 'ADEQUAT'),
      ]),
      offreRecommandee(offre('B'), 2, [evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT')]),
    ]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('garanties socle');
  });

  it("mentionne 'garanties socle' dès qu'un seul composant en porte une", () => {
    const garantieSocle: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: 'Pharmacie',
      subtilite: '',
    };
    const garantieRattachee: Garantie = {
      unite: '%',
      montant: '100%',
      conditions: '',
      subtilite: '',
      besoinId: 'OPTIQUE',
    };
    const offreDeuxComposants: Offre = {
      id: 'A',
      nom: 'A',
      assureur: 'TEST',
      composants: [
        { nom: 'BASE', type: 'BASE', garanties: [garantieRattachee] },
        { nom: 'RENFORT', type: 'RENFORT', garanties: [garantieSocle] },
      ],
      caracteristiques: [],
      anglesParAxe: ANGLES_VIDES,
    };
    const reco = recommandation([offreRecommandee(offreDeuxComposants, 1)]);
    const enrichie = regle.enrichir(reco, PONDERATIONS_IMME);
    expect(enrichie.offres[0].socle).toBe('garanties socle');
  });
});
