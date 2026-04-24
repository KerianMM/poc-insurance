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
    expect(screen.getByText(/APRIL Flexi Santé/)).toBeDefined();
    expect(screen.getByText(/APICIL Équilibre/)).toBeDefined();
  });

  it('expose 8 curseurs par colonne (via aria-labels des boutons +)', () => {
    rendreAvecScene();
    const boutonsAugmenter = screen.getAllByRole('button', { name: /^Augmenter / });
    // 8 curseurs × 2 colonnes
    expect(boutonsAugmenter.length).toBe(16);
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
    // On monte le curseur Hospitalisation pour activer les garanties d'honoraires hospi
    const user = userEvent.setup();
    const boutonPlus = screen.getAllByRole('button', { name: /augmenter Hospitalisation/i })[0]!;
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
  it('un clic sur "+" d\'un curseur met à jour son niveau affiché', async () => {
    const { adaptateur, offreRecoId } = construireScene();
    render(
      <ComparateurProvider catalogue={adaptateur}>
        <EcranComparateur offreRecommandeeId={offreRecoId} onRetour={() => {}} />
      </ComparateurProvider>,
    );
    const user = userEvent.setup();

    const boutonPlus = screen.getAllByRole('button', { name: /augmenter Hospitalisation/i })[0]!;
    await user.click(boutonPlus);

    // La <li> parente du bouton contient maintenant "1 / 5"
    const ligne = boutonPlus.closest('li')!;
    expect(within(ligne).getByText(/1 \/ 5/)).toBeDefined();
  });

  it('le bouton "−" est désactivé sur la base (niveauCourant = 0)', () => {
    rendreAvecScene();
    const boutons = screen.getAllByRole('button', { name: /réduire Hospitalisation/i });
    for (const b of boutons) {
      expect((b as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it('après ajustement, le bouton reset apparaît sur la colonne modifiée', async () => {
    rendreAvecScene();
    const user = userEvent.setup();
    const boutonPlus = screen.getAllByRole('button', {
      name: /augmenter Hospitalisation/i,
    })[0]!;
    await user.click(boutonPlus);
    expect(
      screen.getByRole('button', { name: /revenir à la recommandation/i }),
    ).toBeDefined();
  });
});
