import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { Profil } from '../../domain/profil/profil.ts';
import type { ProfilRepository } from '../../domain/profil/profil-repository.ts';
import type { Question } from '../../domain/profil/question.ts';
import { ProfilProvider } from './profil-context.tsx';
import { useProfil, type EtatProfil, type UseProfil } from './use-profil.ts';

const FOYER: Question = {
  id: 'q1',
  cle: 'FOYER',
  libelle: 'FOYER',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'q1-seul', cle: 'FOYER_SEUL', libelle: 'Seul' },
    { id: 'q1-conjoint', cle: 'FOYER_CONJOINT', libelle: 'Conjoint' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const AGE: Question = {
  id: 'q2',
  cle: 'AGE',
  libelle: 'AGE',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'q2-jeune', cle: 'AGE_MOINS_30', libelle: 'Jeune' },
    { id: 'q2-vieux', cle: 'AGE_65_PLUS', libelle: 'Vieux' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

class FakeProfilRepository implements ProfilRepository {
  public readonly enregistrements: Profil[] = [];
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
    this.enregistrements.push(profil);
  }
}

function wrapperAvec(repository: ProfilRepository) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ProfilProvider repository={repository}>{children}</ProfilProvider>;
  };
}

async function setup(catalogue: readonly Question[]) {
  const repo = new FakeProfilRepository(catalogue);
  const { result } = renderHook(() => useProfil(), {
    wrapper: wrapperAvec(repo),
  });
  await waitFor(() => expect(result.current.etat).not.toBe('chargement'));
  return { repo, result };
}

function etatPret(uh: UseProfil): EtatProfil {
  if (uh.etat === 'chargement') throw new Error('état encore en chargement');
  return uh.etat;
}

describe('useProfil — chargement', () => {
  it('expose l\'état "chargement" avant que le Profil soit créé', () => {
    const repo = new FakeProfilRepository([FOYER]);
    const { result } = renderHook(() => useProfil(), {
      wrapper: wrapperAvec(repo),
    });
    expect(result.current.etat).toBe('chargement');
  });

  it('charge un Profil neuf via repository.creerNouveau au mount', async () => {
    const { result } = await setup([FOYER]);
    expect(result.current.etat).not.toBe('chargement');
  });
});

describe('useProfil — état initial après chargement', () => {
  it('pointe sur la première question répondable non répondue', async () => {
    const { result } = await setup([FOYER, AGE]);
    const etat = etatPret(result.current);
    expect(etat.pasAffiche).toBe(0);
    expect(etat.questionAffichee).toBe(FOYER);
    expect(etat.reponseAffichee).toBeUndefined();
    expect(etat.termine).toBe(false);
    expect(etat.peutRevenir).toBe(false);
    expect(etat.enConsultation).toBe(false);
  });

  it('termine=true si le catalogue ne contient aucune question répondable', async () => {
    const { result } = await setup([]);
    const etat = etatPret(result.current);
    expect(etat.termine).toBe(true);
    expect(etat.questionAffichee).toBeUndefined();
  });
});

describe('useProfil — repondre', () => {
  it('enregistre la réponse via le repository', async () => {
    const { repo, result } = await setup([FOYER, AGE]);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    expect(repo.enregistrements).toHaveLength(1);
  });

  it('avance à la question suivante après réponse', async () => {
    const { result } = await setup([FOYER, AGE]);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    const etat = etatPret(result.current);
    expect(etat.questionAffichee).toBe(AGE);
    expect(etat.pasAffiche).toBe(1);
  });

  it('termine=true après la dernière réponse', async () => {
    const { result } = await setup([FOYER]);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    const etat = etatPret(result.current);
    expect(etat.termine).toBe(true);
    expect(etat.questionAffichee).toBeUndefined();
  });
});

describe('useProfil — navigation', () => {
  it('revenir() décrémente pasAffiche et expose la réponse pré-remplie', async () => {
    const { result } = await setup([FOYER, AGE]);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    act(() => result.current.revenir());
    const etat = etatPret(result.current);
    expect(etat.pasAffiche).toBe(0);
    expect(etat.questionAffichee).toBe(FOYER);
    expect(etat.reponseAffichee?.valeurs).toEqual(['q1-seul']);
  });

  it('avancer() incrémente pasAffiche', async () => {
    const { result } = await setup([FOYER, AGE]);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    act(() => result.current.revenir());
    act(() => result.current.avancer());
    const etat = etatPret(result.current);
    expect(etat.pasAffiche).toBe(1);
    expect(etat.questionAffichee).toBe(AGE);
  });

  it('peutRevenir reflète la borne basse (pasAffiche > 0)', async () => {
    const { result } = await setup([FOYER, AGE]);
    expect(etatPret(result.current).peutRevenir).toBe(false);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    expect(etatPret(result.current).peutRevenir).toBe(true);
  });

  it('enConsultation reflète la borne haute (pasAffiche < nb réponses)', async () => {
    const { result } = await setup([FOYER, AGE]);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    expect(etatPret(result.current).enConsultation).toBe(false);
    act(() => result.current.revenir());
    expect(etatPret(result.current).enConsultation).toBe(true);
  });

  it('modifier une réponse passée réécrit la réponse puis remet pasAffiche sur la prochaine', async () => {
    const { result } = await setup([FOYER, AGE]);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    act(() => result.current.revenir());
    await act(async () => {
      await result.current.repondre(['q1-conjoint']);
    });
    const etat = etatPret(result.current);
    expect(etat.profil.reponseA('q1')?.valeurs).toEqual(['q1-conjoint']);
    expect(etat.pasAffiche).toBe(1);
  });

  it('revenir() quand peutRevenir=false ne modifie pas pasAffiche', async () => {
    const { result } = await setup([FOYER, AGE]);
    act(() => result.current.revenir());
    expect(etatPret(result.current).pasAffiche).toBe(0);
  });

  it('avancer() quand enConsultation=false ne modifie pas pasAffiche', async () => {
    const { result } = await setup([FOYER, AGE]);
    act(() => result.current.avancer());
    expect(etatPret(result.current).pasAffiche).toBe(0);
  });

  it('modifier la 1ère réponse avec plusieurs réponses déjà données remet pasAffiche à 1', async () => {
    const { result } = await setup([FOYER, AGE]);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    await act(async () => {
      await result.current.repondre(['q2-jeune']);
    });
    act(() => result.current.revenir());
    act(() => result.current.revenir());
    await act(async () => {
      await result.current.repondre(['q1-conjoint']);
    });
    expect(etatPret(result.current).pasAffiche).toBe(1);
  });
});

describe('useProfil — terminé', () => {
  it('repondre() après termine est un no-op', async () => {
    const { repo, result } = await setup([FOYER]);
    await act(async () => {
      await result.current.repondre(['q1-seul']);
    });
    expect(etatPret(result.current).termine).toBe(true);
    await act(async () => {
      await result.current.repondre(['q1-conjoint']);
    });
    expect(etatPret(result.current).profil.reponseA('q1')?.valeurs).toEqual([
      'q1-seul',
    ]);
    expect(repo.enregistrements).toHaveLength(1);
  });
});
