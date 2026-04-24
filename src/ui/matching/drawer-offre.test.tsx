import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { BesoinExprime } from '../../domain/matching/besoin-exprime';
import type { BesoinId } from '../../domain/matching/besoin';
import type { EvaluationBesoin } from '../../domain/matching/evaluation-besoin/evaluation-besoin';
import type { OffreRecommandee } from '../../domain/matching/offre-recommandee';
import type { Offre } from '../../domain/matching/offre';
import { DrawerOffre } from './drawer-offre';

function be(besoinId: BesoinId, eventuel = false): BesoinExprime {
  return { besoinId, contexte: 'test', eventuel, questionOrigine: ['OPTIQUE'] };
}

function ev(
  besoinId: BesoinId,
  etat: EvaluationBesoin['etat'],
  veto = false,
): EvaluationBesoin {
  return { besoinId, etat, detail: '', veto };
}

function offre(overrides: Partial<Offre> = {}): Offre {
  return {
    id: 'offre-1',
    nom: 'APRIL Flexi Santé',
    assureur: 'APRIL',
    composants: [
      {
        nom: 'BASE',
        type: 'BASE',
        garanties: [],
      },
    ],
    caracteristiques: [],
    anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' },
    ...overrides,
  };
}

function recommandee(overrides: Partial<OffreRecommandee> = {}): OffreRecommandee {
  return {
    offre: offre(),
    rang: 1,
    evaluations: [],
    angle: 'Une couverture modulable.',
    pointsForts: [],
    friction: null,
    ...overrides,
  };
}

describe('DrawerOffre — rendu conditionnel', () => {
  it("ne s'affiche pas quand ouvert est false", () => {
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={false}
        onFermer={() => {}}
      />,
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it("s'affiche comme dialog quand ouvert est true", () => {
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.getByRole('dialog')).toBeDefined();
  });
});

describe('DrawerOffre — en-tête', () => {
  it('affiche le nom et l\'assureur', () => {
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.getByText('APRIL Flexi Santé')).toBeDefined();
    expect(screen.getByText('APRIL')).toBeDefined();
  });

  it("affiche l'angle de positionnement", () => {
    render(
      <DrawerOffre
        offre={recommandee({ angle: 'Une couverture modulable.' })}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.getByText(/une couverture modulable/i)).toBeDefined();
  });

  it('affiche le nom des composants souscrits', () => {
    render(
      <DrawerOffre
        offre={recommandee({
          offre: offre({
            composants: [
              { nom: 'Équilibre E3', type: 'BASE', garanties: [] },
              { nom: 'Pack Jeunes PC2', type: 'RENFORT', garanties: [] },
            ],
          }),
        })}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.getByText('Équilibre E3')).toBeDefined();
    expect(screen.getByText('Pack Jeunes PC2')).toBeDefined();
  });
});

describe('DrawerOffre — section "Ce qui compte pour vous"', () => {
  it("affiche un message dédié quand aucun besoin n'est exprimé", () => {
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(
      screen.getByText(/vous n'avez exprimé aucun besoin particulier/i),
    ).toBeDefined();
    expect(screen.queryByText(/à examiner/i)).toBeNull();
    expect(screen.queryByText(/autres besoins couverts/i)).toBeNull();
  });

  it("affiche le bloc 'À examiner' même vide avec message dédié et compteur (0)", () => {
    render(
      <DrawerOffre
        offre={recommandee({
          offre: offre({
            composants: [
              {
                nom: 'BASE',
                type: 'BASE',
                garanties: [
                  {
                    unite: 'forfait',
                    montant: '200€',
                    perimetre: '',
                    contraintes: [],
                    besoinId: 'OPTIQUE',
                  },
                ],
              },
            ],
          }),
          evaluations: [ev('OPTIQUE', 'ADEQUAT')],
        })}
        besoinsExprimes={[be('OPTIQUE')]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.getByText(/à examiner \(0\)/i)).toBeDefined();
    expect(
      screen.getByText(/aucun point à examiner sur cette offre pour votre profil/i),
    ).toBeDefined();
  });

  it('masque le bloc "Autres besoins couverts" quand vide', () => {
    render(
      <DrawerOffre
        offre={recommandee({
          offre: offre({
            composants: [
              {
                nom: 'BASE',
                type: 'BASE',
                garanties: [
                  {
                    unite: 'forfait',
                    montant: '300€',
                    perimetre: '',
                    contraintes: [],
                    besoinId: 'PROTHESE_DENTAIRE',
                  },
                ],
              },
            ],
          }),
          evaluations: [ev('PROTHESE_DENTAIRE', 'MAL_COUVERT')],
        })}
        besoinsExprimes={[be('PROTHESE_DENTAIRE', true)]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.queryByText(/autres besoins couverts/i)).toBeNull();
  });

  it("affiche les 2 blocs quand un besoin est à examiner et un autre est couvert", () => {
    render(
      <DrawerOffre
        offre={recommandee({
          offre: offre({
            composants: [
              {
                nom: 'BASE',
                type: 'BASE',
                garanties: [
                  {
                    unite: '% BR',
                    montant: '250% BR',
                    perimetre: 'Prothèses fixes',
                    contraintes: [
                      {
                        categorie: 'alerte',
                        libelle: 'Reste à charge probable au-delà du plafond',
                      },
                    ],
                    besoinId: 'PROTHESE_DENTAIRE',
                  },
                  {
                    unite: 'forfait',
                    montant: '200€',
                    perimetre: '',
                    contraintes: [],
                    besoinId: 'OPTIQUE',
                  },
                ],
              },
            ],
          }),
          evaluations: [
            ev('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT'),
            ev('OPTIQUE', 'ADEQUAT'),
          ],
        })}
        besoinsExprimes={[be('PROTHESE_DENTAIRE'), be('OPTIQUE')]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.getByText(/à examiner \(1\)/i)).toBeDefined();
    expect(screen.getByText(/autres besoins couverts \(1\)/i)).toBeDefined();
  });

  it('affiche le libellé du besoin et les contraintes d\'une entrée "À examiner"', () => {
    render(
      <DrawerOffre
        offre={recommandee({
          offre: offre({
            composants: [
              {
                nom: 'BASE',
                type: 'BASE',
                garanties: [
                  {
                    unite: '% BR',
                    montant: '250% BR',
                    perimetre: 'Prothèses fixes sur dents visibles',
                    contraintes: [
                      {
                        categorie: 'formalite',
                        libelle: 'Devis préalable obligatoire au-delà de 1 000 €',
                      },
                      {
                        categorie: 'alerte',
                        libelle: 'Au-delà du plafond, remboursement au ticket modérateur',
                      },
                    ],
                    besoinId: 'PROTHESE_DENTAIRE',
                  },
                ],
              },
            ],
          }),
          evaluations: [ev('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT')],
        })}
        besoinsExprimes={[be('PROTHESE_DENTAIRE')]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.getByText(/prothèses dentaires/i)).toBeDefined();
    expect(screen.getByText(/prothèses fixes sur dents visibles/i)).toBeDefined();
    expect(screen.getByText(/devis préalable obligatoire/i)).toBeDefined();
    expect(screen.getByText(/remboursement au ticket modérateur/i)).toBeDefined();
  });
});

describe('DrawerOffre — section "Ce qui est inclus par défaut"', () => {
  it('affiche un en-tête de section socle', () => {
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(
      screen.getByRole('heading', { name: /ce qui est inclus par défaut/i }),
    ).toBeDefined();
  });

  it('rend une synthèse statique du socle (100 % Santé, hospitalisation, soins courants)', () => {
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    const sectionSocle = screen
      .getByRole('heading', { name: /ce qui est inclus par défaut/i })
      .closest('section') as HTMLElement;
    expect(within(sectionSocle).getByText(/100 % santé/i)).toBeDefined();
    expect(within(sectionSocle).getByText(/hospitalisation/i)).toBeDefined();
    expect(within(sectionSocle).getByText(/soins courants/i)).toBeDefined();
  });
});

describe('DrawerOffre — section "Conditions qui s\'appliquent à tout le contrat"', () => {
  it('affiche les caractéristiques structurelles', () => {
    render(
      <DrawerOffre
        offre={recommandee({
          offre: offre({
            caracteristiques: [
              { axe: 'IMMEDIATETE', cle: 'carence', valeur: 'Aucune carence générale' },
              { axe: 'EVOLUTIVITE', cle: 'modularite', valeur: 'Renforts modifiables à tout moment' },
            ],
          }),
        })}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.getByText(/aucune carence générale/i)).toBeDefined();
    expect(screen.getByText(/renforts modifiables à tout moment/i)).toBeDefined();
  });

  it('affiche un message dédié quand aucune caractéristique structurelle', () => {
    render(
      <DrawerOffre
        offre={recommandee({ offre: offre({ caracteristiques: [] }) })}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    const titre = screen.getByRole('heading', {
      name: /conditions qui s'appliquent à tout le contrat/i,
    });
    expect(titre).toBeDefined();
  });
});

describe('DrawerOffre — fermeture', () => {
  it("appelle onFermer au clic sur le bouton 'Fermer'", async () => {
    const onFermer = vi.fn();
    const user = userEvent.setup();
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={onFermer}
      />,
    );
    await user.click(screen.getByRole('button', { name: /fermer/i }));
    expect(onFermer).toHaveBeenCalled();
  });

  it('appelle onFermer sur Escape', async () => {
    const onFermer = vi.fn();
    const user = userEvent.setup();
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={onFermer}
      />,
    );
    await user.keyboard('{Escape}');
    expect(onFermer).toHaveBeenCalled();
  });

  it('appelle onFermer au clic sur le backdrop', async () => {
    const onFermer = vi.fn();
    const user = userEvent.setup();
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={onFermer}
      />,
    );
    await user.click(screen.getByTestId('drawer-backdrop'));
    expect(onFermer).toHaveBeenCalled();
  });
});

describe('DrawerOffre — souscription', () => {
  it('affiche un bouton Souscrire', () => {
    render(
      <DrawerOffre
        offre={recommandee()}
        besoinsExprimes={[]}
        ouvert={true}
        onFermer={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: /souscrire/i })).toBeDefined();
  });
});
