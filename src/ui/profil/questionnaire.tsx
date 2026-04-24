import { useCallback, useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import type { EtatProfil } from './use-profil.ts';
import { QuestionChoixMultiple } from './question-choix-multiple.tsx';
import { QuestionChoixUnique } from './question-choix-unique.tsx';
import { QuestionRepartitionPoints } from './question-repartition-points.tsx';

export interface ProprietesQuestionnaire {
  etat: EtatProfil;
  repondre(valeurs: string[]): Promise<void>;
  revenir(): void;
}

interface SelectionCourante {
  valeurs: string[];
  valide: boolean;
}

const SELECTION_VIDE: SelectionCourante = { valeurs: [], valide: false };

export function Questionnaire({
  etat,
  repondre,
  revenir,
}: ProprietesQuestionnaire): ReactElement {
  const [selection, setSelection] = useState<SelectionCourante>(SELECTION_VIDE);

  const onChange = useCallback((valeurs: string[], valide: boolean): void => {
    setSelection({ valeurs, valide });
  }, []);

  if (etat.questionAffichee === undefined) return <div>Fin</div>;

  const question = etat.questionAffichee;

  let rendu: ReactElement;
  switch (question.type) {
    case 'CHOIX_UNIQUE':
      rendu = (
        <QuestionChoixUnique
          key={question.id}
          question={question}
          reponseInitiale={etat.reponseAffichee}
          onChange={onChange}
        />
      );
      break;
    case 'CHOIX_MULTIPLE':
      rendu = (
        <QuestionChoixMultiple
          key={question.id}
          question={question}
          reponseInitiale={etat.reponseAffichee}
          onChange={onChange}
        />
      );
      break;
    case 'REPARTITION_POINTS':
      rendu = (
        <QuestionRepartitionPoints
          key={question.id}
          question={question}
          reponseInitiale={etat.reponseAffichee}
          onChange={onChange}
        />
      );
      break;
  }

  const onSuivant = (): void => {
    void repondre(selection.valeurs);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Enter' && selection.valide) {
      event.preventDefault();
      void repondre(selection.valeurs);
      return;
    }
    if (event.key === 'Escape' && etat.peutRevenir) {
      event.preventDefault();
      revenir();
    }
  };

  return (
    <div
      className="flex min-h-screen flex-col bg-base-200"
      onKeyDown={onKeyDown}
    >
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        {rendu}
      </main>
      <footer className="sticky bottom-0 z-10 border-t border-base-300 bg-base-100/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <button
            type="button"
            className="btn btn-ghost gap-2"
            onClick={revenir}
            disabled={!etat.peutRevenir}
            aria-keyshortcuts="Escape"
          >
            <span>Précédent</span>
            <kbd className="kbd kbd-sm hidden sm:inline-flex" aria-hidden>
              Échap
            </kbd>
          </button>
          <button
            type="button"
            className="btn btn-primary gap-2"
            onClick={onSuivant}
            disabled={!selection.valide}
            aria-keyshortcuts="Enter"
          >
            <span>Suivant</span>
            <kbd className="kbd kbd-sm hidden sm:inline-flex" aria-hidden>
              Entrée
            </kbd>
          </button>
        </div>
      </footer>
    </div>
  );
}
