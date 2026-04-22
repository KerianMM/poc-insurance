import type { ReactElement } from 'react';
import { QuestionChoixMultiple } from './question-choix-multiple.tsx';
import { QuestionChoixUnique } from './question-choix-unique.tsx';
import { QuestionRepartitionPoints } from './question-repartition-points.tsx';
import { useProfil } from './use-profil.ts';

export function Questionnaire(): ReactElement {
  const { etat, repondre, revenir, avancer } = useProfil();

  if (etat === 'chargement') return <div>Chargement…</div>;
  if (etat.questionAffichee === undefined) return <div>Fin</div>;

  const question = etat.questionAffichee;
  const onValider = (valeurs: string[]): void => {
    void repondre(valeurs);
  };

  let rendu: ReactElement;
  switch (question.type) {
    case 'CHOIX_UNIQUE':
      rendu = (
        <QuestionChoixUnique
          question={question}
          reponseInitiale={etat.reponseAffichee}
          onValider={onValider}
        />
      );
      break;
    case 'CHOIX_MULTIPLE':
      rendu = (
        <QuestionChoixMultiple
          question={question}
          reponseInitiale={etat.reponseAffichee}
          onValider={onValider}
        />
      );
      break;
    case 'REPARTITION_POINTS':
      rendu = (
        <QuestionRepartitionPoints
          question={question}
          reponseInitiale={etat.reponseAffichee}
          onValider={onValider}
        />
      );
      break;
  }

  return (
    <div>
      {rendu}
      <button type="button" onClick={revenir} disabled={!etat.peutRevenir}>
        Précédent
      </button>
      <button type="button" onClick={avancer} disabled={!etat.peutAvancer}>
        Suivant
      </button>
    </div>
  );
}
