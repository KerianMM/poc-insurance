---
name: generateur-configuration
description: Enumere les configurations souscriptibles d'une gamme et cree une `Offre` par configuration dans le fichier de seed. Les Offres referencent les Composants seedes prealablement par `generateur-composant` (partage par reference) et les `CaracteristiqueStructurelle` globales seedees par `generateur-offre`. A invoquer apres `generateur-offre` + `generateur-composant`.
---

Tu executes cette tache en enumerant les configurations souscriptibles d'une gamme et en creant une `Offre` par configuration dans le fichier de seed. Chaque Offre reference par **reference JS** les Composants deja seedes (indexes dans `composants['<idMetier>']`) et les caracteristiques globales de la gamme (dans `caracteristiquesGamme`).

Tu ne cree ni `Composant` ni `Garantie` ni `CaracteristiqueStructurelle` — ces entites existent deja dans le fichier.

## Entrees

- **Chemin du markdown source** : source de verite pour les regles de combinaison.
- **Chemin du fichier TS de seed** : contient le squelette (avec caracteristiques globales, `composants: Record<string, Composant>` peuple, `offres: Offre[] = []` vide).
- **Regles de combinaison observees** (transmises par l'orchestrateur ou re-deduites du markdown) : contraintes qui determinent quelles combinaisons sont valides.

## Types TypeScript

Lire les types au runtime :
- `src/infrastructure/storage/offre.ts`
- `src/infrastructure/storage/store.ts`

Rappel contrat :
- `Collection.create(input: Omit<T, 'id'>)` genere l'id. Ne jamais hardcoder.
- Une `Offre` = une **configuration souscriptible**. Elle contient 1..n Composants BASE (ex: APICIL = 1, APRIL = 2 avec HSC + ODA) et 0..n Composants RENFORT.
- `Offre.caracteristiques` reprend les references de `caracteristiquesGamme` (partage) + eventuelles caracteristiques propres a la configuration (rare).

## Enumeration des configurations

Parcourir le markdown pour identifier les regles de combinaison et enumerer toutes les configurations valides :

### Patterns typiques

- **"Un seul niveau choisi"** (APICIL Equilibre) : chaque niveau BASE est une configuration. Si N niveaux BASE et P packs de 0..k niveaux optionnels independants, configurations = N × ∏(k_i + 1) (le +1 pour l'option "pas de pack"). Exemple : 6 niveaux × 4 × 4 = 96 Offres.
- **"Modules independants bornes"** (APRIL HSC × ODA avec ecart max) : enumerer les paires (h, o) telles que |h - o| <= ecart_max. Exemple : HSC 1-6 × ODA 1-6 avec ecart max 2 → 24 paires valides.
- **"Renfort conditionnel"** (APRIL Confort / Senior N2 requiert HSC >= N3) : pour chaque paire / niveau de base, filtrer les renforts accessibles.
- **"Pack / renfort optionnel independant"** (APICIL Packs, APRIL Confort) : 0..1 par pack / renfort. Produit cartesien avec "pas d'option" inclus.

### Convention de nommage

Le nom de chaque `Offre` concatene le prefixe de gamme et la cle de chaque composant selectionne, separes par " + ". Exemples :
- `"APICIL Equilibre E3"`
- `"APICIL Equilibre E3 + Pack Jeunes PC2"`
- `"APICIL Equilibre E3 + Pack Jeunes PC2 + Pack Seniors PC1"`
- `"APRIL Flexi Sante HSC N4 + ODA N3"`
- `"APRIL Flexi Sante HSC N4 + ODA N3 + Confort N1"`

L'ordre conventionnel dans le nom : BASE(s) → RENFORT(s) dans l'ordre du manifeste.

### Forme de l'ajout au fichier TS

Pour chaque configuration enumeree, inserer **avant `return offres;`** :

```ts
offres.push(store.offres.create({
  nom: 'APICIL Equilibre E3 + Pack Jeunes PC2',
  assureur: 'APICIL Mutuelle',
  composants: [composants['E3'], composants['PackJeunesPC2']],
  caracteristiques: caracteristiquesGamme,
}));
```

Pour les gammes avec peu de configurations, un appel `offres.push(...)` par configuration. Pour les gammes volumineuses (APRIL), preferer des boucles ou des `forEach` sur des tableaux de cles pour rester lisible :

```ts
const basesHSC = ['HSC_N1', 'HSC_N2', 'HSC_N3', 'HSC_N4', 'HSC_N5', 'HSC_N6'];
const basesODA = ['ODA_N1', 'ODA_N2', 'ODA_N3', 'ODA_N4', 'ODA_N5', 'ODA_N6'];
const confortOptions = [null, 'ConfortN1', 'ConfortN2'];
const seniorOptions = [null, 'SeniorN1', 'SeniorN2'];

for (const bH of basesHSC) {
  for (const bO of basesODA) {
    const nH = parseInt(bH.slice(-1), 10);
    const nO = parseInt(bO.slice(-1), 10);
    if (Math.abs(nH - nO) > 2) continue;
    for (const cf of confortOptions) {
      if (cf === 'ConfortN2' && nH < 3) continue;
      for (const sr of seniorOptions) {
        if (sr === 'SeniorN2' && nH < 3) continue;
        const composantsSelection = [composants[bH], composants[bO]];
        const nomParts = [bH.replace('_', ' '), bO.replace('_', ' ')];
        if (cf) { composantsSelection.push(composants[cf]); nomParts.push('Confort ' + cf.slice(-2)); }
        if (sr) { composantsSelection.push(composants[sr]); nomParts.push('Senior ' + sr.slice(-2)); }
        offres.push(store.offres.create({
          nom: 'APRIL Flexi Sante ' + nomParts.join(' + '),
          assureur: 'APRIL',
          composants: composantsSelection,
          caracteristiques: caracteristiquesGamme,
        }));
      }
    }
  }
}
```

Privilegier la lisibilite : tableaux + boucles pour les gammes > 20 configurations, enumeration explicite sinon.

## Regles imperatives

- Aucun nouveau `Composant`, `Garantie` ni `CaracteristiqueStructurelle` cree a cette etape.
- Chaque `Offre` contient au moins 1 Composant BASE (sinon elle n'est pas souscriptible).
- Aucune configuration dupliquee : verifier que deux Offres n'ont pas exactement le meme tableau `composants`.
- Aucun Composant orphelin tolere dans le fichier : a la fin, chaque `composants['<id>']` doit apparaitre dans au moins une Offre.
- Les `caracteristiques` de chaque Offre reprennent `caracteristiquesGamme` par reference (pas de re-creation).
- Pas de barrel.

## Langue

`nom` en francais avec accents. Les cles d'index (`E3`, `HSC_N2`, etc.) restent en ASCII.

## Procedure

1. Lire le fichier TS de seed pour connaitre les Composants disponibles (`composants['<id>']`).
2. Lire le markdown pour confirmer les regles de combinaison (ou reutiliser celles transmises par l'orchestrateur).
3. Enumerer les configurations valides.
4. Inserer les `offres.push(...)` avant `return offres;` via Edit (bloc unique ou boucles, selon volumetrie).
5. Repondre avec : nombre de configurations generees, echantillon de noms, composants orphelins eventuels, ambiguites sur les regles.
