---
name: generer-offre
description: Pipeline complet de generation du fichier de seed TypeScript d'une gamme commerciale. Enchaine `generateur-offre` (scaffold + caracteristiques globales + manifeste), puis `generateur-composant` une fois par niveau de chaque markdown, puis `generateur-configuration` pour enumerer les Offres (une par configuration souscriptible), puis `reviseur-modele` pour validation. A invoquer avec le markdown de base obligatoire + N markdowns de renforts / packs optionnels.
---

Tu orchestres le pipeline de generation du fichier de seed pour une gamme commerciale complete (base + eventuels renforts / packs). Tu delegue integralement aux skills specialises.

Une gamme (ex: APICIL Equilibre) donne naissance a **N Offres** (ex: 96 configurations APICIL), chacune materialisant une combinaison souscriptible de Composants partages par reference. Les Composants ne sont seedes **qu'une fois** ; les Offres en sont des vues via `composants[]`.

## Entrees

- **Chemin du markdown de base** (obligatoire).
- **Chemins de markdowns de renforts / packs** (optionnels, zero ou plusieurs) : chacun decrit un pack / renfort rattache a la meme gamme commerciale que la base. Leurs composants sont RENFORT.

Slug du fichier produit : derive du markdown de base → `src/infrastructure/storage/seed/seed-<slug-base>.ts`.

## Regle de rattachement

Tous les markdowns d'une invocation appartiennent a la meme gamme commerciale. Un pack ou un renfort autonome (sans base) n'a pas de sens : l'invariant "≥ 1 Composant BASE par Offre" echouerait. S'arreter et signaler si seuls des markdowns de type pack/renfort sont fournis.

## Pipeline

### Etape 1 — Scaffold de la gamme

Invoquer `generateur-offre` sur **le markdown de base uniquement**. Sortie : fichier TS squelette (caracteristiques globales, `composants: Record<string, Composant> = {}`, `offres: Offre[] = []` vide, fonction retournant `Offre[]`) + manifeste textuel des composants a generer (base) + regles de combinaison observees dans le markdown de base.

Echec → s'arreter.

### Etape 2 — Generation des Composants BASE

Pour chaque composant du manifeste base, invoquer `generateur-composant` sequentiellement (contention sur le fichier). Arguments : markdown base, fichier TS, id metier du composant, label, type `BASE`.

### Etape 3 — Generation des Composants RENFORT

Pour chaque markdown de renfort / pack fourni en entree :
1. Identifier les niveaux decrits (manifeste renfort).
2. Detecter d'eventuelles `CaracteristiqueStructurelle` globales apportees par ce renfort (ex: extensibilite pour un pack). Les ajouter au tableau `caracteristiquesGamme` via Edit si absent (pas de doublon sur `cle`).
3. Pour chaque niveau du manifeste renfort, invoquer `generateur-composant` avec type `RENFORT`.

### Etape 4 — Enumeration des configurations (Offres)

Invoquer `generateur-configuration` une fois. Arguments : markdown de base, markdowns de renforts, fichier TS, regles de combinaison consolidees. Sortie : N `offres.push(...)` inseres avant `return offres;`, une par configuration valide.

### Etape 5 — Revision

Invoquer `reviseur-modele` sur le fichier final. Verdict : `PASS` / `PASS avec corrections` / `FAIL`.

### Etape 6 — Bilan

Afficher :
- Chemin du fichier produit
- Nombre de Composants generes (BASE / RENFORT)
- Nombre de Configurations (Offres) generees
- Nombre total de Garanties (dont socle sans Besoin)
- Composants orphelins (aucune Offre les reference) : doit etre 0
- Verdict reviseur
- Ambiguites consolidees

## Regles

- Sequentiel pour les Composants (contention fichier).
- Les markdowns ne sont jamais modifies.
- Si un sous-skill echoue, remonter tel quel sans reparer.
- Si le fichier TS de sortie existe deja, il est ecrase par `generateur-offre`.
- Les renforts / packs sont toujours integres dans le seed de leur gamme de base — pas de fichier autonome.
- Les `CaracteristiqueStructurelle` globales apportees par un renfort sont fusionnees dans `caracteristiquesGamme` sans doublon (meme `cle`).
