import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Profil } from '../../domain/profil/profil.ts';
import type { Question } from '../../domain/profil/question.ts';
import type { Reponse } from '../../domain/profil/reponse.ts';
import { Questionnaire } from './questionnaire.tsx';
import type { EtatProfil } from './use-profil.ts';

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

const DENTAIRE: Question = {
  id: 'q6',
  cle: 'DENTAIRE',
  libelle: 'Dentaire ?',
  type: 'CHOIX_MULTIPLE',
  options: [
    { id: 'q6-aucun', cle: 'DENTAIRE_AUCUN', libelle: 'Aucun' },
    { id: 'q6-prothese', cle: 'DENTAIRE_PROTHESE', libelle: 'Prothèse' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const PRIORITES: Question = {
  id: 'q13',
  cle: 'PRIORITES',
  libelle: 'Répartition',
  type: 'REPARTITION_POINTS',
  options: [
    { id: 'axe-i', cle: 'PRIORITES_IMMEDIATETE', libelle: 'Immédiateté' },
    { id: 'axe-l', cle: 'PRIORITES_LISIBILITE', libelle: 'Lisibilité' },
    { id: 'axe-e', cle: 'PRIORITES_EVOLUTIVITE', libelle: 'Évolutivité' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

function etatAffichant(
  question: Question,
  overrides: Partial<EtatProfil> = {},
): EtatProfil {
  return {
    profil: new Profil('p', new Date(), [question], []),
    pasAffiche: 0,
    questionAffichee: question,
    reponseAffichee: undefined,
    peutRevenir: false,
    enConsultation: false,
    termine: false,
    ...overrides,
  };
}

function rendre(etat: EtatProfil) {
  const repondre = vi.fn<(valeurs: string[]) => Promise<void>>(async () => {});
  const revenir = vi.fn<() => void>();
  const utils = render(
    <Questionnaire etat={etat} repondre={repondre} revenir={revenir} />,
  );
  return { ...utils, repondre, revenir };
}

const boutonSuivant = () =>
  screen.getByRole('button', { name: /suivant/i }) as HTMLButtonElement;

const boutonPrecedent = () =>
  screen.getByRole('button', { name: /précédent/i }) as HTMLButtonElement;

describe('Questionnaire — dispatch par type', () => {
  it('rend QuestionChoixUnique pour une question CHOIX_UNIQUE', () => {
    rendre(etatAffichant(FOYER));
    expect(screen.queryAllByRole('radio')).toHaveLength(2);
  });

  it('rend QuestionChoixMultiple pour une question CHOIX_MULTIPLE', () => {
    rendre(etatAffichant(DENTAIRE));
    expect(screen.queryAllByRole('checkbox')).toHaveLength(2);
  });

  it('rend QuestionRepartitionPoints pour une question REPARTITION_POINTS', () => {
    rendre(etatAffichant(PRIORITES));
    expect(screen.getByLabelText('Immédiateté')).toBeDefined();
    expect(screen.getByLabelText('Lisibilité')).toBeDefined();
    expect(screen.getByLabelText('Évolutivité')).toBeDefined();
  });
});

describe('Questionnaire — bouton Suivant', () => {
  it('désactivé tant que la sélection courante est invalide', () => {
    rendre(etatAffichant(DENTAIRE));
    expect(boutonSuivant().disabled).toBe(true);
  });

  it('activé dès que la sélection devient valide', async () => {
    const user = userEvent.setup();
    rendre(etatAffichant(DENTAIRE));
    await user.click(screen.getByLabelText('Prothèse'));
    expect(boutonSuivant().disabled).toBe(false);
  });

  it("appelle repondre avec les valeurs sélectionnées au clic Suivant", async () => {
    const user = userEvent.setup();
    const { repondre } = rendre(etatAffichant(FOYER));
    await user.click(boutonSuivant());
    expect(repondre).toHaveBeenCalledWith(['q1-seul']);
  });

  it('CHOIX_UNIQUE : Suivant activé au mount grâce à la pré-sélection de la première option', () => {
    rendre(etatAffichant(FOYER));
    expect(boutonSuivant().disabled).toBe(false);
  });

  it('affiche "Fin" quand questionAffichee est undefined', () => {
    rendre(etatAffichant(FOYER, { questionAffichee: undefined, termine: true }));
    expect(screen.queryByText('Fin')).not.toBeNull();
  });
});

describe("Questionnaire — isolation d'état entre questions", () => {
  const AGE: Question = {
    id: 'q2',
    cle: 'AGE',
    libelle: "Tranche d'âge ?",
    type: 'CHOIX_UNIQUE',
    options: [
      { id: 'q2-moins-30', cle: 'AGE_MOINS_30', libelle: 'Moins de 30' },
      { id: 'q2-30-50', cle: 'AGE_30_50', libelle: '30-50' },
    ],
    conditionAffichage: { type: 'TOUJOURS' },
  };

  const SITUATION: Question = {
    id: 'q12',
    cle: 'SITUATION',
    libelle: 'Situation ?',
    type: 'CHOIX_MULTIPLE',
    options: [
      { id: 'q12-grossesse', cle: 'SITUATION_GROSSESSE', libelle: 'Grossesse' },
      { id: 'q12-oncologie', cle: 'SITUATION_ONCOLOGIE', libelle: 'Oncologie' },
    ],
    conditionAffichage: { type: 'TOUJOURS' },
  };

  it("CHOIX_UNIQUE : la sélection de la question précédente ne contamine pas la suivante", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Questionnaire
        etat={etatAffichant(FOYER)}
        repondre={vi.fn(async () => {})}
        revenir={vi.fn()}
      />,
    );
    await user.click(screen.getByLabelText('Conjoint'));
    expect(
      (screen.getByLabelText('Conjoint') as HTMLInputElement).checked,
    ).toBe(true);
    rerender(
      <Questionnaire
        etat={etatAffichant(AGE)}
        repondre={vi.fn(async () => {})}
        revenir={vi.fn()}
      />,
    );
    expect(
      (screen.getByLabelText('Moins de 30') as HTMLInputElement).checked,
    ).toBe(true);
    expect((screen.getByLabelText('30-50') as HTMLInputElement).checked).toBe(
      false,
    );
  });

  it('CHOIX_MULTIPLE : la sélection de la question précédente ne contamine pas la suivante', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Questionnaire
        etat={etatAffichant(DENTAIRE)}
        repondre={vi.fn(async () => {})}
        revenir={vi.fn()}
      />,
    );
    await user.click(screen.getByLabelText('Prothèse'));
    expect(boutonSuivant().disabled).toBe(false);
    rerender(
      <Questionnaire
        etat={etatAffichant(SITUATION)}
        repondre={vi.fn(async () => {})}
        revenir={vi.fn()}
      />,
    );
    expect(boutonSuivant().disabled).toBe(true);
  });
});

describe('Questionnaire — navigation', () => {
  it('bouton Précédent désactivé quand peutRevenir=false', () => {
    rendre(etatAffichant(FOYER, { peutRevenir: false }));
    expect(boutonPrecedent().disabled).toBe(true);
  });

  it('bouton Précédent activé quand peutRevenir=true', () => {
    rendre(etatAffichant(FOYER, { peutRevenir: true }));
    expect(boutonPrecedent().disabled).toBe(false);
  });

  it('bouton Précédent appelle revenir au clic', async () => {
    const user = userEvent.setup();
    const { revenir } = rendre(etatAffichant(FOYER, { peutRevenir: true }));
    await user.click(boutonPrecedent());
    expect(revenir).toHaveBeenCalled();
  });

  it('pré-remplit la réponse courante quand reponseAffichee est fournie', () => {
    const reponse: Reponse = {
      id: 'r',
      question: FOYER,
      valeurs: ['q1-seul'],
    };
    rendre(etatAffichant(FOYER, { reponseAffichee: reponse }));
    expect((screen.getByLabelText('Seul') as HTMLInputElement).checked).toBe(
      true,
    );
  });

  it('Suivant activé sans interaction quand une réponse passée pré-remplit la question (consultation)', () => {
    const reponse: Reponse = {
      id: 'r',
      question: FOYER,
      valeurs: ['q1-seul'],
    };
    rendre(
      etatAffichant(FOYER, {
        reponseAffichee: reponse,
        enConsultation: true,
      }),
    );
    expect(boutonSuivant().disabled).toBe(false);
  });
});

describe('Questionnaire — soumission clavier', () => {
  it('CHOIX_UNIQUE : Entrée soumet la sélection valide', async () => {
    const user = userEvent.setup();
    const { repondre } = rendre(etatAffichant(FOYER));
    await user.click(screen.getByLabelText('Seul'));
    await user.keyboard('{Enter}');
    expect(repondre).toHaveBeenCalledWith(['q1-seul']);
  });

  it('CHOIX_MULTIPLE : Entrée soumet la sélection valide', async () => {
    const user = userEvent.setup();
    const { repondre } = rendre(etatAffichant(DENTAIRE));
    await user.click(screen.getByLabelText('Prothèse'));
    await user.keyboard('{Enter}');
    expect(repondre).toHaveBeenCalledWith(['q6-prothese']);
  });

  it("Entrée n'appelle pas repondre quand la sélection est invalide", async () => {
    const user = userEvent.setup();
    const { repondre } = rendre(etatAffichant(DENTAIRE));
    await user.keyboard('{Enter}');
    expect(repondre).not.toHaveBeenCalled();
  });

  it("Entrée n'appelle pas repondre tant que la répartition ne totalise pas 5 points", async () => {
    const user = userEvent.setup();
    const { repondre } = rendre(etatAffichant(PRIORITES));
    await user.keyboard('{Enter}');
    expect(repondre).not.toHaveBeenCalled();
  });

  it("une touche autre que Entrée n'appelle pas repondre même avec sélection valide", async () => {
    const user = userEvent.setup();
    const { repondre } = rendre(etatAffichant(FOYER));
    await user.click(screen.getByLabelText('Seul'));
    await user.keyboard('a');
    expect(repondre).not.toHaveBeenCalled();
  });
});

describe('Questionnaire — indices clavier', () => {
  it('le bouton Suivant annonce le raccourci Entrée via aria-keyshortcuts', () => {
    rendre(etatAffichant(FOYER));
    expect(boutonSuivant().getAttribute('aria-keyshortcuts')).toBe('Enter');
  });

  it('le bouton Précédent annonce le raccourci Échap via aria-keyshortcuts', () => {
    rendre(etatAffichant(FOYER, { peutRevenir: true }));
    expect(boutonPrecedent().getAttribute('aria-keyshortcuts')).toBe('Escape');
  });

  it('affiche un indice visuel Entrée dans le footer', () => {
    rendre(etatAffichant(FOYER));
    expect(screen.getByText('Entrée')).toBeDefined();
  });

  it('affiche un indice visuel Échap dans le footer', () => {
    rendre(etatAffichant(FOYER));
    expect(screen.getByText('Échap')).toBeDefined();
  });
});

describe('Questionnaire — raccourci Précédent', () => {
  it('Échap appelle revenir quand peutRevenir=true', async () => {
    const user = userEvent.setup();
    const { revenir } = rendre(etatAffichant(FOYER, { peutRevenir: true }));
    await user.keyboard('{Escape}');
    expect(revenir).toHaveBeenCalled();
  });

  it("Échap n'appelle pas revenir quand peutRevenir=false", async () => {
    const user = userEvent.setup();
    const { revenir } = rendre(etatAffichant(FOYER, { peutRevenir: false }));
    await user.keyboard('{Escape}');
    expect(revenir).not.toHaveBeenCalled();
  });

  it("une touche autre qu'Échap n'appelle pas revenir", async () => {
    const user = userEvent.setup();
    const { revenir } = rendre(etatAffichant(FOYER, { peutRevenir: true }));
    await user.keyboard('a');
    expect(revenir).not.toHaveBeenCalled();
  });
});
