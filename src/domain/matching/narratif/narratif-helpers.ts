import { ORDRE_AXES, type AxePreference } from '../axe-preference';
import type { EtatCouverture } from '../etat-couverture';
import type { EvaluationBesoin } from '../evaluation-besoin/evaluation-besoin';
import type { Friction } from '../friction';
import type { Offre } from '../offre';
import type { Ponderations } from '../ponderations';

export const CLE_PONDERATION: Record<AxePreference, keyof Ponderations> = {
  IMMEDIATETE: 'immediatete',
  LISIBILITE: 'lisibilite',
  EVOLUTIVITE: 'evolutivite',
};

/**
 * Score qualitatif d'un état de couverture : plus c'est haut, plus c'est
 * bon. Utilisé pour comparer deux évaluations sur le même besoin
 * (pointsForts = quelle offre est la meilleure).
 */
export const QUALITE_ETAT: Record<EtatCouverture, number> = {
  ADEQUAT: 3,
  SUR_COUVERT: 2,
  PARTIELLEMENT_COUVERT: 1,
  MAL_COUVERT: 0,
};

/**
 * Sévérité d'une friction : plus c'est haut, pire c'est. Classement
 * MAL > SUR > PARTIEL > ADEQUAT (ADEQUAT = 0 = pas de friction).
 * Version standard (sans considération de veto). La règle ATYPIQUE
 * étend ce classement pour intégrer les vetos (voir son impl).
 */
export const SEVERITE_FRICTION: Record<EtatCouverture, number> = {
  MAL_COUVERT: 3,
  SUR_COUVERT: 2,
  PARTIELLEMENT_COUVERT: 1,
  ADEQUAT: 0,
};

/**
 * Ordre des axes par pondération décroissante. Les axes ex-æquo de points
 * sont départagés par ORDRE_AXES (IMMEDIATETE > LISIBILITE > EVOLUTIVITE).
 */
export function axesTriesParPonderations(
  ponderations: Ponderations,
): readonly AxePreference[] {
  return [...ORDRE_AXES].sort((a, b) => {
    const diff = ponderations[CLE_PONDERATION[b]] - ponderations[CLE_PONDERATION[a]];
    if (diff !== 0) return diff;
    return ORDRE_AXES.indexOf(a) - ORDRE_AXES.indexOf(b);
  });
}

/**
 * Projette une évaluation en Friction structurée (matériau narratif
 * exposé à l'UI).
 */
export function toFriction(ev: EvaluationBesoin): Friction {
  return {
    besoinId: ev.besoinId,
    etat: ev.etat,
    subtilite: ev.subtilite,
    detail: ev.detail,
    veto: ev.veto,
  };
}

/**
 * Axe sur lequel l'offre porte le plus de CaracteristiqueStructurelle.
 * Retourne null si l'offre n'a aucune caractéristique. En cas d'ex-æquo
 * de nombre, ORDRE_AXES départage (IMMEDIATETE > LISIBILITE > EVOLUTIVITE).
 */
export function axeDominantOffre(offre: Offre): AxePreference | null {
  const compte: Record<AxePreference, number> = {
    IMMEDIATETE: 0,
    LISIBILITE: 0,
    EVOLUTIVITE: 0,
  };
  for (const c of offre.caracteristiques) compte[c.axe]++;
  let max = 0;
  let dominant: AxePreference | null = null;
  for (const axe of ORDRE_AXES) {
    if (compte[axe] > max) {
      max = compte[axe];
      dominant = axe;
    }
  }
  return dominant;
}
