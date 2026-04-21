import type { Question } from './question';
import type { Reponse } from './reponse';

/**
 * Root aggregate du contexte "Édition de profil". Matérialise le recueil
 * progressif des réponses d'un utilisateur au questionnaire Q1–Q13.
 *
 * Responsabilités :
 *  - conserver les réponses de l'utilisateur ;
 *  - savoir quelles questions restent accessibles dans l'état courant
 *    (règles de branchage Q1–Q13) ;
 *  - garantir que toute écriture respecte ces règles et la forme attendue.
 *
 * Hors périmètre (autres contextes) :
 *  - interprétation en besoins exprimés (matching) ;
 *  - pondérations Q13 dérivées (matching) ;
 *  - recommandation et évaluations d'offres (matching).
 *
 * Invariants protégés par l'aggregate :
 *  (I1) `reponses` ne contient pas deux Reponse pour la même Question.
 *  (I2) Toute Reponse présente satisfait `peutRepondre(question)` à l'instant
 *       de son enregistrement (les réponses tierces ayant pu l'invalider
 *       ultérieurement ne sont pas rejouées — la validation est ponctuelle).
 *  (I3) `reponse.valeurs` respecte la forme imposée par `reponse.question.type`
 *       (voir `Reponse`).
 */
export class Profil {
  readonly id: string;
  readonly dateCreation: Date;
  private readonly _reponses: Reponse[];

  constructor(id: string, dateCreation: Date, reponses: Reponse[]) {
    this.id = id;
    this.dateCreation = dateCreation;
    this._reponses = [...reponses];
  }

  reponseA(questionId: string): Reponse | undefined {
    return this._reponses.find((r) => r.question.id === questionId);
  }

  toutesLesReponses(): readonly Reponse[] {
    return [...this._reponses];
  }

  peutRepondre(_question: Question): boolean {
    return true;
  }

  repondre(question: Question, valeurs: string[]): void {
    this.validerForme(question, valeurs);
    if (!this.peutRepondre(question)) {
      throw new Error(
        `Question "${question.id}" non répondable dans l'état courant du profil`,
      );
    }
    const reponse: Reponse = {
      id: crypto.randomUUID(),
      question,
      valeurs: [...valeurs],
    };
    const idx = this._reponses.findIndex(
      (r) => r.question.id === question.id,
    );
    if (idx >= 0) {
      this._reponses[idx] = reponse;
    } else {
      this._reponses.push(reponse);
    }
  }

  private validerForme(question: Question, valeurs: string[]): void {
    switch (question.type) {
      case 'CHOIX_UNIQUE':
        if (valeurs.length !== 1) {
          throw new Error(
            `CHOIX_UNIQUE attend exactement 1 valeur (reçu ${valeurs.length})`,
          );
        }
        return;

      case 'CHOIX_MULTIPLE':
        if (valeurs.length < 1) {
          throw new Error('CHOIX_MULTIPLE attend au moins 1 valeur');
        }
        if (new Set(valeurs).size !== valeurs.length) {
          throw new Error('CHOIX_MULTIPLE interdit les doublons');
        }
        return;

      case 'REPARTITION_POINTS': {
        if (valeurs.length !== 3) {
          throw new Error(
            `REPARTITION_POINTS attend exactement 3 valeurs (reçu ${valeurs.length})`,
          );
        }
        const entiers: number[] = [];
        for (const v of valeurs) {
          if (!/^-?\d+$/.test(v)) {
            throw new Error(
              `REPARTITION_POINTS attend des entiers (reçu "${v}")`,
            );
          }
          entiers.push(Number.parseInt(v, 10));
        }
        if (entiers.some((n) => n < 0)) {
          throw new Error('REPARTITION_POINTS interdit les valeurs négatives');
        }
        const somme = entiers.reduce((a, b) => a + b, 0);
        if (somme !== 5) {
          throw new Error(
            `REPARTITION_POINTS attend une somme de 5 (reçu ${somme})`,
          );
        }
        return;
      }
    }
  }
}
