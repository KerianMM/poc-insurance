# Features

## Arbre de décision des besoins

Cet arbre cartographie les questions discriminantes à poser pour qualifier un profil d'assuré. Il sert de référence pour la conception du parcours.

```
Profil de l'assuré
│
├─ ? Composition du foyer
│   ├─ Seul
│   ├─ Couple
│   │   └─ ? Projet parental à court terme
│   │       └─ oui → contraception hors SS, FIV, allocation naissance, maternité
│   └─ Famille
│       ├─ ? Enfant < 16 ans → orthodontie SS, renouvellement optique annuel
│       └─ ? Ascendant à charge > 70 ans → nuitée accompagnant, hospit longue durée
│
├─ ? Hospitalisation envisagée ou à risque
│   ├─ non → socle réglementaire suffit
│   └─ oui
│       ├─ ? Acte chirurgical probable → honoraires chirurgicaux (% BR haut)
│       ├─ ? Chambre individuelle exigée
│       │   └─ ? Type de séjour
│       │       ├─ court (MCO) → forfait standard
│       │       ├─ SMR / psy → vérifier plafond en jours
│       │       └─ ambulatoire → forfait et plafond réduits
│       └─ ? Présence d'un proche pendant le séjour → lit accompagnant, maison d'accueil
│
├─ ? Praticiens habituellement consultés
│   ├─ OPTAM / DPTAM uniquement → socle
│   ├─ secteur 2 / non OPTAM → consultations % BR élevé
│   └─ non conventionnés → alerter sur tarif d'autorité
│
├─ ? Dentaire
│   ├─ ? Soins lourds à venir
│   │   ├─ non → socle
│   │   └─ oui
│   │       ├─ ? Prothèses → plafond annuel + % BR élevé
│   │       │   └─ ? Dans les 12 mois → carence 1ère année rédhibitoire
│   │       ├─ ? Implants → forfait implantologie dédié
│   │       └─ ? Parodontologie → forfait hors SS
│   └─ ? Orthodontie enfant → % BR orthodontie
│
├─ ? Optique
│   ├─ 100% Santé accepté → socle
│   └─ hors 100% Santé
│       ├─ ? Type de verres → simples / complexes / très complexes
│       ├─ ? Lentilles au quotidien → forfait lentilles
│       └─ ? Chirurgie réfractive envisagée → forfait LASIK/PKR
│
├─ ? Audition
│   ├─ 100% Santé Classe I accepté → socle
│   └─ Classe II souhaitée → forfait complémentaire €/oreille
│
├─ ? Médecines non conventionnelles
│   ├─ ? Fréquence
│   │   ├─ occasionnelle → forfait modeste
│   │   └─ régulière → arbitrer logique "plafond séances" vs "plafond annuel"
│   └─ ? Types de praticiens recherchés → vérifier liste éligible
│
├─ ? Situation particulière
│   ├─ ? Cure thermale prescrite
│   │   ├─ soins SS → % BR dédié
│   │   └─ frais annexes (hébergement, transport) → forfait dédié distinct
│   ├─ ? Post-traitement oncologique → forfait équipements post cancer
│   ├─ ? Grand appareillage (fauteuil, lit médicalisé) → forfait annuel
│   └─ ? Suivi psychologique > 8 séances/an → passer par forfait praticiens hors SS
│
└─ ? Préférences structurelles
    ├─ ? Moduler selon les postes → offre modulable
    ├─ ? Adhésion longue prévue → bonus fidélité
    ├─ ? Aversion aux surprises → devis préalable, absence de carence
    └─ ? Pas de préférence → pondération neutre
```

## Matching profil ↔ offres

### Rôle

Transformer les réponses du questionnaire en une sélection de **1 ou 2 offres argumentées**, accompagnée des éléments qui nourriront l'écran de matching (points forts, point de friction, angle). Le matching produit à la fois un **résultat** (quelle(s) offre(s)) et un **matériau** (quoi en dire).

### Principes directeurs

- **Scoring par besoin, pas par offre** — pour éviter qu'un bon score global masque un point rédhibitoire.
- **Priorité à la narration sur l'optimisation** — la 2ᵉ offre n'est pas "la 2ᵉ meilleure", c'est "celle qui offre un autre angle". Deux offres trop proches ne nourrissent pas la décision.
- **Transparence argumentaire** — toute recommandation doit pouvoir être tracée à une réponse du questionnaire.
- **Pas de fausse abondance** — si aucune alternative ne crée de tension utile avec la meilleure offre, on n'en affiche qu'une.

### Mécanique en trois temps

**Temps 1 — Scoring par besoin**

Pour chaque besoin exprimé (extrait des réponses aux questions de profilage selon les branches activées), chaque offre est évaluée sur :
- un **état de couverture** : adéquat / sur-couvert / partiellement couvert / mal ou pas couvert — une couverture très supérieure au besoin exprimé (sur-couverture) est légèrement pénalisée par rapport à une couverture adéquate (surpaiement perçu), mais reste préférable à une couverture insuffisante
- la **subtilité distinctive** attachée (carence, bonus fidélité, plafond, condition de devis, modularité…) — réutilisée ensuite dans le rendu de l'écran matching

**Temps 2 — Modulation par PRIORITES**

PRIORITES (répartition de 5 points) produit trois **coefficients de pondération** appliqués aux scores :
- **Immédiateté** (points sur cet axe) → augmente le poids de l'absence de carence, des garanties actives dès le 1er jour, de l'absence de délai
- **Lisibilité** (points sur cet axe) → augmente le poids de la simplicité structurelle : absence de devis préalable, conditions d'accès claires, peu de mécanismes complexes (bonus progressifs, modulation par poste…)
- **Évolutivité** (points sur cet axe) → augmente le poids de la modularité, du bonus fidélité, de la capacité à ajouter/retirer des renforts

Si répartition égale (ex. 2/2/1) → pondération quasi neutre, le tie-breaker aval devient déterminant.

**Temps 3 — Agrégation et sélection**

Le score agrégé de chaque offre se calcule par somme pondérée **+ mécanisme de veto** :
- **Veto** : un besoin événementiel à court terme mal couvert (DENTAIRE prothèse < 12 mois, SITUATION grossesse en cours, SITUATION post-cancer…) déclasse l'offre, même si tout le reste est bon.
- **1ʳᵉ offre** : la meilleure après vetos.
- **2ᵉ offre** : la meilleure **parmi celles qui diffèrent structurellement** de la 1ʳᵉ sur au moins un axe (modularité, immédiateté, adéquation, largeur fonctionnelle). Si aucune alternative ne crée de tension narrative → **pas de 2ᵉ offre**.

### Tie-breaker et règles de défaut

Ordre de résolution quand deux offres sont proches :

1. **PRIORITES** tranche sur l'axe le plus pondéré par l'utilisateur
2. À défaut, **adéquation** : l'offre dont les niveaux de couverture correspondent le mieux aux besoins exprimés (ni sous-couverture, ni sur-couverture inutile)
3. À défaut, **moins de regrets possibles** : l'offre qui présente le moins de limites critiques non couvertes

### Scénarios à traiter explicitement

5 scénarios balisent la décision : le cas **nominal** (règle générale) et 4 calibrages pour les profils particuliers. Pour chacun, on spécifie ce qui sort : combien d'offres, l'angle narratif, les points forts mis en avant, et la limite critique affichée.

| Scénario            | Caractéristique                                                              | Nb offres | Angle                                                                                                     | Points forts                                                                     | Limite critique affichée                                                                                     |
| ------------------- | ---------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Nominal             | 2 offres se différencient franchement sur le profil                          | 2         | Axe PRIORITES le plus pondéré par l'utilisateur (commun aux deux offres)                                  | Ce sur quoi **cette offre est meilleure que l'autre** (comparaison directe)      | La limite la plus gênante de l'offre (hors blocage)                                                          |
| Profil minimal      | Aucun besoin au-delà du socle                                                | 2         | Offre 1 : axe **le plus** pondéré / Offre 2 : axe **le moins** pondéré (opposer)                          | Aucun — rien à valoriser puisque aucun besoin n'a été exprimé                    | Aucune                                                                                                       |
| Profil à tension    | 2 offres dominent chacune sur un axe PRIORITES différent, tous deux valorisés | 2         | Axe dominant **propre à chaque offre** (pas celui de l'utilisateur) — valorise ce qu'elle apporte de spécifique | Ce sur quoi cette offre bat l'autre                                              | La limite la plus gênante de l'offre (hors blocage)                                                          |
| Offres convergentes | Les 2 meilleures offres racontent la même histoire                           | 1         | Axe PRIORITES le plus pondéré                                                                             | Les besoins bien couverts par l'offre                                            | La limite la plus gênante de l'offre (hors blocage)                                                          |
| Profil atypique     | Aucune offre du corpus ne couvre correctement un besoin clé                  | 1         | Axe PRIORITES le plus pondéré                                                                             | Les besoins bien couverts par l'offre                                            | Le besoin non couvert qui a déclenché le scénario — **y compris un besoin bloquant** (matching honnête)      |

### Entrées et sorties

**Entrées** : réponses au questionnaire complet (branches conditionnelles), catalogue d'offres (APRIL Flexi Santé ± renforts, APICIL Équilibre ± packs) avec leur couverture par besoin et leurs subtilités.

**Sorties** :
- 1 ou 2 offres retenues avec leur configuration précise (niveau de module, renforts/packs éventuels)
- Pour chaque offre : l'angle, les 2–3 points forts, le point de friction critique, les éléments de socle à condenser
- Le scénario déclenché (pour adaptation de l'écran matching)

### Ce que le matching ne fait pas

- Ne calcule pas de prix — l'information tarifaire n'est pas disponible à ce stade
- Ne garantit pas la souscription effective (règles d'éligibilité de l'assureur hors périmètre)
- Ne hiérarchise pas les postes hors questionnaire — un besoin non exprimé ne pèse ni positivement ni négativement

## Parcours utilisateur

Le parcours est un questionnaire **arborescent à branches conditionnelles** : chaque réponse peut activer, désactiver ou court-circuiter les questions suivantes. L'objectif est de poser **le moins de questions possible** à un utilisateur qui ne veut pas se creuser la tête. Un célibataire de 28 ans sans besoin particulier voit environ 7 questions ; un senior avec plusieurs besoins spécifiques en voit jusqu'à 13.

Les questions sont formulées en langage courant, sans jargon assurantiel (pas de % BR, OPTAM, Classe II…). Les déductions techniques sont faites côté moteur à partir des réponses.

### FOYER — Bénéficiaires

> Qui voulez-vous couvrir ?

- Moi seul → désactive PROJET_ENFANT et ENFANT_MINEUR
- Moi + conjoint(e) → désactive ENFANT_MINEUR
- Moi + enfant(s) → désactive PROJET_ENFANT
- Toute la famille

### AGE — Tranche d'âge

> Votre tranche d'âge ?

- Moins de 30 ans → désactive AUDITIF et CURE_THERMALE
- 30–50 ans → désactive AUDITIF et CURE_THERMALE
- 50–65 ans
- 65 ans et plus

### PROJET_ENFANT — Projet parental *(si couple)*

> Un enfant dans les 2 prochaines années ?

- Oui ou peut-être → active le bloc parentalité (contraception hors SS, FIV, allocation naissance, maternité)
- Non

### ENFANT_MINEUR — Âge des enfants *(si enfants)*

> Un enfant a moins de 16 ans ?

- Oui → active orthodontie + renouvellement optique annuel enfant
- Non

### OPTIQUE — Optique

> Portez-vous des lunettes ou des lentilles ?

- Non → désactive OPTIQUE_COMPLEXE, OPTIQUE_LENTILLES et OPTIQUE_CHIRURGIE
- Oui

### OPTIQUE_COMPLEXE — Type de correction

> Verres progressifs ou forte correction ?

- Oui → niveau optique "confort" (verres complexes / très complexes)
- Non → niveau optique "standard" (verres simples)

### OPTIQUE_LENTILLES — Lentilles

> Lentilles au quotidien ?

- Oui → active forfait lentilles
- Non

### OPTIQUE_CHIRURGIE — Chirurgie réfractive

> Opération des yeux envisagée ?

- Oui → active forfait chirurgie réfractive
- Non

### DENTAIRE — Dentaire

> Soins dentaires importants prévus ?

- Non → socle dentaire suffit
- Oui, lesquels ? *(choix multiple)*
  - Couronne / bridge / prothèse → active prothèses + signalement carence 1ère année
  - Implant → active forfait implantologie
  - Appareil dentaire → active orthodontie
  - Soins de parodontologie (hors Sécurité sociale) → active forfait parodontologie
  - Je ne sais pas encore → niveau dentaire "confort" par défaut

### DENTAIRE_HORIZON_12M — Horizon prothèse *(si prothèse cochée à DENTAIRE)*

> Envisagez-vous une prothèse dans les 12 prochains mois ?

- Oui → flag court-terme : déclencheur potentiel de veto sur carence 1ère année
- Non

### HOSPITALISATION — Hospitalisation

> En cas d'hospitalisation, vous préférez :

- L'essentiel, peu importe le confort
- Une chambre pour moi seul → active chambre particulière
- Le confort maximum (chambre + accompagnant) → active chambre particulière + lit accompagnant

### SPECIALISTES — Spécialistes

> Consultez-vous des spécialistes (dermato, gynéco, ophtalmo…) ?

- Jamais ou rarement
- De temps en temps
- Régulièrement → active couverture des dépassements d'honoraires

### MEDECINES_DOUCES — Médecines douces

> Ostéopathe, psychologue, acupuncteur… vous y allez ?

- Jamais
- Occasionnellement → forfait modeste suffisant
- Régulièrement → niveau "médecines douces" haut

### AUDITIF — Audition *(si 50 ans et +)*

> Appareil auditif, actuel ou à prévoir ?

- Non
- Oui → active audition Classe II (forfait complémentaire €/oreille)

### CURE_THERMALE — Cure thermale *(si 50 ans et +)*

> Cure thermale prescrite ou envisagée ?

- Non
- Oui → active cure thermale (soins SS + frais annexes)

### SITUATION — Situation particulière

> Une situation particulière à signaler ?

- Aucune
- Grossesse en cours → active maternité
- Traitement oncologique récent ou en cours → active forfait post-cancer
- Appareillage médical lourd (fauteuil, lit médicalisé…) → active grand appareillage

### PRIORITES — Répartition des priorités

> Répartissez 5 points entre ces trois aspects selon ce qui compte le plus pour vous :

| Aspect | Ce que ça signifie |
|--------|--------------------|
| **Immédiateté** | Être couvert dès le 1er jour, sans délai d'attente |
| **Lisibilité** | Une offre simple à comprendre, sans conditions cachées |
| **Évolutivité** | Une offre qui peut s'adapter si mes besoins changent |

Exemples de répartitions :
- 5 / 0 / 0 → "je veux être couvert tout de suite, le reste est secondaire"
- 2 / 2 / 1 → profil équilibré, légère préférence pour le court terme et la clarté
- 0 / 1 / 4 → "je m'inscris dans la durée, je veux pouvoir faire évoluer ma couverture"

La répartition produit directement les **coefficients de pondération** utilisés par le moteur de matching. Une répartition égale (2 / 2 / 1 ou 1 / 2 / 2) donne un matching équilibré ; une répartition concentrée oriente fortement la sélection.

### Écran de matching

**Rôle** : pont entre le questionnaire et la décision de souscrire. Il ne compare pas exhaustivement, il **restitue** une lecture intelligente du profil sous la forme d'une ou deux offres argumentées. C'est un écran de **décision**, pas de vérification — la vérification exhaustive appartient à l'analyse comparative détaillée, accessible depuis cet écran mais distincte.

**Ce que l'écran contient**

1. **Restitution du profil** — reformulation lisible des réponses-clés du questionnaire, pour que le client reconnaisse son parcours.
2. **1 à 2 offres** — une seule si le matching produit une dominante claire, deux si une tension utile peut être formulée entre elles.
3. Pour chaque offre :
   - un **angle** (1 phrase — positionnement spécifique pour ce profil)
   - **2 à 3 points forts ciblés** (rattachés à des besoins exprimés)
   - **1 point de friction critique** (limite qui touche directement le profil)
   - un **socle condensé** (rassure sans détailler)
4. **Accès au détail par offre** (niveau 2) et au **comparatif complet** (niveau 3).
5. **Retour possible** sur les réponses (modifier sans repartir de zéro).

**Règles de sélection du contenu**

- Tout critère affiché se rattache à une question du parcours ; ce qui n'a pas été demandé n'apparaît pas.
- Tout critère affiché doit différencier les offres ; ce qui est strictement équivalent est condensé dans le socle.
- Toute limite affichée est critique pour ce profil (touche un besoin exprimé ET peut générer un regret post-souscription). Les limites neutres ou secondaires descendent au niveau 2.
- Pas de jargon technique (% BR, OPTAM, Classe II…) — les termes sont traduits en formulations parlantes.
- Pas de tableau ligne à ligne, pas de recommandation opaque sans justification visible.

**Wireframe**

```
┌───────────────────────────────────────────────────────────────────────────┐
│  Voici ce que nous avons compris de votre besoin                          │
│                                                                           │
│  Famille · 30-50 ans · prothèses dentaires dans l'année                   │
│  verres progressifs · ostéopathe régulier                                 │
│                                                                           │
│                                          [  modifier mes réponses  ]      │
└───────────────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────┐  ┌─────────────────────────────────────┐
│  APRIL Flexi Santé                  │  │  APICIL Équilibre                   │
│  ─────────────────                  │  │  ────────────────                   │
│                                     │  │                                     │
│  « Une couverture qui se module     │  │  « Un niveau homogène, lisible,     │
│    poste par poste et s'améliore    │  │    sans surprise administrative. »  │
│    avec l'ancienneté. »             │  │                                     │
│                                     │  │                                     │
│                                     │  │                                     │
│  Pour vous                          │  │  Pour vous                          │
│                                     │  │                                     │
│  + Prothèses dentaires remboursées  │  │  + Prothèses remboursées jusqu'à    │
│    dès le 1er jour, plafond 1 500€  │  │    500% BR, plafond 1 000€/an       │
│                                     │  │                                     │
│  + Médecines douces : 180€/an,      │  │  + Ostéopathie : 50€/séance,        │
│    14 praticiens éligibles          │  │    5 séances/an                     │
│                                     │  │                                     │
│  + Optique progressive couverte     │  │                                     │
│    jusqu'à 450€/équipement          │  │                                     │
│                                     │  │                                     │
│                                     │  │                                     │
│  À accepter                         │  │  À accepter                         │
│                                     │  │                                     │
│  !  Le forfait optique progresse    │  │  !  Plafond dentaire réduit la      │
│     sur 2 ans (bonus fidélité)      │  │     1ère année : 700€ au lieu de    │
│                                     │  │     1 000€ ensuite                  │
│                                     │  │                                     │
│                                     │  │                                     │
│  ▾ Socle garanti                    │  │  ▾ Socle garanti                    │
│    (100% Santé, soins courants,     │  │    (100% Santé, soins courants,     │
│     hospitalisation standard…)      │  │     hospitalisation standard…)      │
│                                     │  │                                     │
│  [  Souscrire  ]                    │  │  [  Souscrire  ]                    │
│  [  Voir ce qui compte pour vous  ] │  │  [  Voir ce qui compte pour vous  ] │
└─────────────────────────────────────┘  └─────────────────────────────────────┘


                  [  Comparer les deux offres en détail  →  ]
```

**Cas dégradés (à préciser ultérieurement)**

- Matching à une seule offre dominante : carte unique pleine largeur.
- Aucun besoin exprimé au-delà du socle : écran minimal, deux offres au socle.
- Profil atypique que les offres du corpus couvrent mal : écran honnête ("voici ce qui s'en rapproche le plus").

### Drawer « Ce qui compte pour vous »

**Rôle** : approfondir une offre recommandée **à travers les besoins exprimés par le profil**. Ce n'est pas un détail de l'offre au sens technique — c'est une projection de l'offre sous l'angle des besoins. L'utilisateur reste dans son contexte de décision.

**Ce que ce n'est pas** :
- Pas une page dédiée — un drawer latéral, le matching reste visible en arrière-plan (backdrop estompé). Le retour est instantané.
- Pas un comparateur — une seule offre à la fois. La comparaison exhaustive reste l'affaire du niveau 3.
- Pas un catalogue — seuls les besoins exprimés au questionnaire apparaissent. Ce qui n'a pas été demandé n'apparaît pas.
- Pas un moyen de changer d'offre ni de retoucher le matching.

**Forme** :
- Drawer latéral, ~60-70 % de largeur.
- Fermeture : croix, clic hors drawer, touche Escape.
- Bouton Souscrire toujours accessible depuis le drawer (pas besoin de refermer pour agir).

**Structure — en-tête + 3 sections**

1. **En-tête**
   - Nom de l'offre + assureur
   - Rappel de l'**angle** (phrase vue sur la carte matching)
   - **Configuration retenue** : composants souscrits (ex : « Équilibre E3 + Pack Jeunes PC2 ») — rend la composition concrète du contrat.

2. **Ce qui compte pour vous** *(cœur du drawer, deux blocs)*

   **À examiner (N)** — besoins qui méritent un regard. Un besoin bascule ici si **au moins une** de ces conditions est remplie :
   - au moins une garantie porte une contrainte de catégorie `alerte` (signal de reste à charge probable ou de base de calcul défavorable)
   - `veto` à true (besoin éventuel non couvert à court terme)
   - aucune garantie identifiée pour ce besoin exprimé (MAL_COUVERT)

   Affichés en grand, contraintes visibles. Le bloc est **toujours affiché** même quand vide, avec un message explicite : « Aucun point à examiner sur cette offre pour votre profil. » Le compteur `(N)` est conservé — factuel, scannable.

   **Autres besoins couverts (N)** — tout le reste. Une ligne par besoin (libellé · montant synthétique). Bouton expand si l'utilisateur veut voir le détail. Le bloc est masqué quand vide.

   **Cas du profil sans besoin exprimé** — les deux blocs sont absents. Un message invite à consulter le socle : « Vous n'avez exprimé aucun besoin particulier. Voir la couverture socle ci-dessous. »

   **Format d'une entrée de « Points d'attention »** :
   ```
   ●  Prothèses dentaires dans l'année
      250 % BR - SS · Prothèses fixes sur dents visibles
      ◦  Devis préalable obligatoire au-delà de 1 000 €
      ◦  Plafond réduit la 1ère année : 700 € contre 1 000 € ensuite
      ⚠  Au-delà du plafond, remboursement au ticket modérateur
   ```
   - Puce `●` pour le besoin, `◦` pour chaque contrainte neutre (plafond, délai, formalité, éligibilité), `⚠` pour les contraintes de catégorie `alerte` (les seules qui portent un jugement).
   - Typographie : les contraintes sont plus petites, couleur atténuée, indentées.
   - Formulation factuelle, pas éditoriale. Toujours visibles — jamais repliées.
   - **Pas de marqueur d'adéquation plaqué sur le besoin** (Adéquat/Insuffisant…). L'incertitude sur la chiffrabilité du besoin rend tout verdict hasardeux. Le signal passe par la présence d'alertes et par le tri entre les deux blocs.

3. **Ce qui est inclus par défaut**
   - Le socle **détaillé** (pas condensé comme au matching).
   - Hospitalisation standard, soins courants, 100 % Santé, consultations au tarif conventionné… Regroupé par grands postes, sans détailler chaque montant.

4. **Conditions qui s'appliquent à tout le contrat**
   - Règles structurelles transverses : carences générales, bonus fidélité, modularité (peut-on ajouter/retirer des renforts), devis préalable, règles de renouvellement.
   - Répond à « cette offre est-elle exigeante à vivre ? ».

### Comparateur

**Rôle** : vue de vérification exploratoire accessible depuis l'écran matching. Elle permet à l'utilisateur de visualiser, garantie par garantie, comment les deux gammes du catalogue (APRIL Flexi Santé, APICIL Équilibre) se comportent par rapport à la recommandation, et d'ajuster la configuration de chaque gamme pour explorer d'autres niveaux de couverture. C'est le **niveau 3** annoncé par l'écran matching et par le drawer.

**Ce que ce n'est pas** :

- Pas un recalcul du matching. Le comparateur-domaine ignore le profil, les réponses au questionnaire et les priorités — il parle de gammes et de besoins, pas de scoring. L'adaptateur d'une gamme peut toutefois consulter le profil en interne pour résoudre un arbitrage commercial non discriminable autrement (ex. choix du pack APICIL Jeunes vs Seniors — voir « Arbre de décision Pack APICIL » plus bas).
- Pas une sélection automatique d'une seconde offre. L'utilisateur compose chaque colonne lui-même via les curseurs.
- Pas une présentation de plus de deux offres. Le catalogue a deux gammes, le comparateur affiche une offre par gamme.

**Accès** : bouton `Comparer les deux offres en détail` sur l'écran matching. L'orchestrateur UI transmet au comparateur l'identifiant de l'offre recommandée et de sa gamme. Aucun autre état du matching n'est partagé. À chaque ouverture, le comparateur repart de zéro (pas d'état rémanent entre sessions). Le retour ramène à l'écran matching tel que quitté.

**Structure — deux modes d'affichage**

Le comparateur s'ouvre en **mode lecture** : seule la gamme recommandée est affichée (colonne unique), sans curseurs ni pills. L'utilisateur s'imprègne d'abord de ses garanties sans bruit comparatif. Un CTA `Personnaliser et comparer` dans le bandeau sticky bas bascule en **mode comparaison** : la 2ᵉ colonne (autre gamme, configuration de base) apparaît, ainsi que les pills d'ajustement et les curseurs. La bascule est one-way pour la session — le CTA ne réapparaît plus ; l'utilisateur peut toujours revenir à la configuration de référence via les boutons de reset par colonne.

En mode comparaison, deux colonnes structurent la vue, une par gamme :

| Colonne | Gamme affichée              | État initial (mode comparaison)        | Mutabilité                   |
| ------- | --------------------------- | -------------------------------------- | ---------------------------- |
| Gauche  | Gamme de la recommandation  | Configuration recommandée              | Oui, via curseurs natifs     |
| Droite  | Autre gamme                 | Configuration de base de cette gamme   | Oui, via curseurs natifs     |

L'ordre des colonnes est stable pour la session : la gamme de la recommandation est toujours à gauche, quelle qu'elle soit (APRIL ou APICIL). Cette convention ancre visuellement le repère « ma recommandation » face à « l'autre option ».

**Curseurs — par besoin, différents par gamme**

Chaque gamme expose ses propres curseurs. Un curseur = un besoin que la gamme sait effectivement faire bouger via ses leviers internes. Les curseurs sont labellés avec le vocabulaire utilisateur (Dentaire, Optique, Hospitalisation…) — le même qu'à l'écran de matching et au questionnaire. **Les mécanismes internes des gammes (modules, paliers, renforts, packs) ne sont jamais exposés** : ce sont les moyens, pas le sujet. L'utilisateur parle besoin, l'adaptateur traduit.

**Curseurs APRIL** (8) : Hospitalisation · Soins courants · Optique · Dentaire · Audition · Médecines douces · Chirurgie réfractive · Cure thermale.

**Curseurs APICIL** (8) : Hospitalisation · Soins courants · Optique · Dentaire · Audition · Médecines douces · Maternité & familles · Cure thermale.

Les 5 premiers sont communs, les 3 derniers diffèrent selon ce que la gamme sait couvrir : certaines zones de soins ne trouvent pas de levier dans une gamme donnée et ne reçoivent donc pas de curseur (ex. Maternité absent des curseurs APRIL, Chirurgie réfractive absente des curseurs APICIL).

**État d'un curseur** — trois informations portées :

- `niveauCourant` : position actuelle dans la progression du besoin (`0` = base de la gamme).
- `niveauMax` : nombre total de crans accessibles sur cette gamme pour ce besoin (figé par `(gamme, besoin)`, indépendant de l'état des autres curseurs).
- `sensDisponibles` : directions `+` / `−` encore praticables à l'instant T, tenant compte des contraintes dynamiques (écarts inter-leviers, exclusivités entre options, dépendances de type « niveau N2 requiert HSC ≥ 3 », pack déjà saturé…).

`niveauCourant / niveauMax` se lit comme une jauge. Un curseur saturé (`niveauCourant === niveauMax`) ou temporairement bloqué (`'+' ∉ sensDisponibles`) est désactivé visuellement.

**Valeurs de `niveauMax` par (gamme, besoin)** :

| Curseur | APRIL | APICIL |
| ------- | ----- | ------ |
| Hospitalisation | 5 | 5 |
| Soins courants | 5 | 5 |
| Optique | 5 | 5 |
| Dentaire | 7 | 5 |
| Audition | 7 | 5 |
| Médecines douces | 2 | 3 |
| Chirurgie réfractive | 2 | — |
| Maternité & familles | — | 3 |
| Cure thermale | 2 | 3 |

**Chaînage interne des leviers** — pour un besoin donné, l'adaptateur d'une gamme définit un ordre **déterministe** des leviers à actionner en réponse à un `+`. Exemple APRIL Dentaire : `ODA N1 → … → ODA N6 → Renfort Senior N1 → Renfort Senior N2`. Un `−` défait dans l'ordre inverse. Même état + même clic ⇒ même résultat — la règle est auditable et testable, sans jamais surfacer l'identité du levier à l'utilisateur.

**Principe d'économie du contrat** — à l'activation initiale d'un levier optionnel (renfort APRIL, pack APICIL), l'adaptateur prend son niveau minimal (N1 pour un renfort, PC1 pour un pack). Les bumps ultérieurs montent en niveau. L'objectif : à besoin équivalent, proposer le contrat le plus réduit.

**Reset par colonne**

Chaque colonne dispose d'un bouton de reset dédié :

- Colonne gauche — `Revenir à la recommandation` : rétablit la configuration initiale.
- Colonne droite — `Revenir à la base` : rétablit la configuration de base de cette gamme.

**Affichage des garanties**

Le corps de l'écran affiche toutes les garanties des deux configurations courantes, **groupées par `Besoin`** (dentaire, optique, hospitalisation, médecines douces, audition, situations particulières…). L'ordre des sections est stable.

Pour chaque garantie, l'UI pilote l'affichage via la typologie des contraintes déjà modélisée :

- **Chiffre principal** (% BR, plafond, forfait) — toujours visible.
- **Contraintes de catégorie `alerte`** (⚠) — toujours visibles. Ce sont elles qui signalent un reste à charge probable ou une base défavorable.
- **Contraintes neutres** (`plafond`, `delai`, `formalite`, `eligibilite`) — pliées par défaut sous un chevron `⌄ Conditions` par garantie. Dépliables à la demande.

Les alertes ne se plient jamais — elles constituent le signal qui attire la curiosité : leur présence (ou absence) asymétrique entre les deux gammes invite l'utilisateur à creuser. Les contraintes neutres restent disponibles mais n'écrasent pas la lecture.

**Différenciation visuelle des gammes**

Trois mécaniques superposées, aucune n'utilisant de card répétée dans le corps :

- **Header sticky d'identification** en haut : pour chaque colonne, libellé de la gamme, indicateur d'état (`· recommandation` sur la colonne gauche à l'ouverture, `· ajustée` dès qu'un curseur a bougé ; `· base` sur la colonne droite à l'ouverture, `· ajustée` après ajustement). Pas de détail interne (pas de numéro de palier, pas de renfort actif) — l'état contractuel précis est lisible dans les garanties affichées.
- **Alignement stable** : gamme de la reco toujours à gauche, autre gamme toujours à droite, sur toute la page.
- **Accent de couleur discret** par gamme (bordure latérale de 1 px ou soulignement du header) — permet d'identifier la gamme sur une ligne isolée sans re-lire de libellé.

**Pilotage des curseurs — sticky bottom sheet (mobile-first)**

Pattern assumé : contrôle et effet cohabitent à l'écran, zéro aller-retour.

- En **mode lecture** (à l'ouverture), le bandeau sticky bas présente un unique CTA `Personnaliser et comparer` en pleine largeur. Aucun curseur, aucune pill — l'utilisateur lit ses garanties.
- En **mode comparaison** (après tap sur le CTA), le bandeau présente **deux pills**, une par gamme, portant uniquement le nom de la gamme (`↕ Ajuster APRIL`). L'état (`recommandation` / `base` / `ajustée`) reste lisible sur le H2 du sticky header — pas de duplication sur la pill. Couleur d'accent par gamme.
- **Tap sur une pill** : un **bottom sheet** remonte à environ 45–50 % de la hauteur, contenant les curseurs de la gamme choisie et son bouton de reset.
- Pendant que le sheet est ouvert, l'utilisateur continue à scroller les garanties dans le viewport restant — les effets d'un ajustement sont visibles **en temps réel sans fermer le sheet**.
- **Tap sur l'autre pill** : le sheet bascule côté autre gamme, l'état de scroll est préservé.
- **Swipe down** sur le sheet ou tap hors de sa zone : repli vers le bandeau.

Sur desktop (responsive à partir d'environ 2 colonnes), les curseurs sont visibles simultanément en tête de chaque colonne — la place est disponible, le sheet n'est pas nécessaire.

**CTA Souscrire**

Un bouton `Souscrire` est placé dans le header sticky de chaque colonne, au-dessus de la ligne de flottaison. Il est toujours accessible sans scroller. La zone basse reste réservée au bandeau d'ajustement.

**Effets inter-besoins**

Bouger un curseur peut faire bouger les garanties d'autres besoins qui partagent, en interne, une même brique contractuelle. L'ampleur et la nature de ces couplages varient d'une gamme à l'autre. Ces effets sont **rendus visibles** : toutes les sections impactées reflètent le changement à l'écran, sans masquage. C'est la lecture honnête du contrat — l'utilisateur voit ce qui bouge, peu importe la mécanique sous-jacente. La forme exacte du marqueur temporaire (surbrillance, animation discrète) reste à préciser à l'implémentation.

**Cas limites**

- **Configuration hors catalogue** : impossible par construction. Chaque `+` / `−` d'un curseur aboutit à une configuration souscriptible existante ; le voisinage est pré-calculé au seed (voir « Catalogue et voisinage » plus bas).
- **Curseur saturé** : bouton ou toggle désactivé visuellement.
- **Pas de recommandation à l'entrée** : hors scope du comparateur. Si le matching ne fournit pas d'offre, l'accès au comparateur est masqué côté écran matching.

**Catalogue et voisinage**

Chaque `Offre` du storage porte un champ `ajustementsDisponibles: AjustementVoisinage[]` qui liste, pour chaque besoin adressable par la gamme et chaque sens (`+` / `−`), l'identifiant de l'offre voisine. Le champ est **pré-calculé au seed** à partir de l'énumération des configurations de la gamme et des règles commerciales (écart max entre modules, exclusivités entre renforts, dépendances de type « N2 requiert HSC ≥ 3 », contenu des packs, contraintes de palier). L'adaptateur `CatalogueComparateur` se contente de lire le voisinage : aucune combinatoire n'est calculée à l'exécution. Si un voisin n'existe pas pour un triplet `(offre, besoin, sens)` — soit parce que le besoin est déjà saturé, soit parce qu'une contrainte bloque la transition dans l'état courant — le sens est exclu de `sensDisponibles`.

**Arbre de décision Pack APICIL**

Consulté par l'adaptateur APICIL uniquement quand l'utilisateur demande un `+` sur un besoin **couvert par les deux packs** (Médecines douces, Post-cancer — à élargir si d'autres besoins entrent dans cette intersection), **et** qu'aucun pack n'est encore actif sur la colonne courante. Dans ce seul cas, le choix entre Pack Jeunes & Familles et Pack Seniors se fait via les réponses persistées dans le profil (clés `CleOption` listées dans le questionnaire). L'arbre est ordonné par priorité : la première condition satisfaite l'emporte.

| # | Condition (réponse profil) | Pack choisi |
| - | -------------------------- | ----------- |
| 1 | `PROJET_ENFANT_OUI` | Jeunes (override absolu) |
| 2 | `SITUATION_GROSSESSE` | Jeunes |
| 3 | `CURE_THERMALE_OUI` | Seniors |
| 4 | `AGE_65_PLUS` | Seniors |
| 5 | `AGE_50_65` | Seniors |
| 6 | `AGE_30_50` ou `AGE_MOINS_30` | Jeunes |
| 7 | Aucun signal exploitable | Jeunes (défaut) |

Notes :

- `ENFANT_MINEUR_OUI` **n'est pas un signal** : ne pas l'intégrer à l'arbre.
- Le `FOYER` n'est pas utilisé à cette étape (pas de hiérarchie stable entre composition du foyer et arbitrage Jeunes/Seniors).
- `PROJET_ENFANT_OUI` est un override absolu : il l'emporte même sur `CURE_THERMALE_OUI` ou `AGE_65_PLUS` (scénario rare mais réglé sans ambiguïté).
- Une fois le pack activé, il n'est pas réévalué à chaque bump : les `+` suivants bumpent le pack déjà actif (PC1 → PC2 → PC3) et le `−` final le désactive.

```
┌─────────────────────────────────────────┐
│  Réponses profil                        │
└─────────────────────────────────────────┘
                  │
                  ▼
        ┌─────────────────────┐
        │ PROJET_ENFANT_OUI ? │
        └─────────────────────┘
            │             │
           oui           non
            │             │
            ▼             ▼
      ╔═════════╗   ┌─────────────────────┐
      ║ Jeunes  ║   │ SITUATION_GROSSESSE │
      ║ (override)║ └─────────────────────┘
      ╚═════════╝       │           │
                       oui         non
                        │           │
                        ▼           ▼
                  ╔═════════╗ ┌─────────────────────┐
                  ║ Jeunes  ║ │ CURE_THERMALE_OUI ? │
                  ╚═════════╝ └─────────────────────┘
                                   │           │
                                  oui         non
                                   │           │
                                   ▼           ▼
                             ╔═════════╗ ┌──────────────────┐
                             ║ Seniors ║ │ Tranche AGE      │
                             ╚═════════╝ └──────────────────┘
                                             │        │
                                        ┌────┘        └────┐
                                   65+ ou 50-65        <50 ou absente
                                        │                  │
                                        ▼                  ▼
                                  ╔═════════╗        ╔═════════╗
                                  ║ Seniors ║        ║ Jeunes  ║
                                  ╚═════════╝        ║ (défaut)║
                                                     ╚═════════╝
```

**Wireframe mobile — mode lecture (à l'ouverture)**

```
┌──────────────────────────┐
│  ←  Comparer             │
├──────────────────────────┤
│  APRIL Flexi Santé       │   ← sticky top
│  · recommandation        │     1 colonne unique
│  [Souscrire]             │     + CTA Souscrire
├──────────────────────────┤
│                          │
│  DENTAIRE                │
│                          │
│  Prothèses               │
│  ┃ 300 % BR              │
│  ┃ 1 800 €               │
│  ⌄ Conditions            │
│                          │
│  Orthodontie             │
│  ┃ 125 % BR              │
│  ┃ 500 €                 │
│  ⌄ Conditions            │
│                          │
│  OPTIQUE                 │
│  …                       │
│                          │
│  HOSPITALISATION         │
│  …                       │
│                          │
├──────────────────────────┤
│ [ Personnaliser         ]│   ← sticky bottom :
│ [   et comparer         ]│     CTA pleine largeur
└──────────────────────────┘     (bascule one-way)
```

**Wireframe mobile — mode comparaison au repos (après bascule)**

```
┌──────────────────────────┐
│  ←  Comparer             │
├──────────────────────────┤
│  APRIL Flexi │ APICIL    │   ← sticky top
│  reco        │ base      │     identification
│  [Souscrire] │[Souscrire]│     + CTA par colonne
│  ▁▁▁▁▁▁▁▁▁▁▁▁│▁▁▁▁▁▁▁▁▁▁ │     + accent couleur
├──────────────────────────┤
│                          │
│  DENTAIRE                │
│                          │
│  Prothèses               │
│  ┃ 300 % BR  │ 200 % BR  │
│  ┃ 1 800 €   │ 1 000 € ⚠ │
│  ┃           │ Plafond    │
│  ┃           │ réduit 1ʳᵉ │
│  ┃           │ année      │
│  ⌄ Condit.   │ ⌄ Condit.  │
│                          │
│  Orthodontie             │
│  ┃ 125 % BR  │ 100 % BR  │
│  ┃ 500 €     │ 300 €      │
│  ⌄ Condit.   │ ⌄ Condit.  │
│                          │
│  OPTIQUE                 │
│  …                       │
│                          │
│  HOSPITALISATION         │
│  …                       │
│                          │
├──────────────────────────┤
│ [↕ APRIL    ][↕ APICIL  ]│   ← sticky bottom :
└──────────────────────────┘     pills d'ajustement
```

**Wireframe mobile — bottom sheet ouvert sur APRIL**

```
┌──────────────────────────┐
│  ←  Comparer             │
├──────────────────────────┤
│  APRIL Flexi │ APICIL    │
│  ajustée     │ base      │
│  [Souscrire] │[Souscrire]│
├──────────────────────────┤
│                          │
│  DENTAIRE                │
│  Prothèses               │
│  ┃ 300 % BR  │ 200 % BR  │
│  ┃ 1 800 €   │ 1 000 € ⚠ │
│  …                       │
├══════════════════════════┤   ← sheet handle
│  ▬▬▬▬                    │
│                          │
│  Ajuster APRIL           │
│                          │
│  Hospitalisation  3 / 5  │
│                [ − │ + ] │
│  Soins courants   3 / 5  │
│                [ − │ + ] │
│  Optique          2 / 5  │
│                [ − │ + ] │
│  Dentaire         4 / 7  │
│                [ − │ + ] │
│  Audition         2 / 7  │
│                [ − │ + ] │
│  Médecines douces 1 / 2  │
│                [ − │ + ] │
│  Chirurgie réfr.  0 / 2  │
│                [ − │ + ] │
│  Cure thermale    0 / 2  │
│                [ − │ + ] │
│                          │
│   ↺ Revenir à la         │
│      recommandation      │
│                          │
├──────────────────────────┤
│ [↕ APRIL    ][↕ APICIL  ]│
└──────────────────────────┘
```

**Wireframe desktop (responsive ≥ 2 colonnes)**

```
┌──────────────────────────────────────────────────────────────────────┐
│  ←  Retour à ma recommandation                                       │
│                                                                      │
│  Comparer les offres                                                 │
└──────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────┐  ┌────────────────────────────────┐
│  APRIL Flexi Santé · ajustée   │  │  APICIL Équilibre · base       │
│  [  Souscrire  ]               │  │  [  Souscrire  ]               │
│                                │  │                                │
│  Hospitalisation     3 / 5     │  │  Hospitalisation     0 / 5     │
│                [ − │ + ]       │  │                [ − │ + ]       │
│  Soins courants      3 / 5     │  │  Soins courants      0 / 5     │
│                [ − │ + ]       │  │                [ − │ + ]       │
│  Optique             2 / 5     │  │  Optique             0 / 5     │
│                [ − │ + ]       │  │                [ − │ + ]       │
│  Dentaire            4 / 7     │  │  Dentaire            0 / 5     │
│                [ − │ + ]       │  │                [ − │ + ]       │
│  Audition            2 / 7     │  │  Audition            0 / 5     │
│                [ − │ + ]       │  │                [ − │ + ]       │
│  Médecines douces    1 / 2     │  │  Médecines douces    0 / 3     │
│                [ − │ + ]       │  │                [ − │ + ]       │
│  Chirurgie réfract.  0 / 2     │  │  Maternité/Familles  0 / 3     │
│                [ − │ + ]       │  │                [ − │ + ]       │
│  Cure thermale       0 / 2     │  │  Cure thermale       0 / 3     │
│                [ − │ + ]       │  │                [ − │ + ]       │
│                                │  │                                │
│  ↺ Revenir à la recommandation │  │  ↺ Revenir à la base           │
├────────────────────────────────┤  ├────────────────────────────────┤
│  DENTAIRE                      │  │  DENTAIRE                      │
│  ●  Prothèses                  │  │  ●  Prothèses                  │
│     300 % BR · 1 800 €/an      │  │     200 % BR · 1 000 €/an      │
│     ⌄ Conditions               │  │     ⚠ Plafond réduit 1ère an.  │
│                                │  │     ⌄ Conditions               │
│  ●  Orthodontie                │  │  ●  Orthodontie                │
│     125 % BR · 500 €           │  │     100 % BR · 300 €           │
│     ⌄ Conditions               │  │     ⌄ Conditions               │
│                                │  │                                │
│  OPTIQUE                       │  │  OPTIQUE                       │
│  …                             │  │  …                             │
│                                │  │                                │
│  HOSPITALISATION               │  │  HOSPITALISATION               │
│  …                             │  │  …                             │
└────────────────────────────────┘  └────────────────────────────────┘
```

### Hors périmètre du POC actuel

- **Souscription** (« Souscrire ») — transmet la configuration retenue au parcours contractuel de l'assureur. Accessible depuis l'écran matching, le drawer « Ce qui compte pour vous » et le comparateur ; dans le POC, aucune action réelle n'est déclenchée.
