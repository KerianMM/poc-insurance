import type { BesoinExprime } from '../besoin-exprime';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Offre } from '../offre';
import {
  RegleEvaluationGenerique,
  rassemblerGaranties,
} from './regle-evaluation-generique';
import type { RegleEvaluation } from './regle-evaluation';

/**
 * Évaluation dédiée du besoin PROTHESE_DENTAIRE.
 *
 * Spécificité : quand le besoin est eventuel (DENTAIRE.1_OUI = dans les 12
 * prochains mois), une carence 1ère année rend l'offre structurellement
 * inadaptée → PARTIELLEMENT_COUVERT + veto. Le baseline générique capte
 * déjà ce cas quand TOUTES les garanties mentionnent "carence" ; cette
 * règle renforce en considérant aussi le plafond bas 1ère année si
 * présent dans une contrainte de catégorie `delai`.
 */
export class RegleEvaluationProtheseDentaire implements RegleEvaluation {
  readonly besoinId = 'PROTHESE_DENTAIRE' as const;
  private readonly generique = new RegleEvaluationGenerique('PROTHESE_DENTAIRE');

  evaluer(besoin: BesoinExprime, offre: Offre): EvaluationBesoin {
    const base = this.generique.evaluer(besoin, offre);
    if (!besoin.eventuel) return base;
    if (base.etat === 'MAL_COUVERT') return base;

    const garanties = rassemblerGaranties(offre, 'PROTHESE_DENTAIRE');
    const plafondReduit1ereAnnee = garanties.some((g) =>
      (g.contraintes ?? []).some(
        (c) =>
          c.categorie === 'delai' &&
          /(1ère\s*année|première\s*année|1re\s*année)/i.test(c.libelle),
      ),
    );
    if (plafondReduit1ereAnnee) {
      return {
        ...base,
        etat: 'PARTIELLEMENT_COUVERT',
        veto: true,
      };
    }
    return base;
  }
}
