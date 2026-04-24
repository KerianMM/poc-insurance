import type { BesoinId } from '../../domain/matching/besoin';
import type {
  Composant as ComposantDomain,
  Garantie as GarantieDomain,
  Offre as OffreDomain,
} from '../../domain/matching/offre';
import type { BesoinCatalogue, CleBesoin } from '../storage/catalogue-besoins';
import type {
  Composant as ComposantInfra,
  Garantie as GarantieInfra,
  Offre as OffreInfra,
} from '../storage/offre';

/**
 * Mapping exhaustif CleBesoin → BesoinId du contexte Matching.
 * `FIV` est présent au catalogue pour rattacher des Garantie (valorisé
 * comme plus à la présentation) mais n'est pas un BesoinId exprimable
 * par le matching — mappé à `undefined`.
 */
const CLE_BESOIN_VERS_BESOIN_ID: Record<CleBesoin, BesoinId | undefined> = {
  OPTIQUE: 'OPTIQUE',
  LENTILLES: 'LENTILLES',
  CHIRURGIE_REFRACTIVE: 'CHIRURGIE_REFRACTIVE',
  OPTIQUE_ENFANT: 'OPTIQUE_ENFANT',
  PROTHESE_DENTAIRE: 'PROTHESE_DENTAIRE',
  IMPLANT_DENTAIRE: 'IMPLANT_DENTAIRE',
  ORTHODONTIE: 'ORTHODONTIE',
  PARODONTOLOGIE: 'PARODONTOLOGIE',
  CHAMBRE_PARTICULIERE: 'CHAMBRE_PARTICULIERE',
  LIT_ACCOMPAGNANT: 'LIT_ACCOMPAGNANT',
  DEPASSEMENTS_HONORAIRES: 'DEPASSEMENTS_HONORAIRES',
  MEDECINES_DOUCES: 'MEDECINES_DOUCES',
  AUDITION_CLASSE_II: 'AUDITION_CLASSE_II',
  CURE_THERMALE: 'CURE_THERMALE',
  MATERNITE: 'MATERNITE',
  CONTRACEPTION_HORS_SS: 'CONTRACEPTION_HORS_SS',
  FIV: undefined,
  ALLOCATION_NAISSANCE: 'ALLOCATION_NAISSANCE',
  POST_CANCER: 'POST_CANCER',
  GRAND_APPAREILLAGE: 'GRAND_APPAREILLAGE',
};

/**
 * Reverse-lookup Besoin (infrastructure) → CleBesoin via le catalogue.
 * Comparaison par référence d'objet : le catalogue expose des instances
 * stables partagées par toutes les Garantie seedées.
 */
function cleBesoinDe(
  besoin: GarantieInfra['besoin'],
  catalogue: BesoinCatalogue,
): CleBesoin | undefined {
  if (besoin === undefined) return undefined;
  for (const [cle, b] of catalogue) {
    if (b === besoin) return cle;
  }
  return undefined;
}

export function mapperGarantie(
  garantie: GarantieInfra,
  catalogue: BesoinCatalogue,
): GarantieDomain {
  const cle = cleBesoinDe(garantie.besoin, catalogue);
  const besoinId = cle !== undefined ? CLE_BESOIN_VERS_BESOIN_ID[cle] : undefined;
  return {
    unite: garantie.unite,
    montant: garantie.montant,
    perimetre: garantie.perimetre,
    contraintes: garantie.contraintes,
    besoinId,
  };
}

export function mapperComposant(
  composant: ComposantInfra,
  catalogue: BesoinCatalogue,
): ComposantDomain {
  return {
    nom: composant.nom,
    type: composant.type,
    garanties: composant.garanties.map((g) => mapperGarantie(g, catalogue)),
  };
}

const ANGLES_VIDES = {
  IMMEDIATETE: '',
  LISIBILITE: '',
  EVOLUTIVITE: '',
} as const;

export function mapperOffre(
  offre: OffreInfra,
  catalogue: BesoinCatalogue,
): OffreDomain {
  const caracteristiques = [
    ...offre.caracteristiques.map(({ axe, cle, valeur }) => ({ axe, cle, valeur })),
    ...offre.composants.flatMap((c) =>
      c.caracteristiques.map(({ axe, cle, valeur }) => ({ axe, cle, valeur })),
    ),
  ];
  return {
    id: offre.id,
    nom: offre.nom,
    assureur: offre.assureur,
    composants: offre.composants.map((c) => mapperComposant(c, catalogue)),
    caracteristiques,
    anglesParAxe: offre.anglesParAxe ?? ANGLES_VIDES,
  };
}
