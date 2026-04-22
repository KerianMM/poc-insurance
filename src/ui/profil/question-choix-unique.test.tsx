import { render, screen, within } from '@testing-library/react';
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
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Qui voulez-vous couvrir ?')).toBeDefined();
  });

  it('affiche une radio par option avec son libellé', () => {
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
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
        onChange={vi.fn()}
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
        onChange={vi.fn()}
      />,
    );
    const conjoint = screen.getByLabelText('Moi + conjoint(e)') as HTMLInputElement;
    const seul = screen.getByLabelText('Moi seul') as HTMLInputElement;
    expect(conjoint.checked).toBe(true);
    expect(seul.checked).toBe(false);
  });

  it('notifie onChange au mount avec [] et valide=false quand aucune reponseInitiale', () => {
    const onChange = vi.fn();
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onChange={onChange}
      />,
    );
    expect(onChange).toHaveBeenCalledWith([], false);
  });

  it('notifie onChange au mount avec la valeur initiale et valide=true', () => {
    const onChange = vi.fn();
    const reponse: Reponse = { id: 'r1', question: Q, valeurs: ['opt-seul'] };
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={reponse}
        onChange={onChange}
      />,
    );
    expect(onChange).toHaveBeenCalledWith(['opt-seul'], true);
  });

  it("notifie onChange avec l'id de l'option sélectionnée et valide=true", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByLabelText('Moi seul'));
    expect(onChange).toHaveBeenLastCalledWith(['opt-seul'], true);
  });

  it('expose les options dans un radiogroup étiqueté par le titre de la question', () => {
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const groupe = screen.getByRole('radiogroup', {
      name: /qui voulez-vous couvrir/i,
    });
    expect(groupe).toBeDefined();
    expect(within(groupe).getAllByRole('radio')).toHaveLength(2);
  });

  it('place le focus sur le titre de la question au montage', () => {
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const titre = screen.getByRole('heading', {
      name: /qui voulez-vous couvrir/i,
    });
    expect(document.activeElement).toBe(titre);
  });

  it('rend le titre avec tabIndex=-1 (focus programmatique, hors tab order)', () => {
    render(
      <QuestionChoixUnique
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const titre = screen.getByRole('heading', {
      name: /qui voulez-vous couvrir/i,
    });
    expect((titre as HTMLElement).tabIndex).toBe(-1);
  });
});
