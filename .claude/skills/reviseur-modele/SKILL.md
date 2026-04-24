---
name: reviseur-modele
description: Valide les invariants structurels d'un fichier de seed TypeScript produit par `generateur-offre` + `generateur-composant`. Verifie le rattachement au catalogue des Besoin, la presence d'au moins un composant BASE, la coherence unite/montant, les axes valides, l'absence de doublons. Corrige ce qui est corrigible automatiquement, signale le reste.
---

Tu executes cette tache en verifiant qu'un fichier de seed TypeScript respecte le contrat structurel defini par les types et le catalogue des besoins. Tu corriges directement les erreurs mecaniquement identifiables (via Edit), et tu signales les autres dans ta reponse texte.

## Entrees

- **Chemin du fichier TS de seed** (`src/infrastructure/storage/seed/seed-<slug>.ts`) : produit par `generateur-offre` + plusieurs invocations de `generateur-composant`.
- (Optionnel) **Chemin du markdown source** (`results/<slug>.md`) : lu uniquement pour etayer une correction factuelle sur un montant ambigu — pas pour revalider la semantique complete de l'offre (c'est le role du pipeline `analyser`).

## Source de verite

- Les fichiers de types (`src/infrastructure/storage/*.ts`) sont la source de verite du contrat structurel. Lire au runtime : `offre.ts`, `enums.ts`, `store.ts`, `catalogue-besoins.ts` si present.
- Le markdown d'analyse est la source pour juger l'exactitude d'un montant seulement en cas de doute.

## Invariants a verifier

### Rattachement au catalogue des Besoin

Les 20 ids autorises :

`OPTIQUE`, `LENTILLES`, `CHIRURGIE_REFRACTIVE`, `OPTIQUE_ENFANT`, `PROTHESE_DENTAIRE`, `IMPLANT_DENTAIRE`, `ORTHODONTIE`, `PARODONTOLOGIE`, `CHAMBRE_PARTICULIERE`, `LIT_ACCOMPAGNANT`, `DEPASSEMENTS_HONORAIRES`, `MEDECINES_DOUCES`, `AUDITION_CLASSE_II`, `CURE_THERMALE`, `MATERNITE`, `CONTRACEPTION_HORS_SS`, `FIV`, `ALLOCATION_NAISSANCE`, `POST_CANCER`, `GRAND_APPAREILLAGE`.

Pour chaque appel `catalogue.get('<ID>')` dans le fichier, verifier que `<ID>` est dans cette liste. Si un id inconnu est utilise : **echec non corrigible** (faudrait reexaminer le markdown pour trouver le bon id). Signaler.

L'absence de champ `besoin` sur une `Garantie` est **autorisee** (garantie socle OU garantie encodant une non-couverture) — ne pas signaler.

### Non-couverture vs rattachement Besoin

Une `Garantie` dont le `montant` encode une non-couverture (`"non couvert"`, `"pas de forfait"`, `"non pris en charge"`) **ne doit PAS** porter `besoin: catalogue.get(...)`. La garantie reste emise pour la documentation, mais l'omission du champ `besoin` est obligatoire : l'evaluation domaine est presence-based (`RegleEvaluationGenerique`) — toute garantie rattachee au catalogue est lue comme ADEQUAT quel que soit son montant. Rattacher une garantie `"non couvert"` produit un faux ADEQUAT qui biaise le matching.

Detecte (garantie avec `montant` de non-couverture ET `besoin: catalogue.get(...)` present) → **echec corrigible automatiquement** : retirer la ligne `besoin: catalogue.get(...),` de la garantie concernee via Edit.

A ne PAS signaler (faux positifs a eviter) :
- Plafond modeste (`"300€/an"`, `"100% BR"`) avec `besoin:` rattache — c'est une couverture valide faible, pas une exclusion.
- Montant `"Frais reels"` avec `besoin:` rattache — couverture integrale, l'oppose d'une exclusion.
- Carence temporelle encodee dans la subtilite (`"1ere annee"`, `"carence"`) — le `besoin:` reste rattache (le veto est porte par la regle d'evaluation dediee, pas par omission).

### Structure de l'Offre (chaque configuration souscriptible)

Une `Offre` represente une configuration souscriptible (ex: "APICIL Equilibre E3 + Pack Jeunes PC2"). Une gamme commerciale donne plusieurs Offres partageant les memes Composants par reference. Les invariants se verifient **par Offre** :

- Au moins un `Composant` de type `'BASE'` dans le tableau `composants`. Si aucun : **echec**. Signaler.
- Le champ `assureur` non vide, `nom` non vide. Le `nom` prefixe generalement par la gamme et concatene les cles des Composants selectionnes (ex: "APRIL Flexi Sante HSC N4 + ODA N3 + Confort N1").
- Le tableau `composants` est un sous-ensemble **non vide** des Composants seedes dans le fichier (partage par reference).
- Aucune Offre dans le tableau final `offres` ne doit avoir le meme `composants` (ensemble) qu'une autre — pas de doublon de configuration. Signaler si detecte.
- Tous les Composants seedes doivent apparaitre dans au moins une Offre (aucun orphelin). Signaler les orphelins.

### Cohérence Composant

- `type` ∈ `{'BASE', 'RENFORT'}` (faute de frappe → corrigeable si unambigue).
- `nom` non vide, unique au sein du tableau `composants` (doublons : **echec**, signaler).
- `garanties: Garantie[]` non vide (un composant sans aucune garantie n'a pas de sens — signaler).

### CaracteristiqueStructurelle

- `axe` ∈ `{'IMMEDIATETE', 'LISIBILITE', 'EVOLUTIVITE'}`. Si une faute de frappe manifeste (ex: `'LISIBLITE'`) → corriger via Edit.
- `cle` non vide, en ASCII sans accent.
- `valeur` non vide.
- Pas de doublon `(cle, rattachement)` : deux caracteristiques avec meme `cle` rattachees a la meme `Offre` (ou au meme `Composant`) sont un echec. Signaler.

### Perimetre et contraintes

Verifier pour chaque `Garantie` :

- **`perimetre`** : requis. Doit etre une `string` (eventuellement vide). Pas de validation semantique automatique.
- **`contraintes`** : requis. Doit etre un tableau (eventuellement vide) :
  - Chaque element doit avoir une `categorie` ∈ `{'plafond', 'delai', 'formalite', 'eligibilite', 'alerte'}`. Faute de frappe detectee → **corrigible** si sans ambiguite (ex : `'plafon'` → `'plafond'`). Sinon signaler.
  - Chaque element doit avoir un `libelle` **non vide** (chaine blanche interdite). Libelle vide → **echec non corrigible**, signaler.
  - Aucun couple `(categorie, libelle)` identique ne doit apparaitre deux fois dans la meme `contraintes` — doublon → **corrigible** en supprimant les redondances.

### Coherence unite / montant des Garantie

Pour chaque `Garantie`, verifier que le `montant` est parseable selon l'`unite`. Regles de reference :

| `unite` | Format attendu du `montant` |
|---------|------------------------------|
| `% BR`, `% BR - SS`, `% FR`, `% FR - SS`, `% frais reels` | `"<nombre>%"`, ou `"<nombre>% BR"`, ou `"Frais reels"` (cas degenere), ou `"non couvert"` |
| `€/jour`, `€/seance`, `€/an`, `€/oeil/an`, `€/implant`, `€/oreille`, `€/enfant`, `€/FIV`, `€/annee d'adhesion` | `"<nombre>€"` (eventuellement avec precision entre parentheses), ou `"non couvert"` |
| `forfait €` | `"<nombre>€"` (+ precision optionnelle `(<nombre>€ monture max)`), ou `"non couvert"` |
| `frais reels` | `"Frais reels"` (ou variante "Zero reste a charge") |
| `calcul` | chaine libre decrivant la formule — pas de parsing chiffre |

Incoherence : unite `€/jour` avec montant `"100%"` → **echec corrigible** uniquement si le markdown dissipe l'ambiguite ; sinon signaler.

Une garantie dont le `montant` est `"non couvert"` est **valide** — c'est une information. Pas d'erreur.

### Absence d'id hardcode

Aucune occurrence de `id:` dans les appels `store.X.create({...})` — `Collection.create` genere les ids. Presence d'un `id:` hardcode → **echec corrigible** (supprimer le champ).

### Imports

- Imports de types depuis `./offre`, `./store` et `./catalogue-besoins` (si existant), pas d'autre source
- Aucun import depuis un fichier `index.ts` ou barrel
- Aucun import de valeur depuis `./enums` — les litteraux de chaines suffisent pour les enums (ce sont des types union)

## Procedure de correction

- **Erreur corrigible automatiquement** (faute de frappe d'axe, `id:` hardcode, import inutile) → corriger directement via Edit
- **Erreur non corrigible** (id Besoin inconnu, composant BASE manquant, doublon de cle) → signaler dans la reponse texte, ne pas modifier
- **Ambiguite de jugement** (montant discutable, cle de caracteristique generique) → signaler sans modifier

## Procedure

1. Lire les fichiers de types (`offre.ts` — y compris les types `Contrainte` et `CategorieContrainte` —, `enums.ts`, `store.ts`, eventuellement `catalogue-besoins.ts`)
2. Lire le fichier de seed a valider
3. Parcourir les familles d'invariants ci-dessus dans l'ordre, incluant :
   - rattachement catalogue
   - non-couverture vs rattachement
   - structure Offre
   - coherence Composant
   - CaracteristiqueStructurelle
   - perimetre et contraintes
   - coherence subtilite ↔ contraintes (transition)
   - unite / montant
   - absence d'id hardcode
   - imports
4. Appliquer les corrections mecaniques via Edit au fur et a mesure
5. Repondre en texte avec :
   - Verdict global : `PASS` / `PASS avec corrections` / `FAIL`
   - Liste des corrections appliquees (ligne approximative + nature)
   - Liste des echecs non corriges (avec explication)
   - Liste des warnings (transition contraintes/subtilite)
   - Eventuelles ambiguites de jugement
