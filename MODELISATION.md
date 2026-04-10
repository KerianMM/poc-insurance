# MODELISATION

## Parcours utilisateur

Le parcours se compose de 7 étapes. Chaque étape pose une question unique à l'utilisateur pour qualifier ses attentes. Les 4 premières définissent le profil de couverture, les 3 suivantes mesurent la sensibilité aux points de friction.

### Étape 1 — Optique

> Quel niveau de prise en charge attendez-vous pour l'optique ?

- Pas de besoin particulier
- Basique (verres simples, monture entrée de gamme)
- Confortable (verres progressifs, monture de marque)
- Maximale (renouvellement fréquent, lentilles incluses)

### Étape 2 — Dentaire

> Quel niveau de prise en charge attendez-vous pour le dentaire ?

- Pas de besoin particulier
- Soins courants (détartrage, caries)
- Prothèses (couronnes, bridges)
- Complet (implants, orthodontie adulte)

### Étape 3 — Hospitalisation

> Quel niveau de confort souhaitez-vous en cas d'hospitalisation ?

- Le minimum suffit
- Chambre particulière
- Chambre particulière + dépassements d'honoraires couverts
- Couverture maximale (confort, accompagnant, dépassements)

### Étape 4 — Médecine courante & bien-être

> Quels remboursements attendez-vous au quotidien ?

- Consultations généralistes uniquement
- Consultations spécialistes (dermato, ophtalmo...)
- Spécialistes + médecines douces (ostéo, psycho...)
- Couverture large (tout le quotidien bien remboursé)

### Étape 5 — Délais de carence

> Acceptez-vous une couverture réduite les premiers mois en échange d'un meilleur rapport qualité/prix ?

- Non, je veux une couverture complète dès le 1er jour
- Oui, une montée progressive sur la 1ère année ne me dérange pas
- Peu importe

### Étape 6 — Bénéficiaires

> Qui souhaitez-vous couvrir ?

- Moi uniquement
- Moi + conjoint(e)
- Moi + enfant(s)
- Toute la famille (conjoint + enfants)

### Étape 7 — Perspective temporelle

> Envisagez-vous de garder cette mutuelle longtemps ?

- Court terme (1-2 ans) — je veux le meilleur dès maintenant
- Long terme (3 ans+) — un bonus fidélité qui améliore les garanties m'intéresse
- Pas de préférence

### Écran résultats

Après le questionnaire, l'utilisateur voit les 2 offres côte à côte. Pour chaque catégorie de soin où il a exprimé un besoin :

- **Son niveau d'attente** est affiché sur une échelle visuelle (identique pour les 2 offres)
- **Chaque offre affiche ses subtilités** propres à cette catégorie et ce niveau : carences, bonus fidélité, contraintes, plafonds
- Si l'utilisateur a répondu "pas de besoin particulier", la catégorie n'apparaît pas

```
Votre profil                  APRIL Flexi Santé         APICIL Equilibre

Optique      ████████░░ 3/4   → Bonus fidélité +25€     → Devis obligatoire
                                 après 2 ans               sinon remb. réduit

Dentaire     ██████░░░░ 2/4   → Pas de carence          → Plafond réduit à
                                                           700€ en année 1

Hospit.      ██████████ 4/4   → Non DPTAM plafonné      → Non OPTAM plafonné
                                 à 200% BR                 à 200% dès E4

                               [ Souscrire ]              [ Souscrire ]
```

Les subtilités sont pré-rédigées et portées par le modèle. Elles sont attachées à une offre, une catégorie et un niveau (ou plage de niveaux). Le système les remonte automatiquement en fonction du profil.

### Souscription

L'utilisateur clique sur "Souscrire" pour l'offre de son choix. La configuration correspondante (niveaux, renforts) est transmise.

## Conception

### Profil utilisateur

Chaque réponse produit une valeur structurée. Le parcours génère un profil à 7 dimensions :

| Dimension          | Valeurs possibles                          | Type              |
|--------------------|--------------------------------------------|-------------------|
| Optique            | 1 à 4                                      | Niveau d'exigence |
| Dentaire           | 1 à 4                                      | Niveau d'exigence |
| Hospitalisation    | 1 à 4                                      | Niveau d'exigence |
| Médecine courante  | 1 à 4                                      | Niveau d'exigence |
| Carence            | `refus` / `accepte` / `indifferent`        | Sensibilité       |
| Bénéficiaires      | `solo` / `couple` / `enfants` / `famille`  | Composition       |
| Fidélité           | `court_terme` / `long_terme` / `indifferent` | Horizon        |

### Diagramme de classes

```mermaid
classDiagram
    class Categorie {
        <<enumeration>>
        OPTIQUE
        DENTAIRE
        HOSPITALISATION
        MEDECINE_COURANTE
    }

    class Offre {
        nom: string
        assureur: string
    }

    class CaracteristiqueOffre {
        carence: bool
        couverture_beneficiaires: solo | couple | famille
        personnalisation_beneficiaires: niveau_unique | niveau_par_membre
        modulaire: bool
        bonus_fidelite: bool
    }

    class SubtiliteOffre {
        texte: string
    }

    class Formule {
        nom: string
        description: string
    }

    class NiveauCouverture {
        categorie: Categorie
        niveau: 1..4
    }

    class SubtiliteCategorie {
        categorie: Categorie
        niveau_min: 1..4
        niveau_max: 1..4
        texte: string
    }

    class ProfilUtilisateur {
        optique: 1..4
        dentaire: 1..4
        hospitalisation: 1..4
        medecine_courante: 1..4
        carence: refus | accepte | indifferent
        beneficiaires: solo | couple | enfants | famille
        fidelite: court_terme | long_terme | indifferent
    }

    class Recommandation {
    }

    Offre "1" --> "1" CaracteristiqueOffre : décrite par
    Offre "1" --> "*" SubtiliteOffre : contexte global
    Offre "1" --> "*" SubtiliteCategorie : détail par catégorie
    Offre "1" --> "*" Formule : propose
    Formule "1" --> "1..*" NiveauCouverture : couvre
    NiveauCouverture --> Categorie : référence
    SubtiliteCategorie --> Categorie : référence
    ProfilUtilisateur "1" --> "2" Recommandation : reçoit
    Recommandation "1" --> "1" Formule : sélectionne
```

**Offre** : le produit commercial (APRIL Flexi Santé, APICIL Equilibre). Objet racine, allégé — les détails structurels sont portés par `CaracteristiqueOffre`.

**CaracteristiqueOffre** : les traits structurels de l'offre utilisés pour le matching sur les étapes 5-8. Chaque champ porte une responsabilité unique :
- `carence` : l'offre a-t-elle une carence (bool). Le détail (durée, catégories impactées, plafonds) vit dans `SubtiliteOffre`.
- `couverture_beneficiaires` : qui peut être couvert.
- `personnalisation_beneficiaires` : le niveau est-il le même pour tous les membres ou personnalisable.
- `modulaire` : l'offre permet-elle de choisir des niveaux différents par catégorie. Non exposé au client, utilisé par le commercial pour affiner.
- `bonus_fidelite` : présence d'un mécanisme de bonus. Le détail (délai, catégories, montants) vit dans `SubtiliteOffre`.

**SubtiliteOffre** : texte pré-rédigé attaché à l'offre dans sa globalité. Décrit les mécanismes transverses (carence année 1, bonus fidélité après 2 ans, contrainte d'écart entre modules...).

**Formule** : une configuration concrète d'une offre (ex : APRIL HSC4+ODA3, APICIL E4). C'est l'unité qu'on évalue.

**NiveauCouverture** : le niveau agrégé (1 à 4) d'une formule pour une catégorie donnée. Permet de comparer directement avec l'attente utilisateur sans descendre au détail des garanties.

**SubtiliteCategorie** : texte pré-rédigé attaché à une offre, une catégorie et une plage de niveaux. Remonté automatiquement quand le profil utilisateur tombe dans cette plage.

**ProfilUtilisateur** : les 7 dimensions issues du parcours (étape 7 — modularité — retirée du parcours client, conservée comme attribut technique sur `CaracteristiqueOffre`).

**Recommandation** : le résultat du matching — associe un profil à une formule. L'offre et ses subtilités se traversent via `Formule → Offre → SubtiliteOffre / SubtiliteCategorie`. Le filtrage des subtilités pertinentes (par niveau du profil) est de la logique applicative, pas une relation du modèle. L'utilisateur en reçoit exactement 2 (une par offre).

### Logique de matching

Les dimensions interviennent à deux niveaux :

**Filtrage (étapes 5-7)** : élimination ou pondération via `CaracteristiqueOffre`.

- **Carence = refus** : pénaliser les offres où `carence = true`
- **Bénéficiaires** : filtrer les offres dont `couverture_beneficiaires` ne couvre pas le foyer déclaré
- **Fidélité = long_terme** : valoriser les offres où `bonus_fidelite = true`
- **Fidélité = court_terme** : comparer uniquement sur les garanties à l'entrée, ignorer le bonus

**Scoring (étapes 1-4)** : classement des niveaux/formules par adéquation au profil de couverture.

- Chaque niveau d'exigence (1 à 4) est mappé vers une tranche de garantie attendue par poste
- L'offre est scorée en comparant ses garanties réelles à ces attentes
- Un niveau de garantie supérieur à l'attente ne pénalise pas, mais un niveau inférieur oui