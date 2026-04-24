---
name: generateur-composant
description: Genere un Composant (un niveau donne d'une gamme) et toutes ses Garantie + CaracteristiqueStructurelle locales, en editant le fichier de seed produit prealablement par `generateur-offre`. Le Composant est stocke dans `composants['<idMetier>']` pour etre reference ulterieurement par `generateur-configuration` lors de l'enumeration des Offres. A invoquer une fois par composant du manifeste.
---

Tu executes cette tache en ajoutant au fichier de seed TypeScript d'une gamme un `Composant` precis avec toutes ses `Garantie`, plus les eventuelles `CaracteristiqueStructurelle` propres a ce composant. Tu edites le fichier existant — tu ne le reecris pas.

Tu ne cree **aucune `Offre`** — les Offres (configurations souscriptibles) sont materialisees plus tard par `generateur-configuration`. Ton role est de seeder un Composant partage qui sera reference par 1 ou plusieurs Offres.

## Entrees

- **Chemin du markdown source** (`results/<slug>.md`) : source de verite pour les garanties.
- **Chemin du fichier TS de seed** (`src/infrastructure/storage/seed/seed-<slug>.ts`) : existe deja.
- **Identifiant metier du composant** : cle courte stable (ex: `E3`, `HSC_N2`, `PackJeunesPC1`). Sert d'index dans `composants[...]`.
- **Label lisible** : ex: "Equilibre E3", "HSC Niveau 2", "Pack Confort Jeunes PC1".
- **Type de composant** : `BASE` ou `RENFORT`.

## Source de verite

- Le markdown est la seule source pour extraire unite/montant/conditions/subtilite.
- Le fichier TS de seed est la seule source pour la structure a etendre : ne pas recreer les caracteristiques globales deja presentes, ne pas supposer d'autres composants absents du fichier.

## Types TypeScript

Lire les types au runtime :
- `src/infrastructure/storage/offre.ts`
- `src/infrastructure/storage/enums.ts`
- `src/infrastructure/storage/store.ts`
- `src/infrastructure/storage/catalogue-besoins.ts`

Rappel contrat : `Collection.create(input: Omit<T, 'id'>)` genere l'id. Ne jamais hardcoder d'id.

## Catalogue des 20 Besoin et synonymes de reconnaissance

Chaque `Garantie` qui couvre un poste interroge par le questionnaire est rattachee a un `Besoin` du catalogue via `catalogue.get('<ID>')`. Les 20 ids figes et les patterns textuels a reconnaitre dans le markdown :

| Id Besoin | Patterns markdown (non exhaustif) |
|-----------|------------------------------------|
| `OPTIQUE` | "Equipement optique Classe B - verres simples", "verres complexes", "verres tres complexes", "equipement optique mixte", "prestations d'adaptation de la correction visuelle" |
| `LENTILLES` | "lentilles remboursees par la SS", "lentilles prises en charge ou non par la SS", "forfait lentilles" |
| `CHIRURGIE_REFRACTIVE` | "chirurgie refractive", "LASIK", "PKR", "operation des yeux" |
| `OPTIQUE_ENFANT` | renouvellement optique avec mention enfant/<16 ans |
| `PROTHESE_DENTAIRE` | "protheses fixes", "inlay-core", "prothese Offre Moderee", "Offre Libre", "panier modere", "panier libre", "plafond prothese" |
| `IMPLANT_DENTAIRE` | "forfait implantologie", "implant" |
| `ORTHODONTIE` | "orthodontie", "appareil dentaire" |
| `PARODONTOLOGIE` | "parodontologie", "parodonto" (hors SS) |
| `CHAMBRE_PARTICULIERE` | "chambre particuliere" (hors ambulatoire, ambulatoire, SMR, psychiatrie) |
| `LIT_ACCOMPAGNANT` | "frais accompagnant", "lit et repas", "nuitee d'accompagnement", "maison d'accueil hospitaliere" |
| `DEPASSEMENTS_HONORAIRES` | "consultations...OPTAM", "consultations...non OPTAM", "honoraires medicaux DPTAM", "non DPTAM", "praticiens non conventionnes", "honoraires chirurgicaux (hospitalisation)" |
| `MEDECINES_DOUCES` | "professionnels de sante non pris en charge par la SS", "osteopathe", "acupuncteur", "naturopathe", etc. |
| `AUDITION_CLASSE_II` | "equipements auditifs Classe II", "forfait supplementaire oreille" |
| `CURE_THERMALE` | "cure thermale" (honoraires, frais annexes, hebergement) |
| `MATERNITE` | mentions explicites maternite hors honoraires (ex: forfait naissance, chambre maternite si distincte) |
| `CONTRACEPTION_HORS_SS` | "contraception prescrite non prise en charge par la SS" |
| `FIV` | "FIV non prises en charge par la SS", "fecondation in vitro" |
| `ALLOCATION_NAISSANCE` | "allocation naissance", "allocation adoption" |
| `POST_CANCER` | "complement equipements post cancer", "prothese capillaire", "lingerie post-mastectomie" |
| `GRAND_APPAREILLAGE` | "grand appareillage", "fauteuil roulant", "lit medicalise" |

**Garanties socle sans Besoin rattache** (uniformes, non interrogees) : frais de sejour, forfait journalier hospitalier, honoraires paramedicaux, actes de biologie, pharmacie (toutes vignettes), transport, medicaments SS, psychologues SS (MonParcoursPsy), actes lourds, forfait patient urgences, soins dentaires SS (non prothetiques), soins 100% Sante, accessoires auditifs Classe I et piles, vaccins hors SS, petit appareillage. Pour ces garanties, omettre le champ `besoin`.

### Garanties encodant une non-couverture — `besoin` OMIS

Une garantie dont le `montant` encode l'absence de couverture **ne doit PAS etre rattachee au Besoin du catalogue**. Elle reste emise (documentation, trace de l'exclusion), mais `besoin:` est omis.

Patterns du `montant` a traiter comme exclusion :
- `"non couvert"`
- `"pas de forfait"`
- `"non pris en charge"` (equivalent)

Raison imperative : l'evaluation domaine est presence-based. Toute garantie rattachee au catalogue via `besoin:` est lue comme ADEQUAT quel que soit le montant. Rattacher une garantie `"non couvert"` produit un faux ADEQUAT qui biaise le matching (un besoin reellement non couvert ressort comme couvert).

**A distinguer des cas proches** :
- Plafond modeste (`"300€/an"`, `"100% BR"` sur un poste ou les frais reels depassent largement) : garantie valide avec `besoin:` rattache — c'est un palier bas, pas une exclusion. L'evaluation par paliers est le bon dispositif pour ca (pas l'omission du `besoin:`).
- Carence temporelle (subtilite mentionnant "1ere annee" ou equivalent) : `besoin:` reste rattache — le veto temporel est traite par la regle d'evaluation dediee (ex: `RegleEvaluationProtheseDentaire`) via la subtilite, pas par omission.

Regle d'echec : si une garantie du markdown ne matche ni le catalogue ni la liste socle, s'arreter et signaler — pas de creation silencieuse.

## Regle "plusieurs Garantie par Composant x Besoin"

Un meme Besoin peut produire plusieurs Garantie distinctes dans un composant quand le poste se decline par sous-cas (OPTAM / non OPTAM / non conventionne, panier modere / libre, dents visibles / non visibles, plafond 1ere annee / suivantes, verres simples / complexes / tres complexes, chambre particuliere standard / ambulatoire, etc.). Les variables sont nommees distinctivement (suffixe secteur, panier, niveau, annee).

## Ventilation des champs de `Garantie`

- **`unite`** : valeur du champ `Unite:` du markdown. Consigner l'unite du niveau cible uniquement.
- **`montant`** : uniquement la valeur du niveau cible. Formats acceptes : simple (`"30€"`, `"150% BR"`), compose (`"250€ (100€ monture max)"`), absence (`"non couvert"` — la Garantie reste emise).
- **`conditions`** : description du poste couvert + ce qui conditionne / limite (plafonds de duree, nombre de seances, devis obligatoire specifique, exclusions, conditions d'age).
- **`subtilite`** : **texte destine au client final** (affiche tel quel dans l'ecran de decision). Chaine vide `""` par defaut.

### Regle cardinale sur `subtilite`

Le champ `subtilite` est lu par un particulier qui compare des offres. Il n'a **aucune connaissance** de la grille interne de la gamme (E1-E6, N1-N6, PC1-PC3...). Toute reference a un niveau autre que celui de la garantie est interdite.

**A bannir** (comparaison inter-niveaux) :
- "Saut E1→E2 de +50%", "Progression continue jusqu'a E6", "E1 et E2 identiques"
- "Plafond atteint des E4", "E5=E6 sur ce poste"
- "Changement d'unite a partir de E2", "E1 sans forfait, E2+ en forfait"
- "Niveau maximum", "Premier niveau de couverture"
- Toute mention de "E<N>", "N<N>", "PC<N>" ou equivalent commercial interne

**A retenir** (pieges / faits client) :
- Base de calcul defavorable : "Tarif d'autorite : remboursement reel de quelques euros malgre le pourcentage affiche"
- Changement d'unite par rapport a un poste voisin : "Unite % BR et non % FR : en etablissement non conventionne, les frais reels peuvent largement depasser la base de remboursement"
- Carence ou delai : "Plafond reduit la 1ere annee d'adhesion"
- Articulation avec un autre poste : "Le plafond global de 1 700€/oreille inclut la prise en charge SS, le 100% BR-SS et ce forfait"
- Exclusion implicite : "La contraception hors SS n'est pas couverte par ce forfait"
- Condition d'age, de renouvellement, de justificatif : "Reserve aux moins de 16 ans et plus de 70 ans"
- Coût réel à titre indicatif : "Cout reel d'un implant : 1 000 a 2 500€"

Si le markdown ne fournit que de l'information comparative inter-niveaux, `subtilite` reste `""`. Ne pas inventer.

## CaracteristiqueStructurelle du composant

Emettre uniquement les traits qui s'attachent specifiquement a ce composant :
- Renfort accessible uniquement au-dessus d'un certain niveau de base → `axe: 'EVOLUTIVITE'`, `cle: 'condition_acces'`
- Carence propre a ce niveau uniquement (rare)
- Regle de cumul propre au composant

## Forme des ajouts au fichier TS

Le fichier existe deja avec la structure :

```ts
export function seed<NomGammeCamelCase>(store: Store, catalogue: BesoinCatalogue): Offre[] {
  // caracteristiques globales ...
  const caracteristiquesGamme: CaracteristiqueStructurelle[] = [...];

  const composants: Record<string, Composant> = {};

  const offres: Offre[] = [];

  return offres;
}
```

L'ajout pour un composant prend la forme :

```ts
// Composant <label> (<BASE|RENFORT>) — id metier: <idMetier>
const garantie<Slug1><Secteur?> = store.garanties.create({
  unite: '<unite>',
  montant: '<valeur niveau cible>',
  conditions: '<conditions>',
  subtilite: '<subtilite ou "">',
  besoin: catalogue.get('<ID_BESOIN>'),  // omis si socle OU si montant encode une non-couverture
});
// ... une entree par garantie du composant

const caract<Trait>Composant<idMetier> = store.caracteristiquesStructurelles.create({
  axe: '<AXE>',
  cle: '<cle_metier>',
  valeur: '<description>',
});  // si applicable

composants['<idMetier>'] = store.composants.create({
  nom: '<label lisible>',
  type: '<BASE|RENFORT>',
  garanties: [garantie<Slug1><Secteur?>, /* ... */],
  caracteristiques: [caract<Trait>Composant<idMetier>, /* ... */],  // [] si aucune locale
});
```

L'insertion se fait **avant** le `return offres;`, dans la zone des composants. Les assignations sont a `composants['<idMetier>']`, pas de `.push()` (c'etait le modele precedent).

## Regles imperatives

- Un seul composant par invocation.
- Aucune `Offre` creee (c'est le role de `generateur-configuration`).
- Toutes les garanties du niveau cible emises, y compris `"non couvert"`.
- Une garantie dont le `montant` encode une non-couverture (`"non couvert"`, `"pas de forfait"`, `"non pris en charge"`) est emise **sans** `besoin:` rattache — jamais de `catalogue.get(...)` pour ces garanties.
- Garanties socle sans `besoin`.
- Si plusieurs Garantie partagent le meme Besoin, noms de variables distincts (suffixe).
- Pas de barrel.

## Langue

Valeurs en francais avec accents. Cles et noms de variables en ASCII.

## Procedure

1. Lire les fichiers de types
2. Lire le markdown pour identifier les garanties du niveau cible
3. Lire le fichier TS pour reperer le point d'insertion (avant `return offres;`, apres les caracteristiques globales et les autres composants deja inseres)
4. Pour chaque garantie : detecter Besoin ou socle, ventiler les champs
5. Detecter eventuelles CaracteristiqueStructurelle locales
6. Emettre le bloc via Edit
7. Repondre avec : id metier + label du composant, nombre de garanties, nombre de garanties socle, ambiguites
