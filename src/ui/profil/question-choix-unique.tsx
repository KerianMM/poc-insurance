import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';

export interface ProprietesQuestionChoixUnique {
  question: Question;
  reponseInitiale: Reponse | undefined;
  onChange(valeurs: string[], valide: boolean): void;
}

export function QuestionChoixUnique({
  question,
  reponseInitiale,
  onChange,
}: ProprietesQuestionChoixUnique): ReactElement {
  const [selection, setSelection] = useState<string | null>(
    reponseInitiale?.valeurs[0] ?? null,
  );
  const titreRef = useRef<HTMLHeadingElement>(null);
  const titreId = `${question.id}-titre`;

  useEffect(() => {
    const valeurs = selection !== null ? [selection] : [];
    onChange(valeurs, selection !== null);
  }, [selection, onChange]);

  useEffect(() => {
    titreRef.current?.focus();
  }, []);

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body gap-6">
        <h2
          ref={titreRef}
          id={titreId}
          tabIndex={-1}
          className="card-title text-2xl outline-none"
        >
          {question.libelle}
        </h2>
        <div
          role="radiogroup"
          aria-labelledby={titreId}
          className="flex flex-col gap-2"
        >
          {question.options.map((option) => {
            const actif = selection === option.id;
            return (
              <label
                key={option.id}
                className={[
                  'flex cursor-pointer items-center gap-3 rounded-box border p-4 transition-colors',
                  actif
                    ? 'border-primary bg-primary/5'
                    : 'border-base-300 hover:bg-base-200',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name={question.id}
                  value={option.id}
                  className="radio radio-primary"
                  checked={actif}
                  onChange={() => setSelection(option.id)}
                />
                <span className="label-text text-base">{option.libelle}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
