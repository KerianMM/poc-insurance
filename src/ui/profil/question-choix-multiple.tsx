import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';

export interface ProprietesQuestionChoixMultiple {
  question: Question;
  reponseInitiale: Reponse | undefined;
  onChange(valeurs: string[], valide: boolean): void;
}

export function QuestionChoixMultiple({
  question,
  reponseInitiale,
  onChange,
}: ProprietesQuestionChoixMultiple): ReactElement {
  const [selection, setSelection] = useState<string[]>(
    reponseInitiale?.valeurs ?? [],
  );
  const [indexFocalise, setIndexFocalise] = useState(0);
  const titreRef = useRef<HTMLHeadingElement>(null);
  const casesRef = useRef<(HTMLInputElement | null)[]>([]);
  const titreId = `${question.id}-titre`;
  const aideId = `${question.id}-aide`;

  useEffect(() => {
    onChange(selection, selection.length > 0);
  }, [selection, onChange]);

  useEffect(() => {
    titreRef.current?.focus();
  }, []);

  function basculer(id: string): void {
    setSelection((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    );
  }

  function deplacerFocus(nouvelIndex: number): void {
    const nb = question.options.length;
    const cible = ((nouvelIndex % nb) + nb) % nb;
    setIndexFocalise(cible);
    casesRef.current[cible]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        event.preventDefault();
        deplacerFocus(index + 1);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        event.preventDefault();
        deplacerFocus(index - 1);
        break;
    }
  }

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
        <p id={aideId} className="text-sm text-base-content/60">
          Sélectionnez une ou plusieurs options.
        </p>
        <div
          role="group"
          aria-labelledby={titreId}
          aria-describedby={aideId}
          className="flex flex-col gap-2"
        >
          {question.options.map((option, index) => {
            const actif = selection.includes(option.id);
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
                  ref={(el) => {
                    casesRef.current[index] = el;
                  }}
                  type="checkbox"
                  className="checkbox checkbox-primary"
                  checked={actif}
                  tabIndex={index === indexFocalise ? 0 : -1}
                  onChange={() => basculer(option.id)}
                  onKeyDown={(e) => onKeyDown(e, index)}
                  onFocus={() => setIndexFocalise(index)}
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
