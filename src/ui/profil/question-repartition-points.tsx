import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';

export interface ProprietesQuestionRepartitionPoints {
  question: Question;
  reponseInitiale: Reponse | undefined;
  onValider(valeurs: string[]): void;
}

export function QuestionRepartitionPoints({
  question,
  reponseInitiale,
  onValider,
}: ProprietesQuestionRepartitionPoints): ReactElement {
  const [valeurs, setValeurs] = useState<string[]>(
    reponseInitiale?.valeurs ?? ['', '', ''],
  );

  function modifier(index: number, valeur: string): void {
    setValeurs((prev) => prev.map((v, i) => (i === index ? valeur : v)));
  }

  const entiersValides = valeurs.every((v) => /^\d+$/.test(v));
  const somme = valeurs.reduce((a, v) => a + Number.parseInt(v, 10), 0);
  const valide = entiersValides && somme === 5;

  return (
    <div>
      <h2>{question.libelle}</h2>
      {question.options.map((option, index) => (
        <label key={option.id}>
          {option.libelle}
          <input
            type="number"
            value={valeurs[index]}
            onChange={(e) => modifier(index, e.target.value)}
          />
        </label>
      ))}
      <button
        type="button"
        disabled={!valide}
        onClick={() => onValider(valeurs)}
      >
        Valider
      </button>
    </div>
  );
}
