import { test, expect, type Page } from '@playwright/test';

type Repartition = [immediatete: number, lisibilite: number, evolutivite: number];

async function suivant(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Suivant' }).click();
}

async function choisirUnique(page: Page, label: string | RegExp): Promise<void> {
  await page.getByRole('radio', { name: label }).check();
  await suivant(page);
}

async function choisirMultiple(page: Page, labels: Array<string | RegExp>): Promise<void> {
  for (const l of labels) {
    await page.getByRole('checkbox', { name: l }).check();
  }
  await suivant(page);
}

async function repartirPoints(page: Page, [imm, lis, evo]: Repartition): Promise<void> {
  await page.getByRole('slider', { name: 'Immédiateté' }).fill(String(imm));
  await page.getByRole('slider', { name: 'Lisibilité' }).fill(String(lis));
  await page.getByRole('slider', { name: 'Évolutivité' }).fill(String(evo));
  await suivant(page);
}

async function attendreEcranMatching(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { level: 2, name: /Profil/ })).toBeVisible({ timeout: 10_000 });
}

async function libelleScenario(page: Page): Promise<string> {
  return (
    (await page.getByRole('heading', { level: 2, name: /Profil/ }).textContent()) ?? ''
  );
}

test.describe('Narratif par scénario (e2e)', () => {
  test('MINIMAL — aucun besoin exprimé', async ({ page }) => {
    await page.goto('/');
    await choisirUnique(page, 'Moi seul');
    await choisirUnique(page, 'Moins de 30 ans');
    await choisirUnique(page, 'Non'); // OPTIQUE
    await choisirMultiple(page, ['Aucun soin important prévu']); // DENTAIRE
    await choisirUnique(page, /L'essentiel/); // HOSPITALISATION
    await choisirUnique(page, 'Jamais ou rarement'); // SPECIALISTES
    await choisirUnique(page, 'Jamais'); // MEDECINES_DOUCES
    await choisirUnique(page, 'Aucune'); // SITUATION
    await repartirPoints(page, [2, 2, 1]);
    await attendreEcranMatching(page);
    expect(await libelleScenario(page)).toBe('Profil minimal');
  });

  test('CONVERGENT — deux offres racontent la même histoire', async ({ page }) => {
    await page.goto('/');
    await choisirUnique(page, 'Moi seul');
    await choisirUnique(page, '30–50 ans');
    await choisirUnique(page, 'Oui'); // OPTIQUE
    await choisirUnique(page, 'Non'); // OPTIQUE_COMPLEXE
    await choisirUnique(page, 'Non'); // OPTIQUE_LENTILLES
    await choisirUnique(page, 'Non'); // OPTIQUE_CHIRURGIE
    await choisirMultiple(page, ['Aucun soin important prévu']);
    await choisirUnique(page, 'Une chambre pour moi seul'); // HOSPITALISATION
    await choisirUnique(page, 'De temps en temps'); // SPECIALISTES
    await choisirUnique(page, 'Occasionnellement'); // MEDECINES_DOUCES
    await choisirUnique(page, 'Aucune');
    await repartirPoints(page, [2, 2, 1]);
    await attendreEcranMatching(page);
    expect(await libelleScenario(page)).toBe('Profil convergent');
  });

  test('ATYPIQUE — besoin mal couvert partout (OPTIQUE_ENFANT non couvert au catalogue)', async ({ page }) => {
    await page.goto('/');
    await choisirUnique(page, 'Moi + enfant(s)');
    await choisirUnique(page, '30–50 ans');
    await choisirUnique(page, 'Oui'); // ENFANT_MINEUR → exprime OPTIQUE_ENFANT
    await choisirUnique(page, 'Non'); // OPTIQUE (adulte)
    await choisirMultiple(page, ['Aucun soin important prévu']);
    await choisirUnique(page, /L'essentiel/);
    await choisirUnique(page, 'Jamais ou rarement');
    await choisirUnique(page, 'Jamais');
    await choisirUnique(page, 'Aucune');
    await repartirPoints(page, [2, 2, 1]);
    await attendreEcranMatching(page);
    expect(await libelleScenario(page)).toBe('Profil atypique');
  });

  test('NOMINAL — deux offres distinctes se détachent', async ({ page }) => {
    await page.goto('/');
    await choisirUnique(page, 'Moi + conjoint(e)');
    await choisirUnique(page, '50–65 ans');
    await choisirUnique(page, 'Non'); // PROJET_ENFANT
    await choisirUnique(page, 'Oui'); // OPTIQUE
    await choisirUnique(page, 'Oui'); // OPTIQUE_COMPLEXE
    await choisirUnique(page, 'Oui'); // OPTIQUE_LENTILLES
    await choisirUnique(page, 'Non'); // OPTIQUE_CHIRURGIE
    await choisirMultiple(page, ['Implant', 'Soins de parodontologie (hors Sécurité sociale)']);
    await choisirUnique(page, 'Une chambre pour moi seul');
    await choisirUnique(page, 'Régulièrement');
    await choisirUnique(page, 'Régulièrement');
    await choisirUnique(page, 'Oui'); // AUDITIF
    await choisirUnique(page, 'Oui'); // CURE_THERMALE
    await choisirUnique(page, 'Traitement oncologique récent ou en cours');
    await repartirPoints(page, [2, 2, 1]);
    await attendreEcranMatching(page);
    expect(await libelleScenario(page)).toBe('Profil distinctif');
  });

  // TENSION exige top-1 et top-2 avec `axeDominantOffre` différent
  // (`selection-service.ts:82-94`). APICIL partage sa `caracteristiquesGamme`
  // (3 LISIBILITE) sur ses 42 configs ; APRIL partage la sienne (3 EVOLUTIVITE)
  // sur toutes les siennes. Donc TENSION impose un cross-gamme top-2 — ce qui
  // requiert une config unique d'une gamme émergeant au-dessus de toutes les
  // autres de sa propre gamme. Même blocage que NOMINAL : les évaluations
  // génériques ne discriminent pas entre E-levels d'un même pack. TENSION
  // non atteignable en l'état via questionnaire + seed courant.
  test.fixme('TENSION — axes dominants différents sur top-1 et top-2', async ({ page }) => {
    await page.goto('/');
    await choisirUnique(page, 'Moi seul');
    await choisirUnique(page, '30–50 ans');
    await choisirUnique(page, 'Oui'); // OPTIQUE
    await choisirUnique(page, 'Non'); // OPTIQUE_COMPLEXE
    await choisirUnique(page, 'Non'); // OPTIQUE_LENTILLES
    await choisirUnique(page, 'Non'); // OPTIQUE_CHIRURGIE
    await choisirMultiple(page, ['Aucun soin important prévu']);
    await choisirUnique(page, 'Une chambre pour moi seul');
    await choisirUnique(page, 'De temps en temps');
    await choisirUnique(page, 'Jamais');
    await choisirUnique(page, 'Aucune');
    await repartirPoints(page, [1, 2, 2]); // LIS et EVO tous deux pondérés
    await attendreEcranMatching(page);
    expect(await libelleScenario(page)).toBe('Profil en tension');
  });
});
