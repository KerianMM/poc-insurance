import type { Contrainte } from './contrainte';
import type { FamilleSoins } from './famille-soins';

/**
 * Garantie telle que vue par le comparateur — valeur chiffrée + périmètre
 * + contraintes directement affichables. Pas d'identifiant : la garantie
 * n'est pas une entité ici, seulement un fait projeté.
 *
 * Plusieurs `GarantieComparee` peuvent coexister au sein d'un même
 * `PosteGarantie` quand le poste se décline par sous-cas (OPTAM /
 * non OPTAM, 1ère année / suivantes…).
 */
export interface GarantieComparee {
  readonly libelle: string;
  readonly unite: string;
  readonly montant: string;
  /** Chaîne vide admise pour une garantie sans périmètre distinctif. */
  readonly perimetre: string;
  /** Tableau vide si la garantie n'a aucune contrainte. */
  readonly contraintes: readonly Contrainte[];
}

/**
 * Bloc de garanties affiché sous un même libellé (« Prothèses »,
 * « Orthodontie »…) à l'intérieur d'une `FamilleSoins`. L'identifiant
 * est stable entre les deux colonnes : il permet à l'UI d'aligner
 * visuellement les blocs homologues.
 *
 * Invariant : `garanties` non vide — un poste sans garantie n'est pas
 * projeté.
 */
export interface PosteGarantie {
  readonly id: string;
  readonly libelle: string;
  readonly famille: FamilleSoins;
  readonly garanties: readonly GarantieComparee[];
}
