import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';

const TOTAL_POINTS = 5;

export interface ProprietesQuestionRepartitionPoints {
  question: Question;
  reponseInitiale: Reponse | undefined;
  onChange(valeurs: string[], valide: boolean): void;
}

function formatterPoints(n: number): string {
  return `${n} point${n > 1 ? 's' : ''}`;
}

export function QuestionRepartitionPoints({
  question,
  reponseInitiale,
  onChange,
}: ProprietesQuestionRepartitionPoints): ReactElement {
  const [valeurs, setValeurs] = useState<string[]>(
    reponseInitiale?.valeurs ?? question.options.map(() => '0'),
  );
  const titreRef = useRef<HTMLHeadingElement>(null);
  const titreId = `${question.id}-titre`;
  const aideId = `${question.id}-aide`;
  const compteurId = `${question.id}-compteur`;

  const entiersValides = valeurs.every((v) => /^\d+$/.test(v));
  const somme = valeurs.reduce((a, v) => a + Number.parseInt(v, 10) || 0, 0);
  const valide = entiersValides && somme === TOTAL_POINTS;

  useEffect(() => {
    onChange(valeurs, valide);
  }, [valeurs, valide, onChange]);

  useEffect(() => {
    titreRef.current?.focus();
  }, []);

  function modifier(index: number, valeur: string): void {
    setValeurs((prev) => prev.map((v, i) => (i === index ? valeur : v)));
  }

  const ecart = TOTAL_POINTS - somme;
  const tonCompteur =
    somme === TOTAL_POINTS
      ? 'badge-success'
      : somme > TOTAL_POINTS
        ? 'badge-error'
        : 'badge-warning';
  const messageEcart =
    ecart === 0
      ? 'Répartition complète'
      : ecart > 0
        ? `Il reste ${formatterPoints(ecart)} à répartir`
        : `${formatterPoints(Math.abs(ecart))} en trop`;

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
          Répartissez {TOTAL_POINTS} points entre ces axes selon leur importance pour vous.
        </p>

        <div
          id={compteurId}
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-4"
        >
          <span className={`badge badge-lg ${tonCompteur}`}>
            {somme} / {TOTAL_POINTS} points
          </span>
          <span className="text-sm text-base-content/70">{messageEcart}</span>
        </div>

        <div
          role="group"
          aria-labelledby={titreId}
          aria-describedby={`${aideId} ${compteurId}`}
          className="flex flex-col gap-4"
        >
          {question.options.map((option, index) => {
            const valeurNum = Number.parseInt(valeurs[index] ?? '0', 10) || 0;
            return (
              <div
                key={option.id}
                className="rounded-box border border-base-300 bg-base-200/40 p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-4">
                  <label
                    htmlFor={`${question.id}-${option.id}`}
                    className="label-text text-base font-medium"
                  >
                    {option.libelle}
                  </label>
                  <span className="badge badge-outline badge-lg font-mono">
                    {valeurNum}
                  </span>
                </div>
                <input
                  id={`${question.id}-${option.id}`}
                  type="range"
                  min={0}
                  max={TOTAL_POINTS}
                  step={1}
                  value={valeurs[index]}
                  onChange={(e) => modifier(index, e.target.value)}
                  className="range range-primary range-sm w-full"
                  aria-label={option.libelle}
                  aria-valuetext={formatterPoints(valeurNum)}
                />
                <div className="relative mt-2 h-4 text-xs text-base-content/50" aria-hidden>
                  {Array.from({ length: TOTAL_POINTS + 1 }, (_, i) => (
                    <span
                      key={i}
                      className="absolute -translate-x-1/2"
                      style={{
                        left: `calc(0.625rem + (100% - 1.25rem) * ${i / TOTAL_POINTS})`,
                      }}
                    >
                      {i}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
