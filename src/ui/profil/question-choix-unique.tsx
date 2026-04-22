import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';

export interface ProprietesQuestionChoixUnique {
  question: Question;
  reponseInitiale: Reponse | undefined;
  onValider(valeurs: string[]): void;
}

export function QuestionChoixUnique({
  question,
  reponseInitiale,
  onValider,
}: ProprietesQuestionChoixUnique): ReactElement {
  const [selection, setSelection] = useState<string | null>(
    reponseInitiale?.valeurs[0] ?? null,
  );

  return (
    <div>
      <h2>{question.libelle}</h2>
      {question.options.map((option) => (
        <label key={option.id}>
          <input
            type="radio"
            name={question.id}
            value={option.id}
            checked={selection === option.id}
            onChange={() => setSelection(option.id)}
          />
          {option.libelle}
        </label>
      ))}
      <button
        type="button"
        disabled={selection === null}
        onClick={() => {
          if (selection !== null) onValider([selection]);
        }}
      >
        Valider
      </button>
    </div>
  );
}
