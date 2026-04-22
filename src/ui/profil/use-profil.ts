import { useContext, useEffect, useState } from 'react';
import type { Profil } from '../../domain/profil/profil.ts';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';
import { ProfilContext } from './profil-context.tsx';

export interface EtatProfil {
  profil: Profil;
  pasAffiche: number;
  questionAffichee: Question | undefined;
  reponseAffichee: Reponse | undefined;
  peutRevenir: boolean;
  enConsultation: boolean;
  termine: boolean;
}

export interface UseProfil {
  etat: EtatProfil | 'chargement';
  repondre(valeurs: string[]): Promise<void>;
  revenir(): void;
  avancer(): void;
}

export function useProfil(): UseProfil {
  const ctx = useContext(ProfilContext);
  if (ctx === null) {
    throw new Error('useProfil doit être utilisé dans un ProfilProvider');
  }
  const { repository } = ctx;

  const [profil, setProfil] = useState<Profil | null>(null);
  const [pasAffiche, setPasAffiche] = useState(0);

  useEffect(() => {
    let annule = false;
    repository.creerNouveau().then((p) => {
      if (!annule) setProfil(p);
    });
    return () => {
      annule = true;
    };
  }, [repository]);

  if (profil === null) {
    return {
      etat: 'chargement',
      async repondre() {},
      revenir() {},
      avancer() {},
    };
  }

  const toutesLesReponses = profil.toutesLesReponses();
  const enConsultation = pasAffiche < toutesLesReponses.length;
  const questionAffichee = enConsultation
    ? toutesLesReponses[pasAffiche]!.question
    : profil.questionCourante();
  const reponseAffichee = enConsultation
    ? toutesLesReponses[pasAffiche]
    : undefined;

  const etat: EtatProfil = {
    profil,
    pasAffiche,
    questionAffichee,
    reponseAffichee,
    peutRevenir: pasAffiche > 0,
    enConsultation: pasAffiche < toutesLesReponses.length,
    termine: questionAffichee === undefined,
  };

  async function repondre(valeurs: string[]): Promise<void> {
    if (questionAffichee === undefined || profil === null) return;
    profil.repondre(questionAffichee, valeurs);
    await repository.enregistrer(profil);
    setPasAffiche(
      Math.min(pasAffiche + 1, profil.toutesLesReponses().length),
    );
  }

  function revenir(): void {
    setPasAffiche(Math.max(0, pasAffiche - 1));
  }

  function avancer(): void {
    setPasAffiche(Math.min(pasAffiche + 1, toutesLesReponses.length));
  }

  return { etat, repondre, revenir, avancer };
}
