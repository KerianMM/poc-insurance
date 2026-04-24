import { fireEvent, render, screen } from '@testing-library/react';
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

function reglerSlider(libelle: string, valeur: string): void {
  fireEvent.change(screen.getByLabelText(libelle), {
    target: { value: valeur },
  });
}

describe('QuestionRepartitionPoints', () => {
  it('affiche le libellé et un slider par axe', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Répartissez 5 points')).toBeDefined();
    expect(screen.getByLabelText('Immédiateté')).toBeDefined();
    expect(screen.getByLabelText('Lisibilité')).toBeDefined();
    expect(screen.getByLabelText('Évolutivité')).toBeDefined();
  });

  it('rend des sliders à 0 quand reponseInitiale est undefined', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    expect((screen.getByLabelText('Immédiateté') as HTMLInputElement).value).toBe('0');
    expect((screen.getByLabelText('Lisibilité') as HTMLInputElement).value).toBe('0');
    expect((screen.getByLabelText('Évolutivité') as HTMLInputElement).value).toBe('0');
  });

  it('pré-remplit les sliders depuis reponseInitiale', () => {
    const reponse: Reponse = {
      id: 'r1',
      question: Q,
      valeurs: ['2', '2', '1'],
    };
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={reponse}
        onChange={vi.fn()}
      />,
    );
    expect((screen.getByLabelText('Immédiateté') as HTMLInputElement).value).toBe('2');
    expect((screen.getByLabelText('Lisibilité') as HTMLInputElement).value).toBe('2');
    expect((screen.getByLabelText('Évolutivité') as HTMLInputElement).value).toBe('1');
  });

  it('notifie onChange au mount avec les valeurs initiales à 0 et valide=false', () => {
    const onChange = vi.fn();
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={onChange}
      />,
    );
    expect(onChange).toHaveBeenCalledWith(['0', '0', '0'], false);
  });

  it('notifie valide=false tant que la somme ≠ 5', () => {
    const onChange = vi.fn();
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={onChange}
      />,
    );
    reglerSlider('Immédiateté', '2');
    reglerSlider('Lisibilité', '2');
    reglerSlider('Évolutivité', '2');
    expect(onChange).toHaveBeenLastCalledWith(['2', '2', '2'], false);
  });

  it('notifie valide=true quand la somme vaut 5', () => {
    const onChange = vi.fn();
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={onChange}
      />,
    );
    reglerSlider('Immédiateté', '2');
    reglerSlider('Lisibilité', '2');
    reglerSlider('Évolutivité', '1');
    expect(onChange).toHaveBeenLastCalledWith(['2', '2', '1'], true);
  });

  it('affiche le compteur "X / 5 points" qui évolue avec la somme', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText('0 / 5 points')).toBeDefined();
    reglerSlider('Immédiateté', '3');
    expect(screen.getByText('3 / 5 points')).toBeDefined();
  });

  it('indique les points restants à répartir sous la somme', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText(/il reste 5 points/i)).toBeDefined();
    reglerSlider('Immédiateté', '5');
    expect(screen.getByText(/répartition complète/i)).toBeDefined();
  });

  it('annonce la valeur du slider en toutes lettres via aria-valuetext', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const slider = screen.getByLabelText('Immédiateté');
    expect(slider.getAttribute('aria-valuetext')).toBe('0 point');
    reglerSlider('Immédiateté', '1');
    expect(slider.getAttribute('aria-valuetext')).toBe('1 point');
    reglerSlider('Immédiateté', '3');
    expect(slider.getAttribute('aria-valuetext')).toBe('3 points');
  });

  it('place le compteur dans une région live pour annoncer les changements', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const region = screen.getByRole('status');
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.textContent).toMatch(/0 \/ 5 points/);
  });

  it('place le focus sur le premier slider au montage', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    expect(document.activeElement).toBe(screen.getByLabelText('Immédiateté'));
  });

  it('regroupe les sliders dans un role="group" étiqueté par le titre', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const groupe = screen.getByRole('group', { name: /répartissez 5 points/i });
    expect(groupe).toBeDefined();
  });

  it('le groupe est décrit par aide et compteur via aria-describedby', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    const groupe = screen.getByRole('group', { name: /répartissez 5 points/i });
    const attr = groupe.getAttribute('aria-describedby');
    expect(attr).toBeTruthy();
    const ids = attr!.split(/\s+/).filter(Boolean);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    for (const id of ids) {
      expect(document.getElementById(id)).not.toBeNull();
    }
  });

  it('affiche "en trop" quand la somme dépasse 5', () => {
    render(
      <QuestionRepartitionPoints
        question={Q}
        reponseInitiale={undefined}
        onChange={vi.fn()}
      />,
    );
    reglerSlider('Immédiateté', '3');
    reglerSlider('Lisibilité', '3');
    expect(screen.getByText(/1 point en trop/i)).toBeDefined();
  });
});
