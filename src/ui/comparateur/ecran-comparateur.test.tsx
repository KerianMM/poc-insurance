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

describe('EcranComparateur — affichage initial', () => {
  it('affiche deux colonnes (APRIL et APICIL)', () => {
    const { adaptateur, offreRecoId } = construireScene();
    render(
      <ComparateurProvider catalogue={adaptateur}>
        <EcranComparateur offreRecommandeeId={offreRecoId} onRetour={() => {}} />
      </ComparateurProvider>,
    );
    const h2s = screen.getAllByRole('heading', { level: 2 });
    expect(h2s.some((h) => /APRIL Flexi Santé/.test(h.textContent ?? ''))).toBe(true);
    expect(h2s.some((h) => /APICIL Équilibre/.test(h.textContent ?? ''))).toBe(true);
  });

  it('le drawer ouvert sur APRIL expose 8 curseurs', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonsAugmenter = screen.getAllByRole('button', { name: /^Augmenter / });
    expect(boutonsAugmenter.length).toBe(8);
  });

  it('au repos (aucune pill tapée) le sheet est vide : aucun curseur visible', () => {
    rendreAvecScene();
    expect(screen.queryAllByRole('button', { name: /^Augmenter / })).toHaveLength(0);
  });

  it('le bouton retour appelle onRetour au clic', async () => {
    const onRetour = vi.fn<() => void>();
    rendreAvecScene(onRetour);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /retour/i }));
    expect(onRetour).toHaveBeenCalled();
  });

  it('affiche "recommandation" sur la colonne gauche à l\'ouverture', () => {
    rendreAvecScene();
    // L'offre de base APRIL est aussi "recommandation" dans ce test (c'est ce qu'on a passé)
    const textes = screen.getAllByText(/· recommandation/i);
    expect(textes.length).toBeGreaterThanOrEqual(1);
  });

  it('affiche "base" sur la colonne droite à l\'ouverture', () => {
    rendreAvecScene();
    const textes = screen.getAllByText(/· base/i);
    expect(textes.length).toBeGreaterThanOrEqual(1);
  });
});

describe('EcranComparateur — sections d\'affichage', () => {
  it("affiche la section Équipements médicaux (matériel médical APRIL)", () => {
    rendreAvecScene();
    const titres = screen.getAllByRole('heading', { name: /^Équipements médicaux$/i });
    expect(titres.length).toBeGreaterThanOrEqual(1);
  });

  it("affiche la section Hospitalisation (forfait journalier, séjour, SMR, urgences)", () => {
    rendreAvecScene();
    const titres = screen.getAllByRole('heading', { name: /^Hospitalisation$/i });
    expect(titres.length).toBeGreaterThanOrEqual(1);
  });

  it("le périmètre 'Frais de séjour en secteur conventionné' est rangé sous Hospitalisation", () => {
    rendreAvecScene();
    const sections = screen.getAllByRole('heading', { name: /^Hospitalisation$/i });
    for (const titre of sections) {
      const section = titre.closest('section');
      if (section && /Frais de séjour en secteur conventionné/.test(section.textContent ?? '')) {
        return;
      }
    }
    throw new Error("Aucune section Hospitalisation ne contient les frais de séjour");
  });

  it("les dépassements d'honoraires hospi apparaissent dans la section Hospitalisation (et non uniquement Soins courants)", async () => {
    rendreAvecScene();
    const user = userEvent.setup();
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
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const ligne = boutonPlus.closest('li')!;
    expect(within(ligne).getByText(/1 \/ 5/)).toBeDefined();
  });

  it('le bouton "−" est désactivé sur la base (drawer APRIL ouvert, niveauCourant = 0)', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutons = screen.getAllByRole('button', { name: /réduire Hospitalisation/i });
    for (const b of boutons) {
      expect((b as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it('après un + sur Hospitalisation, le bouton − correspondant s\'active', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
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
    rendreAvecScene();
    const user = userEvent.setup();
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

  it('après ajustement, le bouton reset n\'est plus disabled sur la colonne modifiée', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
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
  it('le H2 de la colonne gauche inclut "· recommandation" à l\'ouverture', () => {
    rendreAvecScene();
    const titres = screen.getAllByRole('heading', { level: 2 });
    expect(
      titres.some((t) => /· recommandation/i.test(t.textContent ?? '')),
    ).toBe(true);
  });

  it('le H2 de la colonne droite inclut "· base" à l\'ouverture', () => {
    rendreAvecScene();
    const titres = screen.getAllByRole('heading', { level: 2 });
    expect(titres.some((t) => /· base/i.test(t.textContent ?? ''))).toBe(true);
  });

  it('après ajustement, le H2 de la colonne modifiée inclut "· ajustée"', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const titres = screen.getAllByRole('heading', { level: 2 });
    expect(titres.some((t) => /· ajustée/i.test(t.textContent ?? ''))).toBe(
      true,
    );
  });
});

describe('EcranComparateur — boutons reset (dans le drawer)', () => {
  it('au repos (aucune pill tapée), aucun bouton reset n\'est rendu', () => {
    rendreAvecScene();
    expect(
      screen.queryByRole('button', { name: /revenir à la recommandation/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: /revenir à la base/i }),
    ).toBeNull();
  });

  it('drawer APRIL ouvert (gamme reco) : reset "Revenir à la recommandation" rendu et disabled', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const reset = screen.getByRole('button', {
      name: /revenir à la recommandation/i,
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(true);
  });

  it('drawer APICIL ouvert (gamme base) : reset "Revenir à la base" rendu et disabled', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Ajuster APICIL/i }));
    const reset = screen.getByRole('button', {
      name: /revenir à la base/i,
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(true);
  });

  it('après ajustement de la gamme reco, son reset s\'active', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Ajuster APRIL/i }));
    const boutonPlus = screen.getByRole('button', { name: /augmenter Hospitalisation/i });
    await user.click(boutonPlus);
    const reset = screen.getByRole('button', {
      name: /revenir à la recommandation/i,
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(false);
  });

  it('cliquer sur le reset après ajustement le re-désactive', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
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

  it('rend deux pills "Ajuster <gamme>" en sticky bottom', () => {
    rendreAvecScene();
    expect(pills().april).toBeDefined();
    expect(pills().apicil).toBeDefined();
  });

  it('à l\'ouverture, le drawer n\'est pas ouvert (aria-hidden=true)', () => {
    rendreAvecScene();
    expect(drawerOuvert()).toBe(false);
  });

  it('tap sur la pill APRIL ouvre le drawer', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(pills().april);
    expect(drawerOuvert()).toBe(true);
  });

  it('le drawer ouvert contient les curseurs de la gamme tapée (APRIL)', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(pills().april);
    const d = drawer();
    expect(within(d).getByText(/^Ajuster APRIL/i)).toBeDefined();
    // Curseur Chirurgie réfractive est exclusif APRIL
    expect(
      within(d).getByRole('button', { name: /augmenter Chirurgie réfractive/i }),
    ).toBeDefined();
    // Curseur Maternité est exclusif APICIL → absent
    expect(
      within(d).queryByRole('button', { name: /augmenter Maternité/i }),
    ).toBeNull();
  });

  it('tap sur l\'autre pill bascule le contenu du drawer sans le fermer', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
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
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(pills().april);
    expect(drawerOuvert()).toBe(true);
    await user.keyboard('{Escape}');
    expect(drawerOuvert()).toBe(false);
  });

  it('clic sur le backdrop ferme le drawer', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(pills().april);
    expect(drawerOuvert()).toBe(true);
    const backdrop = document.querySelector('div[aria-hidden="true"].fixed.inset-0') as HTMLElement;
    expect(backdrop).not.toBeNull();
    await user.click(backdrop);
    expect(drawerOuvert()).toBe(false);
  });

  it('la pill ne porte pas la mention "· ajustée" même après modification (l\'état reste lisible sur le H2)', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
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

  it('à l\'ouverture, le drawer ne contient aucun curseur (panneau vide)', () => {
    rendreAvecScene();
    const d = drawer();
    const boutons = d.querySelectorAll('button[aria-label^="Augmenter"]');
    expect(boutons.length).toBe(0);
  });

  it('tap pill APRIL : le drawer rend "Revenir à la recommandation"', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(pills().april);
    expect(
      within(drawer()).getByRole('button', { name: /revenir à la recommandation/i }),
    ).toBeDefined();
  });

  it('tap pill APICIL : le drawer rend "Revenir à la base"', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    await user.click(pills().apicil);
    expect(
      within(drawer()).getByRole('button', { name: /revenir à la base/i }),
    ).toBeDefined();
  });

  it('clic + dans le drawer ouvert met à jour le niveau affiché', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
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
    rendreAvecScene();
    const user = userEvent.setup();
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

  it('le sticky header rend deux cellules APRIL | APICIL avec Souscrire', () => {
    rendreAvecScene();
    const header = entete();
    const h2s = within(header).getAllByRole('heading', { level: 2 });
    expect(h2s.length).toBe(2);
    expect(h2s[0]!.textContent).toMatch(/APRIL Flexi Santé/);
    expect(h2s[1]!.textContent).toMatch(/APICIL Équilibre/);
    const souscrire = within(header).getAllByRole('button', { name: /^Souscrire$/i });
    expect(souscrire.length).toBe(2);
  });

  it('le corps rend exactement une section Hospitalisation (pas de doublon entre gammes)', () => {
    rendreAvecScene();
    const titres = within(corps()).getAllByRole('heading', {
      name: /^Hospitalisation$/i,
    });
    expect(titres.length).toBe(1);
  });

  it('un poste commun aux 2 gammes affiche deux cellules de valeurs non-vides', () => {
    rendreAvecScene();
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
    rendreAvecScene();
    const user = userEvent.setup();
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

  it('chaque alerte ⚠ du corps appartient à une cellule APRIL ou APICIL (pas mutualisée)', () => {
    rendreAvecScene();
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

  it('les conditions neutres du corps sont repliées par défaut dans leur cellule de gamme', () => {
    rendreAvecScene();
    const c = corps();
    const details = Array.from(c.querySelectorAll('details'));
    for (const d of details) {
      expect(d.hasAttribute('open')).toBe(false);
      const ancestor = d.closest('[aria-label^="APRIL"], [aria-label^="APICIL"]');
      expect(ancestor).not.toBeNull();
    }
  });
});
