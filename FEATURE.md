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
    └─ ? Budget contraint → identifier les plafonnements automatiques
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

Pour chaque besoin exprimé (extrait des réponses Q1–Q12 selon les branches activées), chaque offre est évaluée sur :
- un **état de couverture** : couvert / partiellement couvert / mal ou pas couvert
- la **subtilité distinctive** attachée (carence, bonus fidélité, plafond, condition de devis, modularité…) — réutilisée ensuite dans le rendu de l'écran matching

**Temps 2 — Modulation par Q13**

Q13 (priorité) agit comme **pondérateur** appliqué aux scores :
- "dès le 1er jour, sans surprise" → augmente le poids de l'absence de carence et des garanties immédiates
- "le moins cher possible" → augmente le poids du tarif d'entrée, relativise les carences
- "la couverture la plus large" → augmente le poids des niveaux hauts et de la largeur fonctionnelle

Si Q13 = "pas de préférence" → pondération neutre, et le tie-breaker aval devient déterminant.

**Temps 3 — Agrégation et sélection**

Le score agrégé de chaque offre se calcule par somme pondérée **+ mécanisme de veto** :
- **Veto** : un besoin événementiel à court terme mal couvert (Q6 prothèse < 12 mois, Q12 grossesse en cours, Q12 post-cancer…) déclasse l'offre, même si tout le reste est bon.
- **1ʳᵉ offre** : la meilleure après vetos.
- **2ᵉ offre** : la meilleure **parmi celles qui diffèrent structurellement** de la 1ʳᵉ sur au moins un axe (modularité, immédiateté, positionnement tarifaire, largeur fonctionnelle). Si aucune alternative ne crée de tension narrative → **pas de 2ᵉ offre**.

### Tie-breaker et règles de défaut

Ordre de résolution quand deux offres sont proches :

1. **Q13** tranche sur le terrain qu'elle a nommé
2. À défaut, **moins de regrets possibles** : l'offre qui présente le moins de limites critiques non couvertes
3. À défaut, **tarif d'entrée**

### Scénarios à traiter explicitement

La règle générale ne suffit pas à couvrir tous les cas. 4 scénarios nécessitent un traitement dédié (calibrage de la règle, pas remplacement) :

| Scénario            | Caractéristique                                                        | Traitement                                                                                                                          |
| ------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Profil minimal      | Aucun besoin au-delà du socle                                          | Deux offres à leur prix d'entrée, angle = "simplicité / lisibilité" vs "modularité / évolutivité"                                   |
| Profil à tension    | Plusieurs besoins conflictuels (ex. budget serré + carence critique)   | Q13 devient arbitre principal, limite critique affichée en premier                                                                  |
| Profil atypique     | Aucune offre du corpus ne couvre correctement un besoin clé            | Matching honnête : une offre + message explicite "aucune des offres ne couvre pleinement X, voici ce qui s'en rapproche le plus"    |
| Offres convergentes | Les deux meilleures offres sur le profil racontent la même histoire    | Bascule automatique vers 1 offre dominante — pas de 2ᵉ forcée                                                                       |

### Entrées et sorties

**Entrées** : réponses au questionnaire (Q1–Q13, branches conditionnelles), catalogue d'offres (APRIL Flexi Santé ± renforts, APICIL Équilibre ± packs) avec leur couverture par besoin et leurs subtilités.

**Sorties** :
- 1 ou 2 offres retenues avec leur configuration précise (niveau de module, renforts/packs éventuels)
- Pour chaque offre : l'angle, les 2–3 points forts, le point de friction critique, les éléments de socle à condenser
- Le scénario déclenché (pour adaptation de l'écran matching)

### Ce que le matching ne fait pas

- Ne calcule pas un prix exact (seulement un "à partir de")
- Ne garantit pas la souscription effective (règles d'éligibilité de l'assureur hors périmètre)
- Ne hiérarchise pas les postes hors questionnaire — un besoin non exprimé ne pèse ni positivement ni négativement

## Parcours utilisateur

Le parcours est un questionnaire **arborescent à branches conditionnelles** : chaque réponse peut activer, désactiver ou court-circuiter les questions suivantes. L'objectif est de poser **le moins de questions possible** à un utilisateur qui ne veut pas se creuser la tête. Un célibataire de 28 ans sans besoin particulier voit environ 7 questions ; un senior avec plusieurs besoins spécifiques en voit jusqu'à 13.

Les questions sont formulées en langage courant, sans jargon assurantiel (pas de % BR, OPTAM, Classe II…). Les déductions techniques sont faites côté moteur à partir des réponses.

### Q1 — Bénéficiaires

> Qui voulez-vous couvrir ?

- Moi seul → désactive Q3 et Q4
- Moi + conjoint(e) → désactive Q4
- Moi + enfant(s) → désactive Q3
- Toute la famille

### Q2 — Tranche d'âge

> Votre tranche d'âge ?

- Moins de 30 ans → désactive Q10 et Q11
- 30–50 ans → désactive Q10 et Q11
- 50–65 ans
- 65 ans et plus

### Q3 — Projet parental *(si couple)*

> Un enfant dans les 2 prochaines années ?

- Oui ou peut-être → active le bloc parentalité (contraception hors SS, FIV, allocation naissance, maternité)
- Non

### Q4 — Âge des enfants *(si enfants)*

> Un enfant a moins de 16 ans ?

- Oui → active orthodontie + renouvellement optique annuel enfant
- Non

### Q5 — Optique

> Portez-vous des lunettes ou des lentilles ?

- Non → désactive Q5.1, Q5.2 et Q5.3
- Oui

### Q5.1 — Type de correction

> Verres progressifs ou forte correction ?

- Oui → niveau optique "confort" (verres complexes / très complexes)
- Non → niveau optique "standard" (verres simples)

### Q5.2 — Lentilles

> Lentilles au quotidien ?

- Oui → active forfait lentilles
- Non

### Q5.3 — Chirurgie réfractive

> Opération des yeux envisagée ?

- Oui → active forfait chirurgie réfractive
- Non

### Q6 — Dentaire

> Soins dentaires importants prévus ?

- Non → socle dentaire suffit
- Oui, lesquels ? *(choix multiple)*
  - Couronne / bridge / prothèse → active prothèses + signalement carence 1ère année
  - Implant → active forfait implantologie
  - Appareil dentaire → active orthodontie
  - Je ne sais pas encore → niveau dentaire "confort" par défaut

### Q7 — Hospitalisation

> En cas d'hospitalisation, vous préférez :

- L'essentiel, peu importe le confort
- Une chambre pour moi seul → active chambre particulière
- Le confort maximum (chambre + accompagnant) → active chambre particulière + lit accompagnant

### Q8 — Spécialistes

> Consultez-vous des spécialistes (dermato, gynéco, ophtalmo…) ?

- Jamais ou rarement
- De temps en temps
- Régulièrement → active couverture des dépassements d'honoraires

### Q9 — Médecines douces

> Ostéopathe, psychologue, acupuncteur… vous y allez ?

- Jamais
- Occasionnellement → forfait modeste suffisant
- Régulièrement → niveau "médecines douces" haut

### Q10 — Audition *(si 50 ans et +)*

> Appareil auditif, actuel ou à prévoir ?

- Non
- Oui → active audition Classe II (forfait complémentaire €/oreille)

### Q11 — Cure thermale *(si 50 ans et +)*

> Cure thermale prescrite ou envisagée ?

- Non
- Oui → active cure thermale (soins SS + frais annexes)

### Q12 — Situation particulière

> Une situation particulière à signaler ?

- Aucune
- Grossesse en cours → active maternité
- Traitement oncologique récent ou en cours → active forfait post-cancer
- Appareillage médical lourd (fauteuil, lit médicalisé…) → active grand appareillage

### Q13 — Priorité

> Votre priorité avant tout ?

- Être couvert dès le 1er jour, sans surprise → pondère contre carences
- Payer le moins cher possible, même avec un délai → accepte carences
- Avoir la couverture la plus large possible → pondère vers niveaux hauts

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
   - l'indication tarifaire
4. **Accès au détail par offre** (niveau 2) et au **comparatif complet** (niveau 3).
5. **Retour possible** sur les réponses (modifier sans repartir de zéro).

**Règles de sélection du contenu**

- Tout critère affiché se rattache à une question du parcours ; ce qui n'a pas été demandé n'apparaît pas.
- Tout critère affiché doit différencier les offres ; ce qui est strictement équivalent est condensé dans le socle.
- Toute limite affichée est critique pour ce profil (touche un besoin exprimé ET peut générer un regret post-souscription). Les limites neutres ou secondaires descendent au niveau 2.
- Pas de jargon technique (% BR, OPTAM, Classe II…) — les termes sont traduits en formulations parlantes.

**Ce que l'écran ne contient pas**

- Tableau de garanties ligne à ligne
- Postes sur lesquels le client n'a rien exprimé
- Limites non critiques pour ce profil
- Recommandation opaque ("on vous conseille X") sans justification visible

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
│                                     │  │                                     │
│  à partir de XX €/mois              │  │  à partir de XX €/mois              │
│                                     │  │                                     │
│  [  Souscrire  ]   [  Voir détail ] │  │  [  Souscrire  ]   [  Voir détail ] │
└─────────────────────────────────────┘  └─────────────────────────────────────┘


                  [  Comparer les deux offres en détail  →  ]
```

**Lecture du wireframe**

- Les deux cartes sont **symétriques en structure** (angle / pour vous / à accepter / socle / prix) pour permettre le balayage horizontal, mais **asymétriques en contenu** — c'est cette asymétrie qui raconte la tension entre les deux offres et nourrit la décision.
- Le "Socle garanti" dépliable évacue la surcharge sans donner le sentiment que les bases manquent.
- "Voir détail" ouvre le niveau 2 (carte offre enrichie par poste) ; "Comparer les deux offres en détail" ouvre le niveau 3 (analyse comparative exhaustive).
- "Modifier mes réponses" permet de revenir en arrière sans repartir du début — point clé pour un client qui hésite après l'écran.

**Cas dégradés (à préciser ultérieurement)**

- Matching à une seule offre dominante : carte unique pleine largeur.
- Aucun besoin exprimé au-delà du socle : écran minimal, deux offres à leur prix d'entrée.
- Profil atypique que les offres du corpus couvrent mal : écran honnête ("voici ce qui s'en rapproche le plus").

### Détail par offre *(hors périmètre du POC actuel)*

Niveau 2 de la cinématique, accessible depuis l'écran de matching via le bouton **« Voir détail »** de chaque carte. Propose une vue enrichie d'une offre unique : tous les postes touchés par le profil, les limites structurelles (plafonds, bonus fidélité, modularité), les conditions (devis obligatoire, carences, durées). C'est le lieu où les **limites secondaires** (non affichées à l'écran de matching) sont rendues visibles.

**Non implémenté à ce stade.** Le bouton « Voir détail » du wireframe matérialise l'intention mais n'ouvre rien. À spécifier lors d'une itération ultérieure.

### Comparaison détaillée *(hors périmètre du POC actuel)*

Niveau 3 de la cinématique, accessible depuis l'écran de matching via le CTA **« Comparer les deux offres en détail »** en bas de page. Propose un tableau comparatif exhaustif poste par poste, incluant les éléments neutres pour le profil et l'ensemble des garanties de chaque offre. C'est le lieu de la **vérification** pour un client qui hésite réellement entre les deux propositions.

**Non implémenté à ce stade.** Le CTA du wireframe matérialise l'intention mais n'ouvre rien. À spécifier lors d'une itération ultérieure.

### Souscription *(hors périmètre du POC actuel)*

Déclenchée depuis le bouton **« Souscrire »** de l'offre retenue sur l'écran de matching. Transmet la configuration correspondante (niveaux par module, renforts, bénéficiaires) au parcours contractuel de l'assureur.

**Non implémentée à ce stade.** Le bouton « Souscrire » du wireframe marque le point de sortie du POC. L'intégration avec le parcours de souscription effectif (formulaires contractuels, pièces justificatives, signature) est à définir ultérieurement.
