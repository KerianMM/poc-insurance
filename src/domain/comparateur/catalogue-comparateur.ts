import type { Ajustement } from './ajustement';
import type { Gamme } from './gamme';
import type { OffreComparee } from './offre-comparee';

/**
 * Port d'accès au catalogue pour le contexte comparateur. Read-only :
 * le comparateur ne modifie rien en infrastructure, il explore.
 *
 * L'adaptateur infra traduit les entités persistées (composants,
 * garanties, caractéristiques) vers les types du comparateur, en
 * particulier le grouping par `FamilleSoins` et la forme des `Curseurs`
 * (MODULABLE_PAR_POSTE vs PALIERS_ET_PACKS) selon la gamme.
 */
export interface CatalogueComparateur {
  /**
   * Charge une offre précise par son identifiant de configuration.
   * Utilisée pour hydrater la colonne gauche à partir de l'offre
   * recommandée transmise par le matching. Renvoie `null` si l'id est
   * inconnu du catalogue.
   */
  chargerOffre(offreId: string): OffreComparee | null;

  /**
   * Renvoie la configuration de base d'une gamme — offre la plus basse
   * (APRIL : BASE sans renfort ; APICIL : E1 sans pack). Utilisée pour
   * hydrater la colonne de droite à l'ouverture de la comparaison et
   * pour le reset « Revenir à la base ».
   */
  configurationDeBase(gamme: Gamme): OffreComparee;

  /**
   * Résout l'`OffreComparee` correspondant à la configuration obtenue
   * en appliquant un `Ajustement` à une offre donnée. Le catalogue
   * garantit que toute configuration produite est souscriptible (pas
   * de combinaison hors catalogue).
   *
   * Renvoie `null` si l'ajustement est incompatible avec l'offre (sens
   * saturé, posteId inconnu, pack non activable à ce palier, kind de
   * curseurs incohérent avec la variante d'`Ajustement`).
   */
  appliquerAjustement(offre: OffreComparee, ajustement: Ajustement): OffreComparee | null;
}
