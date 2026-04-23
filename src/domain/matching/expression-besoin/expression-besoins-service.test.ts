import { describe, expect, it } from 'vitest';
import type { BesoinId } from '../besoin';
import type { BesoinExprime } from '../besoin-exprime';
import { ExpressionBesoinsService } from './expression-besoins-service';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import type { ReponseMatching } from '../reponse-matching';

const REPONSE_DUMMY: ReponseMatching = {
  cleQuestion: 'FOYER',
  clesOptions: ['FOYER_SEUL'],
};

function regleStub(
  besoinId: BesoinId,
  resultat: BesoinExprime | null,
): RegleExpressionBesoin {
  return {
    besoinId,
    appliquer: () => resultat,
  };
}

function besoinExprimeFige(besoinId: BesoinId): BesoinExprime {
  return {
    besoinId,
    contexte: 'fige',
    eventuel: false,
    questionOrigine: ['FOYER'],
  };
}

describe('ExpressionBesoinsService — construction', () => {
  it('accepte un catalogue de règles vide', () => {
    expect(() => new ExpressionBesoinsService([])).not.toThrow();
  });

  it('accepte N règles à besoinId distincts', () => {
    const regles = [
      regleStub('OPTIQUE', null),
      regleStub('PROTHESE_DENTAIRE', null),
      regleStub('MEDECINES_DOUCES', null),
    ];
    expect(() => new ExpressionBesoinsService(regles)).not.toThrow();
  });

  it('rejette deux règles pour le même besoinId', () => {
    const regles = [regleStub('OPTIQUE', null), regleStub('OPTIQUE', null)];
    expect(() => new ExpressionBesoinsService(regles)).toThrow();
  });
});

describe('ExpressionBesoinsService — exprimer', () => {
  it("retourne une liste vide si aucune règle n'est configurée", () => {
    const service = new ExpressionBesoinsService([]);
    expect(service.exprimer([REPONSE_DUMMY])).toEqual([]);
  });

  it('retourne une liste vide si toutes les règles retournent null', () => {
    const service = new ExpressionBesoinsService([
      regleStub('OPTIQUE', null),
      regleStub('PROTHESE_DENTAIRE', null),
    ]);
    expect(service.exprimer([REPONSE_DUMMY])).toEqual([]);
  });

  it("ne garde que les besoins exprimés (filtre les null), dans l'ordre du catalogue", () => {
    const optique = besoinExprimeFige('OPTIQUE');
    const medecines = besoinExprimeFige('MEDECINES_DOUCES');
    const service = new ExpressionBesoinsService([
      regleStub('OPTIQUE', optique),
      regleStub('PROTHESE_DENTAIRE', null),
      regleStub('MEDECINES_DOUCES', medecines),
    ]);
    expect(service.exprimer([REPONSE_DUMMY])).toEqual([optique, medecines]);
  });

  it('ne mute pas le tableau de réponses reçu', () => {
    const reponses: ReponseMatching[] = [REPONSE_DUMMY];
    const snapshot = [...reponses];
    const service = new ExpressionBesoinsService([
      regleStub('OPTIQUE', besoinExprimeFige('OPTIQUE')),
    ]);
    service.exprimer(reponses);
    expect(reponses).toEqual(snapshot);
  });

  it('est idempotent : deux appels sur mêmes inputs produisent des sorties identiques', () => {
    const service = new ExpressionBesoinsService([
      regleStub('OPTIQUE', besoinExprimeFige('OPTIQUE')),
      regleStub('PROTHESE_DENTAIRE', null),
      regleStub('MEDECINES_DOUCES', besoinExprimeFige('MEDECINES_DOUCES')),
    ]);
    const a = service.exprimer([REPONSE_DUMMY]);
    const b = service.exprimer([REPONSE_DUMMY]);
    expect(a).toEqual(b);
  });
});
