import { describe, expect, it } from 'vitest';
import type { BesoinId } from './besoin';
import type { CaracteristiqueStructurelle } from './caracteristique-structurelle';
import type { EtatCouverture } from './etat-couverture';
import type { EvaluationBesoin } from './evaluation-besoin/evaluation-besoin';
import type { Offre } from './offre';
import { CompteurScoreOffre } from './compteur-score-offre';

function offre(
  caracteristiques: readonly CaracteristiqueStructurelle[] = [],
): Offre {
  return { id: 't', nom: 't', assureur: 't', composants: [], caracteristiques, anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' } };
}

function evaluation(
  besoinId: BesoinId,
  etat: EtatCouverture,
  veto: boolean = false,
): EvaluationBesoin {
  return { besoinId, etat, detail: '', subtilite: '', veto };
}

describe('CompteurScoreOffre.scorer', () => {
  const service = new CompteurScoreOffre();

  it('offre vide + aucune évaluation → scoreBesoin 0, couvertureParAxe zéro, pas de veto', () => {
    expect(service.scorer([], offre())).toEqual({
      offre: offre(),
      scoreBesoin: 0,
      scoreBesoinMax: 0,
      couvertureParAxe: { IMMEDIATETE: 0, LISIBILITE: 0, EVOLUTIVITE: 0 },
      nbSurCouvert: 0,
      nbPartiellement: 0,
      nbMalCouvertNonVeto: 0,
      veto: false,
      motifVeto: [],
    });
  });

  it('barème : ADEQUAT=3, SUR_COUVERT=2, PARTIELLEMENT_COUVERT=1, MAL_COUVERT=0', () => {
    const s = service.scorer(
      [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('LENTILLES', 'SUR_COUVERT'),
        evaluation('IMPLANT_DENTAIRE', 'PARTIELLEMENT_COUVERT'),
        evaluation('ORTHODONTIE', 'MAL_COUVERT'),
      ],
      offre(),
    );
    expect(s.scoreBesoin).toBe(3 + 2 + 1 + 0);
    expect(s.scoreBesoinMax).toBe(4 * 3);
  });

  it('exclut les évaluations veto du scoreBesoin et du scoreBesoinMax', () => {
    const s = service.scorer(
      [
        evaluation('OPTIQUE', 'ADEQUAT'),
        evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
      ],
      offre(),
    );
    expect(s.scoreBesoin).toBe(3);
    expect(s.scoreBesoinMax).toBe(3);
  });

  it('motifVeto liste tous les besoins en veto, veto=true ssi la liste est non vide', () => {
    const s = service.scorer(
      [
        evaluation('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true),
        evaluation('MATERNITE', 'MAL_COUVERT', true),
        evaluation('OPTIQUE', 'ADEQUAT'),
      ],
      offre(),
    );
    expect(s.veto).toBe(true);
    expect(s.motifVeto).toEqual(['PROTHESE_DENTAIRE', 'MATERNITE']);
  });

  it('aucun veto → veto=false et motifVeto vide', () => {
    const s = service.scorer([evaluation('OPTIQUE', 'ADEQUAT')], offre());
    expect(s.veto).toBe(false);
    expect(s.motifVeto).toEqual([]);
  });

  it('couvertureParAxe compte les caractéristiques par axe', () => {
    const s = service.scorer(
      [],
      offre([
        { axe: 'IMMEDIATETE', cle: 'pas_de_carence', valeur: 'oui' },
        { axe: 'IMMEDIATETE', cle: 'devis_non_requis', valeur: 'oui' },
        { axe: 'EVOLUTIVITE', cle: 'bonus_fidelite', valeur: 'oui' },
      ]),
    );
    expect(s.couvertureParAxe).toEqual({
      IMMEDIATETE: 2,
      LISIBILITE: 0,
      EVOLUTIVITE: 1,
    });
  });

  it('nbSurCouvert, nbPartiellement, nbMalCouvertNonVeto ignorent les vetos', () => {
    const s = service.scorer(
      [
        evaluation('OPTIQUE', 'SUR_COUVERT'),
        evaluation('LENTILLES', 'PARTIELLEMENT_COUVERT'),
        evaluation('IMPLANT_DENTAIRE', 'MAL_COUVERT'),
        evaluation('MATERNITE', 'MAL_COUVERT', true),
        evaluation('ORTHODONTIE', 'ADEQUAT'),
      ],
      offre(),
    );
    expect(s.nbSurCouvert).toBe(1);
    expect(s.nbPartiellement).toBe(1);
    expect(s.nbMalCouvertNonVeto).toBe(1);
  });

  it('ne mute pas le tableau d\'évaluations reçu', () => {
    const evaluations: EvaluationBesoin[] = [evaluation('OPTIQUE', 'ADEQUAT')];
    const snapshot = [...evaluations];
    service.scorer(evaluations, offre());
    expect(evaluations).toEqual(snapshot);
  });

  it('retourne l\'offre telle que reçue en entrée', () => {
    const o = offre([{ axe: 'LISIBILITE', cle: 'pas_de_devis', valeur: 'oui' }]);
    expect(service.scorer([], o).offre).toBe(o);
  });
});
