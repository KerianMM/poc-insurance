import { render, screen, within } from '@testing-library/react';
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
        onChange={vi.fn()}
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
        onChange={vi.fn()}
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
        onChange={vi.fn()}
      />,
    );
    expect((screen.getByLabelText('Prothèse') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('Implant') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('Aucun') as HTMLInputElement).checked).toBe(false);
  });

  it('notifie onChange au mount avec [] et valide=false quand aucune reponseInitiale', () => {
    const onChange = vi.fn();
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onChange={onChange}
      />,
    );
    expect(onChange).toHaveBeenCalledWith([], false);
  });

  it('notifie onChange au mount avec les valeurs initiales et valide=true', () => {
    const onChange = vi.fn();
    const reponse: Reponse = {
      id: 'r1',
      question: Q,
      valeurs: ['opt-prothese'],
    };
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={reponse}
        onChange={onChange}
      />,
    );
    expect(onChange).toHaveBeenCalledWith(['opt-prothese'], true);
  });

  it('notifie onChange avec les ids cochés et valide=true', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByLabelText('Prothèse'));
    await user.click(screen.getByLabelText('Implant'));
    expect(onChange).toHaveBeenLastCalledWith(['opt-prothese', 'opt-implant'], true);
  });

  it('décocher une case la retire du prochain onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByLabelText('Prothèse'));
    await user.click(screen.getByLabelText('Implant'));
    await user.click(screen.getByLabelText('Prothèse'));
    expect(onChange).toHaveBeenLastCalledWith(['opt-implant'], true);
  });

  it('revient à valide=false quand toutes les cases sont décochées', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByLabelText('Prothèse'));
    await user.click(screen.getByLabelText('Prothèse'));
    expect(onChange).toHaveBeenLastCalledWith([], false);
  });

  it('expose les options dans un groupe étiqueté par le titre de la question', () => {
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const groupe = screen.getByRole('group', {
      name: /soins dentaires prévus/i,
    });
    expect(groupe).toBeDefined();
    expect(within(groupe).getAllByRole('checkbox')).toHaveLength(3);
  });

  it('place le focus sur le titre de la question au montage', () => {
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const titre = screen.getByRole('heading', {
      name: /soins dentaires prévus/i,
    });
    expect(document.activeElement).toBe(titre);
  });

  it('rend le titre avec tabIndex=-1 (focus programmatique, hors tab order)', () => {
    render(
      <QuestionChoixMultiple
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const titre = screen.getByRole('heading', {
      name: /soins dentaires prévus/i,
    });
    expect((titre as HTMLElement).tabIndex).toBe(-1);
  });

  describe('navigation clavier — roving tabindex', () => {
    it('initialement, seule la première case est dans l\'ordre de tabulation', () => {
      render(
        <QuestionChoixMultiple
          question={Q}
          reponseInitiale={undefined}
          onChange={vi.fn()}
        />,
      );
      const cases = screen.getAllByRole('checkbox') as HTMLInputElement[];
      expect(cases[0].tabIndex).toBe(0);
      expect(cases[1].tabIndex).toBe(-1);
      expect(cases[2].tabIndex).toBe(-1);
    });

    it('flèche bas déplace le focus sur la case suivante', async () => {
      const user = userEvent.setup();
      render(
        <QuestionChoixMultiple
          question={Q}
          reponseInitiale={undefined}
          onChange={vi.fn()}
        />,
      );
      const cases = screen.getAllByRole('checkbox') as HTMLInputElement[];
      cases[0].focus();
      await user.keyboard('{ArrowDown}');
      expect(document.activeElement).toBe(cases[1]);
      expect(cases[1].tabIndex).toBe(0);
      expect(cases[0].tabIndex).toBe(-1);
    });

    it('flèche haut déplace le focus sur la case précédente', async () => {
      const user = userEvent.setup();
      render(
        <QuestionChoixMultiple
          question={Q}
          reponseInitiale={undefined}
          onChange={vi.fn()}
        />,
      );
      const cases = screen.getAllByRole('checkbox') as HTMLInputElement[];
      cases[1].focus();
      await user.keyboard('{ArrowUp}');
      expect(document.activeElement).toBe(cases[0]);
    });

    it('flèche bas depuis la dernière option boucle sur la première', async () => {
      const user = userEvent.setup();
      render(
        <QuestionChoixMultiple
          question={Q}
          reponseInitiale={undefined}
          onChange={vi.fn()}
        />,
      );
      const cases = screen.getAllByRole('checkbox') as HTMLInputElement[];
      cases[2].focus();
      await user.keyboard('{ArrowDown}');
      expect(document.activeElement).toBe(cases[0]);
    });

    it('flèche haut depuis la première option boucle sur la dernière', async () => {
      const user = userEvent.setup();
      render(
        <QuestionChoixMultiple
          question={Q}
          reponseInitiale={undefined}
          onChange={vi.fn()}
        />,
      );
      const cases = screen.getAllByRole('checkbox') as HTMLInputElement[];
      cases[0].focus();
      await user.keyboard('{ArrowUp}');
      expect(document.activeElement).toBe(cases[2]);
    });

    it('la navigation fléchée ne coche pas les options parcourues', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <QuestionChoixMultiple
          question={Q}
          reponseInitiale={undefined}
          onChange={onChange}
        />,
      );
      const cases = screen.getAllByRole('checkbox') as HTMLInputElement[];
      cases[0].focus();
      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');
      expect(cases.every((c) => !c.checked)).toBe(true);
    });
  });
});
