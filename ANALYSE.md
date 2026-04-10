# Analyse de garanties mutuelle

## Objectif

Extraire et structurer les garanties d'un PDF de mutuelle santé en données exploitables pour une comparaison.

## Cadre d'analyse

Pour chaque garantie identifiée, évaluer trois dimensions :

1. **Unité de mesure** — Identifier ce que représente réellement le montant annoncé (€, % BR, % frais réels, forfait/jour, forfait/acte…). Deux valeurs identiques dans des unités différentes n'ont pas la même portée.

2. **Pertinence du montant** — Juger si le remboursement annoncé couvre de façon significative le coût réel de l'acte. Un montant peut être techniquement correct mais pratiquement insuffisant.

3. **Conditions d'activation** — Relever tout ce qui conditionne ou limite le remboursement : délais de carence, plafonds (par acte, annuels), parcours de soins, nombre de séances, exclusions.

## Consignes

- Restituer les données telles qu'elles figurent dans le document, sans interprétation ni reformulation des montants
- Signaler les ambiguïtés plutôt que les résoudre
- Noter les garanties absentes comme une information à part entière

## Sortie attendue

Un fichier par offre identifiée dans le PDF. Chaque fichier comporte deux parties :

### 1. Structure de l'offre

Décrire le fonctionnement de l'offre de façon synthétique et précise :
- Principe de l'offre (niveaux, modules, modularité…)
- Ce qui change entre les niveaux et ce qui ne change pas
- Les mécanismes non évidents (plafonnements, carences déguisées, conditions d'accès entre options)
- Les règles transversales (devis obligatoires, parcours de soins, cadre réglementaire)
- Le lexique spécifique à l'assureur (comment lire les unités utilisées dans le tableau)

### 2. Garanties

Une garantie = un bloc, structure plate sans regroupement par catégorie :

```
### [Nom de la garantie]
- Unité: [€, % BR, % frais réels, forfait/jour, forfait/acte…]
- Montant: [valeur telle que dans le document, déclinée par niveau si applicable]
- Conditions: [délais, plafonds, exclusions, parcours de soins…]
- ⚠️ [ambiguïté éventuelle]
```

### Règles de rédaction

- L'en-tête identifie l'assureur et l'offre
- Les ambiguïtés sont signalées en ligne dans le bloc concerné
- Chaque fichier est autonome : pas de référence à d'autres assureurs ou offres