import type { ReactElement } from 'react';
import type { EtatProfil } from './use-profil.ts';
import { QuestionChoixMultiple } from './question-choix-multiple.tsx';
import { QuestionChoixUnique } from './question-choix-unique.tsx';
import { QuestionRepartitionPoints } from './question-repartition-points.tsx';

export interface ProprietesQuestionnaire {
  etat: EtatProfil;
  repondre(valeurs: string[]): Promise<void>;
  revenir(): void;
  avancer(): void;
}

export function Questionnaire({
  etat,
  repondre,
  revenir,
  avancer,
}: ProprietesQuestionnaire): ReactElement {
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
          key={question.id}
          question={question}
          reponseInitiale={etat.reponseAffichee}
          onValider={onValider}
        />
      );
      break;
    case 'CHOIX_MULTIPLE':
      rendu = (
        <QuestionChoixMultiple
          key={question.id}
          question={question}
          reponseInitiale={etat.reponseAffichee}
          onValider={onValider}
        />
      );
      break;
    case 'REPARTITION_POINTS':
      rendu = (
        <QuestionRepartitionPoints
          key={question.id}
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
