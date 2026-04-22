import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EvaluationBesoinsService } from '../../domain/matching/evaluation-besoins-service';
import { ExpressionBesoinsService } from '../../domain/matching/expression-besoins-service';
import { creerCatalogueEvaluations } from '../../domain/matching/evaluation-setup';
import { creerCatalogueRegles } from '../../domain/matching/matching-setup';
import type { Offre } from '../../domain/matching/offre';
import { Profil } from '../../domain/profil/profil';
import type { Question } from '../../domain/profil/question';
import { EcranCalcul } from './ecran-calcul';
import { MatchingProvider } from './matching-context';

function questionQ5(): Question {
  return {
    id: 'q5',
    cle: 'Q5',
    libelle: 'optique',
    type: 'CHOIX_UNIQUE',
    options: [
      { id: 'q5-oui', cle: 'Q5_OUI', libelle: 'Oui' },
      { id: 'q5-non', cle: 'Q5_NON', libelle: 'Non' },
    ],
    conditionAffichage: { type: 'TOUJOURS' },
  };
}

function questionQ5_1(): Question {
  return {
    id: 'q5-1',
    cle: 'Q5_1',
    libelle: 'progressif',
    type: 'CHOIX_UNIQUE',
    options: [
      { id: 'q5-1-oui', cle: 'Q5_1_OUI', libelle: 'Oui' },
      { id: 'q5-1-non', cle: 'Q5_1_NON', libelle: 'Non' },
    ],
    conditionAffichage: {
      type: 'REPONSE_PARMI',
      questionCle: 'Q5',
      optionsCles: ['Q5_OUI'],
    },
  };
}

function profilAvecOptique(): Profil {
  const q5 = questionQ5();
  const q5_1 = questionQ5_1();
  const p = new Profil('p', new Date(), [q5, q5_1], []);
  p.repondre(q5, ['q5-oui']);
  p.repondre(q5_1, ['q5-1-non']);
  return p;
}

const OFFRE_TEST: Offre = {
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
};

function rendreEcran(profil: Profil, offres: readonly Offre[] = [OFFRE_TEST]) {
  return render(
    <MatchingProvider
      expressionService={new ExpressionBesoinsService(creerCatalogueRegles())}
      evaluationService={new EvaluationBesoinsService(creerCatalogueEvaluations())}
      offres={offres}
    >
      <EcranCalcul profil={profil} onModifier={() => {}} />
    </MatchingProvider>,
  );
}

describe('EcranCalcul', () => {
  it('affiche les besoins exprimés issus du profil', () => {
    rendreEcran(profilAvecOptique());
    const sectionBesoins = screen.getByRole('heading', {
      name: /Étape 1 — Besoins exprimés/i,
    }).parentElement!;
    expect(within(sectionBesoins).getByText('OPTIQUE')).toBeDefined();
    expect(within(sectionBesoins).getByText('simples')).toBeDefined();
  });

  it('affiche les réponses du profil dans la section entrées', () => {
    rendreEcran(profilAvecOptique());
    expect(screen.getByText(/\(2 réponses\)/)).toBeDefined();
    expect(screen.getAllByText(/Q5/)[0]).toBeDefined();
  });

  it("affiche 'Aucun besoin exprimé' quand le profil est vide", () => {
    const p = new Profil('p', new Date(), [questionQ5()], []);
    rendreEcran(p);
    expect(
      screen.getByText(/Aucun besoin exprimé \(profil au socle\)/),
    ).toBeDefined();
  });

  it('affiche l\'évaluation de l\'offre sélectionnée avec etat ADEQUAT', () => {
    rendreEcran(profilAvecOptique());
    const sectionEval = screen.getByRole('heading', {
      name: /Étape 2 — Évaluation par offre/i,
    }).parentElement!;
    expect(within(sectionEval).getByText('ADEQUAT')).toBeDefined();
  });

  it("affiche 'Aucune offre disponible' quand le catalogue est vide", () => {
    rendreEcran(profilAvecOptique(), []);
    expect(screen.getByText(/Aucune offre disponible/)).toBeDefined();
  });

  it('appelle onModifier au clic sur "Modifier mes réponses"', async () => {
    const user = userEvent.setup();
    const onModifier = vi.fn<() => void>();
    render(
      <MatchingProvider
        expressionService={new ExpressionBesoinsService(creerCatalogueRegles())}
        evaluationService={new EvaluationBesoinsService(creerCatalogueEvaluations())}
        offres={[OFFRE_TEST]}
      >
        <EcranCalcul profil={profilAvecOptique()} onModifier={onModifier} />
      </MatchingProvider>,
    );
    await user.click(screen.getByRole('button', { name: /modifier mes réponses/i }));
    expect(onModifier).toHaveBeenCalled();
  });
});
