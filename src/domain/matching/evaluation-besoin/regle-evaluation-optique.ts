import type { BesoinExprime } from '../besoin-exprime';
import type { EvaluationBesoin } from './evaluation-besoin';
import type { Offre } from '../offre';
import {
  RegleEvaluationGenerique,
  rassemblerGaranties,
} from './regle-evaluation-generique';
import type { RegleEvaluation } from './regle-evaluation';

/**
 * Évaluation dédiée du besoin OPTIQUE — heuristique contexte-sensible.
 *
 * Seuils (baseline POC, à calibrer par le métier) :
 *  - Pour contexte 'complexes' (verres progressifs / forte correction),
 *    une garantie exprimée uniquement en "% BR" est insuffisante : la
 *    base de remboursement sur l'optique Classe B est dérisoire et le
 *    reste à charge est très élevé (cf. seeds). Il faut un forfait € ou
 *    un pourcentage > 100%. En l'absence d'un tel forfait → SUR/PARTIEL.
 *  - Pour contexte 'simples', toute garantie OPTIQUE suffit (baseline).
 */
export class RegleEvaluationOptique implements RegleEvaluation {
  readonly besoinId = 'OPTIQUE' as const;
  private readonly generique = new RegleEvaluationGenerique('OPTIQUE');

  evaluer(besoin: BesoinExprime, offre: Offre): EvaluationBesoin {
    const base = this.generique.evaluer(besoin, offre);
    if (base.etat === 'MAL_COUVERT') return base;
    if (besoin.contexte !== 'complexes') return base;

    const garanties = rassemblerGaranties(offre, 'OPTIQUE');
    const aForfaitOuPourcentageEleve = garanties.some(
      (g) => /forfait/i.test(g.unite) || /€/.test(g.montant) || /[2-9]\d{2,}\s*%/.test(g.montant),
    );
    if (aForfaitOuPourcentageEleve) return base;

    return {
      ...base,
      etat: 'PARTIELLEMENT_COUVERT',
    };
  }
}
