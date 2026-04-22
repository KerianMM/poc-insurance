import type { Question } from './question';
import type { Reponse } from './reponse';

export class Profil {
  readonly id: string;
  readonly dateCreation: Date;
  private readonly _questions: readonly Question[];
  private readonly _reponses: Reponse[];

  constructor(
    id: string,
    dateCreation: Date,
    questions: readonly Question[],
    reponses: Reponse[],
  ) {
    this.id = id;
    this.dateCreation = dateCreation;
    this._questions = questions;
    this._reponses = [...reponses];
  }

  reponseA(questionId: string): Reponse | undefined {
    return this._reponses.find((r) => r.question.id === questionId);
  }

  toutesLesReponses(): readonly Reponse[] {
    return [...this._reponses];
  }

  questionCourante(): Question | undefined {
    return this._questions.find(
      (q) => this.peutRepondre(q) && this.reponseA(q.id) === undefined,
    );
  }

  peutRepondre(question: Question): boolean {
    const dansCatalogue = this._questions.some((q) => q.id === question.id);
    if (!dansCatalogue) {
      throw new Error(
        `Question "${question.cle}" absente du catalogue du profil`,
      );
    }
    const condition = question.conditionAffichage;
    if (condition.type === 'TOUJOURS') return true;
    const dependance = this._questions.find(
      (q) => q.cle === condition.questionCle,
    );
    if (dependance === undefined) return false;
    const reponseDependance = this._reponses.find(
      (r) => r.question.id === dependance.id,
    );
    if (reponseDependance === undefined) return false;
    return reponseDependance.valeurs.some((valeur) => {
      const option = dependance.options.find((o) => o.id === valeur);
      return option !== undefined && condition.optionsCles.includes(option.cle);
    });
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
    this.purgerOrphelines();
  }

  private purgerOrphelines(): void {
    let purge = true;
    while (purge) {
      purge = false;
      for (let i = this._reponses.length - 1; i >= 0; i--) {
        if (!this.peutRepondre(this._reponses[i]!.question)) {
          this._reponses.splice(i, 1);
          purge = true;
        }
      }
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
