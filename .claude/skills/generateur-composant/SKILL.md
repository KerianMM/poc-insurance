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

- Le markdown est la seule source pour extraire unite/montant/perimetre/contraintes.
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

Une `Garantie` porte :

- **`unite`** : valeur du champ `Unite:` du markdown. Consigner l'unite du niveau cible uniquement.
- **`montant`** : uniquement la valeur du niveau cible. Formats acceptes : simple (`"30€"`, `"150% BR"`), compose (`"250€ (100€ monture max)"`), absence (`"non couvert"` — la Garantie reste emise).
- **`perimetre`** : description **neutre** du perimetre de la garantie (type d'acte, regime praticien, classe d'equipement). Chaine vide `""` admise pour une garantie sans perimetre distinctif. **Ne porte aucun jugement** ni plafond ni delai — ces elements vont dans `contraintes`.
- **`contraintes`** : liste typee des contraintes (plafond, delai, formalite, eligibilite, alerte). Tableau vide `[]` admis si le markdown ne mentionne rien.

### Ventilation `perimetre` vs `contraintes`

Le markdown source fournit principalement :
- un libelle de poste + un champ `Conditions:`
- eventuellement un bloc ⚠️ d'alerte

Mapping :

| Info markdown | Champ cible |
|---------------|-------------|
| Type d'acte couvert (consultation, hospi, prothese fixe…) | `perimetre` |
| Regime du praticien (OPTAM / non OPTAM / non conventionne / DPTAM) | `perimetre` |
| Classe d'equipement (100% Sante A/B, Classe I/II) | `perimetre` |
| Pieces ou documents requis | `contraintes` categorie `formalite` |
| Plafond chiffre (montant/duree/frequence) | `contraintes` categorie `plafond` |
| Carence, delai avant activation, bonus fidelite, renouvellement | `contraintes` categorie `delai` |
| Devis obligatoire (avec ou sans seuil) | `contraintes` categorie `formalite` |
| Restriction d'age, liste fermee, dispositif MonParcoursPsy, praticiens eligibles | `contraintes` categorie `eligibilite` |
| Bloc ⚠️ ou alerte sur base de calcul defavorable / cout reel >> montant | `contraintes` categorie `alerte` |

### Les 5 categories de `Contrainte`

- `plafond` : limite chiffree. Libelles types : `"1 500 € par an"`, `"15 jours par séjour"`, `"5 séances par an"`.
- `delai` : temporalite. Libelles types : `"Carence de 6 mois"`, `"Plafond réduit à 700 € la 1ère année"`, `"Bonus fidélité : 150 % BR après 2 ans"`, `"Renouvellement tous les 2 ans"`.
- `formalite` : acte administratif. Libelles types : `"Devis préalable obligatoire au-delà de 1 000 €"`, `"Facture détaillant les numéros de dents requise"`.
- `eligibilite` : restriction d'acces. Libelles types : `"Réservé aux enfants de moins de 16 ans"`, `"Dispositif MonParcoursPsy : 8 séances par an maximum"`, `"Liste fermée d'établissements (maisons d'accueil hospitalières)"`.
- `alerte` : alerte pedagogique sur un reste a charge probable ou une base de calcul defavorable. Libelles types : `"Coût réel d'une chambre particulière : 50 à 200 €/jour — reste à charge probable"`, `"Tarif d'autorité : remboursement réel de quelques euros malgré le pourcentage affiché"`, `"Une aide auditive Classe II coûte 1 500 à 2 000 € par oreille — reste à charge élevé"`.

### Regle cardinale sur `contraintes`

Les `libelle` de `contraintes` sont lus par un particulier qui compare des offres. Il n'a **aucune connaissance** de la grille interne de la gamme (E1-E6, N1-N6, PC1-PC3...). Toute reference a un niveau autre que celui de la garantie est interdite.

**A bannir** (comparaison inter-niveaux) :
- "Saut E1→E2 de +50%", "Progression continue jusqu'a E6", "E1 et E2 identiques"
- "Plafond atteint des E4", "E5=E6 sur ce poste"
- "Changement d'unite a partir de E2", "E1 sans forfait, E2+ en forfait"
- "Niveau maximum", "Premier niveau de couverture"
- Toute mention de "E<N>", "N<N>", "PC<N>" ou equivalent commercial interne

Si le markdown ne fournit que de l'information comparative inter-niveaux, `contraintes` reste `[]`. Ne pas inventer.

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
  perimetre: '<description neutre du perimetre ou "">',
  contraintes: [
    { categorie: 'plafond', libelle: '<libelle affichable>' },
    { categorie: 'delai', libelle: '<libelle affichable>' },
    // ... autant d'entrees que de contraintes detectees (ou tableau vide)
  ],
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

`perimetre` et `contraintes` sont requis cotee storage. Passer `perimetre: ''` et `contraintes: []` si le markdown ne fournit rien de distinctif.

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

1. Lire les fichiers de types (y compris `offre.ts` : types `Contrainte` et `CategorieContrainte`)
2. Lire le markdown pour identifier les garanties du niveau cible
3. Lire le fichier TS pour reperer le point d'insertion (avant `return offres;`, apres les caracteristiques globales et les autres composants deja inseres)
4. Pour chaque garantie :
   - detecter Besoin ou socle
   - extraire le `perimetre` (description neutre)
   - ventiler les elements du markdown entre les 5 categories de `contraintes`
   - remplir `conditions` (miroir libre) et `subtilite` (texte agrege) pour la compatibilite en transition
5. Detecter eventuelles CaracteristiqueStructurelle locales
6. Emettre le bloc via Edit
7. Repondre avec : id metier + label du composant, nombre de garanties, nombre de garanties socle, nombre total de contraintes emises par categorie, ambiguites
