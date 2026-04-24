import type { FamilleSoins } from '../../domain/comparateur/famille-soins.ts';
import type {
  GarantieComparee,
  PosteGarantie,
} from '../../domain/comparateur/garantie.ts';
import type { FamilleAffichageComparateur } from '../storage/famille-affichage-comparateur.ts';
import type { Garantie, Offre } from '../storage/offre.ts';

/**
 * Projection d'une `Offre` storage vers la liste des `PosteGarantie`
 * affichables dans le comparateur.
 *
 * Grouping : un `PosteGarantie` est produit par tuple (famille, besoin).
 * Quand un même `Besoin` voit ses `Garantie` réparties sur plusieurs
 * familles d'affichage (via override `familleAffichageComparateur`),
 * plusieurs `PosteGarantie` portant le même `libelle` sont émis — un par
 * famille. Les garanties sans Besoin d'une même famille sont regroupées
 * dans un poste unique.
 *
 * Priorité de la famille :
 *  1. `Garantie.familleAffichageComparateur` si présent.
 *  2. Sinon, mapping de `Besoin.categorie` → `FamilleSoins`.
 *  3. Sinon (ni familleAffichageComparateur, ni besoin) : `SOCLE`.
 */
export function projeterPostes(offre: Offre): readonly PosteGarantie[] {
  const parCle = new Map<
    string,
    { id: string; libelle: string; famille: FamilleSoins; garanties: GarantieComparee[] }
  >();

  for (const composant of offre.composants) {
    for (const garantie of composant.garanties) {
      const famille = resoudreFamille(garantie);
      const cle = `${famille}::${garantie.besoin?.id ?? '__socle__'}`;
      const gProj: GarantieComparee = {
        libelle: garantie.besoin?.nom ?? composant.nom,
        unite: garantie.unite,
        montant: garantie.montant,
        perimetre: garantie.perimetre,
        contraintes: garantie.contraintes.map((c) => ({
          categorie: c.categorie,
          libelle: c.libelle,
        })),
      };
      let bucket = parCle.get(cle);
      if (bucket === undefined) {
        bucket = {
          id: garantie.besoin?.id ?? famille,
          libelle: garantie.besoin?.nom ?? libelleSoclePourFamille(famille),
          famille,
          garanties: [],
        };
        parCle.set(cle, bucket);
      }
      bucket.garanties.push(gProj);
    }
  }

  return Array.from(parCle.values()).map((b) => ({
    id: b.id,
    libelle: b.libelle,
    famille: b.famille,
    garanties: b.garanties,
  }));
}

/**
 * Traduit une valeur de `Garantie.familleAffichageComparateur` (enum
 * storage) vers la `FamilleSoins` domaine. Switch exhaustif : toute
 * valeur manquante ici doit être un échec à la compilation.
 */
export function traduireFamilleAffichage(
  v: FamilleAffichageComparateur,
): FamilleSoins {
  switch (v) {
    case 'DENTAIRE':
      return 'DENTAIRE';
    case 'OPTIQUE':
      return 'OPTIQUE';
    case 'HOSPITALISATION':
      return 'HOSPITALISATION';
    case 'SOINS_COURANTS':
      return 'SOINS_COURANTS';
    case 'MEDECINES_DOUCES':
      return 'MEDECINES_DOUCES';
    case 'AUDITION':
      return 'AUDITION';
    case 'SITUATIONS_PARTICULIERES':
      return 'SITUATIONS_PARTICULIERES';
    case 'EQUIPEMENTS_MEDICAUX':
      return 'EQUIPEMENTS_MEDICAUX';
    case 'SOCLE':
      return 'SOCLE';
  }
}

function resoudreFamille(garantie: Garantie): FamilleSoins {
  if (garantie.familleAffichageComparateur !== undefined) {
    return traduireFamilleAffichage(garantie.familleAffichageComparateur);
  }
  return mapperCategorieBesoin(garantie.besoin?.categorie);
}

function mapperCategorieBesoin(categorie: string | undefined): FamilleSoins {
  switch (categorie) {
    case 'Dentaire':
      return 'DENTAIRE';
    case 'Optique':
      return 'OPTIQUE';
    case 'Hospitalisation':
      return 'HOSPITALISATION';
    case 'Médecine courante':
      return 'SOINS_COURANTS';
    case 'Bien-être':
      return 'MEDECINES_DOUCES';
    case 'Audition':
      return 'AUDITION';
    case 'Appareillage':
      return 'EQUIPEMENTS_MEDICAUX';
    case 'Cure':
    case 'Parentalité':
    case 'Situation':
      return 'SITUATIONS_PARTICULIERES';
    default:
      return 'SOCLE';
  }
}

const LIBELLE_SOCLE_PAR_FAMILLE: Readonly<Record<FamilleSoins, string>> = {
  DENTAIRE: 'Dentaire',
  OPTIQUE: 'Optique',
  HOSPITALISATION: 'Hospitalisation',
  SOINS_COURANTS: 'Soins courants',
  MEDECINES_DOUCES: 'Médecines douces',
  AUDITION: 'Audition',
  EQUIPEMENTS_MEDICAUX: 'Équipements médicaux',
  SITUATIONS_PARTICULIERES: 'Situations particulières',
  SOCLE: 'Socle du contrat',
};

function libelleSoclePourFamille(famille: FamilleSoins): string {
  return LIBELLE_SOCLE_PAR_FAMILLE[famille];
}
