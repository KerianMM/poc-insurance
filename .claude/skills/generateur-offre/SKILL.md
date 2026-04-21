---
name: generateur-offre
description: Genere le scaffold TypeScript d'une gamme commerciale (metadonnees + caracteristiques structurelles globales + manifeste des composants a generer ensuite). Ne cree PAS d'Offre — chaque Offre represente une configuration souscriptible materialisee plus tard par `generateur-configuration`. A invoquer avec le chemin du markdown source en argument.
---

Tu executes cette tache en lisant un fichier d'analyse de gamme au format markdown (produit par le pipeline `analyser` dans `results/`) et en ecrivant un fichier de seed TypeScript squelettique. Le seed, une fois complete par `generateur-composant` puis `generateur-configuration`, creera les `Composant` et les `Offre` (configurations) d'une gamme.

Tu ne genere **aucune `Offre`** a cette etape — les Offres sont materialisees plus tard, une par configuration souscriptible, via le skill `generateur-configuration`. Tu n'installes que le squelette : imports, signature de fonction retournant `Offre[]`, `CaracteristiqueStructurelle` globales de la gamme, tableaux vides pour les Composants et les Offres, et un manifeste textuel.

## Entrees

- **Chemin du markdown source** (`results/<slug>.md`) : structure de la gamme et garanties.
- **Chemin du fichier TS de sortie** : deduit du slug, `src/infrastructure/storage/seed/seed-<slug>.ts`.

## Source de verite

Le markdown fourni est la seule source de verite. Un seed du meme slug produit anterieurement est potentiellement obsolete : ne jamais le lire comme base de depart.

## Types TypeScript a utiliser

Lire les types au runtime (la structure est le contrat) :
- `src/infrastructure/storage/offre.ts`
- `src/infrastructure/storage/enums.ts`
- `src/infrastructure/storage/store.ts`
- `src/infrastructure/storage/catalogue-besoins.ts`

Rappel contrat :
- `Collection.create(input: Omit<T, 'id'>)` genere l'id → ne jamais hardcoder d'id.
- Une `Offre` represente une **configuration souscriptible** (ex : "APICIL Equilibre E3 + Pack Jeunes PC2"), pas une gamme. Une gamme se materialise en plusieurs Offres partageant les memes Composants par reference.

## Ce que tu dois extraire du markdown

### 1. Metadonnees de la gamme

Tirees de l'en-tete du markdown. L'`assureur` est utilise tel quel. Le nom de la gamme sert de prefixe aux Offres generees ensuite (ex : "APICIL Equilibre" → Offres nommees "APICIL Equilibre E1", "APICIL Equilibre E3 + Pack Jeunes PC2", ...).

### 2. Caracteristiques structurelles globales

Traits qui concernent la gamme entiere (pas un composant precis). Detection par axe `AxePreference` :

- **EVOLUTIVITE**
  - Modularite (plusieurs modules independants, ecart max entre niveaux, possibilite d'ajuster par poste) → `cle: 'modulabilite'`
  - Bonus fidelite (garanties qui augmentent apres 1 ou 2 ans sans action de l'assure) → `cle: 'bonus_fidelite'`
  - Packs / renforts optionnels ajoutables en cours d'adhesion → `cle: 'extensibilite'`
- **LISIBILITE**
  - Devis prealable obligatoire sur certains postes → `cle: 'devis_obligatoire'`
  - Mecanismes complexes (plafonds a deux niveaux, conditions croisees) → `cle: 'complexite_structurelle'`
  - Niveau unique applique a tout (simplicite) → `cle: 'niveau_unique'`
- **IMMEDIATETE**
  - Carence en 1ere annee → `cle: 'carence_1ere_annee'`
  - Delai avant activation d'une garantie → `cle: 'delai_activation'`

Les caracteristiques detectees ici sont **seedees une seule fois** et seront **partagees par reference** entre toutes les Offres de la gamme. Elles sont placees dans une constante (ex: `const caracteristiquesGamme = [...]`) reutilisable par `generateur-configuration`.

Les caracteristiques specifiques a un composant donne (ex: condition d'acces d'un renfort) sont rattachees au composant au moment de sa generation, pas ici.

### 3. Manifeste des composants et des configurations

Sortie textuelle (non ecrite dans le TS) au format :

```
Gamme : <assureur> <nom gamme>

Caracteristiques globales detectees : <liste>

Composants a generer :
- <id suggere>, nom: <label>, type: BASE|RENFORT, section source: <titre>
- ...

Configurations attendues (pour generateur-configuration) :
- Regles de combinaison observees dans le markdown (ex : "1 niveau E choisi parmi E1-E6", "ecart max 2 entre HSC et ODA", "Confort N2 requiert HSC >= N3", "Packs optionnels independants")
- Nombre estime de configurations valides : <N>
```

## Format du fichier TS produit

```ts
import type { Offre, CaracteristiqueStructurelle, Composant } from './offre';
import type { Store } from './store';
import type { BesoinCatalogue } from './catalogue-besoins';

/**
 * Seed de la gamme "<nom complet>" (<assureur>).
 *
 * Remplit le store avec :
 * - les CaracteristiqueStructurelle globales de la gamme (seedees 1 fois)
 * - les Composant (un par niveau de module ou renfort, seedes 1 fois)
 * - les Offre (une par configuration souscriptible, referencant les Composants et caracteristiques)
 *
 * Retourne la liste des Offres (configurations) produites.
 */
export function seed<NomGammeCamelCase>(store: Store, catalogue: BesoinCatalogue): Offre[] {
  // --- Caracteristiques structurelles globales (partagees par toutes les Offres de la gamme) ---
  const caract<NomCle1> = store.caracteristiquesStructurelles.create({
    axe: '<AXE>',
    cle: '<cle_metier>',
    valeur: '<description tiree du markdown>',
  });
  // ... une entree par caracteristique globale detectee
  const caracteristiquesGamme: CaracteristiqueStructurelle[] = [caract<NomCle1> /*, ...*/];

  // --- Composants (seedes 1 fois, partages par reference entre les Offres) ---
  // A remplir par generateur-composant.
  // Manifeste :
  // - <id suggere> (<BASE|RENFORT>) — <label>
  const composants: Record<string, Composant> = {};

  // --- Offres (configurations souscriptibles) ---
  // A remplir par generateur-configuration.
  const offres: Offre[] = [];

  return offres;
}
```

Notes :
- `caracteristiquesGamme` est une constante exploitable par `generateur-configuration` pour inclure ces references dans chaque Offre.
- `composants` est un `Record<string, Composant>` indexe par id metier (ex: `composants['E3']`, `composants['PackJeunesPC2']`) — pratique pour que `generateur-configuration` selectionne les bons Composants a combiner.
- Le tableau `offres` commence vide ; les Offres y seront poussees par `generateur-configuration`.

Le nom de la fonction suit `seed<NomGammeCamelCase>` deduit du slug (ex: `seedApicilEquilibre` pour `apicil-equilibre`).

## Regles imperatives

- Une seule gamme par invocation.
- Pas d'id hardcode : `Collection.create` genere les ids.
- **Aucune `Offre` cree a cette etape** — le squelette laisse `const offres: Offre[] = []` vide.
- Pas d'import depuis `./enums` pour les valeurs (les litteraux suffisent).
- Pas de barrel / fichier `index.ts`.
- Les caracteristiques extraites doivent etre retrouvables dans le markdown.

## Langue

Le fichier TS utilise du francais avec accents dans les valeurs. Les cles metier restent en ASCII.

## Procedure

1. Lire les fichiers de types
2. Lire le markdown source en entier
3. Extraire les metadonnees (assureur, nom gamme)
4. Detecter les caracteristiques globales
5. Identifier les composants a generer (niveau de module + renforts)
6. Identifier les regles de combinaison (pour enumerer les configurations plus tard)
7. Ecrire le fichier TS squelette
8. Repondre en texte avec metadonnees + manifeste des composants + regles de combinaison + estimation du nombre de configurations
