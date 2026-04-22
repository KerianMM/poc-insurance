import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EvaluationBesoinsService } from '../domain/matching/evaluation-besoins-service.ts';
import { ExpressionBesoinsService } from '../domain/matching/expression-besoins-service.ts';
import { creerCatalogueEvaluations } from '../domain/matching/evaluation-setup.ts';
import { creerCatalogueRegles } from '../domain/matching/matching-setup.ts';
import type { PonderationsRepository } from '../domain/matching/ponderations-repository.ts';
import type { ReponsesMatchingRepository } from '../domain/matching/reponses-matching-repository.ts';
import { Profil } from '../domain/profil/profil.ts';
import type { ProfilRepository } from '../domain/profil/profil-repository.ts';
import type { Question } from '../domain/profil/question.ts';
import { App } from './app.tsx';
import { MatchingProvider } from './matching/matching-context.tsx';
import { ProfilProvider } from './profil/profil-context.tsx';

const FOYER: Question = {
  id: 'q1',
  cle: 'FOYER',
  libelle: 'Qui couvrir ?',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'q1-seul', cle: 'FOYER_SEUL', libelle: 'Seul' },
    { id: 'q1-conjoint', cle: 'FOYER_CONJOINT', libelle: 'Conjoint' },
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

const reponsesVides: ReponsesMatchingRepository = {
  chargerPourProfil: () => [],
};
const ponderationsNulles: PonderationsRepository = {
  chargerPourProfil: () => null,
};

function rendre() {
  const repository = new FakeProfilRepository([FOYER]);
  return render(
    <ProfilProvider repository={repository}>
      <MatchingProvider
        expressionService={new ExpressionBesoinsService(creerCatalogueRegles())}
        evaluationService={new EvaluationBesoinsService(creerCatalogueEvaluations())}
        reponsesRepository={reponsesVides}
        ponderationsRepository={ponderationsNulles}
        offres={[]}
      >
        <App />
      </MatchingProvider>
    </ProfilProvider>,
  );
}

describe('App — routing Profil ↔ Matching', () => {
  it("affiche le Questionnaire tant qu'il reste des questions à répondre", async () => {
    rendre();
    await waitFor(() =>
      expect(screen.queryByText('Qui couvrir ?')).not.toBeNull(),
    );
  });

  it("transite vers l'écran de calcul matching après la dernière question", async () => {
    const user = userEvent.setup();
    rendre();
    await waitFor(() =>
      expect(screen.queryByText('Qui couvrir ?')).not.toBeNull(),
    );
    await user.click(screen.getByLabelText('Seul'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    await waitFor(() =>
      expect(
        screen.queryByRole('heading', { name: /Écran de calcul — matching/i }),
      ).not.toBeNull(),
    );
  });

  it('revient au Questionnaire via "Modifier mes réponses" depuis l\'écran de calcul', async () => {
    const user = userEvent.setup();
    rendre();
    await waitFor(() =>
      expect(screen.queryByText('Qui couvrir ?')).not.toBeNull(),
    );
    await user.click(screen.getByLabelText('Seul'));
    await user.click(screen.getByRole('button', { name: /valider/i }));
    await waitFor(() =>
      expect(
        screen.queryByRole('heading', { name: /Écran de calcul — matching/i }),
      ).not.toBeNull(),
    );
    await user.click(
      screen.getByRole('button', { name: /modifier mes réponses/i }),
    );
    await waitFor(() =>
      expect(screen.queryByText('Qui couvrir ?')).not.toBeNull(),
    );
  });
});
