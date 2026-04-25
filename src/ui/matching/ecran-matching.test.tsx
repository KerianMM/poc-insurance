import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EvaluationBesoinsService } from '../../domain/matching/evaluation-besoin/evaluation-besoins-service';
import { ExpressionBesoinsService } from '../../domain/matching/expression-besoin/expression-besoins-service';
import { creerCatalogueEvaluations } from '../../domain/matching/evaluation-besoin/evaluation-setup';
import { creerCatalogueRegles } from '../../domain/matching/matching-setup';
import { creerFabriqueMateriauNarratif } from '../../domain/matching/narratif/narratif-setup';
import type { Offre } from '../../domain/matching/offre';
import type { Ponderations } from '../../domain/matching/ponderations';
import type { PonderationsRepository } from '../../domain/matching/ponderations-repository';
import type { Recommandation } from '../../domain/matching/recommandation';
import type { RecommandationRepository } from '../../domain/matching/recommandation-repository';
import type { ReponseMatching } from '../../domain/matching/reponse-matching';
import type { ReponsesMatchingRepository } from '../../domain/matching/reponses-matching-repository';
import { SelectionService } from '../../domain/matching/selection-service';
import { EcranMatching } from './ecran-matching';
import { MatchingProvider } from './matching-context';

function repoFixe(reponses: readonly ReponseMatching[]): ReponsesMatchingRepository {
  return { chargerPourProfil: () => reponses };
}

function ponderationsFixe(p: Ponderations | null): PonderationsRepository {
  return { chargerPourProfil: () => p };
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

const EQUILIBRE: Ponderations = { immediatete: 2, lisibilite: 2, evolutivite: 1 };

const ANGLES_A = {
  IMMEDIATETE: 'A : couvert dès le 1er jour',
  LISIBILITE: 'A : simple et sans surprise',
  EVOLUTIVITE: 'A : évolue avec vous',
};

const ANGLES_B = {
  IMMEDIATETE: 'B : protection immédiate',
  LISIBILITE: 'B : lisibilité maximale',
  EVOLUTIVITE: 'B : adaptable dans le temps',
};

function offreComplete(
  id: string,
  nom: string,
  angles: Offre['anglesParAxe'],
): Offre {
  return {
    id,
    nom,
    assureur: 'ASSURTEST',
    composants: [
      {
        nom: 'BASE',
        type: 'BASE',
        garanties: [
          {
            unite: 'forfait €',
            montant: '200€',
            perimetre: '',
            contraintes: [],
            besoinId: 'OPTIQUE',
          },
          {
            unite: '€/an',
            montant: '300€/an',
            perimetre: '',
            contraintes: [],
            besoinId: 'MEDECINES_DOUCES',
          },
        ],
      },
    ],
    caracteristiques: [],
    anglesParAxe: angles,
  };
}

function offreIncomplete(
  id: string,
  nom: string,
  angles: Offre['anglesParAxe'],
): Offre {
  return {
    id,
    nom,
    assureur: 'ASSURTEST',
    composants: [
      {
        nom: 'BASE',
        type: 'BASE',
        garanties: [
          {
            unite: 'forfait €',
            montant: '200€',
            perimetre: '',
            contraintes: [],
            besoinId: 'OPTIQUE',
          },
        ],
      },
    ],
    caracteristiques: [],
    anglesParAxe: angles,
  };
}

const REPONSES_OPTIQUE: ReponseMatching[] = [
  { cleQuestion: 'OPTIQUE', clesOptions: ['OPTIQUE_OUI'] },
  { cleQuestion: 'OPTIQUE_COMPLEXE', clesOptions: ['OPTIQUE_COMPLEXE_NON'] },
  { cleQuestion: 'MEDECINES_DOUCES', clesOptions: ['MEDECINES_DOUCES_REGULIER'] },
];

const ANGLES_VIDES = {
  IMMEDIATETE: '',
  LISIBILITE: '',
  EVOLUTIVITE: '',
};

function rendreEcran(
  reponses: readonly ReponseMatching[],
  offres: readonly Offre[],
  onModifier: () => void = () => {},
  ponderations: Ponderations | null = EQUILIBRE,
  onComparer: (offreRecommandeeId: string) => void = () => {},
) {
  const evaluationService = new EvaluationBesoinsService(creerCatalogueEvaluations());
  return render(
    <MatchingProvider
      expressionService={new ExpressionBesoinsService(creerCatalogueRegles())}
      evaluationService={evaluationService}
      selectionService={new SelectionService(evaluationService)}
      fabriqueMateriauNarratif={creerFabriqueMateriauNarratif()}
      reponsesRepository={repoFixe(reponses)}
      ponderationsRepository={ponderationsFixe(ponderations)}
      recommandationRepository={recoRepoMemoire()}
      offres={offres}
    >
      <EcranMatching
        profilId="p-test"
        onModifier={onModifier}
        onComparer={onComparer}
      />
    </MatchingProvider>,
  );
}

describe('EcranMatching — restitution du profil', () => {
  it("affiche une section 'Voici ce que nous avons compris'", () => {
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)]);
    expect(
      screen.getByRole('heading', { name: /voici ce que nous avons compris/i }),
    ).toBeDefined();
  });

  it('liste les besoins exprimés du profil (avec libellés humains)', () => {
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)]);
    const titre = screen.getByRole('heading', {
      name: /voici ce que nous avons compris/i,
    });
    const section = titre.closest('section') as HTMLElement;
    expect(within(section).getByText(/Optique/)).toBeDefined();
  });

  it("appelle onModifier au clic sur le bouton 'modifier mes réponses'", async () => {
    const onModifier = vi.fn<() => void>();
    const user = userEvent.setup();
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)], onModifier);
    await user.click(screen.getByRole('button', { name: /modifier mes réponses/i }));
    expect(onModifier).toHaveBeenCalled();
  });

  it("affiche 'Aucun besoin particulier' quand aucun besoin n'est exprimé", () => {
    rendreEcran([], [offreComplete('A', 'Offre A', ANGLES_A)]);
    expect(screen.getByText(/aucun besoin particulier/i)).toBeDefined();
  });

  it('affiche le bandeau scenario + priorités au-dessus des offres', () => {
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)]);
    expect(screen.getByText(/vous privilégiez/i)).toBeDefined();
  });
});

describe('EcranMatching — affichage des offres', () => {
  it('rend une carte par offre recommandée', () => {
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it("affiche l'angle de la gamme sur chaque carte", () => {
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    // Répartition équilibrée 2/2/1 → IMMEDIATETE gagne (ORDRE_AXES)
    const articles = screen.getAllByRole('article');
    expect(within(articles[0]).getByText(/1er jour|immédiate/i)).toBeDefined();
  });

  it("affiche la section 'Pour vous' avec les points forts", () => {
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    expect(screen.getAllByText(/pour vous/i).length).toBeGreaterThan(0);
  });

  it("affiche la section 'À accepter' pour chaque offre", () => {
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    expect(screen.getAllByText(/à accepter/i).length).toBeGreaterThan(0);
  });

  it("affiche les boutons Souscrire et 'Voir ce qui compte pour vous' sur chaque carte", () => {
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    expect(screen.getAllByRole('button', { name: /souscrire/i })).toHaveLength(2);
    expect(
      screen.getAllByRole('button', { name: /voir ce qui compte pour vous/i }),
    ).toHaveLength(2);
  });

  it('marque la première offre comme Recommandée et elle seule', () => {
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    const articles = screen.getAllByRole('article');
    expect(within(articles[0]!).getByText(/recommandée/i)).toBeDefined();
    expect(screen.getAllByText(/recommandée/i)).toHaveLength(1);
  });

  it("n'affiche pas de blockquote pour une offre dont l'angle est vide", () => {
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_VIDES)]);
    const articles = screen.getAllByRole('article');
    expect(within(articles[0]!).queryByText(/«/)).toBeNull();
  });

  it("affiche un message de repli quand l'offre n'a pas de points forts", () => {
    rendreEcran([], [offreComplete('A', 'Offre A', ANGLES_A)]);
    const articles = screen.getAllByRole('article');
    expect(within(articles[0]!).getByText(/aucun point fort/i)).toBeDefined();
  });

  it("affiche 'Aucune limite majeure' quand l'offre n'a pas de friction", () => {
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)]);
    const articles = screen.getAllByRole('article');
    expect(within(articles[0]!).getByText(/aucune limite majeure/i)).toBeDefined();
  });

  it('affiche le libellé du besoin de friction pour une offre incomplète', () => {
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    const articles = screen.getAllByRole('article');
    expect(within(articles[1]!).queryByText(/aucune limite majeure/i)).toBeNull();
    expect(
      within(articles[1]!).getByText(/médecines douces/i),
    ).toBeDefined();
  });

});

describe('EcranMatching — drawer de détail', () => {
  it("n'affiche pas le drawer au rendu initial", () => {
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)]);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it("ouvre le drawer au clic sur 'Voir ce qui compte pour vous'", async () => {
    const user = userEvent.setup();
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)]);
    await user.click(
      screen.getByRole('button', { name: /voir ce qui compte pour vous/i }),
    );
    expect(screen.getByRole('dialog')).toBeDefined();
  });

  it('ferme le drawer au clic sur le bouton Fermer', async () => {
    const user = userEvent.setup();
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)]);
    await user.click(
      screen.getByRole('button', { name: /voir ce qui compte pour vous/i }),
    );
    await user.click(screen.getByRole('button', { name: /fermer/i }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it("ouvre le drawer avec l'offre cliquée", async () => {
    const user = userEvent.setup();
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    const boutons = screen.getAllByRole('button', {
      name: /voir ce qui compte pour vous/i,
    });
    await user.click(boutons[1]!);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Offre B')).toBeDefined();
  });
});

describe('EcranMatching — comparateur', () => {
  it("n'affiche pas l'entrée comparateur tant que le drawer n'est pas ouvert", () => {
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    expect(
      screen.queryByRole('button', { name: /poste par poste/i }),
    ).toBeNull();
  });

  it("expose l'entrée comparateur dans le drawer d'une offre", async () => {
    const user = userEvent.setup();
    rendreEcran(REPONSES_OPTIQUE, [
      offreComplete('A', 'Offre A', ANGLES_A),
      offreIncomplete('B', 'Offre B', ANGLES_B),
    ]);
    await user.click(
      screen.getAllByRole('button', { name: /voir ce qui compte pour vous/i })[0]!,
    );
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('button', { name: /poste par poste/i }),
    ).toBeDefined();
  });

  it("appelle onComparer avec l'id de l'offre du drawer ouvert", async () => {
    const onComparer = vi.fn<(id: string) => void>();
    const user = userEvent.setup();
    rendreEcran(
      REPONSES_OPTIQUE,
      [
        offreComplete('A', 'Offre A', ANGLES_A),
        offreIncomplete('B', 'Offre B', ANGLES_B),
      ],
      () => {},
      EQUILIBRE,
      onComparer,
    );
    const boutons = screen.getAllByRole('button', {
      name: /voir ce qui compte pour vous/i,
    });
    await user.click(boutons[1]!);
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: /poste par poste/i,
      }),
    );
    expect(onComparer).toHaveBeenCalledWith('B');
  });

  it("expose l'entrée comparateur même avec une seule offre (la base de l'autre gamme sert de seconde colonne)", async () => {
    const user = userEvent.setup();
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)]);
    await user.click(
      screen.getByRole('button', { name: /voir ce qui compte pour vous/i }),
    );
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('button', { name: /poste par poste/i }),
    ).toBeDefined();
  });
});

describe('EcranMatching — cas dégradés', () => {
  it('affiche un message si aucune offre dans le catalogue', () => {
    rendreEcran(REPONSES_OPTIQUE, []);
    expect(
      screen.getByRole('heading', {
        name: /aucune recommandation|pas de recommandation/i,
      }),
    ).toBeDefined();
  });

  it('affiche un message si les pondérations ne sont pas renseignées', () => {
    rendreEcran(REPONSES_OPTIQUE, [offreComplete('A', 'Offre A', ANGLES_A)], () => {}, null);
    expect(
      screen.getByRole('heading', { name: /recommandation indisponible/i }),
    ).toBeDefined();
  });

  it('annonce les états dégradés via role="alert" pour les AT', () => {
    rendreEcran(REPONSES_OPTIQUE, []);
    expect(screen.getByRole('alert')).toBeDefined();
  });
});
