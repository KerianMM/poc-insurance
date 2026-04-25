import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CatalogueComparateurStore } from '../../infrastructure/comparateur/catalogue-comparateur-store.ts';
import { seedBesoinCatalogue } from '../../infrastructure/storage/catalogue-besoins.ts';
import { seedApicilEquilibre } from '../../infrastructure/storage/seed/seed-apicil-equilibre.ts';
import { seedAprilFlexiSante } from '../../infrastructure/storage/seed/seed-april-flexi-sante.ts';
import { createStore } from '../../infrastructure/storage/store.ts';
import { ComparateurProvider } from './comparateur-context.tsx';
import { EcranComparateur } from './ecran-comparateur.tsx';

function construireScene() {
  const store = createStore();
  const catalogue = seedBesoinCatalogue(store);
  const seedApril = seedAprilFlexiSante(store, catalogue);
  const seedApicil = seedApicilEquilibre(store, catalogue);
  const adaptateur = new CatalogueComparateurStore({
    store,
    catalogue,
    seedApril,
    seedApicil,
    profilSupplier: () => null,
  });
  return { adaptateur, offreRecoId: seedApril.baseOffreId };
}

function rendreAvecScene(onRetour: () => void = () => {}) {
  const { adaptateur, offreRecoId } = construireScene();
  return {
    ...render(
      <ComparateurProvider catalogue={adaptateur}>
        <EcranComparateur offreRecommandeeId={offreRecoId} onRetour={onRetour} />
      </ComparateurProvider>,
    ),
    offreRecoId,
  };
}

async function rendreAvecSceneEnComparaison(onRetour: () => void = () => {}) {
  const result = rendreAvecScene(onRetour);
  const user = userEvent.setup();
  await user.click(
    screen.getByRole('button', { name: /Personnaliser et comparer/i }),
  );
  return { ...result, user };
}

describe('EcranComparateur — mode lecture (par défaut)', () => {
  it("affiche une seule colonne d'entête (gamme recommandée)", () => {
    rendreAvecScene();
    const h2s = screen.getAllByRole('heading', { level: 2 });
    expect(h2s.some((h) => /APRIL Flexi Santé/.test(h.textContent ?? ''))).toBe(true);
    expect(h2s.some((h) => /APICIL Équilibre/.test(h.textContent ?? ''))).toBe(false);
  });

  it("le H2 unique porte le marqueur '· recommandation'", () => {
    rendreAvecScene();
    const h2s = screen.getAllByRole('heading', { level: 2 });
    expect(
      h2s.some(
        (h) =>
          /APRIL Flexi Santé/.test(h.textContent ?? '') &&
          /· recommandation/i.test(h.textContent ?? ''),
      ),
    ).toBe(true);
  });

  it("rend un seul bouton 'Souscrire'", () => {
    rendreAvecScene();
    const souscrire = screen.getAllByRole('button', { name: /^Souscrire$/i });
    expect(souscrire.length).toBe(1);
  });

  it("ne rend aucun pill 'Ajuster <gamme>'", () => {
    rendreAvecScene();
    expect(screen.queryByRole('button', { name: /Ajuster APRIL/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Ajuster APICIL/i })).toBeNull();
  });

  it('ne rend aucun curseur (pas de bouton Augmenter/Réduire)', () => {
    rendreAvecScene();
    expect(screen.queryAllByRole('button', { name: /^Augmenter / })).toHaveLength(0);
    expect(screen.queryAllByRole('button', { name: /^Réduire / })).toHaveLength(0);
  });

  it('ne rend aucun bouton de reset', () => {
    rendreAvecScene();
    expect(
      screen.queryByRole('button', { name: /revenir à la recommandation/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: /revenir à la base/i }),
    ).toBeNull();
  });

  it("rend le bouton 'Personnaliser et comparer' en bas", () => {
    rendreAvecScene();
    expect(
      screen.getByRole('button', { name: /Personnaliser et comparer/i }),
    ).toBeDefined();
  });

  it("aucune cellule APICIL n'apparaît dans le DOM", () => {
    rendreAvecScene();
    const cellulesApicil = document.querySelectorAll(
      '[aria-label^="APICIL Équilibre · "]',
    );
    expect(cellulesApicil.length).toBe(0);
  });

  it('chaque ligne de poste affiche au moins une cellule (gamme reco)', () => {
    rendreAvecScene();
    const cellulesApril = document.querySelectorAll(
      '[aria-label^="APRIL Flexi Santé · "]',
    );
    expect(cellulesApril.length).toBeGreaterThan(0);
  });

  it('le bouton retour appelle onRetour au clic', async () => {
    const onRetour = vi.fn<() => void>();
    rendreAvecScene(onRetour);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /retour/i }));
    expect(onRetour).toHaveBeenCalled();
  });
});

describe('EcranComparateur — bascule lecture → comparaison', () => {
  it("clic sur 'Personnaliser et comparer' fait apparaître la 2e colonne", async () => {
    rendreAvecScene();
    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .some((h) => /APICIL/.test(h.textContent ?? '')),
    ).toBe(false);
    const user = userEvent.setup();
    await user.click(
      screen.getByRole('button', { name: /Personnaliser et comparer/i }),
    );
    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .some((h) => /APICIL Équilibre/.test(h.textContent ?? '')),
    ).toBe(true);
  });

  it("clic sur 'Personnaliser et comparer' fait apparaître les pills 'Ajuster <gamme>'", async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(
      screen.getByRole('button', { name: /Personnaliser et comparer/i }),
    );
    expect(screen.getByRole('button', { name: /Ajuster APRIL/i })).toBeDefined();
    expect(screen.getByRole('button', { name: /Ajuster APICIL/i })).toBeDefined();
  });

  it("après bascule, le CTA 'Personnaliser et comparer' disparaît", async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(
      screen.getByRole('button', { name: /Personnaliser et comparer/i }),
    );
    expect(
      screen.queryByRole('button', { name: /Personnaliser et comparer/i }),
    ).toBeNull();
  });

  it('la bascule est one-way (le CTA ne réapparaît pas après ouverture/fermeture du drawer)', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(
      screen.getByRole('button', { name: /Personnaliser et comparer/i }),
    );
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('button', { name: /Personnaliser et comparer/i }),
    ).toBeNull();
  });
});

describe('EcranComparateur — affichage initial (mode comparaison)', () => {
  it('affiche deux colonnes (APRIL et APICIL)', async () => {
    await rendreAvecSceneEnComparaison();
    const h2s = screen.getAllByRole('heading', { level: 2 });
    expect(h2s.some((h) => /APRIL Flexi Santé/.test(h.textContent ?? ''))).toBe(true);
    expect(h2s.some((h) => /APICIL Équilibre/.test(h.textContent ?? ''))).toBe(true);
  });

  it('le drawer ouvert sur APRIL expose 8 curseurs', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonsAugmenter = screen.getAllByRole('button', { name: /^Augmenter / });
    expect(boutonsAugmenter.length).toBe(8);
  });

  it('au repos (aucune pill tapée) le sheet est vide : aucun curseur visible', async () => {
    await rendreAvecSceneEnComparaison();
    expect(screen.queryAllByRole('button', { name: /^Augmenter / })).toHaveLength(0);
  });

  it('affiche "recommandation" sur la colonne gauche à l\'ouverture', async () => {
    await rendreAvecSceneEnComparaison();
    const textes = screen.getAllByText(/· recommandation/i);
    expect(textes.length).toBeGreaterThanOrEqual(1);
  });

  it('affiche "base" sur la colonne droite à l\'ouverture', async () => {
    await rendreAvecSceneEnComparaison();
    const textes = screen.getAllByText(/· base/i);
    expect(textes.length).toBeGreaterThanOrEqual(1);
  });
});

describe("EcranComparateur — sections d'affichage", () => {
  it('affiche la section Équipements médicaux (matériel médical APRIL)', async () => {
    await rendreAvecSceneEnComparaison();
    const titres = screen.getAllByRole('heading', { name: /^Équipements médicaux$/i });
    expect(titres.length).toBeGreaterThanOrEqual(1);
  });

  it('affiche la section Hospitalisation (forfait journalier, séjour, SMR, urgences)', async () => {
    await rendreAvecSceneEnComparaison();
    const titres = screen.getAllByRole('heading', { name: /^Hospitalisation$/i });
    expect(titres.length).toBeGreaterThanOrEqual(1);
  });

  it("le périmètre 'Frais de séjour en secteur conventionné' est rangé sous Hospitalisation", async () => {
    await rendreAvecSceneEnComparaison();
    const sections = screen.getAllByRole('heading', { name: /^Hospitalisation$/i });
    for (const titre of sections) {
      const section = titre.closest('section');
      if (section && /Frais de séjour en secteur conventionné/.test(section.textContent ?? '')) {
        return;
      }
    }
    throw new Error('Aucune section Hospitalisation ne contient les frais de séjour');
  });

  it("les dépassements d'honoraires hospi apparaissent dans la section Hospitalisation (et non uniquement Soins courants)", async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const sections = screen.getAllByRole('heading', { name: /^Hospitalisation$/i });
    let trouve = false;
    for (const titre of sections) {
      const section = titre.closest('section');
      if (section && /Dépassements d'honoraires/.test(section.textContent ?? '')) {
        trouve = true;
        break;
      }
    }
    expect(trouve).toBe(true);
  });
});

describe('EcranComparateur — interactions de curseur', () => {
  it('un clic sur "+" d\'un curseur (drawer APRIL ouvert) met à jour son niveau affiché', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const ligne = boutonPlus.closest('li')!;
    expect(within(ligne).getByText(/1 \/ 5/)).toBeDefined();
  });

  it('le bouton "−" est désactivé sur la base (drawer APRIL ouvert, niveauCourant = 0)', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutons = screen.getAllByRole('button', { name: /réduire Hospitalisation/i });
    for (const b of boutons) {
      expect((b as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it("après un + sur Hospitalisation, le bouton − correspondant s'active", async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const ligne = boutonPlus.closest('li')!;
    const boutonMoins = within(ligne).getByRole('button', {
      name: /réduire Hospitalisation/i,
    }) as HTMLButtonElement;
    expect(boutonMoins.disabled).toBe(false);
  });

  it('cliquer sur − après + restaure le niveau initial', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const ligne = boutonPlus.closest('li')!;
    expect(within(ligne).getByText(/1 \/ 5/)).toBeDefined();
    const boutonMoins = within(ligne).getByRole('button', {
      name: /réduire Hospitalisation/i,
    });
    await user.click(boutonMoins);
    expect(within(ligne).getByText(/0 \/ 5/)).toBeDefined();
  });

  it("après ajustement, le bouton reset n'est plus disabled sur la colonne modifiée", async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const reset = screen.getByRole('button', {
      name: /revenir à la recommandation/i,
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(false);
  });
});

describe('EcranComparateur — header colonne (état inline)', () => {
  it('le H2 de la colonne gauche inclut "· recommandation" à l\'ouverture', async () => {
    await rendreAvecSceneEnComparaison();
    const titres = screen.getAllByRole('heading', { level: 2 });
    expect(
      titres.some((t) => /· recommandation/i.test(t.textContent ?? '')),
    ).toBe(true);
  });

  it('le H2 de la colonne droite inclut "· base" à l\'ouverture', async () => {
    await rendreAvecSceneEnComparaison();
    const titres = screen.getAllByRole('heading', { level: 2 });
    expect(titres.some((t) => /· base/i.test(t.textContent ?? ''))).toBe(true);
  });

  it('après ajustement, le H2 de la colonne modifiée inclut "· ajustée"', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const titres = screen.getAllByRole('heading', { level: 2 });
    expect(titres.some((t) => /· ajustée/i.test(t.textContent ?? ''))).toBe(true);
  });
});

describe('EcranComparateur — boutons reset (dans le drawer)', () => {
  it("au repos (aucune pill tapée), aucun bouton reset n'est rendu", async () => {
    await rendreAvecSceneEnComparaison();
    expect(
      screen.queryByRole('button', { name: /revenir à la recommandation/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: /revenir à la base/i }),
    ).toBeNull();
  });

  it('drawer APRIL ouvert (gamme reco) : reset "Revenir à la recommandation" rendu et disabled', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const reset = screen.getByRole('button', {
      name: /revenir à la recommandation/i,
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(true);
  });

  it('drawer APICIL ouvert (gamme base) : reset "Revenir à la base" rendu et disabled', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APICIL/i }));
    const reset = screen.getByRole('button', {
      name: /revenir à la base/i,
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(true);
  });

  it("après ajustement de la gamme reco, son reset s'active", async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const reset = screen.getByRole('button', {
      name: /revenir à la recommandation/i,
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(false);
  });

  it('cliquer sur le reset après ajustement le re-désactive', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const reset = screen.getByRole('button', {
      name: /revenir à la recommandation/i,
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(false);
    await user.click(reset);
    expect(reset.disabled).toBe(true);
  });
});

describe('EcranComparateur — bandeau pills', () => {
  function pills() {
    return {
      april: screen.getByRole('button', { name: /Ajuster APRIL/i }),
      apicil: screen.getByRole('button', { name: /Ajuster APICIL/i }),
    };
  }

  function drawer(): HTMLElement {
    const d = document.querySelector('section[aria-label="Ajuster la couverture"]');
    if (!d) throw new Error('Aucun drawer rendu');
    return d as HTMLElement;
  }

  function drawerOuvert(): boolean {
    return drawer().getAttribute('aria-hidden') === 'false';
  }

  it('rend deux pills "Ajuster <gamme>" en sticky bottom', async () => {
    await rendreAvecSceneEnComparaison();
    expect(pills().april).toBeDefined();
    expect(pills().apicil).toBeDefined();
  });

  it("à l'ouverture, le drawer n'est pas ouvert (aria-hidden=true)", async () => {
    await rendreAvecSceneEnComparaison();
    expect(drawerOuvert()).toBe(false);
  });

  it('tap sur la pill APRIL ouvre le drawer', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().april);
    expect(drawerOuvert()).toBe(true);
  });

  it('le drawer ouvert contient les curseurs de la gamme tapée (APRIL)', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().april);
    const d = drawer();
    expect(within(d).getByText(/^Ajuster APRIL/i)).toBeDefined();
    expect(
      within(d).getByRole('button', { name: /augmenter Chirurgie réfractive/i }),
    ).toBeDefined();
    expect(
      within(d).queryByRole('button', { name: /augmenter Maternité/i }),
    ).toBeNull();
  });

  it("tap sur l'autre pill bascule le contenu du drawer sans le fermer", async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().april);
    expect(drawerOuvert()).toBe(true);
    await user.click(pills().apicil);
    expect(drawerOuvert()).toBe(true);
    const d = drawer();
    expect(within(d).getByText(/^Ajuster APICIL/i)).toBeDefined();
    expect(
      within(d).getByRole('button', { name: /augmenter Maternité/i }),
    ).toBeDefined();
    expect(
      within(d).queryByRole('button', { name: /augmenter Chirurgie réfractive/i }),
    ).toBeNull();
  });

  it('Échap ferme le drawer ouvert', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().april);
    expect(drawerOuvert()).toBe(true);
    await user.keyboard('{Escape}');
    expect(drawerOuvert()).toBe(false);
  });

  it("une touche autre qu'Échap ne ferme pas le drawer", async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().april);
    expect(drawerOuvert()).toBe(true);
    await user.keyboard('a');
    expect(drawerOuvert()).toBe(true);
  });

  it('clic sur le backdrop ferme le drawer', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().april);
    expect(drawerOuvert()).toBe(true);
    const backdrop = document.querySelector(
      'div[aria-hidden="true"].fixed.inset-0',
    ) as HTMLElement;
    expect(backdrop).not.toBeNull();
    await user.click(backdrop);
    expect(drawerOuvert()).toBe(false);
  });

  it('la pill ne porte pas la mention "· ajustée" même après modification (l\'état reste lisible sur le H2)', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', {
      name: /augmenter Hospitalisation/i,
    });
    await user.click(boutonPlus);
    const pillApril = screen.getByRole('button', { name: /Ajuster APRIL/i });
    expect(pillApril.textContent).not.toMatch(/ajustée/i);
    const titres = screen.getAllByRole('heading', { level: 2 });
    expect(titres.some((t) => /· ajustée/i.test(t.textContent ?? ''))).toBe(true);
  });

  it("à l'ouverture, le drawer ne contient aucun curseur (panneau vide)", async () => {
    await rendreAvecSceneEnComparaison();
    const d = drawer();
    const boutons = d.querySelectorAll('button[aria-label^="Augmenter"]');
    expect(boutons.length).toBe(0);
  });

  it('tap pill APRIL : le drawer rend "Revenir à la recommandation"', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().april);
    expect(
      within(drawer()).getByRole('button', { name: /revenir à la recommandation/i }),
    ).toBeDefined();
  });

  it('tap pill APICIL : le drawer rend "Revenir à la base"', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().apicil);
    expect(
      within(drawer()).getByRole('button', { name: /revenir à la base/i }),
    ).toBeDefined();
  });

  it('clic + dans le drawer ouvert met à jour le niveau affiché', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().april);
    const d = drawer();
    const boutonPlus = within(d).getByRole('button', {
      name: /augmenter Hospitalisation/i,
    });
    await user.click(boutonPlus);
    const ligne = boutonPlus.closest('li')!;
    expect(within(ligne).getByText(/1 \/ 5/)).toBeDefined();
  });

  it('clic reset dans le drawer ouvert (après ajustement) restaure le niveau', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(pills().april);
    const d = drawer();
    const boutonPlus = within(d).getByRole('button', {
      name: /augmenter Hospitalisation/i,
    });
    await user.click(boutonPlus);
    const reset = within(d).getByRole('button', {
      name: /revenir à la recommandation/i,
    });
    await user.click(reset);
    const ligne = boutonPlus.closest('li')!;
    expect(within(ligne).getByText(/0 \/ 5/)).toBeDefined();
  });
});

describe('EcranComparateur — configuration retenue (details en-tête)', () => {
  function entete(): HTMLElement {
    const el = document.querySelector('[aria-label="En-tête comparateur"]');
    if (!el) throw new Error('En-tête absent');
    return el as HTMLElement;
  }

  it("mode lecture : un seul summary 'Configuration retenue' rendu", () => {
    rendreAvecScene();
    const summaries = within(entete()).getAllByText(/^Configuration retenue$/i);
    expect(summaries.length).toBe(1);
  });

  it('mode lecture : le <details> est replié par défaut', () => {
    rendreAvecScene();
    const details = entete().querySelectorAll('details');
    expect(details.length).toBe(1);
    expect(details[0]!.hasAttribute('open')).toBe(false);
  });

  it("mode lecture : après ouverture du <details>, les composants de la base APRIL apparaissent", async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(within(entete()).getByText(/^Configuration retenue$/i));
    expect(
      within(entete()).getByText(
        'Module Hospitalisation / Soins Courants - Niveau 1',
      ),
    ).toBeDefined();
    expect(
      within(entete()).getByText('Module Optique / Dentaire / Audiologie - Niveau 1'),
    ).toBeDefined();
  });

  it("mode comparaison : un summary 'Configuration retenue' par colonne", async () => {
    await rendreAvecSceneEnComparaison();
    const summaries = within(entete()).getAllByText(/^Configuration retenue$/i);
    expect(summaries.length).toBe(2);
  });

  it('mode comparaison : les deux <details> sont repliés par défaut', async () => {
    await rendreAvecSceneEnComparaison();
    const details = entete().querySelectorAll('details');
    expect(details.length).toBe(2);
    for (const d of details) expect(d.hasAttribute('open')).toBe(false);
  });

  it('mode comparaison : après ouverture, les composants de chaque gamme apparaissent', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    const summaries = within(entete()).getAllByText(/^Configuration retenue$/i);
    for (const s of summaries) await user.click(s);
    expect(
      within(entete()).getByText(
        'Module Hospitalisation / Soins Courants - Niveau 1',
      ),
    ).toBeDefined();
    expect(within(entete()).getByText('APICIL Équilibre 1')).toBeDefined();
  });

  it('après HOSPITALISATION+ sur APRIL, le HSC N1 disparaît au profit du HSC N2 dans le <details> APRIL', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    await user.click(
      screen.getByRole('button', { name: /augmenter Hospitalisation/i }),
    );
    const summaryApril = within(entete()).getAllByText(/^Configuration retenue$/i)[0]!;
    await user.click(summaryApril);
    expect(
      within(entete()).queryByText(
        'Module Hospitalisation / Soins Courants - Niveau 1',
      ),
    ).toBeNull();
    expect(
      within(entete()).getByText(
        'Module Hospitalisation / Soins Courants - Niveau 2',
      ),
    ).toBeDefined();
  });
});

describe('EcranComparateur — vue apparié', () => {
  function entete(): HTMLElement {
    const el = document.querySelector('[aria-label="En-tête comparateur"]');
    if (!el) throw new Error('En-tête absent');
    return el as HTMLElement;
  }

  function corps(): HTMLElement {
    const el = document.querySelector('[aria-label="Corps comparateur"]');
    if (!el) throw new Error('Corps absent');
    return el as HTMLElement;
  }

  it('le sticky header rend deux cellules APRIL | APICIL avec Souscrire', async () => {
    await rendreAvecSceneEnComparaison();
    const header = entete();
    const h2s = within(header).getAllByRole('heading', { level: 2 });
    expect(h2s.length).toBe(2);
    expect(h2s[0]!.textContent).toMatch(/APRIL Flexi Santé/);
    expect(h2s[1]!.textContent).toMatch(/APICIL Équilibre/);
    const souscrire = within(header).getAllByRole('button', { name: /^Souscrire$/i });
    expect(souscrire.length).toBe(2);
  });

  it('le corps rend exactement une section Hospitalisation (pas de doublon entre gammes)', async () => {
    await rendreAvecSceneEnComparaison();
    const titres = within(corps()).getAllByRole('heading', {
      name: /^Hospitalisation$/i,
    });
    expect(titres.length).toBe(1);
  });

  it('un poste commun aux 2 gammes affiche deux cellules de valeurs non-vides', async () => {
    await rendreAvecSceneEnComparaison();
    const c = corps();
    const cellulesApril = Array.from(
      c.querySelectorAll('[aria-label^="APRIL Flexi Santé · "]'),
    ) as HTMLElement[];
    const cellulesApicil = Array.from(
      c.querySelectorAll('[aria-label^="APICIL Équilibre · "]'),
    ) as HTMLElement[];
    const postesAprilGarnis = new Set(
      cellulesApril
        .filter((cell) => cell.textContent?.trim() !== '—')
        .map((cell) =>
          cell.getAttribute('aria-label')!.replace(/^APRIL Flexi Santé · /, ''),
        ),
    );
    const postesApicilGarnis = cellulesApicil
      .filter((cell) => cell.textContent?.trim() !== '—')
      .map((cell) =>
        cell.getAttribute('aria-label')!.replace(/^APICIL Équilibre · /, ''),
      );
    const commun = postesApicilGarnis.find((p) => postesAprilGarnis.has(p));
    expect(commun).toBeDefined();
    const cellApril = within(c).getByLabelText(`APRIL Flexi Santé · ${commun}`);
    const cellApicil = within(c).getByLabelText(`APICIL Équilibre · ${commun}`);
    expect(cellApril.textContent).toMatch(/[%€]/);
    expect(cellApicil.textContent).toMatch(/[%€]/);
  });

  it('un poste exclusif APRIL (après bump Chirurgie réfractive) affiche "—" dans la cellule APICIL', async () => {
    const { user } = await rendreAvecSceneEnComparaison();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', {
      name: /augmenter Chirurgie réfractive/i,
    });
    await user.click(boutonPlus);
    const c = corps();
    const lignes = within(c).getAllByRole('listitem');
    const apicilVides = lignes.filter((li) => {
      const cell = li.querySelector('[aria-label^="APICIL"]');
      return cell?.textContent?.trim() === '—';
    });
    expect(apicilVides.length).toBeGreaterThan(0);
  });

  it('chaque alerte ⚠ du corps appartient à une cellule APRIL ou APICIL (pas mutualisée)', async () => {
    await rendreAvecSceneEnComparaison();
    const c = corps();
    const alertes = Array.from(c.querySelectorAll('*')).filter(
      (el) => /⚠/.test(el.textContent ?? '') && el.children.length === 0,
    );
    for (const a of alertes) {
      const ancestorApril = a.closest('[aria-label^="APRIL"]');
      const ancestorApicil = a.closest('[aria-label^="APICIL"]');
      expect((ancestorApril !== null) !== (ancestorApicil !== null)).toBe(true);
    }
  });

  it('les conditions neutres du corps sont repliées par défaut dans leur cellule de gamme', async () => {
    await rendreAvecSceneEnComparaison();
    const c = corps();
    const details = Array.from(c.querySelectorAll('details'));
    for (const d of details) {
      expect(d.hasAttribute('open')).toBe(false);
      const ancestor = d.closest('[aria-label^="APRIL"], [aria-label^="APICIL"]');
      expect(ancestor).not.toBeNull();
    }
  });
});
