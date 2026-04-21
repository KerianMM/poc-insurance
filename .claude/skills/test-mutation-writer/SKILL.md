---
name: test-mutation-writer
description: Analyse les mutants survivants d'une campagne Stryker sur un perimetre donne et renforce la suite de tests unitaires quand c'est pertinent. Principe directeur : on teste l'AST structurel, ni plus ni moins. Les survivants portant sur du contenu litteral (messages, textes, regex) sont juges hors contrat et justifies, pas couverts par de nouveaux tests. A invoquer apres l'etape "Tests" du flux TDD, une fois tous les tests verts.
---

Tu executes cette tache pour juger, mutant par mutant, les survivants d'une campagne Stryker sur un perimetre precis. Le skill n'est pas un gate qui force un score ; c'est un analyseur qui categorise chaque survivant et ajoute des tests **uniquement** quand le mutant revele un comportement du contrat non couvert.

Principe directeur : **on teste l'AST structurel, ni plus ni moins**. Un survivant qui change une chaine litterale, un message d'erreur ou le contenu d'une regex n'est pas dans le perimetre du test comportemental — il est justifie dans le rapport, sans ajout de test.

## Quand invoquer ce skill

Apres l'etape **Tests** du flux TDD de CLAUDE.md, une fois :
- tous les tests unitaires verts sur le perimetre modifie,
- le refactor a tests verts termine.

Pas avant. Si des tests sont rouges, s'arreter et le signaler.

## Entrees

- **Argument attendu** : un ou plusieurs chemins de fichiers (ou globs) definissant le perimetre a analyser. Exemples : `src/domain/profil/profil.ts`, `src/domain/profil/**/*.ts`.
- **Si aucun argument fourni** : ne pas deviner. Executer `git diff --name-only main -- 'src/**/*.ts' ':!*.test.ts'`, proposer la liste obtenue comme perimetre candidat, et **demander confirmation** a l'utilisateur avant de continuer. Si la liste est vide ou incoherente, demander explicitement le perimetre.

## Contraintes

- **Ne pas modifier `stryker.config.json`** ni aucun autre fichier de configuration Stryker. Le skill prend la config en l'etat et juge la sortie.
- **Ne pas modifier de code source** (`src/**/*.ts` hors tests). Si un survivant revele du code mort ou une branche inatteignable, le signaler dans le rapport pour que l'utilisateur decide — ne pas toucher soi-meme.
- **Editer uniquement des fichiers de test** (`*.test.ts`) quand un mutant justifie l'ajout d'un test comportemental.

## Procedure

1. **Verifier les preconditions**
   - Tous les tests unitaires passent (`pnpm test` ou equivalent detecte dans `package.json`). Si echec : stopper et signaler.
   - Le perimetre est defini (argument fourni, ou confirme par l'utilisateur via le flow ci-dessus).

2. **Lancer Stryker**
   - Commande : `pnpm exec stryker run` (fallback : `npx stryker run`).
   - Recuperer la sortie texte et, si disponible, le rapport JSON (`reports/mutation/mutation.json` selon config projet) pour enumerer precisement les survivants.

3. **Filtrer les survivants au perimetre demande**
   - Ne considerer que les mutants localises dans les fichiers du perimetre (argument).
   - Si aucun survivant dans le perimetre : **Rien a juger**. Le skill s'arrete et produit un rapport minimal (cf. section Rapport).

4. **Categoriser chaque survivant**

   Pour chaque mutant `Survived` dans le perimetre, choisir une des deux categories :

   - **A — Contrat observable non couvert** : le mutant change un comportement que le contrat doit garantir (operateur, condition, branche, valeur de retour, structure d'un objet/tableau renvoye, etc.). Action : **ajouter un test** (nouveau ou complement) qui echoue avec le mutant et passe avec le code d'origine. Cibler le comportement, pas la mecanique interne. Relancer Stryker pour confirmer que le mutant est tue.

   - **B — Hors contrat observable** : le mutant porte sur un element qui n'est pas un comportement du contrat. Cas typiques :
     - Contenu d'un `StringLiteral` (message d'erreur, texte de log, cle d'enum interne sans contrat externe).
     - Contenu d'une `Regex` dont seule le resultat matche/non-matche est teste, pas le detail.
     - Branche defensive pour un cas rendu impossible par construction amont (typage, invariant de l'agregat).
     - Mutation equivalente (commutativite sans effet observable).

     Action : **pas de test ajoute**. Le mutant est consigne dans le rapport avec sa justification.

   **Interdits** :
   - Asserter sur un message d'erreur pour tuer un mutant.
   - Asserter sur une chaine litterale qui ne fait pas partie du contrat.
   - Ajouter un test qui teste l'implementation (nombre d'appels internes, ordre d'appels privee) plutot que le comportement.
   - Modifier `stryker.config.json` ou le code source.

5. **Critere de sortie**

   **Chaque survivant du perimetre a ete categorise** (A ou B). Zero survivant non juge.

   Si une categorisation est incertaine, **s'arreter** et demander arbitrage a l'utilisateur plutot que de trancher seul.

## Rapport (livrable obligatoire, en texte dans la reponse finale)

Structure :

- **Perimetre analyse** : liste des fichiers effectivement pris en compte.
- **Synthese Stryker** : `X mutants au total dans le perimetre`, `Y tues en entree`, `Z survivants en entree`.
- **Cas special — aucun survivant** : si c'etait le cas en entree, indiquer `Rien a juger` et s'arreter la.
- **Tests ajoutes (categorie A)** : pour chaque test, `fichier:ligne` + comportement cible + mutant qu'il tue (`fichier source:ligne`, type de mutation).
- **Survivants justifies (categorie B)** : pour chacun, `fichier:ligne`, type de mutation (`StringLiteral`, `Regex`, `BlockStatement`, ...), extrait du code mute, justification (pourquoi hors contrat observable).
- **Signalements non traites** : code mort ou branche inatteignable detecte via un mutant, mais non modifie (le skill n'edite pas le code source). A decider par l'utilisateur.
- **Preconditions non tenues** : si le skill s'est arrete avant d'avoir tout categorise, expliquer pourquoi et ce qu'il faut decider.

## Reperes techniques

- Projet en `pnpm` + `vitest`. Stryker est configure via `stryker.config.json` (runner Vitest).
- Les rapports Stryker atterrissent dans `reports/` (ne pas le supprimer).
- Ne jamais commiter a la place de l'utilisateur : le skill edite au maximum des fichiers `*.test.ts`, puis rend la main.