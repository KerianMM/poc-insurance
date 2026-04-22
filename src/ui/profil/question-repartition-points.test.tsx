import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';
import { QuestionRepartitionPoints } from './question-repartition-points.tsx';

const Q: Question = {
  id: 'q13',
  cle: 'PRIORITES',
  libelle: 'Répartissez 5 points',
  type: 'REPARTITION_POINTS',
  options: [
    { id: 'axe-i', cle: 'PRIORITES_IMMEDIATETE', libelle: 'Immédiateté' },
    { id: 'axe-l', cle: 'PRIORITES_LISIBILITE', libelle: 'Lisibilité' },
    { id: 'axe-e', cle: 'PRIORITES_EVOLUTIVITE', libelle: 'Évolutivité' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

describe('QuestionRepartitionPoints', () => {
  it('affiche le libellé et un input numérique par axe', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    expect(screen.getByText('Répartissez 5 points')).toBeDefined();
    expect(screen.getByLabelText('Immédiateté')).toBeDefined();
    expect(screen.getByLabelText('Lisibilité')).toBeDefined();
    expect(screen.getByLabelText('Évolutivité')).toBeDefined();
  });

  it('rend des inputs vides quand reponseInitiale est undefined', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    expect((screen.getByLabelText('Immédiateté') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Lisibilité') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Évolutivité') as HTMLInputElement).value).toBe('');
  });

  it('pré-remplit les inputs depuis reponseInitiale', () => {
    const reponse: Reponse = {
      id: 'r1',
      question: Q,
      valeurs: ['2', '2', '1'],
    };
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={reponse}
        onValider={vi.fn()}
      />,
    );
    expect((screen.getByLabelText('Immédiateté') as HTMLInputElement).value).toBe('2');
    expect((screen.getByLabelText('Lisibilité') as HTMLInputElement).value).toBe('2');
    expect((screen.getByLabelText('Évolutivité') as HTMLInputElement).value).toBe('1');
  });

  it('désactive Valider si la somme ≠ 5', async () => {
    const user = userEvent.setup();
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    await user.type(screen.getByLabelText('Immédiateté'), '2');
    await user.type(screen.getByLabelText('Lisibilité'), '2');
    await user.type(screen.getByLabelText('Évolutivité'), '2');
    const bouton = screen.getByRole('button', { name: /valider/i }) as HTMLButtonElement;
    expect(bouton.disabled).toBe(true);
  });

  it('active Valider si la somme vaut 5', async () => {
    const user = userEvent.setup();
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    await user.type(screen.getByLabelText('Immédiateté'), '2');
    await user.type(screen.getByLabelText('Lisibilité'), '2');
    await user.type(screen.getByLabelText('Évolutivité'), '1');
    const bouton = screen.getByRole('button', { name: /valider/i }) as HTMLButtonElement;
    expect(bouton.disabled).toBe(false);
  });

  it('désactive Valider si une valeur est négative', async () => {
    const user = userEvent.setup();
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onValider={vi.fn()}
      />,
    );
    await user.type(screen.getByLabelText('Immédiateté'), '7');
    await user.type(screen.getByLabelText('Lisibilité'), '-1');
    await user.type(screen.getByLabelText('Évolutivité'), '-1');
    const bouton = screen.getByRole('button', { name: /valider/i }) as HTMLButtonElement;
    expect(bouton.disabled).toBe(true);
  });

  it('appelle onValider avec les valeurs entières sous forme de string', async () => {
    const user = userEvent.setup();
    const onValider = vi.fn();
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onValider={onValider}
      />,
    );
    await user.type(screen.getByLabelText('Immédiateté'), '5');
    await user.type(screen.getByLabelText('Lisibilité'), '0');
    await user.type(screen.getByLabelText('Évolutivité'), '0');
    await user.click(screen.getByRole('button', { name: /valider/i }));
    expect(onValider).toHaveBeenCalledWith(['5', '0', '0']);
  });
});
