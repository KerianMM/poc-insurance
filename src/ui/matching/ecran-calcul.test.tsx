import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EvaluationBesoinsService } from '../../domain/matching/evaluation-besoins-service';
import { ExpressionBesoinsService } from '../../domain/matching/expression-besoins-service';
import { creerCatalogueEvaluations } from '../../domain/matching/evaluation-setup';
import { creerCatalogueRegles } from '../../domain/matching/matching-setup';
import { creerFabriqueMateriauNarratif } from '../../domain/matching/narratif-setup';
import type { Offre } from '../../domain/matching/offre';
import type { Ponderations } from '../../domain/matching/ponderations';
import type { PonderationsRepository } from '../../domain/matching/ponderations-repository';
import type { Recommandation } from '../../domain/matching/recommandation';
import type { RecommandationRepository } from '../../domain/matching/recommandation-repository';
import type { ReponseMatching } from '../../domain/matching/reponse-matching';
import type { ReponsesMatchingRepository } from '../../domain/matching/reponses-matching-repository';
import { SelectionService } from '../../domain/matching/selection-service';
import { EcranCalcul } from './ecran-calcul';
import { MatchingProvider } from './matching-context';

function repoFixe(reponses: readonly ReponseMatching[]): ReponsesMatchingRepository {
  return { chargerPourProfil: () => reponses };
}

function ponderationsFixe(ponderations: Ponderations | null): PonderationsRepository {
  return { chargerPourProfil: () => ponderations };
}

function recoRepoMemoire(): RecommandationRepository {
  const store = new Map<string, Recommandation>();
  return {
    chargerPourProfil: (id) => store.get(id) ?? null,
    enregistrer: (id, reco) => {
      store.set(id, reco);
    },
  };
}

const PONDERATIONS_EQUILIBRE: Ponderations = {
  immediatete: 2,
  lisibilite: 2,
  evolutivite: 1,
};

const REPONSES_OPTIQUE: ReponseMatching[] = [
  { cleQuestion: 'OPTIQUE', clesOptions: ['OPTIQUE_OUI'] },
  { cleQuestion: 'OPTIQUE_COMPLEXE', clesOptions: ['OPTIQUE_COMPLEXE_NON'] },
];

const OFFRE_TEST: Offre = {
  id: 'offre-a',
  nom: 'Offre A',
  assureur: 'ASSURTEST',
  composants: [
    {
      nom: 'BASE',
      type: 'BASE',
      garanties: [
        {
          unite: 'forfait €',
          montant: '200€',
          conditions: '',
          subtilite: '',
          besoinId: 'OPTIQUE',
        },
      ],
    },
  ],
  caracteristiques: [],
  anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' },
};

function rendreEcran(
  reponses: readonly ReponseMatching[],
  offres: readonly Offre[] = [OFFRE_TEST],
  onModifier: () => void = () => {},
  ponderations: Ponderations | null = PONDERATIONS_EQUILIBRE,
  recommandationRepository: RecommandationRepository = recoRepoMemoire(),
) {
  const evaluationService = new EvaluationBesoinsService(
    creerCatalogueEvaluations(),
  );
  return render(
    <MatchingProvider
      expressionService={new ExpressionBesoinsService(creerCatalogueRegles())}
      evaluationService={evaluationService}
      selectionService={new SelectionService(evaluationService)}
      fabriqueMateriauNarratif={creerFabriqueMateriauNarratif()}
      reponsesRepository={repoFixe(reponses)}
      ponderationsRepository={ponderationsFixe(ponderations)}
      recommandationRepository={recommandationRepository}
      offres={offres}
    >
      <EcranCalcul profilId="p-test" onModifier={onModifier} />
    </MatchingProvider>,
  );
}

describe('EcranCalcul', () => {
  it('affiche les besoins exprimés issus des réponses chargées', () => {
    rendreEcran(REPONSES_OPTIQUE);
    const sectionBesoins = screen.getByRole('heading', {
      name: /Étape 1 — Besoins exprimés/i,
    }).parentElement!;
    expect(within(sectionBesoins).getByText('OPTIQUE')).toBeDefined();
    expect(within(sectionBesoins).getByText('simples')).toBeDefined();
  });

  it('affiche les réponses chargées dans la section entrées', () => {
    rendreEcran(REPONSES_OPTIQUE);
    expect(screen.getByText(/\(2\)/)).toBeDefined();
    expect(screen.getAllByText(/OPTIQUE/)[0]).toBeDefined();
  });

  it("affiche 'Aucun besoin exprimé' quand aucune réponse ne déclenche de règle", () => {
    rendreEcran([]);
    expect(
      screen.getByText(/Aucun besoin exprimé \(profil au socle\)/),
    ).toBeDefined();
  });

  it("affiche l'évaluation de l'offre sélectionnée avec etat ADEQUAT", () => {
    rendreEcran(REPONSES_OPTIQUE);
    const sectionEval = screen.getByRole('heading', {
      name: /Étape 2 — Évaluation par offre/i,
    }).parentElement!;
    expect(within(sectionEval).getByText('ADEQUAT')).toBeDefined();
  });

  it("affiche 'Aucune offre disponible' quand le catalogue est vide", () => {
    rendreEcran(REPONSES_OPTIQUE, []);
    expect(screen.getByText(/Aucune offre disponible/)).toBeDefined();
  });

  it('appelle onModifier au clic sur "Modifier mes réponses"', async () => {
    const user = userEvent.setup();
    const onModifier = vi.fn<() => void>();
    rendreEcran(REPONSES_OPTIQUE, [OFFRE_TEST], onModifier);
    await user.click(screen.getByRole('button', { name: /modifier mes réponses/i }));
    expect(onModifier).toHaveBeenCalled();
  });

  it('affiche les priorités', () => {
    rendreEcran(REPONSES_OPTIQUE, [OFFRE_TEST], () => {}, {
      immediatete: 5,
      lisibilite: 0,
      evolutivite: 0,
    });
    const sectionPond = screen.getByRole('heading', {
      name: /priorités/i,
    }).parentElement!;
    expect(within(sectionPond).getByText('Immédiateté')).toBeDefined();
    expect(within(sectionPond).getByText('5')).toBeDefined();
  });

  it("affiche 'Priorités non renseignées' quand les pondérations sont null", () => {
    rendreEcran(REPONSES_OPTIQUE, [OFFRE_TEST], () => {}, null);
    expect(screen.getByText(/Priorités non renseignées/)).toBeDefined();
  });

  it('affiche la recommandation calculée avec son scénario et ses offres', () => {
    rendreEcran(REPONSES_OPTIQUE);
    const sectionReco = screen.getByRole('heading', {
      name: /Étape 3 — Recommandation/i,
    }).parentElement!;
    expect(within(sectionReco).getByText(/Scénario/)).toBeDefined();
    expect(within(sectionReco).getByText('Offre A')).toBeDefined();
    expect(within(sectionReco).getByText('ASSURTEST')).toBeDefined();
  });

  it("affiche 'Recommandation indisponible' quand pondérations null", () => {
    rendreEcran(REPONSES_OPTIQUE, [OFFRE_TEST], () => {}, null);
    expect(screen.getByText(/Recommandation indisponible/)).toBeDefined();
  });

  it('persiste la recommandation via le repository à chaque render', () => {
    const repository = recoRepoMemoire();
    rendreEcran(REPONSES_OPTIQUE, [OFFRE_TEST], () => {}, PONDERATIONS_EQUILIBRE, repository);
    expect(repository.chargerPourProfil('p-test')).not.toBeNull();
  });
});
