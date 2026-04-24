import type { Profil } from '../storage/profil.ts';

/**
 * Arbre de décision Pack APICIL (voir FEATURE.md — Comparateur).
 * Consulté uniquement lors d'un ajustement ambigu sur la gamme APICIL
 * (MEDECINES_DOUCES+ depuis un état sans pack). Priorité ordonnée :
 *
 *   1. PROJET_ENFANT_OUI          → Jeunes (override absolu)
 *   2. SITUATION_GROSSESSE        → Jeunes
 *   3. CURE_THERMALE_OUI          → Seniors
 *   4. AGE_65_PLUS                → Seniors
 *   5. AGE_50_65                  → Seniors
 *   6. AGE_30_50 ou AGE_MOINS_30  → Jeunes
 *   7. Aucun signal exploitable   → Jeunes (défaut)
 *
 * `ENFANT_MINEUR_OUI` et `FOYER` ne sont pas des signaux de cet arbre.
 */
export type VerdictPackApicil = 'JEUNES' | 'SENIORS';

export function choisirPackApicil(profil: Profil | null): VerdictPackApicil {
  if (profil === null) return 'JEUNES';

  const valeurs = new Set(
    profil.reponses.flatMap((r) => r.valeurs),
  );

  if (valeurs.has('PROJET_ENFANT_OUI')) return 'JEUNES';
  if (valeurs.has('SITUATION_GROSSESSE')) return 'JEUNES';
  if (valeurs.has('CURE_THERMALE_OUI')) return 'SENIORS';
  if (valeurs.has('AGE_65_PLUS')) return 'SENIORS';
  if (valeurs.has('AGE_50_65')) return 'SENIORS';
  if (valeurs.has('AGE_30_50') || valeurs.has('AGE_MOINS_30')) return 'JEUNES';
  return 'JEUNES';
}
