import type { BesoinId } from '../besoin';
import type { BesoinExprime } from '../besoin-exprime';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Garantie, Offre } from '../offre';
import type { RegleEvaluation } from './regle-evaluation';

/**
 * Règle d'évaluation générique — baseline appliquée à tout besoin sans
 * logique spécifique. Utilise trois signaux dans les Garantie :
 *  - présence / absence de garantie pour le besoin
 *  - `carence` dans la subtilité (déclencheur de veto si besoin eventuel)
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
        subtilite: '',
        veto: besoin.eventuel,
      };
    }

    const detail = garanties
      .map((g) => (g.unite.length > 0 ? `${g.montant} (${g.unite})` : g.montant))
      .join(' + ');
    const subtilite = garanties.map((g) => g.subtilite).find((s) => s.length > 0) ?? '';
    const carenceApplicable = garanties.every((g) => /carence/i.test(g.subtilite));

    if (besoin.eventuel && carenceApplicable) {
      return {
        besoinId: this.besoinId,
        etat: 'PARTIELLEMENT_COUVERT',
        detail,
        subtilite,
        veto: true,
      };
    }

    return {
      besoinId: this.besoinId,
      etat: 'ADEQUAT',
      detail,
      subtilite,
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
