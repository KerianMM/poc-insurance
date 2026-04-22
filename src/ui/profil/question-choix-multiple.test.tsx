import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';
import { QuestionChoixMultiple } from './question-choix-multiple.tsx';

const Q: Question = {
  id: 'q6',
  cle: 'DENTAIRE',
  libelle: 'Soins dentaires prévus ?',
  type: 'CHOIX_MULTIPLE',
  options: [
    { id: 'opt-aucun', cle: 'DENTAIRE_AUCUN', libelle: 'Aucun' },
    { id: 'opt-prothese', cle: 'DENTAIRE_PROTHESE', libelle: 'Prothèse' },
    { id: 'opt-implant', cle: 'DENTAIRE_IMPLANT', libelle: 'Implant' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

describe('QuestionChoixMultiple', () => {
  it('affiche le libellé et une case à cocher par option', () => {
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    expect(screen.getByText('Soins dentaires prévus ?')).toBeDefined();
    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
  });

  it('ne pré-coche aucune case si reponseInitiale est undefined', () => {
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    const cases = screen.getAllByRole('checkbox') as HTMLInputElement[];
    expect(cases.every((c) => !c.checked)).toBe(true);
  });

  it('pré-coche les cases correspondant à reponseInitiale', () => {
    const reponse: Reponse = {
      id: 'r1',
      question: Q,
      valeurs: ['opt-prothese', 'opt-implant'],
    };
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={reponse}
        onValider={vi.fn()}
      />,
    );
    expect((screen.getByLabelText('Prothèse') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('Implant') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('Aucun') as HTMLInputElement).checked).toBe(false);
  });

  it('désactive Valider tant qu\'aucune case n\'est cochée', () => {
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    const bouton = screen.getByRole('button', { name: /valider/i }) as HTMLButtonElement;
    expect(bouton.disabled).toBe(true);
  });

  it('active Valider dès qu\'une case est cochée', async () => {
    const user = userEvent.setup();
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    await user.click(screen.getByLabelText('Prothèse'));
    const bouton = screen.getByRole('button', { name: /valider/i }) as HTMLButtonElement;
    expect(bouton.disabled).toBe(false);
  });

  it('appelle onValider avec les ids cochés', async () => {
    const user = userEvent.setup();
    const onValider = vi.fn();
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onValider={onValider}
      />,
    );
    await user.click(screen.getByLabelText('Prothèse'));
    await user.click(screen.getByLabelText('Implant'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    expect(onValider).toHaveBeenCalledWith(['opt-prothese', 'opt-implant']);
  });

  it('décocher une case la retire du prochain onValider', async () => {
    const user = userEvent.setup();
    const onValider = vi.fn();
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onValider={onValider}
      />,
    );
    await user.click(screen.getByLabelText('Prothèse'));
    await user.click(screen.getByLabelText('Implant'));
    await user.click(screen.getByLabelText('Prothèse'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    expect(onValider).toHaveBeenCalledWith(['opt-implant']);
  });
});
