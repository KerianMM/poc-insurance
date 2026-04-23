import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EvaluationBesoinsService } from '../domain/matching/evaluation-besoin/evaluation-besoins-service.ts';
import { ExpressionBesoinsService } from '../domain/matching/expression-besoin/expression-besoins-service.ts';
import { creerCatalogueEvaluations } from '../domain/matching/evaluation-besoin/evaluation-setup.ts';
import { creerCatalogueRegles } from '../domain/matching/matching-setup.ts';
import { creerFabriqueMateriauNarratif } from '../domain/matching/narratif/narratif-setup.ts';
import type { PonderationsRepository } from '../domain/matching/ponderations-repository.ts';
import type { Recommandation } from '../domain/matching/recommandation.ts';
import type { RecommandationRepository } from '../domain/matching/recommandation-repository.ts';
import type { ReponsesMatchingRepository } from '../domain/matching/reponses-matching-repository.ts';
import { SelectionService } from '../domain/matching/selection-service.ts';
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
const recoRepoVide: RecommandationRepository = {
  chargerPourProfil: () => null,
  enregistrer: (_id: string, _reco: Recommandation) => {},
};

function rendre() {
  const repository = new FakeProfilRepository([FOYER]);
  const evaluationService = new EvaluationBesoinsService(
    creerCatalogueEvaluations(),
  );
  return render(
    <ProfilProvider repository={repository}>
      <MatchingProvider
        expressionService={new ExpressionBesoinsService(creerCatalogueRegles())}
        evaluationService={evaluationService}
        selectionService={new SelectionService(evaluationService)}
        fabriqueMateriauNarratif={creerFabriqueMateriauNarratif()}
        reponsesRepository={reponsesVides}
        ponderationsRepository={ponderationsNulles}
        recommandationRepository={recoRepoVide}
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

  it("transite vers l'écran de matching après la dernière question", async () => {
    const user = userEvent.setup();
    rendre();
    await waitFor(() =>
      expect(screen.queryByText('Qui couvrir ?')).not.toBeNull(),
    );
    await user.click(screen.getByLabelText('Seul'));
    await user.click(screen.getByRole('button', { name: /^suivant$/i }));
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: /modifier mes réponses/i }),
      ).not.toBeNull(),
    );
  });

  it("affiche le hero de chargement tant que le profil n'est pas créé", () => {
    const neverResolves = new Promise<Profil>(() => {});
    const repoLent: ProfilRepository = {
      creerNouveau: () => neverResolves,
      charger: async () => null,
      enregistrer: async () => {},
    };
    const evaluationService = new EvaluationBesoinsService(
      creerCatalogueEvaluations(),
    );
    render(
      <ProfilProvider repository={repoLent}>
        <MatchingProvider
          expressionService={new ExpressionBesoinsService(creerCatalogueRegles())}
          evaluationService={evaluationService}
          selectionService={new SelectionService(evaluationService)}
          fabriqueMateriauNarratif={creerFabriqueMateriauNarratif()}
          reponsesRepository={reponsesVides}
          ponderationsRepository={ponderationsNulles}
          recommandationRepository={recoRepoVide}
          offres={[]}
        >
          <App />
        </MatchingProvider>
      </ProfilProvider>,
    );
    expect(screen.getByRole('status')).toBeDefined();
    expect(screen.getByText(/chargement/i)).toBeDefined();
  });

  it('revient au Questionnaire via "Modifier mes réponses" depuis l\'écran de matching', async () => {
    const user = userEvent.setup();
    rendre();
    await waitFor(() =>
      expect(screen.queryByText('Qui couvrir ?')).not.toBeNull(),
    );
    await user.click(screen.getByLabelText('Seul'));
    await user.click(screen.getByRole('button', { name: /^suivant$/i }));
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: /modifier mes réponses/i }),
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
