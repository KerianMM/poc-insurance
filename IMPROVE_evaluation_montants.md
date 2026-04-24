# IMPROVE — Évaluation sensible aux montants

## Constat

L'évaluation domaine est purement **présence-based** (`RegleEvaluationGenerique`) : dès qu'une `Garantie` est rattachée à un `Besoin` via `besoin:`, l'état est `ADEQUAT`, quel que soit son `montant`.

Conséquences observées sur le corpus APICIL + APRIL :

- E1 (plafond prothèse 500€) et E6 (1500€) scorent identiquement sur PROTHESE_DENTAIRE.
- Les packs PC1 / PC2 / PC3 couvrent les mêmes 3 besoins (MEDECINES_DOUCES, CURE_THERMALE, POST_CANCER) avec seulement des montants différents — donc scorent identiquement.
- Après tout narrowing possible via questionnaire, il reste ~9 configs APICIL+PackSeniors ex-æquo (E4/E5/E6 × PC1/PC2/PC3).
- `SUR_COUVERT` est déclaré dans le type `EtatCouverture` mais émis par aucune règle → `nbSurCouvert === 0` partout, un des 3 leviers de `scoresConvergents` est mort.

Scénarios structurellement inatteignables via questionnaire dans cet état :

- **NOMINAL** — requiert un top-1 unique sur `{scoreBesoin, nbSurCouvert, nbPartiellement}`. Impossible quand 9 configs tie au sommet.
- **TENSION** — requiert top-1 et top-2 avec `axeDominantOffre` différent (donc cross-gamme). Même verrou : sans top-1 unique, le runner-up reste dans la même gamme par stable-sort.

## Direction — la qualité de couverture est une relation, pas un attribut

La qualité d'une garantie ne peut pas être déclarée côté garantie seule (`niveau: 'excellent' | ...`). Un forfait 650€ est excellent pour un verre progressif simple, insuffisant pour un full bridge implanto-porté. Le domaine perd alors la nuance principale.

**Modèle** : l'évaluation devient un **calcul à deux entrées**.

- **Montant de la garantie** — déjà dans `Garantie.montant`, parser un nombre via regex (`/([\d\s]+)\s*€/` + trim).
- **Intensité du besoin exprimé** — déjà partiellement porté par `BesoinExprime.contexte` (ex. `'complexes'` pour OPTIQUE) et `eventuel`. À compléter pour les besoins qui manquent de granularité (cf. § Corollaire questionnaire).

Projection : `(montant, intensite) → {PARTIELLEMENT, ADEQUAT, SUR_COUVERT}`.

## Règles à introduire

Une règle spécifique par besoin sensible aux montants, sur le modèle de `RegleEvaluationOptique` déjà en place.

- `RegleEvaluationProtheseDentaire` — étendre : aujourd'hui n'utilise le montant qu'indirectement (via subtilité "1ère année"). Ajouter paliers plafond annuel.
- `RegleEvaluationImplantDentaire` — nouvelle, paliers forfait / implant.
- `RegleEvaluationAuditionClasseII` — nouvelle, paliers forfait complémentaire / oreille.
- `RegleEvaluationOptique` — existe, potentiellement affiner avec SUR_COUVERT (forfait très au-dessus du contexte).

Seuils métier indicatifs (à calibrer avec le métier, pas figés dans le code) :

| Besoin | PARTIELLEMENT | ADEQUAT | SUR_COUVERT |
|---|---|---|---|
| PROTHESE_DENTAIRE (plafond/an) | < 500€ | 500–1200€ | > 1200€ et intensité faible |
| IMPLANT_DENTAIRE (forfait/implant) | < 400€ | 400–700€ | > 700€ et intensité faible |
| AUDITION_CLASSE_II (forfait/oreille) | 0 / pas de forfait | 1–400€ | ≥ 500€ sans AUDITIF_OUI |

**Externaliser les seuils** dans un `Record<BesoinId, PaliersMontant>` côté domaine, injecté au setup — permet recalibrage métier sans toucher au code des règles.

## Corollaire questionnaire

Certains besoins n'ont aujourd'hui pas assez de granularité pour alimenter `intensite`. Sans extension du questionnaire, les paliers tournent à vide (faute d'information sur ce que veut l'utilisateur).

Cas identifiés :

- **PROTHESE_DENTAIRE** — le questionnaire demande seulement « Couronne, bridge ou prothèse » (une case). Manque un signal "simple couronne unitaire" vs "travail lourd / full bridge" qui justifierait un plafond plus élevé.
- **IMPLANT_DENTAIRE** — aujourd'hui 1 case ; idem, "1 implant" vs "plusieurs implants" change radicalement le besoin.
- **AUDITION_CLASSE_II** — `AUDITIF_OUI` est binaire ; pas de distinction "appareillage de base" vs "appareillage premium".

À traiter en parallèle : identifier quelles branches conditionnelles ajouter au questionnaire pour obtenir l'information, sans alourdir le parcours côté utilisateur.

## Impact attendu

- **NOMINAL atteignable** — les E-levels se distinguent naturellement sur `scoreBesoin` dès qu'un besoin sensible est exprimé. Le top-1 devient unique (celui dont *tous* les montants tombent en ADEQUAT pour l'intensité exprimée, sans PARTIEL ni SUR_COUVERT).
- **TENSION atteignable** — en cascade : top-1 unique dans une gamme + tie-break axes pondérés → runner-up de l'autre gamme, axes dominants différents.
- **Friction narrative enrichie** — la règle narrative peut enfin remonter "vous sur-couvrez sur X" comme matériau (aujourd'hui inaccessible car `SUR_COUVERT` jamais produit).

## Dimensionnement

- ~4 règles d'évaluation à écrire, en miroir de `RegleEvaluationOptique`.
- 1 parseur de montant partagé (regex + trim, ~15 lignes).
- 1 table de paliers externalisée.
- Tests unitaires TDD par règle + tests de mutation Stryker sur les bornes.
- Extensions questionnaire : 1 à 3 questions conditionnelles selon le périmètre retenu.

## Point d'attention

La modification change le **comportement observable du matching** pour des profils existants — des recommandations qui convergeaient peuvent désormais produire NOMINAL ou TENSION. Vérifier au moment de l'exécution que les parcours e2e actuels (MINIMAL, CONVERGENT, ATYPIQUE) ne basculent pas par accident.
