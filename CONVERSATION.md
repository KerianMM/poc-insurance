# Historique des conversations

### Initialisation du journal de conversation

**Demande**

Creer le fichier CONVERSATION.md avec une section d'instructions et une section d'historique pour tracer les echanges utilisateur/agent.

**Reponse**

Fichier cree avec les deux sections demandees. La section Instructions definit le format et les regles de mise a jour. La section Historique recueille les entrees chronologiques.

**Statut** : Fait

### Detailler les etapes du MISSION.md

**Demande**

Rendre les etapes du MISSION.md plus pertinentes, orientees valeur utilisateur, gain de temps commercial et impact entreprise. Identifier les points cles pour quelqu'un qui cherche une mutuelle.

**Reponse**

Discussion sur les points cles (soins courants, hospitalisation, optique, dentaire, audioprotheses, medecines douces, prix, carences). Proposition de reecriture complete rejetee — l'utilisateur prefere avancer etape par etape.

**Statut** : Fait

### Cadre d'analyse des garanties

**Demande**

Identifier les pieges lors de l'analyse de garanties mutuelles et structurer un cadre d'analyse.

**Reponse**

Trois axes de vigilance identifies :

- valeur reelle de l'unite de mesure
- pertinence du montant rembourse
- conditions d'activation de la garantie

Creation du fichier `ANALYSE.md` avec ces trois dimensions comme cadre pour un agent d'analyse.

**Statut** : Fait

### Organisation des resultats d'analyse

**Demande**

Comment organiser les resultats des analyses ? Discussion sur la granularite (par assureur vs par offre) et la structure des fichiers.

**Reponse**

Decision prise : un fichier par offre, structure plate (une garantie = un bloc avec unite/montant/conditions). Le fichier sert de format intermediaire pour la machine, pas pour le commercial. Le regroupement par categorie sera traite a l'etape de comparaison. Consignes de sortie ajoutees dans `ANALYSE.md`.

**Statut** : Fait

### Analyse des PDFs APRIL et APICIL

**Demande**

Executer l'analyse sur les fichiers garanties APRIL et APICIL selon le cadre `ANALYSE.md`.

**Reponse**

- Lecture des 2 PDFs et identification des offres : APRIL Flexi Sante (2 modules + 2 renforts), APICIL Equilibre (6 niveaux + 2 packs)
- Creation de 6 fichiers dans `results/`
- Corrections successives : ajout de details sur les termes opaques ("frais reels", "% BR"), enrichissement de la section "Structure de l'offre", suppression des references croisees entre assureurs

**Statut** : Fait

### Mise a jour ANALYSE.md apres retours

**Demande**

Adapter les attendus de `ANALYSE.md` suite aux corrections sur la structure des fichiers d'analyse.

**Reponse**

Ajout dans la sortie attendue : section "Structure de l'offre" (principe, ce qui change / ne change pas, mecanismes non evidents, regles transversales, lexique) + regle d'autonomie (pas de reference a d'autres assureurs ou offres).

**Statut** : Fait

### Application des nouvelles regles sur les results

**Demande**

Repasser sur tous les fichiers `results/` pour appliquer les nouvelles regles de `ANALYSE.md`.

**Reponse**

Mise a jour des 6 fichiers : ajout "ce qui change / ne change pas" sur april-flexi-sante, enrichissement des structures des renforts et packs, suppression des references croisees.

**Statut** : Fait

### Verification completude results vs garanties

**Demande**

Verifier s'il reste des donnees manquantes entre les PDFs source et les fichiers d'analyse.

**Reponse**

- Premier audit : fichier `apicil-equilibre.md` manquant → cree
- Second audit : erreur de decalage sur les verres tres complexes APICIL (corrigee), reference croisee dans pack seniors (supprimee), detail structurel APRIL sur le niveau unique par contrat (ajoute)
- Analyse desormais fidele aux PDFs

**Statut** : Fait

### Criteres et methodes de recherche d'une mutuelle

**Demande**

Identifier les criteres et methodes de recherche d'une mutuelle par la majorite des gens.

**Reponse**

5 criteres principaux identifies (prix, optique, dentaire, hospitalisation, medecine courante) et 6 methodes de recherche (comparateurs, Google, bouche-a-oreille, demarchage, courtiers, mutuelle entreprise). L'utilisateur valide les 5 criteres comme base de matching, demande de supprimer le budget.

**Statut** : Fait

### Conception du parcours utilisateur

**Demande**

Imaginer un parcours pas a pas, 1 critere par etape, avec ajout d'etapes sur les points de friction (carences, beneficiaires, modularite, fidelite).

**Reponse**

- Parcours en 8 etapes propose (4 couverture + 4 friction)
- Discussion sur l'ecran resultats : 2 offres cote a cote, meme echelle de niveau (= input utilisateur), subtilites propres a chaque offre affichees en face
- Retrait de l'etape modularite (pas de valeur client, conservee pour le commercial)
- Parcours final : 7 etapes

**Statut** : Fait

### Creation de MODELISATION.md

**Demande**

Creer un fichier `MODELISATION.md` structure en Parcours utilisateur et Conception.

**Reponse**

Fichier cree avec les 7 etapes du parcours, l'ecran resultats, la souscription, le profil utilisateur (7 dimensions), et la logique de matching (filtrage + scoring).

**Statut** : Fait

### Diagramme de classes

**Demande**

Ajouter un diagramme de classes au modele. Discussion iterative sur la solidite du modele.

**Reponse**

- Premiere version avec 6 classes
- Ajout de `CaracteristiqueOffre` (traits structurels pour le matching, champs a responsabilite unique)
- Scission de `Subtilite` en `SubtiliteOffre` (globale) et `SubtiliteCategorie` (par categorie + plage de niveaux)
- Audit du diagramme : suppression de la redondance `Recommandation.offre` (traverse via Formule), suppression des relations applicatives "remonte", ajout des references explicites vers Categorie, verbes distincts sur les relations Offre

**Statut** : Fait

### Architecture hexagonale et condensation du diagramme

**Demande**

Ajouter une section Architecture au modele et simplifier les descriptions du diagramme de classes.

**Reponse**

- Remplacement des paragraphes detailles par classe par 3 bullet points synthetiques (`CaracteristiqueOffre`, `SubtiliteCategorie`, `Recommandation`)
- Ajout d'une section Architecture : architecture hexagonale DDD avec diagramme mermaid
  - namespace Domain : `ProfilUtilisateur` (Value Object), `Recommandation` (Aggregate Root), `MatchingService` (Domain Service), `RecommandationRepository` (Port)
  - namespace Infrastructure : `RecommandationRepositoryImpl` (Adapter)
- `Recommandation` reference la formule par `formuleId`, la persistence est interne a l'infrastructure

**Statut** : Fait

### Renforcement des prompts agents et execution du pipeline d'analyse

**Demande**

Lancer le pipeline `/analyser all` sur les 2 PDFs (APICIL et APRIL). Premier essai echoue car les sub-agents tentaient d'installer poppler via Bash pour lire les PDFs.

**Reponse**

- Correction des prompts des 3 agents (extracteur, analyste, reviseur) : ajout d'une interdiction explicite de l'outil Bash, de l'installation de packages (poppler, pdftotext) et de toute proposition d'installation. Seul l'outil Read est autorise pour lire un PDF
- Pipeline relance avec succes : extraction (6 offres identifiees), analyse (6 fichiers produits), revision (corrections de references croisees, confusion de notes de bas de page entre packs APICIL, ajout d'accents et de commentaires de pertinence pratique)
- Bilan : 6 fichiers, aucun echec, quelques ambiguites non resolues liees aux PDFs source

**Statut** : Fait

### Comparaison systeme agentique vs ANALYSE.md et consolidation de la doctrine

**Demande**

Comparer les gains et pertes du systeme agentique (3 agents + /analyser) par rapport au guide mono-document `ANALYSE.md`. Puis corriger deux problemes identifies dans les prompts des agents et trancher sur la source de verite de la doctrine.

**Reponse**

- Analyse des gains (parallelisation, specialisation, controle qualite, isolation des contextes, tracabilite) et des pertes (duplication de doctrine, cout en tokens, perte de vision transversale, complexite de maintenance)
- Deux corrections appliquees aux 3 agents :
  - un renfort ou pack peut mentionner son offre de base quand c'est indispensable, toute autre reference croisee reste interdite
  - le PDF est la seule source de verite, jamais de rabattement sur les fichiers `results/` existants
- Apres re-analyse, la divergence entre `ANALYSE.md` et les agents s'etait aggravee (agents plus precis)
- Decision finale : suppression d'`ANALYSE.md`, les 3 agents deviennent la source de verite unique de la doctrine d'analyse

**Statut** : Fait

### Construction de l'arbre de decision des besoins et refonte du parcours utilisateur

**Demande**

A partir des 6 fichiers d'analyse d'offres dans `results/` (april-flexi-sante.md, apicil-equilibre.md, april-renfort-senior.md, april-renfort-confort.md, apicil-pack-confort-seniors.md, apicil-pack-confort-jeunes-familles.md), l'utilisateur a demande successivement : (1) etablir des profils d'utilisateurs couverts par les offres, (2) reorienter vers des besoins cles plutot que des profils, (3) traduire ces besoins en criteres de recherche concis cote client, (4) representer ces criteres sous forme d'arbre de decision, (5) integrer l'arbre dans `FEATURE.md`, (6) proposer un parcours utilisateur en questions simples avec branches conditionnelles, (7) remplacer l'ancien parcours lineaire dans `FEATURE.md` par le nouveau parcours arborescent.

**Reponse**

Deroule en 7 etapes :

- 9 profils utilisateurs proposes (jeune actif, couple en projet parental, famille, cadre CSP+, adepte medecines naturelles, senior 55-70, senior 70+, post-traitement oncologique, porteur de lentilles)
- Reorientation vers 24 besoins cles (B1 a B24) regroupes en 7 categories (protection socle, depassements, hospitalisation, dentaire/optique/audition, moments de vie, bien-etre/prevention, meta-besoins structurels)
- Traduction en criteres concis cote client regroupes par theme (profil, exigence, hospitalisation, medecins, dentaire, optique, audition, parentalite, bien-etre, seniors, contraintes pratiques)
- Arbre de decision hierarchique avec noeuds de decision (composition du foyer, hospitalisation, praticiens, dentaire, optique, audition, medecines non conventionnelles, situations particulieres, preferences structurelles)
- Ajout de la section "Arbre de decision des besoins" en tete de `FEATURE.md`, entre le titre et la section "Parcours utilisateur"
- Proposition d'un parcours a 13 questions (Q1 a Q13 + sous-questions Q5.1, Q5.2, Q5.3) avec branches conditionnelles : un celibataire de 28 ans sans besoin repond a environ 7 questions, un senior avec besoins multiples en voit 13. Questions formulees sans jargon (pas d'OPTAM, % BR, Classe II)
- Remplacement de l'ancien parcours lineaire a 7 etapes fixes (Optique, Dentaire, Hospitalisation, Medecine courante, Delais de carence, Beneficiaires, Perspective temporelle) par le nouveau parcours arborescent a branches conditionnelles. Les sections "Ecran resultats" et "Souscription" n'ont pas ete modifiees

Decisions structurantes :

- Passage d'un questionnaire lineaire fixe a un questionnaire arborescent conditionnel
- L'arbre de decision des besoins devient le document de reference en tete de `FEATURE.md`
- Les traductions techniques sont faites cote moteur a partir des reponses utilisateur
- Certaines questions sont conditionnees par l'age (Q10 audition et Q11 cure thermale uniquement pour les 50+) ou la composition du foyer (Q3 projet parental, Q4 age des enfants)
- Un choix "Je ne sais pas encore" est prevu sur la question dentaire (Q6) avec fallback par defaut cote moteur
- Q13 (priorite) sert de tie-breaker quand les reponses precedentes ne suffisent pas a arbitrer

**Statut** : Fait

### Conception de l'ecran de matching (ex-ecran resultats)

**Demande**

Concevoir l'ecran qui s'affiche a la fin du questionnaire. L'utilisateur a demande successivement : (1) explorer les arguments d'adoption et de rejet cote client sans proposer d'interface, (2) repondre a 3 questions de cadrage (combien d'offres, combien de criteres, comment integrer les limites), (3) produire une synthese fonctionnelle avec wireframe ASCII, (4) remplacer la section "Ecran resultats" dans `FEATURE.md` par le nouveau contenu.

**Reponse**

Deroule en 6 temps :

- Analyse structuree : 6 arguments d'adoption (reconnaissance du profil, differenciation nette, explicitation du trade-off, honnetete sur les limites, alignement avec la priorite declaree Q13, personnalisation reelle), 6 arguments de rejet (indistinction, surcharge cognitive, opacite, classement mecanique, omission d'un besoin, survente), 5 tensions a arbitrer, 4 arguments-cles par offre (ce qu'elle fait pour moi, ce qu'elle fait moins bien, ce qu'il faut accepter, quand je regretterai). Principe directeur : "l'ecran n'est pas une comparaison, c'est une restitution"
- L'utilisateur synthetise 3 constats et pose 3 questions
- Reponses :
  - nombre d'offres variable (1 ou 2) determine par le matching selon l'existence d'une tension reelle entre elles sur le profil
  - 3 a 5 criteres par offre selectionnes a l'intersection "demande" ∩ "differencie" (2-3 points forts + 1 friction + eventuellement 1 mention structurelle)
  - limites hierarchisees en 3 niveaux de cinematique (niveau 1 : critiques pour le profil = ecran matching, niveau 2 : structurelles de l'offre = detail par offre, niveau 3 : neutres = comparatif exhaustif) ; une limite est "critique" si elle touche un besoin exprime ET peut generer un regret post-souscription
- L'utilisateur reporte l'axe "decision dans le choix de l'offre" a plus tard et demande une synthese fonctionnelle + wireframe
- Production de la synthese : role de l'ecran (pont entre questionnaire et decision, ecran de decision pas de verification), contenu (restitution du profil + 1 a 2 offres avec angle/points forts/friction/socle/prix), regles de selection (critere rattache a une question du parcours, critere differenciant, limite critique uniquement, pas de jargon), exclusions explicites (pas de tableau ligne a ligne, pas de postes non demandes, pas de limites non critiques, pas de recommandation opaque), wireframe ASCII (bandeau profil + 2 cartes symetriques en structure / asymetriques en contenu + CTA comparaison detaillee), notes de lecture (symetrie de structure raconte la tension, socle depliable, 3 niveaux accessibles, retour questionnaire sans repartir de zero), cas degrades mentionnes non traites (1 seule offre, aucun besoin au-dela du socle, profil atypique)
- Remplacement dans `FEATURE.md` de la section "Ecran resultats" par "Ecran de matching"

Decisions structurantes :

- Renommage en "Ecran de matching"
- Nombre d'offres variable (1 ou 2) selon le matching
- Contenu selectionne a l'intersection demande ∩ differenciation
- Hierarchisation des limites en 3 niveaux de cinematique
- Introduction de 2 niveaux de profondeur distincts apres l'ecran matching ("Voir detail" niveau 2 et "Comparer en detail" niveau 3, mentionnes mais non specifies)
- Le contenu tu est aussi signifiant que le contenu dit

Axe reporte : moteur de matching, criteres de selection de l'offre dominante, regles de bascule entre 1 et 2 offres.

**Statut** : Fait

### Cadrage du perimetre du POC

**Demande**

Par manque de temps, retirer du perimetre les pages detail, comparaison et souscription. Modifier `FEATURE.md` en consequence et ajouter les sections manquantes correspondant aux trois points de sortie de l'ecran de matching.

**Reponse**

Remplacement de l'ancienne section "Souscription" par trois sections distinctes marquees "hors perimetre du POC actuel" :

- Detail par offre (niveau 2, via "Voir detail")
- Comparaison detaillee (niveau 3, via "Comparer les deux offres en detail")
- Souscription (via "Souscrire")

Chaque section decrit brievement son role attendu avec mention "Non implemente a ce stade". Les CTA du wireframe sont conserves comme marqueurs d'intention sans cible effective. Le perimetre du POC couvre uniquement le parcours questionnaire + ecran de matching.

**Statut** : Fait

### Conception du matching profil/offres

**Demande**

Definir le fonctionnement du matching entre les reponses du questionnaire et la selection d'offres, sans modifier `FEATURE.md` dans un premier temps et sans se projeter sur un modele de donnees. 4 questions de cadrage posees par l'utilisateur : comment cibler et prioriser les offres, comment choisir la premiere, comment ajuster la seconde, faut-il enumerer les scenarios. Puis demande de synthese fonctionnelle et integration dans `FEATURE.md`.

**Reponse**

Deroule en 7 temps :

- Reponses aux 4 questions de cadrage : scoring par besoin avec ponderation, premiere offre = meilleur score agrege, deuxieme offre = celle qui cree une tension narrative avec la premiere (pas la 2e meilleure), scenarios utiles pour calibrer la regle generale
- L'utilisateur valide et demande des precisions
- Precision sur le scoring : evaluation **par besoin et non par offre** pour eviter qu'un bon score global masque un point redhibitoire. 3 etats d'evaluation lisibles (couvert / partiellement couvert / mal ou pas couvert) + subtilite distinctive attachee a chaque evaluation. Agregation par somme ponderee **+ mecanisme de veto** (besoin evenementiel a court terme mal couvert = offre declassee : Q6 prothese <12 mois, Q12 grossesse en cours, Q12 post-cancer)
- Precision sur Q13 : elle n'est pas "juge final" mais a **deux roles distincts** : ponderateur en amont (change ce qui pese dans le score) ET tie-breaker en aval (quand les offres sont proches). Regle de defaut derriere Q13 si elle ne tranche pas
- Production d'une synthese fonctionnelle structuree : role du matching (produit un resultat + un materiau narratif), 4 principes directeurs (scoring par besoin pas par offre, priorite a la narration sur l'optimisation, transparence argumentaire, pas de fausse abondance), mecanique en 3 temps (scoring par besoin → modulation Q13 → agregation + veto + selection), tie-breaker en cascade (Q13 → moins de regrets possibles → tarif d'entree), 4 scenarios explicites (profil minimal, profil a tension, profil atypique, offres convergentes), entrees/sorties clarifiees, exclusions explicites
- La 2e offre est la meilleure parmi celles qui different structurellement de la 1re sur au moins un axe (modularite, immediatete, positionnement tarifaire, largeur fonctionnelle) ; si aucune alternative ne cree de tension narrative, pas de 2e offre et bascule vers 1 offre dominante
- Integration dans `FEATURE.md` : ajout d'une section "## Matching profil ↔ offres" entre "Arbre de decision des besoins" et "Parcours utilisateur", reprenant l'integralite de la synthese

Decisions structurantes :

- Scoring par besoin (pas par offre) comme principe fondateur
- 3 etats d'evaluation + subtilite distinctive reutilisee par l'ecran de matching pour le contenu narratif
- Mecanisme de veto sur les besoins evenementiels a court terme
- Double role de Q13 (ponderateur + tie-breaker)
- Cascade de tie-breaking (Q13 → moins de regrets → tarif d'entree)
- 2e offre definie par sa difference structurelle avec la 1re (pas par son rang)
- 4 scenarios de calibration
- Sortie du matching = resultat + materiau narratif
- Exclusions explicites (pas de prix exact, pas de garantie de souscription, pas de poste hors questionnaire)

**Statut** : Fait

### Choix d'architecture technique pour l'implementation

**Demande**

L'utilisateur hesite entre deux approches pour implementer la solution : un formulaire classique enrichissant une base de donnees avec un algorithme de matching, ou un agent conversationnel cadre appuye sur des tools integre dans une interface utilisateur. Il demande laquelle se prete le mieux au besoin et quels freins seront rencontres.

**Reponse**

Decoupage du systeme en 3 etages avec des profils de contrainte differents (Collecte, Matching, Narratif) pour appliquer la meilleure technologie a chaque niveau :

- **Collecte** : formulaire structure a branches conditionnelles (Q1-Q13 deja specifie, un agent conversationnel pur n'apporte rien de decisif sur un questionnaire court et cadre)
- **Matching** : algorithme deterministe, non negociable (contrainte reglementaire forte — devoir de conseil L521-4 du Code des assurances — + tracabilite + testabilite ; un LLM en moteur de matching est exclu)
- **Narratif** : templates au POC, LLM-reformulateur strictement cadre en evolution v2 (reformulation de donnees structurees, jamais decisionnel, avec fallback template)

L'agent conversationnel pur est ecarte : il maximise les risques (reglementaires, techniques, UX) sans valeur decisive ajoutee pour ce cas d'usage.

Freins identifies : maintenance du catalogue d'offres, calibration empirique des ponderations, evolutions reglementaires, rigidification du questionnaire au fil des ajouts, charge de redaction initiale des subtilites distinctives.

Principe de conception retenu : separer donnees (catalogue, ponderations) et logique (matching stable et isole). Aucun fichier modifie (reflexion d'architecture pure).

**Statut** : Fait

### Suppression des references tarifaires et introduction de la logique d'efficience

**Demande**

Supprimer toutes les references tarifaires de `FEATURE.md` (donnee indisponible), remplacer la logique "payer le moins cher" par une logique d'adequation, et introduire la notion d'efficience : une sur-couverture est penalisee au meme titre qu'une sous-couverture (une offre a 300€ quand le besoin est de 50€ n'est pas efficiente).

**Reponse**

Modifications dans `FEATURE.md` :

- Suppression de toutes les mentions tarifaires (prix, €/mois, tarif d'entree, indication tarifaire)
- Remplacement de l'option Q13 "Payer le moins cher possible" par "L'offre la plus ajustee a mes besoins reels"
- Passage du scoring de 3 a 4 etats de couverture : adequat / sur-couvert / partiellement couvert / mal ou pas couvert
- Mise a jour du tie-breaker : Q13 → adequation → moins de regrets possibles (tarif d'entree supprime)
- Mise a jour du wireframe (suppression des lignes "a partir de XX €/mois"), des scenarios et de la description de l'ecran

**Statut** : Fait

### Refonte de Q13 : repartition de points sur 3 axes orthogonaux

**Demande**

Repenser Q13 dans `FEATURE.md`. L'adequation (efficience) et la couverture large ne sont pas des preferences utilisateur mais des mecanismes toujours appliques par le moteur de matching. Ils n'ont donc rien a faire comme choix dans Q13. L'utilisateur propose une repartition de points pour capter les profils mixtes qu'un choix unique ecraserait.

**Reponse**

- Q13 passe d'un choix unique ("Votre priorite avant tout ?") a une repartition de 5 points sur 3 axes orthogonaux :
  - Immediatete (couvert des le 1er jour, sans delai)
  - Lisibilite (offre simple, sans conditions cachees)
  - Evolutivite (offre modulable qui s'adapte dans le temps)
- Section "Temps 2 — Modulation par Q13" du matching mise a jour : chaque axe pondere concretement le scoring (immediatete → carences, lisibilite → simplicite structurelle, evolutivite → modularite/bonus fidelite)
- Tie-breaker adapte : Q13 tranche par l'axe le plus pondere (et non plus par un terrain "nomme")
- L'adequation reste un mecanisme toujours actif du scoring (Temps 1), retiree des choix Q13
- La repartition de points produit directement les coefficients de ponderation du moteur, sans conversion intermediaire

**Statut** : Fait

### Audit de coherence et simplification de FEATURE.md

**Demande**

Simplifier `FEATURE.md` qui devenait trop volumineux. Avant la simplification, un audit de coherence a ete demande pour verifier que les changements recents (suppression tarif, refonte Q13) n'avaient pas laisse d'incoherences.

**Reponse**

Audit de coherence — 3 incoherences corrigees :

- "Budget contraint" dans l'arbre de decision remplace par "Pas de preference"
- "couverture large" dans le scenario "Profil a tension" remplace par "evolutivite"
- "niveau d'adequation au profil" supprime du contenu de l'ecran (mecanisme interne, pas un affichage client)

Simplification — 4 pistes identifiees, 3 appliquees :

- Suppression de l'arbre de decision des besoins : REFUSE par l'utilisateur, conserve tel quel
- Fusion de "Ce que l'ecran ne contient pas" dans "Regles de selection du contenu" : applique (les exclusions deviennent une ligne dans les regles)
- Condensation des 3 sections "hors perimetre du POC" (Detail par offre, Comparaison detaillee, Souscription) en une seule section avec 3 bullet points : applique
- Suppression de "Lecture du wireframe" (auto-evident depuis le wireframe lui-meme) : applique

Gain net : environ 30 lignes retirees.

**Statut** : Fait

### Conception du modele de donnees (contrat de stockage)

**Demande**

Concevoir un modele de donnees pour le systeme de matching mutuelle, avec plusieurs iterations d'audit et de correction.

**Reponse**

- Premier diagramme : 5 classes + enums, distinction catalogue (reference) vs transactionnel (par utilisateur)
- Ajout d'EvaluationBesoin : snapshot de tracabilite pour le devoir de conseil
- Creation de `CONCEPTION.md` avec diagramme Mermaid, catalogue de besoins et notes de conception
- Premier audit (6 points) : ajout lien CaracteristiqueStructurelle vers Offre, entites Question/OptionReponse, deplacement de "eventuel" vers BesoinExprime, catalogue de 16 besoins explicite
- Second audit (3 corrections) : cardinalite "0..1" sur CaracteristiqueStructurelle, Q6 = fallback code (pas un besoin), ajout de 3 besoins parentalite manquants (catalogue passe a 19)

**Statut** : Fait

### Referencabilite des offres existantes dans le modele de donnees

**Demande**

Verifier si les 6 offres de `results/` sont referencables dans le modele de `CONCEPTION.md`.

**Reponse**

Diagnostic : contenu referencable mais 6 frictions identifiees (niveaux non modelises, regle "une seule Garantie" trop stricte, garanties socle sans Besoin, modularite APRIL et bonus fidelite non supportes, besoin multi-garanties).

Modifications appliquees a `CONCEPTION.md` :

- Regle "une seule Garantie par Composant × Besoin" remplacee par "au moins une Garantie"
- Cardinalite `Besoin "1" --> "*" Garantie` passee a `"0..1" --> "*"` pour les garanties socle
- Note enrichie sur `Garantie` : rattachement optionnel a un Besoin pour le socle condense

Reporte aux skills de generation : niveaux, modularite APRIL, bonus fidelite.

**Statut** : Fait

### Initialisation du projet client et implementation des types de stockage

**Demande**

Initialiser un projet 100% client a partir de `CONCEPTION.md` et implementer les types TypeScript avec un container in-memory pour la CRUD granulaire.

**Reponse**

- Stack : Vite + React + TS, Vitest, pnpm. Enums en union de string literals, types (pas de classes), structure a plat, pas de barrels
- Types places dans `src/infrastructure/storage/` (stockage, pas domaine)
- Store unique exposant 13 collections (une par entite), relations conservees en references directes entre types, ids ajoutes partout
- Flux TDD respecte : contrats, puis 16 tests rouges, puis implementation (Map + Object.assign + crypto.randomUUID). 16/16 verts
- Livrables : projet initialise + 5 fichiers de types (enums, questionnaire, offre, profil, recommandation) + `store.ts` + `store.test.ts`

**Statut** : Fait

### Alignement modele, systeme agentique de generation et seed APICIL Equilibre

**Demande**

Verifier la referencabilite des offres `results/*.md` dans le modele `CONCEPTION.md`, construire un systeme agentique pour generer les donnees de catalogue depuis les analyses d'offres, puis produire le seed APICIL Equilibre. L'utilisateur a ensuite demande une critique honnete du systeme agentique pour en extraire des regles de comportement.

**Reponse**

Plusieurs frictions identifiees sur `CONCEPTION.md` et corrigees :

- Regle "une seule Garantie par Composant × Besoin" relachee en "au moins une Garantie" (OPTAM/non OPTAM, paniers dentaires, plafond 1ere/2e annee, maternite multi-garanties)
- Cardinalite `Besoin "1" --> "*" Garantie` passee a `"0..1" --> "*"` pour autoriser les garanties socle sans Besoin rattache
- Note enrichie sur le rattachement optionnel du Besoin pour le socle (pharmacie, biologie, transport, paramedicaux)

Systeme de generation mis en place sous `.claude/skills/` apres rejet des patterns command+agent :

- `generateur-offre` (scaffold + caracteristiques globales + manifeste)
- `generateur-composant` (un Composant par niveau + ses Garanties)
- `generateur-configuration` (ajoute apres coup)
- `reviseur-modele` (validation des invariants)
- `generer-offre` (orchestrateur)

Prerequis code cree dans `src/infrastructure/storage/catalogue-besoins.ts` : type `CleBesoin` (union stricte), `BesoinCatalogue = Map<CleBesoin, Besoin>`, `seedBesoinCatalogue(store)` idempotent. Catalogue passe de 19 a 20 ids apres ajout de `PARODONTOLOGIE`.

Pivot conceptuel majeur apres generation de 12 Composants + 303 Garanties + 1 Offre : la semantique d'`Offre` bascule de "gamme commerciale" vers "configuration souscriptible" (ex: "APICIL Equilibre E3 + Pack Jeunes PC2"). Les 4 skills et `seed-apicil-equilibre.ts` sont refactores en consequence.

Resultat final du seed APICIL :

- 5 CaracteristiqueStructurelle globales partagees par reference
- 12 Composants (6 BASE E1-E6, 6 RENFORT PackJeunes/Seniors PC1-PC3) indexes dans un `Record<string, Composant>`
- 96 Offres (6 × 4 × 4 configurations souscriptibles) generees par boucle triple avec tuples `as const`
- Environ 303 Garanties, 17 ids Besoin sollicites sur 20
- Typecheck TS OK, tous les invariants reviseur verifies

Corrections complementaires : ajout de `PARODONTOLOGIE` au catalogue (rattachement auparavant flou a `PROTHESE_DENTAIRE`), split du Grand Appareillage en 2 garanties distinctes (unite `% BR - SS` + unite `€/an`) au lieu d'une unite composite.

Critique du systeme agentique en fin d'echange : over-engineering systematique (options A/B/C au lieu d'une recommandation directe), clarification conceptuelle tardive des entites, lenteur a diagnostiquer les blocages sub-agent (6 tentatives avortees avant pivot vers agent principal), relapsations vers defaults generiques malgre les memoires.

**Statut** : Fait

### Execution du pipeline `/generer-offre apicil` et corrections

**Demande**

Lancer le pipeline `/generer-offre apicil`, corriger les regressions detectees et nettoyer les subtilites client-facing qui contenaient des references internes.

**Reponse**

- Pipeline execute sur `apicil-equilibre.md` + packs Jeunes/Seniors, production de `src/infrastructure/storage/seed-apicil-equilibre.ts` (12 Composants, 42 Offres)
- 4 regressions corrigees vs. version precedente : caracteristique `complexite_structurelle` retablie, Grand appareillage re-splitte, accent sur "Equilibre", separation conditions/subtilite
- Skill `generateur-composant` enrichi d'une "Regle cardinale" interdisant les patterns internes ("E1", "E4", "saut E3→E4", "niveau maximum") dans les `subtilite` ; environ 100 subtilites du seed nettoyees via `replace_all`
- Analyse des zones d'ombre residuelles dans les 5 skills : 10 points identifies, top 3 = regles de combinaison des renforts, unites composites, controle du contenu client-facing par le reviseur
- Nouvelle memory durable : toute decision d'interpretation ou d'arbitrage doit etre validee avant edition
- Plan de modification du `reviseur-modele` (ajout d'un check client-facing des subtilites) presente, en attente de confirmation

**Statut** : Fait

### Generation APRIL, audit croise et refacto de deduplication des deux seeds

**Demande**

Lancer `/generer-offre april`, auditer les deux seeds produits, corriger les faiblesses retenues et appliquer une refacto de deduplication sur APRIL puis APICIL.

**Reponse**

- Pipeline `/generer-offre april` execute sur `april-flexi-sante.md` + renforts Confort/Senior : 12 composants BASE (HSC N1-N6 + ODA N1-N6), 4 RENFORT (Confort N1/N2 + Senior N1/N2), 147 Offres, revision PASS, livrable `seed-april-flexi-sante.ts` avec 224 garanties
- Audit des deux seeds : 17 faiblesses classees, 2 bloquantes (unites `% BR` vs `% BR - SS` divergentes entre APICIL et APRIL, Besoin `MATERNITE` non rattache cote APRIL) + 2 fortes (rattachement unique a `GRAND_APPAREILLAGE`, pas de tests automatises)
- Correction 1.4 appliquee : 6 garanties `garantieFraisSejourHospiHscN*` rattachees a `MATERNITE`, condition precisant que seule l'hospitalisation est couverte (pas les forfaits naissance)
- Pattern retenu pour garanties multi-Besoins : splitter en N Garanties partageant unite/montant avec fongibilite dans les conditions (deja en place sur Senior dentaire) ; alternative migration `Garantie.besoins: Besoin[]` evoquee mais reportee
- Analyse doublons : APICIL -108 garanties potentielles (-36 %), APRIL -99 (-44 %), causees par la repetition a l'identique des garanties socle et uniformes sur chaque niveau
- Refacto APRIL : garanties partagees declarees en tete (11 HSC + 8 ODA invariantes + 4 partielles), nommage value-centric (ex. `garantieChambreParticuliereHospi30`) ; 224 → 121 garanties (-46 %), 2346 → 1492 lignes (-36 %), tsc PASS, 147 Offres identiques
- Refacto APICIL via script Node (extraction, dedup par tuple, categorisation invariant/partiel/unique/pack, noms deterministes poste + valeur slugifiee) ; 303 → 195 garanties (-36 %), 2545 → 1890 lignes (-26 %), tsc PASS, 42 Offres identiques
- Cumul : 527 → 316 garanties (-40 %), 4891 → 3382 lignes (-31 %)
- Patterns reutilisables releves : splitter multi-Besoins, nommage poste + valeur pour constantes partagees, script Node pour refactos de dedoublonnage

**Statut** : Fait

### Conception du contexte "Edition de profil" (domaine + adaptateur + mutation testing)

**Demande**

Concevoir la couche metier du contexte "Edition de profil" (recolte des reponses Q1-Q13) avec un root aggregate expose via un repository dont l'interface vit dans le domaine et l'implementation dans l'infrastructure, en s'appuyant sur `src/infrastructure/storage/` pour un mapping partiel.

**Reponse**

Iterations de conception :

- Recadrage : `Profil` ne porte ni besoins exprimes ni ponderations Q13, uniquement les reponses brutes ; l'interpretation appartient au matching
- Challenge sur `peutAfficher` : deplacee comme methode du root aggregate et renommee `peutRepondre` (point de vue utilisateur)
- Challenge sur le root aggregate : l'utilisateur suggere Questionnaire comme root, contre-argument retenu (invariants user-scoped donc `Profil` reste root, `Questionnaire` devient contexte supportant : catalogue + regles pures)
- Precision : Profil et Questionnaire ne sont pas deux domaines mais un seul bounded context "Edition de profil"
- Regroupement final dans `src/domain/profil/`

Livrables :

- Contrats (5 fichiers dans `src/domain/profil/`) : `question.ts`, `reponse.ts`, `profil.ts` (class avec `peutRepondre`), `profil-repository.ts` (port)
- Tests AST (24+ tests dans `profil.test.ts`) avec fixtures synthetiques (QU, QM, QR) pour couvrir strictement l'AST sans se rapprocher de cas reels
- Implementation du Profil avec invariants I1 (unicite par question), I2 (branchage via `peutRepondre`), I3 (forme selon `TypeQuestion`)
- Mutation testing avec Stryker (`@stryker-mutator/core` + `@stryker-mutator/vitest-runner`), config `stryker.config.json`, script `pnpm test:mutation` (installation via pnpm, plugins explicitement declares dans la config)
- Adaptateur infra `ProfilRepositoryStore` dans `src/infrastructure/storage/` : mapping partiel (lit/ecrit id, dateCreation, reponses ; ignore ponderations, besoinsExprimes, recommandation, preserves intacts)

Resultats finaux :

- 91+ tests verts au total
- Score mutation 85.16 % global (Profil 82.76 %, Adaptateur 90.24 %)
- Survivants restants sur mutations de messages d'erreur (coherent avec la regle "AST only")

Feedbacks utilisateur marquants : invitation au contre-argument structure, preference pour la recommandation la plus directe, tests strictement AST, fixtures synthetiques deconnectees des cas metier.

**Statut** : Fait

### Seed du questionnaire Q1-Q13 et integration dans createStore

**Demande**

Seeder les 16 questions et 45 options definies dans CONCEPTION.md conformement aux specifications de FEATURE.md (Q1-Q13 + sous-questions Q5.1/5.2/5.3), puis integrer le seed au `createStore()`.

**Reponse**

- Decisions validees en amont : cles metier stables `CleQuestion` (16) et `CleOption` (45) sur le modele de `CleBesoin`, format underscore pour les sous-questions (`Q5_1`, etc.), `conditionAffichage` en expressions positives referencant les cles, Q6 en `CHOIX_MULTIPLE` avec `Q6_AUCUN` explicite
- Flux TDD applique : contrats dans `seed-questionnaire.ts` (types + signature `seedQuestionnaire(store): CatalogueQuestionnaire`), 11 tests rouges dans `seed-questionnaire.test.ts` (structure 16Q/45O, types, conditions positives, idempotence, partage d'instances), puis implementation idempotente scoped par libelle de question pour eviter la collision des options "Oui"/"Non" partagees
- Extension : `createStore()` appelle desormais `seedQuestionnaire` puis `seedBesoinCatalogue` ; 10 autres collections restent vides. Les tests CRUD generiques de `Collection` ont ete migres de `store.besoins` vers `store.garanties` pour tester le contrat sans interference du seed
- Resultat : 107/107 tests verts, tsc propre

**Statut** : Fait

### Repositionnement des types du seed questionnaire et mutation testing

**Demande**

Deplacer hors de `seed-questionnaire.ts` les types qui n'ont pas leur place dans un fichier de seed infra (`CleQuestion`, `CleOption`, `CatalogueQuestionnaire`, `DefinitionQuestion`), puis executer le skill `test-mutation-writer` sur le perimetre refactore.

**Reponse**

Repositionnement des types :

- `CleQuestion` + `CleOption` deplaces dans `src/domain/profil/question.ts` (cles metier stables, donc domaine)
- `CatalogueQuestionnaire` deplace dans `src/infrastructure/storage/questionnaire.ts` (valeur de retour du seed, legitimement infra)
- `DefinitionQuestion` laisse local au fichier seed (purement interne)
- Imports mis a jour dans `seed-questionnaire.ts` et `seed-questionnaire.test.ts`, 107 tests verts

Execution du skill `test-mutation-writer` :

- Config Stryker elargie en deux passes par l'utilisateur (`src/**/*.ts` + exclusion des tests) pour cibler le perimetre
- 185 mutants generes dans `seed-questionnaire.ts`, 63 survivants (les 2 autres fichiers ne contiennent que des types)
- 63 survivants categorises A (tuables sans piner les litteraux) : 2 `ObjectLiteral` structurels + 61 `StringLiteral` → `""` (45 sur `LIBELLE_OPTION`, 16 sur les `libelle` de Questions)
- 2 tests structuraux ajoutes a `seed-questionnaire.test.ts` : "libelle non vide" sur chaque Question et sur chaque OptionReponse
- Stryker relance sur `seed-questionnaire.ts` : 100 % mutation score, 0 survivant

Point de methode : des tests structuraux de non-vacuite tuent les 61 mutants `StringLiteral → ""` sans piner les litteraux exacts ; le contenu exact des libelles reste hors contrat d'un test unitaire de seed.

Fichiers touches :

- `src/domain/profil/question.ts` (ajout `CleQuestion`, `CleOption`)
- `src/infrastructure/storage/questionnaire.ts` (ajout `CatalogueQuestionnaire`)
- `src/infrastructure/storage/seed/seed-questionnaire.ts` (suppression types deplaces)
- `src/infrastructure/storage/seed/seed-questionnaire.test.ts` (imports + 2 tests structuraux)
- `stryker.config.json` (elargi par l'utilisateur)

**Statut** : Fait

### Implementation de `Profil.peutRepondre` et regle code auto-documente

**Demande**

Remplacer l'implementation triviale `return true` de `Profil.peutRepondre(question)` par la regle de branchage reelle, en suivant le flux Contrats → Tests → Implementations.

**Reponse**

Planification et levee d'ambiguite :

- Type `Question` du domaine n'exposait pas la cle ni une condition d'affichage typee, et `Profil` ne connaissait pas le catalogue des questions
- Decisions validees avant code : condition portee par la `Question` (design A), type `ConditionAffichage` discrimine (`TOUJOURS` vs `REPONSE_PARMI`), ajout des cles metier (`CleQuestion` sur `Question`, `CleOption` sur `OptionReponse`), catalogue injecte au constructeur de `Profil` (`questions: readonly Question[]`), appartenance evaluee par `id`, resolution des reponses via `OptionReponse.cle`

Flux TDD suivi :

- Contrats poses en un commit coherent (domaine enrichi, projection stock → domaine, seed restructure, fixtures de tests enrichies)
- 7 tests rouges ecrits : `TOUJOURS`, `REPONSE_PARMI` sans reponse / match / no-match en `CHOIX_UNIQUE`, match / no-match en `CHOIX_MULTIPLE`, question hors catalogue (erreur)
- Implementation au vert avec levee sur hors-catalogue, court-circuit `TOUJOURS`, resolution `id → cle` pour `REPONSE_PARMI`
- Skill `test-mutation-writer` execute : 18 survivants initiaux, 4 tests ajoutes (resolution cle+id independante de la position, valeur non resolue, `repondre` levee quand `peutRepondre=false`, decimal valide via somme `parseInt`), 11 survivants justifies (messages d'erreur, regex mutation equivalente sur domaine mono-digit, branche defensive catalogue malformee)
- Score mutation sur `profil.ts` : 83.59 % → 90.63 %

Regle projet ajoutee au `CLAUDE.md` : `Code auto-documente — pas de JSDoc ni de commentaires narratifs. Le nommage, le typage et la structure portent l'intention. Un commentaire ne se justifie que pour ce qui n'est pas exprimable en code.`

Nettoyage JSDoc applique aux fichiers modifies dans la session (`question.ts`, `profil.ts`, `questionnaire.ts`, `seed-questionnaire.ts`, `profil-repository-store.ts`, tests associes). Seul commentaire conserve : invariant d'ordre d'insertion stable dans le seed.

Etat final : 187 tests verts, typecheck vert, score mutation 90.63 % sur `profil.ts`.

**Statut** : Fait

### Mise en place du contexte bounded "Matching — expression des besoins"

**Demande**

Implementer la premiere brique du moteur de matching selon DDD + hexagonal + TDD : transformer les reponses du questionnaire en besoins exprimes.

**Reponse**

Decisions structurantes posees en amont :

- Un seul bounded context `Matching` couvrant expression des besoins + 1re offre + 2e offre (meme langage ubiquitaire, la 2e offre n'est pas un algo distinct mais un scoring sous contrainte narrative)
- `BesoinExprime` rattache au contexte Matching (pas au domaine Profil) car sa creation suppose le catalogue Besoin
- Root Aggregate = `Recommandation`

Livrables :

- Contrats : `BesoinId`, `BesoinExprime`, port `RegleExpressionBesoin`, service `ExpressionBesoinsService`
- Cycle TDD complet (Contrats → Tests → Implementations + Stryker) sur le service orchestrateur puis `RegleOptique`
- 18 regles supplementaires ecrites en autonomie (regle "confirmer chaque decision" levee ponctuellement pour ce workflow repetitif) — 19 regles au total, une par `BesoinId`
- Helpers `trouverReponse` / `contientOption` factorises dans `reponse-utils.ts`
- Factory `matching-setup.ts` exposant `creerCatalogueRegles()` et `creerExpressionBesoinsService()` comme point d'entree du contexte

Decisions produit prises a froid :

- `PARODONTOLOGIE` : ajout d'une option `Q6_PARODONTOLOGIE` (Q6 en CHOIX_MULTIPLE)
- `PROTHESE_DENTAIRE` + horizon court-terme : sous-question `Q6_1` « Envisagez-vous une prothese dans les 12 prochains mois ? » conditionnelle a `Q6_PROTHESE`, pour porter le flag `eventuel=true` attendu par le veto
- `FIV` : retire du matching (pas exprime comme besoin), conserve dans `catalogue-besoins.ts` pour rattachement Garantie et valorisation "plus" a la presentation d'offre
- Survivant Stryker `?.` defensif dans `reponse-utils.ts` laisse tel quel (decision consciente)

Etat final :

- 19 regles a 100 % de mutation score
- Score global du perimetre matching : 99.51 % (2 survivants categorie B justifies)
- 233/233 tests verts, typecheck propre
- `FEATURE.md` et `CONCEPTION.md` mis a jour (Q6 + Q6.1 + note FIV)

**Statut** : Fait

### Scoring par besoin, ecran de calcul et isolation du contexte Matching

**Demande**

Implementer le Temps 1b du matching (scoring par besoin), brancher une UI de debug en fin de questionnaire, puis casser la dependance residuelle du matching vers le domaine Profil.

**Reponse**

Trois decisions architecturales structurantes :

- **Scoring par besoin** : types domain `EtatCouverture` / `Offre` / `EvaluationBesoin`, port `RegleEvaluation`, service orchestrateur et 3 evaluateurs (generique baseline pour 17 besoins, specialise optique, specialise prothese dentaire avec veto plafond 1re annee). Factory cable les 19 regles. Mutation 98.14 % apres tests categorie A
- **Ecran de calcul dev-facing** : l'UI de recap bascule automatiquement apres Q13. Regle posee — les racines de domaines UI distincts ne s'appellent pas entre elles ; creation d'un orchestrateur `src/ui/app.tsx` qui route entre Questionnaire et EcranCalcul rendus purs et props-driven. Feedback sauvegarde (`feedback_ui_orchestrator_routing.md`)
- **Isolation stricte du contexte Matching** : shared kernel accepte uniquement pour les cles stables (`CleQuestion`, `CleOption`) via `src/domain/questionnaire-cles.ts`. Nouveau type `ReponseMatching` (`{ cleQuestion, clesOptions }`) propre au matching, 19 regles + port + service + tests + `reponse-utils` refactores. Mapper `Reponse[] → ReponseMatching[]` a la frontiere UI (`useMatching` inchange). Verification : plus aucun import de `src/domain/profil/` depuis `src/domain/matching/`

Etat final : 291 tests verts, mutation matching 98.37 % (reponse-utils passe a 100 %, le `?.` defensif cross-domain a disparu), build vite OK, dev server lance pour validation manuelle.

**Statut** : Fait

### Enforcement des regles d'architecture via dependency-cruiser

**Demande**

Installer et durcir un outil de controle d'architecture pour enforcer les regles d'isolation des contextes et couches (domain / infrastructure / ui), puis resoudre les violations revelees.

**Reponse**

Decisions architecturales marquantes :

- Regles dep-cruiser formulees **par couche, pas par contexte** (captures regex `$1` sur `domain/$1`, `infrastructure/$1`, `ui/$1`) : ajouter un nouveau contexte ne demande aucune modification de config
- Shared kernel minimaliste en directory (`src/domain/shared/`) : uniquement les cles stables strictement identiques entre contextes ; exceptions explicites pour `shared/` (domain, ui) et `storage/` (infra)
- **UI ne connait que SON domain** : la traduction cross-domain passe obligatoirement par un port cote domain cible + adapter cote infra. Le mapper UI `mapper-reponses.ts` est supprime, remplace par le port `ReponsesMatchingRepository` (domain matching) et son adapter `ReponsesMatchingRepositoryStore` (infra) ; `useMatching(profilId)` remplace `useMatching(profil)`
- **Une projection domain par intention de calcul** plutot qu'un type fourre-tout : creation de `Ponderations` + `PonderationsRepository` (distinct de `ReponseMatching`) pour reinjecter les pondérations Q13 dans le recap apres la coupure, car Q1-Q12 alimentent l'expression des besoins (Temps 1) et Q13 module le scoring (Temps 2)
- Deux regles supplementaires ajoutees : `ui-context-accesses-only-its-domain` et `infrastructure-context-accesses-only-its-domain` (storage exempte)

Etat final : 295 tests verts, 0 violation architecturale (seulement 3 cycles infra/storage pre-existants hors perimetre), scripts `pnpm deps:check` et `pnpm deps:graph` ajoutes, build OK.

**Statut** : Fait

### Basculer l'agent conversation en mode append pur

**Demande**

CONVERSATION.md atteint 722 lignes ; chaque invocation de l'agent `conversation` lit puis edite le fichier, ce qui devient couteux. L'utilisateur demande si la pagination est la bonne reponse.

**Reponse**

- Diagnostic : l'outil `Edit` du harness impose une lecture complete du fichier avant toute modification ; c'est la lecture systematique qui coute, pas la taille en soi
- Proposition initiale d'un decoupage courant/archive ecartee : elle reduit le volume lu mais n'evite pas la lecture
- Deux options proposees : (A) remplacer `Edit` par un `Bash` append, (B) borner la lecture via rotation courant/archive
- Option A retenue par l'utilisateur
- Modifications appliquees a `.claude/agents/conversation.md` : outil `Read, Edit` remplace par `Bash`, ajout des instructions d'append via `cat >> CONVERSATION.md <<'EOF' ... EOF`, retrait de la regle "mettre a jour le statut si la demande evolue" (incompatible avec l'append pur), ajout d'une regle explicite interdisant la lecture de CONVERSATION.md

**Statut** : Fait

### Renommage semantique des cles de questions et options (2026-04-22)

**Demande**

Les identifiants techniques des questions (Q1, Q2, ..., Q5_1, Q13) et de leurs options (Q1_SEUL, Q13_IMMEDIATETE, etc.) n'etaient pas parlants. L'utilisateur a demande un tableau avant/apres avant d'executer le renommage, puis extension de l'operation aux documents de reference.

**Reponse**

- Propositions semantiques alignees sur les themes metier : Q1 → FOYER, Q2 → AGE, Q5 → OPTIQUE, Q5_1 → OPTIQUE_COMPLEXE, Q6 → DENTAIRE, Q13 → PRIORITES, options prefixees de la meme racine (Q1_SEUL → FOYER_SEUL)
- Trois arbitrages utilisateur : Q13 → PRIORITES (pas PONDERATIONS), Q6_1 → DENTAIRE_HORIZON_12M (explicite), verbosite acceptee
- Renommage code : 60 fichiers .ts/.tsx impactes, 64 substitutions chainees en une passe perl avec boundaries `\b...\b` (47 options + 17 questions), l'usage des boundaries rend l'ordre des substitutions indifferent et distingue proprement `Q1` de `Q10` ou `Q1_SEUL`
- 2 libelles UI retouches manuellement dans `ecran-calcul.tsx` ou le sed avait produit des textes user-facing incoherents ("pondérations PRIORITES" → "priorités", "PRIORITES non répondue" → "Priorités non renseignées")
- Verification : typecheck clean, 295/295 tests verts, build 286 kB
- Renommage etendu a `FEATURE.md` et `CONCEPTION.md` dans un second temps ; 3 tournures positionnelles ("Q1–Q12", "Q1–Q13", "Q1 a Q13") reformulees narrativement ("l'ensemble des questions de profilage", "questionnaire complet", "TypeQuestion distingue choix unique...") car non traduisibles litteralement
- CONVERSATION.md volontairement laisse intact (journal historique)

Decisions de methode :

- Les boundaries `\b` perl permettent un refactor massif one-shot sans risque de substring-clobbering
- Les libelles UI user-facing doivent etre traites a part d'un renommage mecanique
- Les docs acceptent les cles semantiques mais certaines tournures positionnelles demandent une reformulation narrative

**Statut** : Fait

### Fix fuite de state entre questions (key par question.id) (2026-04-22)

**Demande**

L'utilisateur a remarque qu'il etait possible de valider une question a reponse unique sans en selectionner aucune.

**Reponse**

- Diagnostic : les composants `QuestionChoixUnique`, `QuestionChoixMultiple` et `QuestionRepartitionPoints` initialisent leur state via `useState(reponseInitiale?.valeurs ?? ...)`. L'initialiseur ne s'execute qu'au montage. `Questionnaire.tsx` rendant toujours le meme type de composant a la meme position entre deux questions, React conserve l'instance et la selection d'une question precedente fuit sur la suivante, permettant de valider avec un id d'option qui n'appartient plus a la question affichee
- Analyse parallele du catalogue CHOIX_MULTIPLE (agent general-purpose) : une seule question concernee (`DENTAIRE`), deja pourvue des options `DENTAIRE_AUCUN` et `DENTAIRE_INCERTAIN`, rien a ajouter ; la regle `valeurs.length >= 1` reste donc contournable cote utilisateur par une option explicite
- Flux TDD : ajout d'un bloc "Questionnaire — isolation d'etat entre questions" dans `questionnaire.test.tsx` avec 2 tests (CHOIX_UNIQUE et CHOIX_MULTIPLE) simulant la navigation entre deux questions via `rerender` ; bug reproduit (tests rouges)
- Fix : ajout de `key={question.id}` sur chaque `QuestionChoix*` dans `Questionnaire.tsx` pour forcer React a remonter l'instance lorsque l'identite conceptuelle de la question change ; le state se reinitialise alors depuis `reponseInitiale`
- Verification : 297/297 tests verts, mutation testing Stryker sur `src/ui/profil/questionnaire.tsx` -> 13/13 mutants tues, score 100 %
- Methode retenue : `key={instance.id}` comme pattern idiomatique pour reinitialiser un sous-arbre quand l'identite change alors que type et position sont identiques, preferable a un `useEffect` de reset (anti-pattern). A garder en tete pour tout composant consommant une entite metier via `useState(propsInitiales)`

**Statut** : Fait
### Vague 2 du matching — materiau narratif et ecran dedie

**Demande**

- Auto-critique de la vague 1 du matching pour identifier les points faibles
- Implementer la vague 2 : enrichissement narratif (angle / pointsForts / friction / socle) et ecran conforme au wireframe FEATURE.md
- Finaliser les regles narratives, nettoyer les incoherences, seeder les angles de gamme et humaniser les libelles UI

**Reponse**

- Auto-critique vague 1 : 10 points identifies, 6 fixes (commentaire snapshot, useMemo sur reponses/ponderations/besoins, suppression `BesoinExprime` storage + alignement CONCEPTION.md, filtrage veto dans `construireNominal`, ajout `id: string` a `Offre`, renommage `ScoringService` -> `CompteurScoreOffre`), 4 laisses en dette consciente
- Vague 2 etape A (contrats) : `OffreRecommandee` enrichi, `Offre.anglesParAxe`, port `RegleNarratif` + 5 regles stubs + `FabriqueMateriauNarratif`
- Vague 2 etape B (impl) : `RegleNarratifNominal` + 29 tests, Stryker 96.24%
- Vague 2 etape C (branchement) : `FabriqueMateriauNarratif` dans `useMatching` via factory
- Vague 2 etape D (UI) : nouveau composant `EcranMatching` conforme wireframe FEATURE.md §322, routing via `App`, `EcranCalcul` conserve comme dashboard debug
- Finition regles : impl Minimal (angles opposes rang 1/2), Atypique (friction = MAL, classement MAL > veto > SUR > PARTIEL), Convergent (pointsForts = ADEQUAT), Tension (axes ponderes dominants differents, prioritaire sur Convergent)
- Nettoyage : extraction `QUALITE_ETAT`, `SEVERITE_FRICTION`, `CLE_PONDERATION` dans `narratif-helpers.ts`, fonction `niveauFriction(evaluation)` pour clarifier ATYPIQUE
- Seeds angles : 3 angles par gamme APICIL + APRIL via constante `ANGLES_GAMME`
- Libelles UI : helper `libelle-besoin.ts` (`libelleBesoin` + `humaniser`) applique dans `EcranMatching`
- Audit : 474 tests verts, `tsc` propre, Stryker ~93-96% sur narratif, 98.24% sur scoring/selection, `npm run dev` repond 200
- Dette identifiee : 4 cycles preexistants dans `infrastructure/storage/` autour de `store.ts` (non introduits par la vague 2)

**Statut** : Fait

### Refonte UI avec Tailwind v4 + daisyUI v5

**Demande**

Ameliorer la couche UI du POC : stack CSS moderne, audit UX, implementation des ameliorations, accessibilite, et validation par mutation testing.

**Reponse**

- Installation Tailwind v4 + daisyUI v5 (theme `light`, plugin officiel `@tailwindcss/vite`, import CSS dans `main.tsx`)
- Audit UX complet inline (shell, questionnaire, repartition points, EcranMatching, a11y, responsive) avec mapping daisyUI par zone
- Refonte UI en 6 etapes validees une par une :
  - Suppression de `EcranCalcul` (remplace par `EcranMatching`)
  - Hero de chargement (`role="status"` + `loading-spinner`)
  - Renommage semantique `peutAvancer` -> `enConsultation` dans `EtatProfil` (nom honnete : navigation historique, pas validation)
  - Fusion API `onValider` -> `onChange(valeurs, valide)` dans les 3 composants de question, suppression des boutons "Valider" internes, unique bouton `Suivant` dans le Questionnaire, footer sticky `Precedent`/`Suivant`
  - Habillage card + radio/checkbox daisyUI sur les questions
  - Refonte `QuestionRepartitionPoints` en sliders daisyUI avec compteur live, message d'ecart, ticks 0-5 ; alignement pixel-perfect via mesure Playwright du CSS compile (`--range-thumb-size` = 1.25rem, positionnement absolu `calc(0.625rem + track * i/max)`)
  - Habillage complet `EcranMatching` : hero erreurs factorise (`EtatImpossible`), restitution en card, premiere offre `border-2 border-primary` + badge "Recommandee", alternatives en badge, `CarteOffre` avec blockquote/Pour vous/A accepter/socle en collapse, grid `md:grid-cols-2`
- Accessibilite : `role="radiogroup"`/`role="group"` + `aria-labelledby`, `aria-live="polite"` sur le compteur, `role="status"`/`role="alert"`, `aria-valuetext` formate sur les sliders, focus management `<h2 tabIndex={-1}>` focalise au mount via `key={question.id}` + `useRef` + `useEffect`, 8 tests a11y ajoutes
- Campagne Stryker sur 7 fichiers UI : score 65.47% -> 74.82% (+9.35 pts), `app.tsx` a 100%, 14 tests ajoutes tuant 26 mutants contractuels, 70 survivants categorises B avec justifications regroupees (classes CSS cosmetiques, templates d'IDs, mutations equivalentes sous invariants amont, gardes defensives, ticks `aria-hidden`, fixtures rendant certaines branches inatteignables)
- Sources modifiees : `main.tsx`, `index.css` (cree), `vite.config.ts`, `app.tsx`, `use-profil.ts`, `questionnaire.tsx`, `question-choix-unique.tsx`, `question-choix-multiple.tsx`, `question-repartition-points.tsx`, `ecran-matching.tsx`
- Suppressions : `ecran-calcul.tsx` + son test
- Suite complete : 476/476 verts (96/96 sur l'UI)

**Statut** : Fait

### Ameliorations UI matching : socle unifie, friction structuree, bandeau profil

**Demande**

Corriger trois faiblesses UX sur l'ecran de matching :

- Le bloc Socle garanti affichait un texte generique (`garanties socle`) meme quand l'offre n'en couvrait aucune, et restait visible a vide.
- La section A accepter se limitait a un BesoinId brut (ex. `optique enfant`) sans expliquer ce qu'il fallait reellement accepter.
- Aucune indication visible du narratif (NOMINAL/TENSION/CONVERGENT/ATYPIQUE/MINIMAL) ni de la facon dont les ponderations du profil ont produit les offres.

**Reponse**

Livraison en trois lots TDD independants, avec validation utilisateur entre chaque lot :

- Lot 1 — Socle unifie : helper `construireSocle(or, autres)` dans `narratif-helpers.ts` (2 offres : convergences + `garanties socle` ; 1 offre : besoins ADEQUAT non-veto + `garanties socle`). Les 4 regles narratives y delegent. L'UI masque le collapse Socle garanti quand la chaine est vide.
- Lot 2 — Friction structuree : remplacement de `friction: string` par un type `Friction { besoinId, etat, subtilite, detail, veto }`. Helper `toFriction(ev)` cote domaine, `formaterFriction(f)` cote UI (phrase composee a partir de l'etat, du detail concret et de la subtilite, avec variante `incompatible a court terme` si veto). Miroir infra dans `storage/recommandation.ts` et projections bidirectionnelles dans `recommandation-repository-store.ts`.
- Lot 3 — Bandeau profil & scenario : composant `bandeau-profil.tsx` entre la section de reformulation et la grille d'offres. Affiche une etiquette scenario (Profil distinctif / en tension / convergent / atypique / minimal), une phrase narrative explicitant la logique et une phrase de priorites (axes tries par ponderation decroissante, axes a 0 masques, depart par ORDRE_AXES).
- Suite de tests : 524/524 verts, `tsc -b` OK, `deps:check` propre apres ajout d'un `pathNot: '^src/infrastructure/storage/'` sur la regle `no-circular` pour documenter la dette du hub storage (ignore assume a la demande de l'utilisateur).

**Statut** : Fait

### Retrait du dropdown socle garanti et nettoyage du code mort

**Demande**

Retirer le dropdown "Socle garanti" de l'ecran de matching, redondant avec la section "Pour Vous", et supprimer tout le code mort associe.

**Reponse**

- Diagnostic partage : le socle listait les besoins ADEQUAT non-veto, doublon exact avec la section pointsForts ; les concepts annexes (mention 'garanties socle', convergences NOMINAL/TENSION) perdaient leur sens une fois le bloc retire
- UI : suppression du bloc collapse `Socle garanti` dans `ecran-matching.tsx`, suppression de la fonction `humaniser` et de ses 4 tests dans `libelle-besoin.ts`
- Domaine : retrait du champ `socle` de `OffreRecommandee`, suppression de `construireSocle` et `aGarantiesSansBesoinId` de `narratif-helpers.ts`, suppression du fichier `narratif-helpers.test.ts`, retrait des 5 `describe('— socle')` (NOMINAL, TENSION, CONVERGENT, ATYPIQUE, MINIMAL), nettoyage des `socle: ''` dans toutes les fixtures et commentaires JSDoc
- Infra : retrait du champ `socle` dans `storage/recommandation.ts` et du mapping correspondant dans `recommandation-repository-store.ts`
- Conserve : commentaire sur garanties sans `besoinId` dans `storage/offre.ts`, phrase MINIMAL « aucun besoin au-dela du socle » dans `bandeau-profil.tsx`, message « socle standard suffit » dans `ecran-matching.tsx`, contenus marketing des seeds
- Alignement CONCEPTION.md : retrait de `socle: String` du diagramme `OffreRecommandee`, extraction de `Friction` en classe dediee avec relation `OffreRecommandee "1" --> "0..1" Friction`, retrait de la mention « socle condense » dans `Garantie`, ajout de `NOMINAL` a l'enum `Scenario` (divergence preexistante corrigee sur demande)
- Validation : 481/481 tests verts, tsc OK, deps OK
- Divergences annexes signalees avant action plutot que traitees unilateralement

**Statut** : Fait

### Accessibilite clavier du questionnaire (profil)

**Demande**

Harmoniser la navigation clavier du questionnaire sur deux points : autoriser les fleches sur les questions a choix multiple (comme pour les radios a choix unique), et soumettre la question via la touche Entree.

**Reponse**

- Ambiguite de localisation signalee : composants de questions dans `src/ui/profil/` et non `src/ui/matching/`, perimetre confirme avant action.
- Semantique "fleches choix multiple" clarifiee avec l'utilisateur : pattern ARIA roving tabindex (fleches deplacent le focus, Espace coche), sans auto-coche contrairement aux radios.
- Flux TDD respecte (Contrats -> Tests -> Implementation).
- `src/ui/profil/question-choix-multiple.tsx` : roving tabindex, fleches haut/bas/gauche/droite avec bouclage, Espace conserve le toggle natif.
- `src/ui/profil/question-choix-multiple.test.tsx` : +5 tests (tabindex initial, navigation up/down, bouclage, absence de coche involontaire).
- `src/ui/profil/questionnaire.tsx` : `onKeyDown` au niveau du conteneur, Entree declenche `repondre` si la selection est valide.
- `src/ui/profil/questionnaire.test.tsx` : +4 tests (soumission Entree sur CHOIX_UNIQUE et CHOIX_MULTIPLE, rejet sur selection invalide unique et repartition).
- Suite complete verte (491 tests), typecheck OK.
- Etape `test-mutation-writer` (Stryker scope) proposee, en attente de decision utilisateur.

**Statut** : En cours

### Reorganisation du dossier matching en sous-dossiers narratif et evaluation-besoin

**Demande**

Apres creation prealable de deux dossiers vides `narratif/` et `evaluation-besoin/` dans `src/domain/matching/`, deplacer les fichiers concernes et corriger leurs imports. L'utilisateur a ensuite demande une explication pedagogique du fonctionnement de `git mv`.

**Reponse**

- Analyse des trois familles de regles via grep sur `implements` : `RegleExpressionBesoin`, `RegleEvaluation`, `RegleNarratif`
- Proposition de repartition validee par l'utilisateur :
  - `narratif/` : 15 fichiers (interface `RegleNarratif`, 5 regles atypique/convergent/minimal/nominal/tension avec leurs tests, helpers, setup, fabrique-materiau-narratif)
  - `evaluation-besoin/` : 12 fichiers (interface `RegleEvaluation`, 3 regles generique/optique/prothese-dentaire avec tests, type `EvaluationBesoin`, service, setup)
  - Racine : 19 `RegleExpressionBesoin` et tronc commun (besoin, offre, scenario, ponderations, repositories, selection-service)
- Deplacement des 27 fichiers via `git mv` pour preserver la detection de renommage
- Correction des imports en trois vagues de `sed` : chemins internes aux nouveaux sous-dossiers, references croisees entre les deux sous-dossiers, imports externes dans 13 fichiers (deux passes necessaires pour rattraper les imports avec extension `.ts` explicite dans `main.tsx` et `app.test.tsx`)
- Validation : `npx tsc --noEmit` sans erreur, `npx vitest run` avec 491 tests verts sur 52 fichiers
- Explication pedagogique de `git mv` : equivalent a `mv` + `git rm` + `git add`, la "preservation d'historique" vient de l'algorithme de detection a posteriori par similarite de contenu (seuil 50 %), implications sur `git log --follow`, `git blame`, et importance de separer deplacement (similarite 100 %) et modification des imports pour maximiser la detection

**Statut** : Fait

### Diagnostic des scenarios de narratif et tests e2e Playwright

**Demande**

L'utilisateur constate que tous ses tests de matching aboutissent au scenario CONVERGENT et veut comprendre quels parcours menent aux autres narratifs (MINIMAL, ATYPIQUE, TENSION, NOMINAL).

**Reponse**

- Cartographie des 5 scenarios dans `src/domain/matching/selection-service.ts` : MINIMAL (zero besoin), ATYPIQUE (veto total ou MAL_COUVERT partout), TENSION (top-1/top-2 avec axes dominants differents et ponderes), CONVERGENT (ex-aequo sur scoreBesoin/nbSurCouvert/nbPartiellement), NOMINAL sinon.
- Mise en place de tests e2e Playwright : installation `@playwright/test` + Chromium, `playwright.config.ts` avec webServer `pnpm build && pnpm preview`, `e2e/narratif-par-scenario.spec.ts` avec 5 tests parcours questionnaire reel.
- Resultat : 3 verts (MINIMAL, CONVERGENT, ATYPIQUE via `OPTIQUE_ENFANT`), 2 inatteignables (NOMINAL, TENSION) marques `test.fixme()`.
- Diagnostic : evaluation domaine purement presence-based (`RegleEvaluationGenerique`), `SUR_COUVERT` jamais emis, bug dans `mapperOffre` qui ignorait les `caracteristiques` des composants (axeDominantOffre toujours null).
- Correctifs : nettoyage manuel des seeds APICIL/APRIL (retrait des garanties `"non couvert"` rattachees aux besoins), fix de `src/infrastructure/matching/map-offre.ts` pour consolider caracteristiques offre + composants.
- Malgre correctifs : 9 configs APICIL+PackSeniors restent ex-aequo car evaluation presence-based ne discrimine pas les montants.
- Roadmap formalisee dans `IMPROVE_evaluation_montants.md` : evaluation sensible aux montants (PROTHESE, IMPLANT, AUDITION) projetant `(montant, intensite)` vers `{PARTIEL, ADEQUAT, SUR_COUVERT}` via seuils metier, plus enrichissement questionnaire pour capter l'intensite.
- Correction systeme agentique : ajout section « Garanties encodant une non-couverture » dans `.claude/skills/generateur-composant/SKILL.md` et invariant « Non-couverture vs rattachement Besoin » dans `.claude/skills/reviseur-modele/SKILL.md` pour empecher la reapparition du bug.

**Statut** : Fait (NOMINAL/TENSION bloques sur evaluation presence-based, roadmap documentee)

### Separation unite / montant dans les analyses et seeds

**Demande**

- Constater que les montants des fichiers `results/*.md` embarquent parfois l'unite (`30€`, `100% BR`, `Frais reels`) alors que le champ `Unite` la porte deja, et corriger les agents.
- Arbitrer deux points : interdire les pourcentages dans les montants, et ignorer les blocs non exploitables (type "equipement optique mixte" combinatoire) sans les propager dans les seeds.
- Corriger les seeds en consequence puis executer les tests playwright en detaillant les echecs.

**Reponse**

- Mise a jour des agents `analyste.md` et `reviseur.md` :
  - Invariant strict : `Montant` scalaire uniquement (`100`, `30`, `non couvert`, `integral`, `-`), jamais de symbole d'unite.
  - Unites heterogenes entre niveaux : scinder en blocs suffixes par perimetre (`### Nom — N1`, `### Nom — N2 a N6`), chacun avec son `Unite` et un marqueur d'alerte.
  - Garanties non exploitables : forme canonique `Unite: non exploitable` / `Montant: non exploitable` + mention "Bloc non propage au seed", toute variante normalisee.
- Passage du reviseur en parallele sur les 6 fichiers `results/` (april-flexi-sante, april-renfort-senior, april-renfort-confort, apicil-equilibre, apicil-pack-confort-seniors, apicil-pack-confort-jeunes-familles) pour appliquer la regle (scissions sur optique Classe B notamment).
- Correction manuelle du bloc "Equipement optique mixte" dans april-flexi-sante en forme canonique non exploitable.
- Propagation dans les seeds TypeScript :
  - Suppression du bloc `garantieOptiqueMixte` dans `seed-april-flexi-sante.ts` (definition + reference partagee).
  - Scalarisation des `montant` dans les deux seeds via perl (`'100% BR'` → `'100'`, `'30€/jour'` → `'30'`, `'Frais reels'`/`'Zero reste a charge'` → `'integral'`, `'200€ (30€ monture max)'` → `'200'`, etc.), plafonds/perimetres non dupliques.
  - Adaptation de `regle-evaluation-optique.ts:30-38` pour detecter forfait/BR via `unite` plutot que via parsing de `montant`, avec mise a jour des tests unitaires.
- Verifications : `tsc --noEmit` OK, vitest 492/492 verts.
- Tests playwright : 3 passes (MINIMAL, CONVERGENT, ATYPIQUE), 1 skipped (TENSION via `test.fixme`), 1 echec sur NOMINAL (`e2e/narratif-par-scenario.spec.ts:88`) : attendu "Profil distinctif", obtenu "Profil convergent". Cause : les deux offres top partagent la meme signature d'evaluation (scoreBesoin, nbSurCouvert, nbPartiellement identiques), pas une regression des modifs courantes (unit tests optique verts).
- Rappels utilisateur : pas de `git stash` defensif pour comparer HEAD (privilegier git log/show/worktree), et reponse synthetique attendue sur les echecs playwright.

**Statut** : Fait

### Transparence du narratif de matching dans l'UI

**Demande**

Rendre lisible et transparent le fonctionnement du moteur narratif de matching cote utilisateur, en completant d'abord la documentation, puis en enrichissant le bandeau profil de l'ecran de decision et en reorganisant la presentation pour suivre la logique profil -> verification.

**Reponse**

- Analyse livree du cas NOMINAL et tableau comparatif des 5 regles narratives (MINIMAL, NOMINAL, TENSION, CONVERGENT, ATYPIQUE) a partir de `src/domain/matching/narratif/regle-narratif-*.ts` et `selection-service.ts`.
- FEATURE.md : refonte du tableau des scenarios (ajout du NOMINAL manquant, eclatement de la colonne Traitement en 4 colonnes alignees sur les sorties Nb offres / Angle / Points forts / Limite critique, reformulation "5 scenarios : le cas nominal et 4 calibrages").
- `bandeau-profil.tsx` : ajout d'une disclosure `<details>` "En savoir plus" fermee par defaut avec deux dictionnaires `POURQUOI_SCENARIO` et `CE_QUE_VOUS_VOYEZ_SCENARIO`, wording tutoyant la regle et vouvoyant l'utilisateur. Etape tests explicitement ecartee (wording pur).
- `ecran-matching.tsx` : fusion des deux cards (besoins detectes + bandeau profil) en une seule, `BandeauProfil` degage de son wrapper pour retourner un fragment compact.
- Reorganisation narrative : `BandeauProfil` eclate en `SyntheseProfil` (libelle + phrase + disclosure) et `PrioritesProfil` (ligne "Vous privilegiez..."). Layout reordonne : synthese en haut, divider, bloc "Voici ce que nous avons compris" avec bouton "Modifier mes reponses" inline, priorites, badges des besoins prefixes "Vos besoins :".
- Tests `bandeau-profil.test.tsx` adaptes (imports, 4 assertions basculees en `getAllByText` pour gerer les chevauchements avec le contenu du disclosure) ; 30 tests verts.
- Retrait final de l'eyebrow "VOTRE PROFIL" dans `SyntheseProfil`.
- Fichiers modifies : `FEATURE.md`, `src/ui/matching/bandeau-profil.tsx`, `src/ui/matching/bandeau-profil.test.tsx`, `src/ui/matching/ecran-matching.tsx`.

**Statut** : Fait

### Refonte du modele Garantie et design du drawer de detail

**Demande**

Concevoir un drawer UI affichant le detail d'une offre depuis l'ecran de matching, tout en preservant le contexte de decision de l'utilisateur.

**Reponse**

- Refonte du modele `Garantie` : remplacement des champs `conditions: string` et `subtilite: string` par une structure typee `perimetre: string` + `contraintes: readonly Contrainte[]` (categories : `plafond`, `delai`, `formalite`, `eligibilite`, `alerte`).
- Migration des consommateurs : regles de matching (`regle-evaluation-generique.ts`, `regle-evaluation-prothese-dentaire.ts`) detectent desormais carences et plafonds 1ere annee via `contraintes` ; UI (`libelle-besoin.ts`) nettoyee du suffixe subtilite.
- Enrichissement des seeds : 288 garanties migrees via scripts Python (Apicil Equilibre : 175, April Flexi Sante : 113).
- Mise a jour des skills `generateur-composant` et `reviseur-modele` pour generer le nouveau format.
- Nettoyage des JSDoc stales mentionnant `subtilite`.
- Suppression de `CONCEPTION.md` (redondant avec les types) et du snapshot test `matching-pipeline-snapshot.test.ts`.
- Design du drawer valide : side drawer 60-70% width, bouton "Voir ce qui compte pour vous", trois sections ("Ce qui compte pour vous" avec blocs "A examiner" et "Autres besoins couverts", "Ce qui est inclus par defaut", "Conditions qui s'appliquent a tout le contrat"), format contraintes avec puce neutre et `⚠` pour la categorie alerte, pas de marqueur d'adequation categorique.
- Incident de posture corrige : code du drawer redige prematurement, revert complet, reprise de la reflexion conjointe — a ancre la regle "confirmer chaque decision avant edition".
- 488 tests passants, phase 7 (implementation drawer) en attente d'un dernier point utilisateur.

**Statut** : En cours

### Implementation du drawer "Voir ce qui compte pour vous"

**Demande**

Passer a l'implementation du drawer apres validation du design, puis ajuster le rendu suite aux retours de test manuel.

**Reponse**

- Plan en 4 sous-etapes valide : (A) fonction pure de partition, (B) composant DrawerOffre, (C) integration dans EcranMatching, (D) verification manuelle navigateur.
- Sous-etape A : `partitionnerBesoins` (TDD, 12 tests) dans `src/ui/matching/partitionner-besoins.ts`. Bascule vers "a examiner" si `evaluation.veto === true`, `etat === 'MAL_COUVERT'`, ou au moins une garantie porte une contrainte de categorie `alerte`.
- Sous-etape B : composant `DrawerOffre` (19 tests). Props `offre`, `besoinsExprimes`, `ouvert`, `onFermer`. Structure : en-tete (nom + assureur + angle + badges composants), section "Ce qui compte pour vous" a 2 blocs, section "Ce qui est inclus par defaut", section "Conditions qui s'appliquent au contrat". Fermeture croix / Escape / backdrop. Accessibilite `role="dialog"`, `aria-modal`, `aria-labelledby`.
- Sous-etape C : remplacement du bouton "Voir detail" par "Voir ce qui compte pour vous" dans `EcranMatching`, etat local `offreOuverte`, rendu conditionnel (+4 tests).
- Sous-etape D : test manuel par l'utilisateur, 3 retours traites :
  - Montants sans unite : concatenation `${montant} ${unite}` dans `GarantieDetail` et `EntreeCondense`.
  - Trop de garanties dans "Autres garanties" (36 items Apicil sans `besoinId`) : abandon de l'enumeration, socle devient une synthese statique ("Frais d'hospitalisation standard, soins courants au tarif conventionne, 100 % Sante, medicaments prescrits, forfait journalier hospitalier").
  - Libelles besoin trop larges : resolus par la simplification du socle.
- Nettoyage : suppression de `categorieBesoin` et `collecterGarantiesSocle` devenus inutiles.
- Etat final : 71 tests UI matching passants, TS clean. Phase 7 cloturee.
- Nouvelle memoire ajoutee : `feedback_user_tests_manually.md` (lancer le serveur seulement, ne pas piloter Playwright MCP a la place de l'utilisateur pour la validation visuelle).
- Iteration design : enumeration groupee du socle jugee trop bruyante, synthese statique mieux alignee avec "regroupe par grands postes, sans detailler chaque montant" de FEATURE.md.

**Statut** : Fait

### Reformulation des caracteristiques structurelles du drawer d'offre

**Demande**

- Dans `src/ui/matching/drawer-offre.tsx`, la section « Conditions qui s'appliquent a tout le contrat » melange de vraies conditions contractuelles et des faits d'architecture produit, ce qui rend certaines phrases peu parlantes pour l'utilisateur final.
- Demande de correction, puis dans un second temps de reecriture des `valeur` des seeds pour les rendre plus accessibles.

**Reponse**

- Diagnostic : `CaracteristiqueStructurelle` porte deux natures differentes (conditions contractuelles vs faits d'architecture), le titre de section surpromet.
- Deux postures proposees :
  - A. Aligner le titre sur le modele (zero refactor).
  - B. Typer la nature dans le domaine via un discriminant (refactor seed + scoring + UI).
- Recommandation A validee par l'utilisateur ; B remise a plus tard si besoin.
- Reecriture des `valeur` : 3 defauts identifies (jargon DPTAM/OPTAM/BR-SS/HSC/E4/N1-N6, descriptif d'architecture plutot qu'impact utilisateur, phrases denses) ; 3 principes (attaquer par l'impact utilisateur, remplacer les sigles, une phrase = une idee).
- Arbitrages valides : conserver les montants d'exemple, garder `complexite_structurelle` en une caracteristique reformulee.
- Edits realises :
  - `src/ui/matching/drawer-offre.tsx` — renommage du titre en « Ce qu'il faut savoir sur cette offre » + fallback vide adapte.
  - `src/infrastructure/storage/seed/seed-apicil-equilibre.ts` — 5 `valeur` reecrites (`niveau_unique`, `devis_obligatoire`, `extensibilite`, `carence_1ere_annee`, `complexite_structurelle`).
  - `src/infrastructure/storage/seed/seed-april-flexi-sante.ts` — 6 `valeur` reecrites (`modulabilite`, `bonus_fidelite`, `extensibilite`, `complexite_structurelle`, 2 `condition_acces` des renforts N2).
- Aucun test n'assertait sur ces chaines ; TypeScript compile ; serveur de dev lance pour validation manuelle.

**Statut** : Fait

### Accessibilite clavier et pre-selection dans le questionnaire profil

**Demande**

Ameliorer l'accessibilite du questionnaire (`src/ui/profil/`) sur trois points : auto-focus sur la premiere reponse au montage plutot que sur le titre h2, raccourci clavier pour revenir a la question precedente, et pre-cocher la premiere option uniquement pour les questions de type CHOIX_UNIQUE.

**Reponse**

- Planification et validation des choix avant code : focus sur la 1ere option (radio / checkbox / slider), `Echap` pour revenir, indices clavier visibles dans le footer.
- Flux TDD strict : tests rouges avant implementation, section par section.
- `questionnaire.tsx` : ajout du raccourci `Echap -> revenir()` dans `onKeyDown` (gardé par `etat.peutRevenir`), attributs `aria-keyshortcuts` (`Enter` / `Escape`) et chips `<kbd>Entree</kbd>` / `<kbd>Echap</kbd>` affiches en sm+. Suppression de la garde redondante `if (selection.valide)` dans `onSuivant`.
- Trois composants de question : suppression de `titreRef` et `tabIndex=-1` sur le `h2`, focus initial deplace via un ref sur la premiere option.
- `QuestionChoixUnique` : `selection` initial devient `reponseInitiale?.valeurs[0] ?? question.options[0]?.id ?? null`, assurant la pre-cochage de la 1ere option si pas de reponse anterieure. Choix multiple et repartition gardent leur etat vide par defaut.
- Tests : 5 nouveaux tests pour tuer les mutants Stryker de categorie A (ciblage precis des touches, `aria-describedby` pointant vers un element existant, roving tabindex sur focus direct). Tests existants adaptes (bascule FOYER -> DENTAIRE pour preserver des cas invalides au mount).
- Stryker sur le perimetre modifie : score 71.78% -> ~76%, survivants restants tous en categorie B (classes CSS, deps stables, refs toujours definis, branches defensives inatteignables, equivalents).
- `use-profil` non modifie : le flag `enConsultation` continue de fonctionner puisque la pre-selection emet une notification `onChange` valide au mount.
- Resultat : 85/85 tests verts dans `src/ui/profil/`. 2 echecs hors perimetre preexistants signales (`drawer-offre.test.tsx`, `e2e/narratif-par-scenario.spec.ts`) mais non corriges.

**Statut** : Fait

### Conception du comparateur d'offres (suite de la feature matching)

**Demande**

Concevoir la vue permettant d'explorer et comparer l'offre recommandee avec d'autres, en faisant varier les niveaux de couverture.

**Reponse**

- Iterations successives sur le modele : rejet d'une premiere proposition en 3 colonnes avec curseurs partages et mecanique d'equivalence entre gammes.
- Reframe utilisateur : nouveau domaine `comparateur` distinct de `matching`, ne consomme ni profil ni besoins exprimes, scoring plus fin par famille de soin.
- Pivot vers une conception plus simple : curseurs **natifs par gamme** (modulaire par poste pour APRIL, paliers + packs pour APICIL) supprimant le besoin de mecanique d'equivalence.
- Recadrage sur un episode de sycophantie : reaffirmation argumentee du choix d'equivalence "volume global" puis abandon de cette mecanique grace au recadrage suivant.
- Simplification finale a 2 colonnes librement editables (recommandation a gauche, configuration de base a droite), avec reset par colonne.
- Decisions UX/UI : header sticky avec accent couleur de gamme, contraintes neutres pliees par defaut derriere `Conditions` (alertes toujours visibles), pilotage mobile via sticky bottom sheet persistant a deux pills, CTA Souscrire dans le header sticky.
- Livrable : mise a jour de `FEATURE.md` avec une section `### Comparateur` complete + trois wireframes (mobile repos, mobile bottom sheet ouvert, desktop). Nettoyage de la section "Hors perimetre du POC".
- Decisions d'architecture actees pour la suite : nouveau contexte DDD `src/domain/comparateur/` etanche de `matching`, types redeclares, hydratation depuis `src/infrastructure/storage/`, point d'entree UI via l'orchestrateur `app.tsx`.

**Statut** : Fait

### Conception et implementation du Comparateur (ecran niveau 3)

**Demande**

Finaliser le modele de curseurs du Comparateur, son architecture seed/adaptateur, et pousser jusqu'a l'implementation UI avec un niveau d'autonomie eleve. Faire emerger les decisions structurantes du modele, livrer les trois couches (domaine, infrastructure, UI), puis reconnaitre les faiblesses restantes.

**Reponse**

Decisions structurantes actees :

- Curseurs labelles **par besoin** (Dentaire, Optique, Hospitalisation, Soins courants, Audition, Medecines douces, Chirurgie refractive, Maternite & familles, Cure thermale) ; les leviers internes (modules/renforts/paliers/packs) restent invisibles en UI et en domaine.
- Chaque gamme expose ses propres curseurs avec cardinaux distincts (APRIL 8, APICIL 8, postes partiellement disjoints).
- `CurseurPoste` etendu avec `niveauCourant` + `niveauMax` (jauge `N / max`).
- `Curseurs` unifie (discriminated union supprimee), `Ajustement` reduit a `{ posteId, sens }`.
- Voisinages pre-calcules au seed time et transmis a l'adaptateur via son constructeur ; storage inchange, types primitifs au seam pour respecter l'isolation des contextes infra.
- Chainage deterministe des leviers encode dans chaque seed (APRIL Dentaire ODA -> Senior ; APICIL Medecines douces pack -> bump).
- Arbre de decision Pack APICIL documente en ASCII dans FEATURE.md, implemente cote adaptateur via `profilSupplier` : priorite `PROJET_ENFANT_OUI` > `SITUATION_GROSSESSE` > `CURE_THERMALE_OUI` (Seniors) > tranches d'age > defaut Jeunes. `ENFANT_MINEUR_OUI` explicitement exclu des signaux.
- `SOINS_COURANTS` ajoute a `FamilleSoins` pour accueillir les depassements d'honoraires.

Livrables :

- Domaine comparateur revise (4 fichiers types + service), 24 tests verts, mutation score 100 %.
- Seeds APRIL/APICIL enrichis (calcul voisinage, projections niveau par besoin, baseOffreId).
- Adaptateur `src/infrastructure/comparateur/` (`CatalogueComparateurStore` + `choisirPackApicil`), 32 tests.
- Bootstrap dans `main.tsx`, `ComparateurProvider`, hook `useComparaison`.
- `src/ui/comparateur/EcranComparateur` (deux colonnes, curseurs avec jauge, garanties groupees par famille, tri alphabetique FR via `Intl.Collator`), 8 tests.
- Navigation matching <-> comparateur via `app.tsx`, bouton Comparer active dans `ecran-matching.tsx`.
- FEATURE.md reverte du modele HSC/ODA/Confort/Senior puis reecrit autour des curseurs par besoin (tableau des niveauxMax, arbre de decision Pack APICIL).

Dettes reconnues :

- Classification des garanties hospi qui remonte dans `SITUATIONS_PARTICULIERES` a cause du besoin `MATERNITE` porte dans le seed existant.
- `libelleConfiguration` devenu code mort.
- `viaPackApicil` qui fuit un concept APICIL dans un type partage.
- Absence de progressive disclosure sur les contraintes neutres (seules les alertes sont affichees).
- Sticky bottom sheet mobile non implementee.
- Aucun mutation testing sur seeds ni adaptateur.
- Seed APRIL ~1600 lignes qui melange creation de donnees et logique de voisinage.

**Statut** : Fait

### Decoupler la famille d'affichage du besoin dans le comparateur

**Demande**

L'utilisateur a constate que l'ecran comparateur rangeait certaines garanties dans la mauvaise famille (cas symptomatique : "Frais de sejour en etablissement conventionne" APRIL en "Situations particulieres" au lieu d'"Hospitalisation"), et a demande une cartographie puis une correction systemique du probleme.

**Reponse**

- Cartographie produite, identifiant quatre classes de problemes : mauvais rattachement metier (APRIL frais de sejour), DEPASSEMENTS_HONORAIRES qui porte aussi des honoraires d'hospitalisation (~50 garanties mal rangees), garanties sans besoin tombant toutes dans le "Socle du contrat" alors qu'elles ont une famille naturelle, et GRAND_APPAREILLAGE en "Situations particulieres" sans famille dediee.
- Decisions validees avec l'utilisateur : split de la garantie APRIL frais de sejour, decouplage famille d'affichage / besoin via un champ dedie sur Garantie (option A retenue car scinder DEPASSEMENTS_HONORAIRES casserait la bijection BesoinId / RegleEvaluation / BesoinExprime), nouvelle famille EQUIPEMENTS_MEDICAUX, nommage `Garantie.familleAffichageComparateur`, deux enums distincts (storage et domaine) pontes par `traduireFamilleAffichage`.
- Lot 1 structurel : extraction de `projeterPostes` et `traduireFamilleAffichage` dans un nouveau module `src/infrastructure/comparateur/projection-postes.ts`, grouping par tuple (famille, besoinId), ajout de EQUIPEMENTS_MEDICAUX dans FamilleSoins + ORDRE_FAMILLES + libelle UI, champ `familleAffichageComparateur` sur Garantie storage.
- Lot 2 seeds : split APRIL frais de sejour en deux garanties (hospi generique + maternite avec besoin MATERNITE), bascule GRAND_APPAREILLAGE en categorie 'Appareillage', 71 annotations `familleAffichageComparateur` posees (honoraires hospi vers HOSPITALISATION, orphelines socle vers leur famille naturelle, petit appareillage APICIL vers EQUIPEMENTS_MEDICAUX).
- Lot 3 validation : 4 nouveaux tests UI sur `ecran-comparateur.test.tsx` (sections attendues, contenu), suite 631/632 verts (1 echec pre-existant hors perimetre).
- Mutation testing Stryker sur `projection-postes.ts` : score passe de 48,98 % a 84,69 % apres ajout de 20 tests (bijection des 9 valeurs de traduireFamilleAffichage, mapping des 10 categories + cas inconnu). Les 15 survivants restants portent sur des litteraux d'affichage et une cle interne, classes hors contrat.

**Statut** : Fait

### Nettoyage dead code et fuite d'abstraction dans le comparateur

**Demande**

Apres revue des 6 points de dette du code comparateur, traiter en priorite le point 4 : supprimer le dead code et la fuite d'abstraction. Plan valide avant execution.

**Reponse**

- Suppression de `libelleConfiguration` sur `OffreComparee` dans `src/domain/comparateur/offre-comparee.ts` : champ mort, indicateur d'etat desormais derive cote UI via `ColonneComparaison.estModifiee` et la position. JSDoc ajoutee pour documenter cette derivation.
- Retire `libelleConfiguration: ''` du retour de `projeter()` dans l'adaptateur.
- Allege la fabrique de test `offre(...)` de son parametre `config: string` et mis a jour les 6 appels dans `comparaison-service.test.ts`.
- Renomme `viaPackApicil?: 'JEUNES' | 'SENIORS'` en `discriminant?: string` dans `voisinages-gamme.ts` pour rester gamme-neutre. JSDoc documente la convention : chaque adaptateur de gamme connait les valeurs qu'il emet et consomme.
- Adapte les emissions du seed APICIL pour `MEDECINES_DOUCES+` et la lecture dans `catalogue-comparateur-store.ts` (`.discriminant` au lieu de `.viaPackApicil`), avec commentaire sur la convention interne APICIL.
- Choix retenu : `discriminant?: string` plutot qu'un tagged discriminant type (`{ kind: 'PACK_APICIL'; valeur: ... }`). Ratio cout/benefice juge meilleur avec un seul discriminant aujourd'hui ; durcissement typologique reporte a l'apparition d'un second discriminant.
- Gates verts : typecheck strict OK, dep-cruiser OK (181 modules, 0 violation), tests 100/100 (domaine/infra/UI comparateur).
- Arbre de decision Pack APICIL fonctionnellement identique : memes entrees, memes verdicts, memes transitions ; seul le nom du canal change.
- Dette residuelle : points 1, 2, 3, 5, 6 de la revue a reprioritiser a la prochaine demande.

**Statut** : Fait

### Front comparateur aligne sur FEATURE.md

**Demande**

Implementer le front defini dans FEATURE.md pour `src/ui/comparateur/`, en resorbant les ecarts entre l'ecran existant et la specification.

**Reponse**

- Identifie 6 ecarts vs FEATURE.md et propose un decoupage valide en 3 lots (A, B, C) suivant le flux Contrats -> Tests -> Implementation -> Stryker.
- Lot A : extraction de `PosteView` dans `src/ui/comparateur/poste-view.tsx` (+ 9 tests), puce devant le libelle, regroupement des contraintes neutres dans un `<details>` `Conditions` ferme, alertes `!` toujours inline. Survivants Stryker tous categorie B.
- Lot B : indicateur d'etat inline dans le `<h2>` de colonne (`· recommandation` / `· base` / `· ajustee`), bouton reset toujours rendu avec `disabled` initial, header global responsive (`← Comparer` mobile vs `← Retour a ma recommandation` + `Comparer les offres` desktop). 2 tests ajoutes pour tuer les mutants autour du bouton `−`.
- Lot C : apres 3 iterations, abandon du `<dialog>` HTML natif (mutants masques par happy-dom + ARIA hidden) au profit d'un `<aside>` + classes CSS ; fusion finale du bandeau pills et du drawer en un seul container ancre `bottom-0`, avec `role="dialog"` sur la section interne pour garder les pills accessibles drawer ferme. Extraction de `src/ui/comparateur/panneau-curseurs.tsx` partage entre desktop (`hidden md:block`) et mobile (`md:hidden`).
- Bilan : 44/44 tests verts (35 ecran-comparateur + 9 poste-view), score Stryker ~65 % sur le scope comparateur, survivants restants tous categorie B.
- Memoire feedback ajoutee : `feedback_drawer_over_native_dialog.md` — privilegier `<aside>` + classes CSS aux `<dialog>` natifs pour les patterns sheet/drawer.

**Statut** : Fait

### Refonte du comparateur en layout apparie unifie

**Demande**

Rapprocher l'UI du comparateur des wireframes mobile de FEATURE.md : l'empilement vertical en `< md` rendait la comparaison garantie par garantie impossible sans scroll aller-retour.

**Reponse**

- Palier 1 (mobile uniquement, desktop intact) : sticky header a 2 cellules (APRIL primary | APICIL secondary, etat, Souscrire), corps en pleine largeur avec une section par famille, une ligne par poste (libelle ecrit une fois) et 2 cellules de valeurs cote a cote. Poste absent d'une gamme rendu en `—`.
- Palier 2 (extension desktop) : unification complete avec la mecanique mobile (pills + bottom sheet) appliquee partout, adaptations desktop (`max-w-6xl mx-auto`, `md:max-h-[calc(70vh-3.5rem)]`, plus d'aeration). Suppression de `ColonneView`, `GarantiesParFamille`, `poste-view.tsx`, `poste-view.test.tsx`. aria-labels renommes (suffixe "mobile" retire).
- Palier 3 (finition) : mention `· ajustee` retiree des pills du sticky bottom (etat lisible sur le H2 du sticky header). FEATURE.md mis a jour (ligne 525).
- Methode : flux Contrats -> Tests -> Implementation respecte (6 tests rouges avant implementation mobile, puis tests existants adaptes pour passer par les pills). Validation explicite a chaque etape (poste APRIL-only en `—`, jointure UI sans nouveau port domaine, abandon de l'exception desktop, retrait de `ajustee`).
- Livrable : 42/42 tests verts sur `ecran-comparateur.test.tsx`, TypeScript clean. Echec residuel dans `drawer-offre.test.tsx` pre-existant et hors perimetre.

**Statut** : Fait

### Simplification de la transition matching vers comparateur

**Demande**

Ameliorer la transition entre l'ecran de matching et le comparateur, jugee insatisfaisante. Apres deux propositions trop ambitieuses refusees (refonte layout en deux modes, puis View Transitions API), l'utilisateur a diagnostique lui-meme le probleme du bouton « Comparer les deux offres en detail » (largeur full-block, count hardcode, libelle sans valeur percue) et tranche : supprimer ce bouton et deplacer l'entree comparateur dans le footer du `DrawerOffre`, a cote de « Souscrire ».

**Reponse**

- `src/ui/matching/ecran-matching.tsx` : suppression du bouton plein bloc ; `onComparer` propage au `DrawerOffre`
- `src/ui/matching/drawer-offre.tsx` : nouveau prop optionnel `onComparer?(offreId)` ; bouton « Voir le detail poste par poste → » ajoute dans le footer en `btn-outline`, a gauche de *Souscrire*
- `src/ui/matching/ecran-matching.test.tsx` : remplacement des deux tests *comparateur* par 4 cas (entree cachee hors drawer, presente dans le drawer, `onComparer` appele avec l'id de l'offre cliquee, cas mono-offre)
- Tous les tests passent (44 matching + 4 app)
- Insight collaboration : l'utilisateur prefere diagnostiquer lui-meme les vrais points faibles ; quand l'assistant propose du gros (refonte, API avancee), il faut redescendre vers la modification minimale

**Statut** : Fait

### Mode lecture par defaut sur l'ecran comparateur

**Demande**

Faire evoluer l'UX de l'ecran comparateur pour qu'a l'ouverture une seule offre (la recommandee) soit affichee en lecture seule. Un bouton "Personnaliser" dans le sticky bottom drawer doit activer le mode 2 colonnes avec curseurs d'ajustement.

**Reponse**

- Plan valide avec l'utilisateur : etat UI local `mode: 'lecture' | 'comparaison'`, bascule one-way, CTA "Personnaliser et comparer", ajout de `VueLecture` et `DrawerLecture`, pas d'impact domaine.
- Tests rouges ecrits avant implementation : 14 nouveaux tests (10 mode lecture par defaut, 4 bascule lecture vers comparaison) + helper `rendreAvecSceneEnComparaison` pour ré-aiguiller les tests existants. Verification 50 failed / 5 passed avant code.
- Implementation dans `src/ui/comparateur/ecran-comparateur.tsx` : state `mode` initialise a `'lecture'`, switch entre `VueLecture` (1 colonne) / `VueApparie` et entre `DrawerLecture` (CTA pleine largeur) / `DrawerBottomCurseurs`. 56/56 tests verts sur le perimetre, 677/677 suite complete, typecheck clean.
- Mutation analysis via skill `test-mutation-writer` : 81 survivants Stryker analyses, 1 Categorie A (test ajoute pour `e.key === 'Escape'` afin qu'une touche autre qu'Echap ne ferme pas le drawer), 80 Categorie B justifies. Re-run Stryker confirme L250 tue.
- Documentation `FEATURE.md` mise a jour sur 3 zones : section Structure (deux modes, bascule one-way), section Pilotage des curseurs (bandeau bas distinct par mode), nouveau wireframe mobile mode lecture avant celui du mode comparaison.

Fichiers touches :
- `/Users/kerian.montes/project/poc/src/ui/comparateur/ecran-comparateur.tsx`
- `/Users/kerian.montes/project/poc/src/ui/comparateur/ecran-comparateur.test.tsx`
- `/Users/kerian.montes/project/poc/FEATURE.md`

**Statut** : Fait

### Chasse au code mort dans le projet

**Demande**

L'utilisateur a demande de chercher le code mort dans le projet POC, puis de distinguer le code mort d'un eventuel rate de feature.

**Reponse**

- Verifie que `noUnusedLocals` / `noUnusedParameters` sont actifs dans `tsconfig.app.json` : le code mort local est deja elimine par le compilateur.
- Ecrit un script ad-hoc `find-dead-exports.mjs` (collecte des exports par regex, grep d'usage hors fichier source) pour detecter les exports inutilises, sans installer d'outil tiers.
- Identifie 25 exports inutilises repartis en trois categories :
  - 5 types reellement morts : `ContexteChambre`, `ContexteMaternite`, `ContexteMedecinesDouces`, `ContexteOrthodontie`, `ContexteProtheseDentaire`.
  - 10 exports superflus utilises uniquement dans leur fichier d'origine (`mapperComposant`, `VerdictPackApicil`, `ContexteOptique`, `DependancesCatalogueComparateurStore`, `PartitionBesoins`, `UseMatching`, `MatchingContextValue`, `ProprietesMatchingProvider`, `ProfilContextValue`, `EtatComparaison`).
  - 10 types `Proprietes*` React exportes par reflexe mais utilises uniquement localement.
- Methode d'arbitrage code mort vs rate de feature : croisement (a) usage local, (b) FEATURE.md et consommateurs en prod, (c) historique git. Verifie notamment que `besoin.contexte` n'est lu que par `regle-evaluation-optique.ts` et que le commit 4437d7f documentait deja l'intention locale de `ContexteOptique`.
- Conclusion : aucun rate de feature detecte, uniquement des exports prematures et 5 types nominaux jamais consommes.
- Suppression des 5 types morts et de leur JSDoc, nettoyage de la reference dangling `(cf. ContexteMaternite)` dans `regle-maternite.ts`, retrait du mot-cle `export` sur les 20 autres symboles (visibilite reduite a module-private, sans modification de logique).
- Validation : `npx tsc -b` exit 0, `npx vitest run` 678 tests verts sur 59 fichiers, re-run du script de detection a 0 export mort restant.

**Statut** : Fait
