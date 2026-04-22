import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Profil } from '../../domain/profil/profil.ts';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';
import { Questionnaire } from './questionnaire.tsx';
import type { EtatProfil } from './use-profil.ts';

const Q1: Question = {
  id: 'q1',
  cle: 'Q1',
  libelle: 'Qui couvrir ?',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'q1-seul', cle: 'Q1_SEUL', libelle: 'Seul' },
    { id: 'q1-conjoint', cle: 'Q1_CONJOINT', libelle: 'Conjoint' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const Q6: Question = {
  id: 'q6',
  cle: 'Q6',
  libelle: 'Dentaire ?',
  type: 'CHOIX_MULTIPLE',
  options: [
    { id: 'q6-aucun', cle: 'Q6_AUCUN', libelle: 'Aucun' },
    { id: 'q6-prothese', cle: 'Q6_PROTHESE', libelle: 'Prothèse' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const Q13: Question = {
  id: 'q13',
  cle: 'Q13',
  libelle: 'Répartition',
  type: 'REPARTITION_POINTS',
  options: [
    { id: 'axe-i', cle: 'Q13_IMMEDIATETE', libelle: 'Immédiateté' },
    { id: 'axe-l', cle: 'Q13_LISIBILITE', libelle: 'Lisibilité' },
    { id: 'axe-e', cle: 'Q13_EVOLUTIVITE', libelle: 'Évolutivité' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

function etatAffichant(
  question: Question,
  overrides: Partial<EtatProfil> = {},
): EtatProfil {
  return {
    profil: new Profil('p', new Date(), [question], []),
    pasAffiche: 0,
    questionAffichee: question,
    reponseAffichee: undefined,
    peutRevenir: false,
    peutAvancer: false,
    termine: false,
    ...overrides,
  };
}

function rendre(etat: EtatProfil) {
  const repondre = vi.fn<(valeurs: string[]) => Promise<void>>(async () => {});
  const revenir = vi.fn<() => void>();
  const avancer = vi.fn<() => void>();
  const utils = render(
    <Questionnaire
      etat={etat}
      repondre={repondre}
      revenir={revenir}
      avancer={avancer}
    />,
  );
  return { ...utils, repondre, revenir, avancer };
}

describe('Questionnaire — dispatch par type', () => {
  it('rend QuestionChoixUnique pour une question CHOIX_UNIQUE', () => {
    rendre(etatAffichant(Q1));
    expect(screen.queryAllByRole('radio')).toHaveLength(2);
  });

  it('rend QuestionChoixMultiple pour une question CHOIX_MULTIPLE', () => {
    rendre(etatAffichant(Q6));
    expect(screen.queryAllByRole('checkbox')).toHaveLength(2);
  });

  it('rend QuestionRepartitionPoints pour une question REPARTITION_POINTS', () => {
    rendre(etatAffichant(Q13));
    expect(screen.getByLabelText('Immédiateté')).toBeDefined();
    expect(screen.getByLabelText('Lisibilité')).toBeDefined();
    expect(screen.getByLabelText('Évolutivité')).toBeDefined();
  });
});

describe('Questionnaire — interactions', () => {
  it('appelle repondre avec les valeurs choisies à la validation', async () => {
    const user = userEvent.setup();
    const { repondre } = rendre(etatAffichant(Q1));
    await user.click(screen.getByLabelText('Seul'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    expect(repondre).toHaveBeenCalledWith(['q1-seul']);
  });

  it('affiche "Fin" quand questionAffichee est undefined', () => {
    rendre(etatAffichant(Q1, { questionAffichee: undefined, termine: true }));
    expect(screen.queryByText('Fin')).not.toBeNull();
  });
});

describe('Questionnaire — navigation', () => {
  it('bouton Précédent désactivé quand peutRevenir=false', () => {
    rendre(etatAffichant(Q1, { peutRevenir: false }));
    expect(
      (screen.getByRole('button', { name: /précédent/i }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it('bouton Suivant désactivé quand peutAvancer=false', () => {
    rendre(etatAffichant(Q1, { peutAvancer: false }));
    expect(
      (screen.getByRole('button', { name: /suivant/i }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it('bouton Précédent appelle revenir au clic', async () => {
    const user = userEvent.setup();
    const { revenir } = rendre(etatAffichant(Q1, { peutRevenir: true }));
    await user.click(screen.getByRole('button', { name: /précédent/i }));
    expect(revenir).toHaveBeenCalled();
  });

  it('pré-remplit la réponse courante quand reponseAffichee est fournie', () => {
    const reponse: Reponse = {
      id: 'r',
      question: Q1,
      valeurs: ['q1-seul'],
    };
    rendre(etatAffichant(Q1, { reponseAffichee: reponse }));
    expect((screen.getByLabelText('Seul') as HTMLInputElement).checked).toBe(
      true,
    );
  });
});
