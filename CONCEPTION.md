# Conception

## Modèle de données (contrat de stockage)

Le modèle couvre le stockage uniquement. L'évaluation (adéquat / sur-couvert / etc.), les scores, les vetos et la sélection sont calculés par la couche métier.

Trois zones :
- **Catalogue questionnaire** : questions, options de réponse
- **Catalogue offres** : offres, composants, garanties, besoins, caractéristiques structurelles
- **Transactionnel** : données par utilisateur (profil, réponses, besoins exprimés, recommandation, évaluations)

### Diagramme de classes

```mermaid
classDiagram
    direction TB

    class Question {
        id: String
        libelle: String
        type: TypeQuestion
        conditionAffichage: String
    }

    class OptionReponse {
        id: String
        libelle: String
    }

    class Offre {
        id: String
        nom: String
        assureur: String
    }

    class Composant {
        id: String
        nom: String
        type: TypeComposant
    }

    class Besoin {
        id: String
        nom: String
        categorie: String
    }

    class Garantie {
        unite: String
        montant: String
        conditions: String
        subtilite: String
    }

    class CaracteristiqueStructurelle {
        axe: AxePreference
        cle: String
        valeur: String
    }

    class Profil {
        id: String
        dateCreation: DateTime
        ponderationImmediatete: int
        ponderationLisibilite: int
        ponderationEvolutivite: int
    }

    class Reponse {
        valeurs: List~String~
    }

    class Recommandation {
        id: String
        scenario: Scenario
        dateCreation: DateTime
    }

    class OffreRecommandee {
        rang: int
        angle: String
        pointsForts: List~String~
    }

    class Friction {
        besoinId: String
        etat: EtatCouverture
        subtilite: String
        detail: String
        veto: boolean
    }

    class EvaluationBesoin {
        besoinId: String
        etat: EtatCouverture
        detail: String
        subtilite: String
        veto: boolean
    }

    class TypeQuestion {
        <<enumeration>>
        CHOIX_UNIQUE
        CHOIX_MULTIPLE
        REPARTITION_POINTS
    }

    class TypeComposant {
        <<enumeration>>
        BASE
        RENFORT
    }

    class AxePreference {
        <<enumeration>>
        IMMEDIATETE
        LISIBILITE
        EVOLUTIVITE
    }

    class Scenario {
        <<enumeration>>
        MINIMAL
        TENSION
        ATYPIQUE
        CONVERGENT
        NOMINAL
    }

    class EtatCouverture {
        <<enumeration>>
        ADEQUAT
        SUR_COUVERT
        PARTIELLEMENT_COUVERT
        MAL_COUVERT
    }

    Question "1" --> "*" OptionReponse
    Offre "1" --> "*" Composant : propose
    Offre "0..1" --> "*" CaracteristiqueStructurelle
    Composant "1" --> "*" Garantie
    Besoin "0..1" --> "*" Garantie
    Composant "0..1" --> "*" CaracteristiqueStructurelle

    Profil "1" --> "*" Reponse
    Question "1" --> "*" Reponse
    Profil "1" --> "0..1" Recommandation
    Recommandation "1" --> "1..2" OffreRecommandee
    OffreRecommandee "1" --> "*" EvaluationBesoin
    OffreRecommandee "1" --> "0..1" Friction
```

### Catalogue des besoins

Chaque besoin correspond à un poste de couverture évaluable. La règle : **au moins une Garantie par Composant × Besoin**. Plusieurs garanties peuvent coexister sur un même croisement quand le poste se décline par sous-cas (ex. DPTAM / non OPTAM / non conventionné pour les dépassements d'honoraires ; plafond 1ère année / années suivantes ; honoraires chirurgicaux + chambre + allocation pour la maternité). L'absence de Garantie sur un croisement signifie que le composant ne couvre pas ce besoin.

| Catégorie | id | nom | Question source |
|-----------|----|-----|-----------------|
| Optique | OPTIQUE | Correction optique | OPTIQUE, OPTIQUE_COMPLEXE |
| Optique | LENTILLES | Lentilles de contact | OPTIQUE_LENTILLES |
| Optique | CHIRURGIE_REFRACTIVE | Chirurgie réfractive | OPTIQUE_CHIRURGIE |
| Optique | OPTIQUE_ENFANT | Renouvellement optique enfant | ENFANT_MINEUR |
| Dentaire | PROTHESE_DENTAIRE | Prothèse dentaire | DENTAIRE, DENTAIRE_HORIZON_12M |
| Dentaire | IMPLANT_DENTAIRE | Implant dentaire | DENTAIRE |
| Dentaire | ORTHODONTIE | Orthodontie | ENFANT_MINEUR, DENTAIRE |
| Dentaire | PARODONTOLOGIE | Parodontologie hors Sécurité sociale | DENTAIRE |
| Hospitalisation | CHAMBRE_PARTICULIERE | Chambre particulière | HOSPITALISATION |
| Hospitalisation | LIT_ACCOMPAGNANT | Lit accompagnant | HOSPITALISATION |
| Médecine courante | DEPASSEMENTS_HONORAIRES | Dépassements d'honoraires | SPECIALISTES |
| Bien-être | MEDECINES_DOUCES | Médecines douces | MEDECINES_DOUCES |
| Audition | AUDITION_CLASSE_II | Audition Classe II | AUDITIF |
| Cure | CURE_THERMALE | Cure thermale | CURE_THERMALE |
| Parentalité | MATERNITE | Maternité | PROJET_ENFANT, SITUATION |
| Parentalité | CONTRACEPTION_HORS_SS | Contraception hors Sécurité sociale | PROJET_ENFANT |
| Parentalité | FIV | Fécondation in vitro | — *(non exprimé par le matching, présent au catalogue pour rattacher les Garantie ; valorisé comme plus à la présentation d'offre)* |
| Parentalité | ALLOCATION_NAISSANCE | Allocation naissance | PROJET_ENFANT |
| Situation | POST_CANCER | Post-traitement oncologique | SITUATION |
| Situation | GRAND_APPAREILLAGE | Grand appareillage | SITUATION |

L'intensité et l'urgence sont portées par `BesoinExprime` (champs `contexte` et `eventuel`), pas par le catalogue.

### Notes de conception

- **Offre** représente **une configuration souscriptible**, pas une gamme commerciale. Une gamme se matérialise par plusieurs Offres : APICIL Équilibre donne ~96 Offres (6 niveaux × 4 options pack Jeunes × 4 options pack Seniors), APRIL Flexi Santé en donne ~180 (paires HSC × ODA bornées + renforts Confort / Senior conditionnels). Chaque Offre nomme sa configuration (ex : "APICIL Équilibre E3 + Pack Jeunes PC2") et la matérialise via son tableau `composants`. Le matching score N Offres figées plutôt que composer à la volée — pas de règle de combinaison dans le modèle.
- **Composant partagé par référence** : les Composants (un par niveau de module ou de renfort) sont seedés une seule fois par gamme et référencés par toutes les Offres (configurations) qui les incluent. Un même `composantE3` apparaît dans plusieurs Offres APICIL, pas recréé. L'invariant "≥ 1 Composant BASE par Offre" se vérifie par configuration. Le nombre exact de BASE peut varier : APICIL a 1 BASE par Offre (un E*), APRIL en a 2 (un HSC + un ODA co-obligatoires).
- **Question** modélise les questions du questionnaire avec leurs branches conditionnelles. `conditionAffichage` est une expression textuelle interprétée par le métier (ex : "FOYER IN (couple, famille)"). `TypeQuestion` distingue choix unique (la majorité), choix multiple (DENTAIRE) et répartition de points (PRIORITES).
- **Garantie** stocke les faits bruts du catalogue (unité, montant, conditions). L'état de couverture n'est pas précalculé — il est évalué par le métier au moment du matching. Le rattachement à un `Besoin` est optionnel : les garanties socle (pharmacie, biologie, transport, frais de séjour, paramédicaux…) uniformes entre offres et non interrogées par le questionnaire sont stockées sans besoin associé. Elles n'entrent pas dans le scoring.
- **CaracteristiqueStructurelle** porte ce que PRIORITES pondère, rattachée à un axe. Double accroche : à `Offre` pour les traits globaux (modulabilité, bonus fidélité) et à `Composant` pour les traits spécifiques (carence d'un renfort donné). Les traits de niveau gamme (bonus fidélité, modularité, carence globale) sont **dupliqués par référence** sur toutes les Offres d'une même gamme — dette conceptuelle acceptée pour le POC ; une entité `Gamme` au-dessus d'`Offre` serait le refactor naturel si le catalogue devient dynamique.
- **BesoinExprime** existe uniquement côté domaine Matching comme fait calculé à la volée par `ExpressionBesoinsService` — pas d'entité de stockage. La propriété `eventuel` marque un besoin à court terme déclencheur de veto ; un même `Besoin` catalogue peut être éventuel ou non selon le contexte utilisateur.
- **EvaluationBesoin** est le snapshot de la décision : pour chaque offre recommandée × chaque besoin évalué, il fige l'évaluation telle qu'elle était au moment du matching. Auto-suffisant (porte `besoinId`), indépendant de toute référence vers un BesoinExprime storage. L'immutabilité repose sur l'invariant métier « le catalogue n'est pas muté en cours de vie applicative ».
- **Profil → Recommandation** : cardinalité 0..1. Un profil produit au plus une recommandation. Un nouveau matching écrase la précédente.
- **OffreRecommandee** pointe vers une `Offre` déjà complète (configuration souscriptible). Il n'y a plus de sélection de composants à recommander — la combinaison est matérialisée dans l'Offre. Le matching score des Offres figées et en retient 1 ou 2.
- **Profil.ponderations** : dénormalisées depuis la Reponse PRIORITES pour accès direct. Le métier les synchronise à la création du profil.