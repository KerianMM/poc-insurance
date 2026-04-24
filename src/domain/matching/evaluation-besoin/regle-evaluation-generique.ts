import type { BesoinId } from '../besoin';
import type { BesoinExprime } from '../besoin-exprime';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Garantie, Offre } from '../offre';
import type { RegleEvaluation } from './regle-evaluation';

/**
 * Règle d'évaluation générique — baseline appliquée à tout besoin sans
 * logique spécifique. Utilise trois signaux dans les Garantie :
 *  - présence / absence de garantie pour le besoin
 *  - contrainte de catégorie `delai` mentionnant une carence (déclencheur
 *    de veto si besoin eventuel)
 *
 * Les seuils fins (ADEQUAT vs SUR_COUVERT, parsing de montants) ne sont
 * pas calibrés dans ce baseline : ils relèvent d'évaluateurs dédiés
 * (cf. `RegleEvaluationOptique`, `RegleEvaluationProtheseDentaire`).
 *
 * Invariants :
 *  - Pas de garantie → MAL_COUVERT, veto ssi besoin eventuel
 *  - Garantie présente avec carence applicable ET besoin eventuel →
 *    PARTIELLEMENT_COUVERT + veto (l'offre ne répond pas au court terme)
 *  - Sinon → ADEQUAT, pas de veto
 */
export class RegleEvaluationGenerique implements RegleEvaluation {
  constructor(readonly besoinId: BesoinId) {}

  evaluer(besoin: BesoinExprime, offre: Offre): EvaluationBesoin {
    const garanties = rassemblerGaranties(offre, this.besoinId);

    if (garanties.length === 0) {
      return {
        besoinId: this.besoinId,
        etat: 'MAL_COUVERT',
        detail: 'Aucune garantie identifiée pour ce besoin',
        veto: besoin.eventuel,
      };
    }

    const detail = garanties
      .map((g) => (g.unite.length > 0 ? `${g.montant} (${g.unite})` : g.montant))
      .join(' + ');
    const carenceApplicable = garanties.every((g) =>
      (g.contraintes ?? []).some(
        (c) => c.categorie === 'delai' && /carence/i.test(c.libelle),
      ),
    );

    if (besoin.eventuel && carenceApplicable) {
      return {
        besoinId: this.besoinId,
        etat: 'PARTIELLEMENT_COUVERT',
        detail,
        veto: true,
      };
    }

    return {
      besoinId: this.besoinId,
      etat: 'ADEQUAT',
      detail,
      veto: false,
    };
  }
}

export function rassemblerGaranties(
  offre: Offre,
  besoinId: BesoinId,
): Garantie[] {
  return offre.composants.flatMap((c) => c.garanties.filter((g) => g.besoinId === besoinId));
}
