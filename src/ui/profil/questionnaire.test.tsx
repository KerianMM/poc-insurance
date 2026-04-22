import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Profil } from '../../domain/profil/profil.ts';
import type { ProfilRepository } from '../../domain/profil/profil-repository.ts';
import type { Question } from '../../domain/profil/question.ts';
import { ProfilProvider } from './profil-context.tsx';
import { Questionnaire } from './questionnaire.tsx';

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

class FakeProfilRepository implements ProfilRepository {
  private readonly profils = new Map<string, Profil>();
  private nextId = 1;

  constructor(private readonly catalogue: readonly Question[]) {}

  async creerNouveau(): Promise<Profil> {
    const id = `p-${this.nextId++}`;
    const profil = new Profil(id, new Date(), this.catalogue, []);
    this.profils.set(id, profil);
    return profil;
  }

  async charger(id: string): Promise<Profil | null> {
    return this.profils.get(id) ?? null;
  }

  async enregistrer(profil: Profil): Promise<void> {
    this.profils.set(profil.id, profil);
  }
}

function renderQuestionnaire(catalogue: readonly Question[]) {
  const repo = new FakeProfilRepository(catalogue);
  return render(
    <ProfilProvider repository={repo}>
      <Questionnaire />
    </ProfilProvider>,
  );
}

describe('Questionnaire — dispatch par type', () => {
  it('rend QuestionChoixUnique pour une question CHOIX_UNIQUE', async () => {
    renderQuestionnaire([Q1]);
    await waitFor(() =>
      expect(screen.queryAllByRole('radio')).toHaveLength(2),
    );
  });

  it('rend QuestionChoixMultiple pour une question CHOIX_MULTIPLE', async () => {
    renderQuestionnaire([Q6]);
    await waitFor(() =>
      expect(screen.queryAllByRole('checkbox')).toHaveLength(2),
    );
  });

  it('rend QuestionRepartitionPoints pour une question REPARTITION_POINTS', async () => {
    renderQuestionnaire([Q13]);
    await waitFor(() =>
      expect(screen.queryByLabelText('Immédiateté')).not.toBeNull(),
    );
    expect(screen.getByLabelText('Lisibilité')).toBeDefined();
    expect(screen.getByLabelText('Évolutivité')).toBeDefined();
  });
});

describe('Questionnaire — progression', () => {
  it('passe à la question suivante après validation', async () => {
    const user = userEvent.setup();
    renderQuestionnaire([Q1, Q6]);
    await waitFor(() => expect(screen.queryByText('Qui couvrir ?')).not.toBeNull());
    await user.click(screen.getByLabelText('Seul'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    await waitFor(() => expect(screen.queryByText('Dentaire ?')).not.toBeNull());
  });

  it('affiche "Fin" quand toutes les questions sont répondues', async () => {
    const user = userEvent.setup();
    renderQuestionnaire([Q1]);
    await waitFor(() => expect(screen.queryByText('Qui couvrir ?')).not.toBeNull());
    await user.click(screen.getByLabelText('Seul'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    await waitFor(() => expect(screen.queryByText('Fin')).not.toBeNull());
  });
});

describe('Questionnaire — navigation', () => {
  it('bouton Précédent désactivé à la première question', async () => {
    renderQuestionnaire([Q1]);
    await waitFor(() => expect(screen.queryByText('Qui couvrir ?')).not.toBeNull());
    const precedent = screen.getByRole('button', { name: /précédent/i }) as HTMLButtonElement;
    expect(precedent.disabled).toBe(true);
  });

  it('bouton Suivant désactivé tant qu\'aucune réponse n\'a été donnée', async () => {
    renderQuestionnaire([Q1, Q6]);
    await waitFor(() => expect(screen.queryByText('Qui couvrir ?')).not.toBeNull());
    const suivant = screen.getByRole('button', { name: /suivant/i }) as HTMLButtonElement;
    expect(suivant.disabled).toBe(true);
  });

  it('bouton Précédent actif après avoir répondu à une question', async () => {
    const user = userEvent.setup();
    renderQuestionnaire([Q1, Q6]);
    await waitFor(() => expect(screen.queryByText('Qui couvrir ?')).not.toBeNull());
    await user.click(screen.getByLabelText('Seul'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    await waitFor(() => expect(screen.queryByText('Dentaire ?')).not.toBeNull());
    const precedent = screen.getByRole('button', { name: /précédent/i }) as HTMLButtonElement;
    expect(precedent.disabled).toBe(false);
  });

  it('Précédent ramène à la question précédente avec la réponse pré-remplie', async () => {
    const user = userEvent.setup();
    renderQuestionnaire([Q1, Q6]);
    await waitFor(() => expect(screen.queryByText('Qui couvrir ?')).not.toBeNull());
    await user.click(screen.getByLabelText('Seul'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    await waitFor(() => expect(screen.queryByText('Dentaire ?')).not.toBeNull());
    await user.click(screen.getByRole('button', { name: /précédent/i }));
    await waitFor(() => expect(screen.queryByText('Qui couvrir ?')).not.toBeNull());
    expect((screen.getByLabelText('Seul') as HTMLInputElement).checked).toBe(true);
  });
});
