import { describe, expect, it } from 'vitest';
import type { BesoinId } from '../besoin';
import type { BesoinExprime } from '../besoin-exprime';
import type { EvaluationBesoin } from './evaluation-besoin';
import { EvaluationBesoinsService } from './evaluation-besoins-service';
import type { Offre } from '../offre';
import type { RegleEvaluation } from './regle-evaluation';

const OFFRE_VIDE: Offre = { id: 'test', nom: 'test', assureur: 'test', composants: [], caracteristiques: [], anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };

function besoinExprime(besoinId: BesoinId): BesoinExprime {
  return { besoinId, contexte: 'fige', eventuel: false, questionOrigine: ['FOYER'] };
}

function regleStub(
  besoinId: BesoinId,
  resultat: EvaluationBesoin,
): RegleEvaluation {
  return { besoinId, evaluer: () => resultat };
}

function evalFige(besoinId: BesoinId): EvaluationBesoin {
  return { besoinId, etat: 'ADEQUAT', detail: 'fige', subtilite: '', veto: false };
}

describe('EvaluationBesoinsService — construction', () => {
  it('accepte un catalogue vide', () => {
    expect(() => new EvaluationBesoinsService([])).not.toThrow();
  });

  it('rejette deux règles pour le même besoinId', () => {
    const regles = [
      regleStub('OPTIQUE', evalFige('OPTIQUE')),
      regleStub('OPTIQUE', evalFige('OPTIQUE')),
    ];
    expect(() => new EvaluationBesoinsService(regles)).toThrow();
  });
});

describe('EvaluationBesoinsService — evaluer', () => {
  it('retourne une liste vide si aucun besoin en entrée', () => {
    const service = new EvaluationBesoinsService([
      regleStub('OPTIQUE', evalFige('OPTIQUE')),
    ]);
    expect(service.evaluer([], OFFRE_VIDE)).toEqual([]);
  });

  it('ignore silencieusement un besoin sans règle', () => {
    const service = new EvaluationBesoinsService([]);
    expect(service.evaluer([besoinExprime('OPTIQUE')], OFFRE_VIDE)).toEqual([]);
  });

  it('produit une EvaluationBesoin pour chaque besoin qui a une règle', () => {
    const service = new EvaluationBesoinsService([
      regleStub('OPTIQUE', evalFige('OPTIQUE')),
      regleStub('MATERNITE', evalFige('MATERNITE')),
    ]);
    const sortie = service.evaluer(
      [besoinExprime('OPTIQUE'), besoinExprime('MATERNITE')],
      OFFRE_VIDE,
    );
    expect(sortie.map((e) => e.besoinId)).toEqual(['OPTIQUE', 'MATERNITE']);
  });

  it('respecte l\'ordre des besoins en entrée (pas celui des règles)', () => {
    const service = new EvaluationBesoinsService([
      regleStub('OPTIQUE', evalFige('OPTIQUE')),
      regleStub('MATERNITE', evalFige('MATERNITE')),
    ]);
    const sortie = service.evaluer(
      [besoinExprime('MATERNITE'), besoinExprime('OPTIQUE')],
      OFFRE_VIDE,
    );
    expect(sortie.map((e) => e.besoinId)).toEqual(['MATERNITE', 'OPTIQUE']);
  });

  it('est idempotent', () => {
    const service = new EvaluationBesoinsService([
      regleStub('OPTIQUE', evalFige('OPTIQUE')),
    ]);
    const a = service.evaluer([besoinExprime('OPTIQUE')], OFFRE_VIDE);
    const b = service.evaluer([besoinExprime('OPTIQUE')], OFFRE_VIDE);
    expect(a).toEqual(b);
  });

  it('ne mute pas les besoins reçus', () => {
    const besoins: BesoinExprime[] = [besoinExprime('OPTIQUE')];
    const snapshot = [...besoins];
    const service = new EvaluationBesoinsService([
      regleStub('OPTIQUE', evalFige('OPTIQUE')),
    ]);
    service.evaluer(besoins, OFFRE_VIDE);
    expect(besoins).toEqual(snapshot);
  });
});
