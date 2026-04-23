import { describe, expect, it } from 'vitest';
import type { BesoinId } from './besoin';
import type { BesoinExprime } from './besoin-exprime';
import type { CaracteristiqueStructurelle } from './caracteristique-structurelle';
import type { EtatCouverture } from './etat-couverture';
import type { EvaluationBesoin } from './evaluation-besoin/evaluation-besoin';
import { EvaluationBesoinsService } from './evaluation-besoin/evaluation-besoins-service';
import type { Offre } from './offre';
import type { Ponderations } from './ponderations';
import type { RegleEvaluation } from './evaluation-besoin/regle-evaluation';
import { SelectionService } from './selection-service';

const EQUILIBRE: Ponderations = { immediatete: 2, lisibilite: 2, evolutivite: 1 };

function offre(
  nom: string,
  caracteristiques: readonly CaracteristiqueStructurelle[] = [],
): Offre {
  return { id: nom, nom, assureur: 'TEST', composants: [], caracteristiques, anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };
}

function besoin(besoinId: BesoinId, eventuel: boolean = false): BesoinExprime {
  return { besoinId, contexte: 'fige', eventuel, questionOrigine: ['FOYER'] };
}

function evaluation(
  besoinId: BesoinId,
  etat: EtatCouverture,
  veto: boolean = false,
): EvaluationBesoin {
  return { besoinId, etat, detail: '', subtilite: '', veto };
}

function regleParOffre(
  besoinId: BesoinId,
  evalsParNomOffre: Record<string, EvaluationBesoin>,
): RegleEvaluation {
  return {
    besoinId,
    evaluer(_besoin, offreArg) {
      const e = evalsParNomOffre[offreArg.nom];
      if (e === undefined) {
        throw new Error(`pas d'évaluation stubée pour ${offreArg.nom}/${besoinId}`);
      }
      return e;
    },
  };
}

function serviceAvec(regles: readonly RegleEvaluation[]): SelectionService {
  return new SelectionService(new EvaluationBesoinsService(regles));
}

describe('SelectionService — cas dégradés', () => {
  it('lève si le corpus d\'offres est vide', () => {
    const service = serviceAvec([]);
    expect(() => service.selectionner([], [], EQUILIBRE)).toThrow(/vide|aucune offre/i);
  });

  it('1 seule offre → 1 offre rang 1, scénario NOMINAL si besoins exprimés couverts', () => {
    const oA = offre('A');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', { A: evaluation('OPTIQUE', 'ADEQUAT') }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA], EQUILIBRE);
    expect(reco.offres).toHaveLength(1);
    expect(reco.offres[0]).toMatchObject({ offre: oA, rang: 1 });
  });
});

describe('SelectionService — MINIMAL', () => {
  it('aucun besoin exprimé + 2 offres → 2 offres, scénario MINIMAL', () => {
    const oA = offre('A');
    const oB = offre('B');
    const reco = serviceAvec([]).selectionner([], [oA, oB], EQUILIBRE);
    expect(reco.scenario).toBe('MINIMAL');
    expect(reco.offres).toHaveLength(2);
    expect(reco.offres[0].rang).toBe(1);
    expect(reco.offres[1].rang).toBe(2);
  });

  it('aucun besoin + 1 seule offre → 1 offre, scénario MINIMAL', () => {
    const oA = offre('A');
    const reco = serviceAvec([]).selectionner([], [oA], EQUILIBRE);
    expect(reco.scenario).toBe('MINIMAL');
    expect(reco.offres).toHaveLength(1);
    expect(reco.offres[0].rang).toBe(1);
  });

  it('MINIMAL : evaluations vides sur chaque OffreRecommandee', () => {
    const reco = serviceAvec([]).selectionner([], [offre('A'), offre('B')], EQUILIBRE);
    expect(reco.offres[0].evaluations).toEqual([]);
    expect(reco.offres[1].evaluations).toEqual([]);
  });
});

describe('SelectionService — vetos', () => {
  it('une offre veto et une non-veto → non-veto en rang 1', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('PROTHESE_DENTAIRE', {
        A: evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
        B: evaluation('PROTHESE_DENTAIRE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner([besoin('PROTHESE_DENTAIRE', true)], [oA, oB], EQUILIBRE);
    expect(reco.offres[0].offre).toBe(oB);
  });

  it('NOMINAL : une offre veto ne peut pas être recommandée en rang 2', () => {
    const oNonVeto = offre('NonVeto');
    const oVeto = offre('Veto');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        NonVeto: evaluation('OPTIQUE', 'ADEQUAT'),
        Veto: evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT', true),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('OPTIQUE', true)],
      [oNonVeto, oVeto],
      EQUILIBRE,
    );
    expect(reco.offres).toHaveLength(1);
    expect(reco.offres[0].offre).toBe(oNonVeto);
  });

  it('toutes les offres en veto → scénario ATYPIQUE + 1 offre', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('PROTHESE_DENTAIRE', {
        A: evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
        B: evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
      }),
    ]);
    const reco = service.selectionner([besoin('PROTHESE_DENTAIRE', true)], [oA, oB], EQUILIBRE);
    expect(reco.scenario).toBe('ATYPIQUE');
    expect(reco.offres).toHaveLength(1);
  });
});

describe('SelectionService — ATYPIQUE', () => {
  it('un besoin MAL_COUVERT sur TOUTES les offres → scénario ATYPIQUE', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('CHIRURGIE_REFRACTIVE', {
        A: evaluation('CHIRURGIE_REFRACTIVE', 'MAL_COUVERT'),
        B: evaluation('CHIRURGIE_REFRACTIVE', 'MAL_COUVERT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('CHIRURGIE_REFRACTIVE')],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).toBe('ATYPIQUE');
  });

  it('un besoin MAL_COUVERT sur 1 offre seulement → pas ATYPIQUE', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('CHIRURGIE_REFRACTIVE', {
        A: evaluation('CHIRURGIE_REFRACTIVE', 'MAL_COUVERT'),
        B: evaluation('CHIRURGIE_REFRACTIVE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('CHIRURGIE_REFRACTIVE')],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).not.toBe('ATYPIQUE');
  });
});

describe('SelectionService — CONVERGENT', () => {
  it('2 meilleures offres avec même scoreBesoin et même pattern d\'états → 1 offre, CONVERGENT', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
      regleParOffre('MEDECINES_DOUCES', {
        A: evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
        B: evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('OPTIQUE'), besoin('MEDECINES_DOUCES')],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).toBe('CONVERGENT');
    expect(reco.offres).toHaveLength(1);
  });
});

describe('SelectionService — NOMINAL', () => {
  it('besoins exprimés, offres distinctes → 2 offres triées par ordre', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT'),
      }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA, oB], EQUILIBRE);
    expect(reco.scenario).toBe('NOMINAL');
    expect(reco.offres).toHaveLength(2);
    expect(reco.offres[0].offre).toBe(oA);
    expect(reco.offres[1].offre).toBe(oB);
  });

  it('classement respecte le comparateur (score plus haut avant)', () => {
    const oFaible = offre('faible');
    const oFort = offre('fort');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        faible: evaluation('OPTIQUE', 'MAL_COUVERT'),
        fort: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('OPTIQUE')],
      [oFaible, oFort],
      EQUILIBRE,
    );
    expect(reco.offres[0].offre).toBe(oFort);
  });
});

describe('SelectionService — robustesse détection', () => {
  it('mix veto/non-veto n\'est pas ATYPIQUE', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('PROTHESE_DENTAIRE', {
        A: evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
        B: evaluation('PROTHESE_DENTAIRE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('PROTHESE_DENTAIRE', true)],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).not.toBe('ATYPIQUE');
  });

  it('ATYPIQUE si un besoin parmi plusieurs est MAL_COUVERT sur toutes les offres', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
      regleParOffre('CHIRURGIE_REFRACTIVE', {
        A: evaluation('CHIRURGIE_REFRACTIVE', 'MAL_COUVERT'),
        B: evaluation('CHIRURGIE_REFRACTIVE', 'MAL_COUVERT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('OPTIQUE'), besoin('CHIRURGIE_REFRACTIVE')],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).toBe('ATYPIQUE');
  });

  it('pas ATYPIQUE si des besoins différents sont MAL sur des offres différentes', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'MAL_COUVERT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
      regleParOffre('IMPLANT_DENTAIRE', {
        A: evaluation('IMPLANT_DENTAIRE', 'ADEQUAT'),
        B: evaluation('IMPLANT_DENTAIRE', 'MAL_COUVERT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('OPTIQUE'), besoin('IMPLANT_DENTAIRE')],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).not.toBe('ATYPIQUE');
  });

  it('pas CONVERGENT si scoreBesoin diffère', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT'),
      }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA, oB], EQUILIBRE);
    expect(reco.scenario).not.toBe('CONVERGENT');
  });

  it('pas CONVERGENT si seul scoreBesoin diffère (nb_sur, nb_partiel égaux)', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
      regleParOffre('MEDECINES_DOUCES', {
        A: evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
        B: evaluation('MEDECINES_DOUCES', 'MAL_COUVERT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('OPTIQUE'), besoin('MEDECINES_DOUCES')],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).not.toBe('CONVERGENT');
  });

  it('pas CONVERGENT si seul nbSurCouvert diffère (scoreBesoin, nb_partiel égaux)', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'SUR_COUVERT'),
      }),
      regleParOffre('MEDECINES_DOUCES', {
        A: evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
        B: evaluation('MEDECINES_DOUCES', 'SUR_COUVERT'),
      }),
      regleParOffre('LENTILLES', {
        A: evaluation('LENTILLES', 'MAL_COUVERT'),
        B: evaluation('LENTILLES', 'SUR_COUVERT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('OPTIQUE'), besoin('MEDECINES_DOUCES'), besoin('LENTILLES')],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).not.toBe('CONVERGENT');
  });

  it('pas CONVERGENT si seul nbPartiellement diffère (scoreBesoin, nb_sur égaux)', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT'),
      }),
      regleParOffre('MEDECINES_DOUCES', {
        A: evaluation('MEDECINES_DOUCES', 'MAL_COUVERT'),
        B: evaluation('MEDECINES_DOUCES', 'PARTIELLEMENT_COUVERT'),
      }),
      regleParOffre('LENTILLES', {
        A: evaluation('LENTILLES', 'MAL_COUVERT'),
        B: evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('OPTIQUE'), besoin('MEDECINES_DOUCES'), besoin('LENTILLES')],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).not.toBe('CONVERGENT');
  });

  it('pas CONVERGENT si patterns d\'états diffèrent (même scoreBesoin)', () => {
    const oA = offre('A');
    const oB = offre('B');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'SUR_COUVERT'),
        B: evaluation('OPTIQUE', 'SUR_COUVERT'),
      }),
      regleParOffre('MEDECINES_DOUCES', {
        A: evaluation('MEDECINES_DOUCES', 'ADEQUAT'),
        B: evaluation('MEDECINES_DOUCES', 'SUR_COUVERT'),
      }),
      regleParOffre('LENTILLES', {
        A: evaluation('LENTILLES', 'MAL_COUVERT'),
        B: evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('OPTIQUE'), besoin('MEDECINES_DOUCES'), besoin('LENTILLES')],
      [oA, oB],
      EQUILIBRE,
    );
    expect(reco.scenario).not.toBe('CONVERGENT');
  });
});

describe('SelectionService — TENSION', () => {
  const caracImme: CaracteristiqueStructurelle = {
    axe: 'IMMEDIATETE',
    cle: 'pas_de_carence',
    valeur: 'oui',
  };
  const caracEvol: CaracteristiqueStructurelle = {
    axe: 'EVOLUTIVITE',
    cle: 'modulable',
    valeur: 'oui',
  };
  const caracLisi: CaracteristiqueStructurelle = {
    axe: 'LISIBILITE',
    cle: 'pas_de_devis',
    valeur: 'oui',
  };

  it('TENSION si 2 offres dominent sur axes différents tous deux pondérés', () => {
    const oA = offre('A', [caracImme]);
    const oB = offre('B', [caracEvol]);
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA, oB], {
      immediatete: 3,
      lisibilite: 0,
      evolutivite: 2,
    });
    expect(reco.scenario).toBe('TENSION');
    expect(reco.offres).toHaveLength(2);
  });

  it('pas TENSION si les 2 offres dominent sur le même axe', () => {
    const oA = offre('A', [caracImme]);
    const oB = offre('B', [caracImme, caracImme]);
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA, oB], {
      immediatete: 3,
      lisibilite: 0,
      evolutivite: 2,
    });
    expect(reco.scenario).not.toBe('TENSION');
  });

  it("pas TENSION si l'axe dominant d'une offre n'est pas pondéré", () => {
    const oA = offre('A', [caracImme]);
    const oB = offre('B', [caracLisi]);
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA, oB], {
      immediatete: 5,
      lisibilite: 0,
      evolutivite: 0,
    });
    expect(reco.scenario).not.toBe('TENSION');
  });

  it("pas TENSION si une offre n'a aucune caractéristique", () => {
    const oA = offre('A', [caracImme]);
    const oB = offre('B', []);
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA, oB], {
      immediatete: 3,
      lisibilite: 0,
      evolutivite: 2,
    });
    expect(reco.scenario).not.toBe('TENSION');
  });

  it("pas TENSION si axeA non pondéré mais axeB pondéré", () => {
    const oA = offre('A', [caracLisi]);
    const oB = offre('B', [caracEvol]);
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA, oB], {
      immediatete: 0,
      lisibilite: 0,
      evolutivite: 5,
    });
    expect(reco.scenario).not.toBe('TENSION');
  });

  it("TENSION détectable quand l'axe LISIBILITE est pondéré", () => {
    const oA = offre('A', [caracLisi]);
    const oB = offre('B', [caracEvol]);
    const service = serviceAvec([
      regleParOffre('OPTIQUE', {
        A: evaluation('OPTIQUE', 'ADEQUAT'),
        B: evaluation('OPTIQUE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA, oB], {
      immediatete: 0,
      lisibilite: 3,
      evolutivite: 2,
    });
    expect(reco.scenario).toBe('TENSION');
  });

  it("pas TENSION si une offre est en veto", () => {
    const oA = offre('A', [caracImme]);
    const oB = offre('B', [caracEvol]);
    const service = serviceAvec([
      regleParOffre('PROTHESE_DENTAIRE', {
        A: evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
        B: evaluation('PROTHESE_DENTAIRE', 'ADEQUAT'),
      }),
    ]);
    const reco = service.selectionner(
      [besoin('PROTHESE_DENTAIRE', true)],
      [oA, oB],
      { immediatete: 3, lisibilite: 0, evolutivite: 2 },
    );
    expect(reco.scenario).not.toBe('TENSION');
  });
});

describe('SelectionService — invariants de sortie', () => {
  it('offres[0].rang === 1', () => {
    const service = serviceAvec([]);
    const reco = service.selectionner([], [offre('A'), offre('B')], EQUILIBRE);
    expect(reco.offres[0].rang).toBe(1);
  });

  it('si offres[1] existe, offres[1].rang === 2', () => {
    const service = serviceAvec([]);
    const reco = service.selectionner([], [offre('A'), offre('B')], EQUILIBRE);
    expect(reco.offres[1]?.rang).toBe(2);
  });

  it('evaluations sur chaque OffreRecommandee correspondent à celles produites pour cette offre', () => {
    const oA = offre('A');
    const oB = offre('B');
    const evalA = evaluation('OPTIQUE', 'ADEQUAT');
    const evalB = evaluation('OPTIQUE', 'PARTIELLEMENT_COUVERT');
    const service = serviceAvec([
      regleParOffre('OPTIQUE', { A: evalA, B: evalB }),
    ]);
    const reco = service.selectionner([besoin('OPTIQUE')], [oA, oB], EQUILIBRE);
    const evaluationsParOffre = new Map(reco.offres.map((o) => [o.offre, o.evaluations]));
    expect(evaluationsParOffre.get(oA)).toEqual([evalA]);
    expect(evaluationsParOffre.get(oB)).toEqual([evalB]);
  });
});
