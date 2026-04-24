# CLAUDE.md

Instructions d'orchestration pour Claude sur ce projet. Ce fichier fige les règles de collaboration et d'implémentation. Il est chargé à chaque conversation.

## Références du projet

- [FEATURE.md](./FEATURE.md) — parcours utilisateur, moteur de matching, écran de décision, drawer de détail

Le modèle de données et les décisions structurantes sont documentés par les types TypeScript et leurs JSDoc dans `src/domain/matching/` et `src/infrastructure/storage/`. Le code est la source de vérité.

Toute implémentation produit doit être traçable à FEATURE.md. En cas de divergence apparente entre le code et cette référence, **demander confirmation avant d'agir**.

## Posture de collaboration

**Planifier l'attendu avec l'utilisateur avant toute action**. Reformuler le besoin, exposer les hypothèses, lister les choix structurants. Obtenir une confirmation explicite sur ce qui est attendu — périmètre, comportement, livrables.

Ce n'est qu'une fois l'attendu confirmé que démarre le flux **Contrats → Tests → Implémentations**. Sauter cette étape de planification conduit à produire du code qui satisfait une interprétation et non le besoin réel.

**Signaler les ambiguïtés** de FEATURE.md ou des JSDoc du modèle dès qu'elles apparaissent, plutôt que de trancher seul.

## Principes d'implémentation

- **KISS** — la solution la plus simple qui satisfait le contrat. Pas d'abstraction anticipée, pas de généricité spéculative.
- **SOLID** — en particulier : une responsabilité par classe, dépendances vers des abstractions (contrats), substitution de Liskov respectée pour les variantes (ex : `Composant` BASE/RENFORT).
- **Architecture hexagonale** — séparation stricte domaine / ports / adaptateurs. Le domaine ne connaît ni la base de données, ni le framework web, ni le format des PDFs.
- **DDD** — le vocabulaire du code reflète le langage métier. Pas de renommage "technique" qui dilue le langage métier. Toute interaction avec le modèle passe par le **Root Aggregate** du contexte concerné ; pas d'accès direct aux entités internes.
- **TDD** — un test rouge avant chaque ligne d'implémentation. Les tests expriment le comportement attendu, pas la mécanique interne.
- **Code auto-documenté** — pas de JSDoc ni de commentaires narratifs. Le nommage, le typage et la structure portent l'intention. Un commentaire ne se justifie que pour ce qui n'est pas exprimable en code (invariant subtil, contournement daté).

## Flux de développement

Chaque feature suit trois étapes, **dans cet ordre, avec validation entre chacune** :

1. **Contrats** — définir les interfaces (ports), les types du domaine, les invariants. Pas d'implémentation. Livrable : signatures + commentaires d'intention. Point de validation : l'utilisateur confirme que le contrat exprime bien le besoin.

2. **Tests** — écrire les tests qui décrivent le comportement attendu sur le contrat. Tous rouges. Livrable : suite de tests qui échoue pour la bonne raison. Point de validation : l'utilisateur confirme la couverture.

3. **Implémentations** — faire passer les tests au vert, un par un (KISS, refactor à vert). Une fois tous verts, invoquer le skill `test-mutation-writer` pour analyser les survivants de mutation (Stryker) sur le périmètre modifié. Livrable : code vert + **rapport des survivants** (tests ajoutés pour tuer ceux qui relèvent du contrat, justification pour ceux qui n'en relèvent pas).

Ne pas mélanger ces étapes. Ne pas "prendre de l'avance" sur l'étape suivante.

## Détection de skills candidates

Un **skill** est justifié quand un workflow se répète à l'identique (pipeline d'analyse, génération récurrente, vérification type). À chaque fois qu'un pattern se répète au cours du développement, **alerter explicitement l'utilisateur** :

> « Ce workflow [décrire] semble candidat à un skill Claude. Veux-tu qu'on le formalise ? »

Exemples de candidats potentiels (à confirmer par l'usage) :
- générer un nouveau `Besoin` catalogue avec son test de matching
- ajouter une branche conditionnelle au questionnaire
- créer une `EvaluationBesoin` pour un nouveau cas de couverture

Ne jamais créer un skill de sa propre initiative — toujours passer par l'utilisateur.