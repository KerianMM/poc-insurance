import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';

export interface ProprietesQuestionChoixMultiple {
  question: Question;
  reponseInitiale: Reponse | undefined;
  onValider(valeurs: string[]): void;
}

export function QuestionChoixMultiple({
  question,
  reponseInitiale,
  onValider,
}: ProprietesQuestionChoixMultiple): ReactElement {
  const [selection, setSelection] = useState<string[]>(
    reponseInitiale?.valeurs ?? [],
  );

  function basculer(id: string): void {
    setSelection((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    );
  }

  return (
    <div>
      <h2>{question.libelle}</h2>
      {question.options.map((option) => (
        <label key={option.id}>
          <input
            type="checkbox"
            checked={selection.includes(option.id)}
            onChange={() => basculer(option.id)}
          />
          {option.libelle}
        </label>
      ))}
      <button
        type="button"
        disabled={selection.length === 0}
        onClick={() => onValider(selection)}
      >
        Valider
      </button>
    </div>
  );
}
