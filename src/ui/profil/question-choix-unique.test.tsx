import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';
import { QuestionChoixUnique } from './question-choix-unique.tsx';

const Q: Question = {
  id: 'q1',
  cle: 'FOYER',
  libelle: 'Qui voulez-vous couvrir ?',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'opt-seul', cle: 'FOYER_SEUL', libelle: 'Moi seul' },
    { id: 'opt-conjoint', cle: 'FOYER_CONJOINT', libelle: 'Moi + conjoint(e)' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

describe('QuestionChoixUnique', () => {
  it('affiche le libellé de la question', () => {
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    expect(screen.getByText('Qui voulez-vous couvrir ?')).toBeDefined();
  });

  it('affiche une radio par option avec son libellé', () => {
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(screen.getByLabelText('Moi seul')).toBeDefined();
    expect(screen.getByLabelText('Moi + conjoint(e)')).toBeDefined();
  });

  it('ne coche aucune option si reponseInitiale est undefined', () => {
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    const radios = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(radios.every((r) => !r.checked)).toBe(true);
  });

  it('pré-coche la radio correspondant à reponseInitiale', () => {
    const reponse: Reponse = { id: 'r1', question: Q, valeurs: ['opt-conjoint'] };
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={reponse}
        onValider={vi.fn()}
      />,
    );
    const conjoint = screen.getByLabelText('Moi + conjoint(e)') as HTMLInputElement;
    const seul = screen.getByLabelText('Moi seul') as HTMLInputElement;
    expect(conjoint.checked).toBe(true);
    expect(seul.checked).toBe(false);
  });

  it('désactive le bouton Valider tant qu\'aucune option n\'est cochée', () => {
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    const bouton = screen.getByRole('button', { name: /valider/i }) as HTMLButtonElement;
    expect(bouton.disabled).toBe(true);
  });

  it('active le bouton Valider après sélection', async () => {
    const user = userEvent.setup();
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    await user.click(screen.getByLabelText('Moi seul'));
    const bouton = screen.getByRole('button', { name: /valider/i }) as HTMLButtonElement;
    expect(bouton.disabled).toBe(false);
  });

  it('appelle onValider avec l\'id de l\'option sélectionnée', async () => {
    const user = userEvent.setup();
    const onValider = vi.fn();
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onValider={onValider}
      />,
    );
    await user.click(screen.getByLabelText('Moi seul'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    expect(onValider).toHaveBeenCalledWith(['opt-seul']);
  });
});
