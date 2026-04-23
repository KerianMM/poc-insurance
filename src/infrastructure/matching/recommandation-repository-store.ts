import type { BesoinId } from '../../domain/matching/besoin';
import type { EvaluationBesoin as EvaluationBesoinDomain } from '../../domain/matching/evaluation-besoin/evaluation-besoin';
import type {
  Offre as OffreDomain,
} from '../../domain/matching/offre';
import type { OffreRecommandee as OffreRecommandeeDomain } from '../../domain/matching/offre-recommandee';
import type { Recommandation as RecommandationDomain } from '../../domain/matching/recommandation';
import type { RecommandationRepository } from '../../domain/matching/recommandation-repository';
import {
  seedBesoinCatalogue,
  type CleBesoin,
} from '../storage/catalogue-besoins';
import type { Offre as OffreInfra } from '../storage/offre';
import type {
  EvaluationBesoin as EvaluationBesoinInfra,
  Friction as FrictionInfra,
  OffreRecommandee as OffreRecommandeeInfra,
} from '../storage/recommandation';
import type { Friction as FrictionDomain } from '../../domain/matching/friction';
import type { Store } from '../storage/store';
import { mapperOffre } from './map-offre';

const BESOIN_ID_VERS_CLE: Record<BesoinId, CleBesoin> = {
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
  ALLOCATION_NAISSANCE: 'ALLOCATION_NAISSANCE',
  POST_CANCER: 'POST_CANCER',
  GRAND_APPAREILLAGE: 'GRAND_APPAREILLAGE',
};

export class RecommandationRepositoryStore implements RecommandationRepository {
  constructor(private readonly store: Store) {}

  chargerPourProfil(profilId: string): RecommandationDomain | null {
    const profil = this.store.profils.read(profilId);
    if (profil === undefined) return null;
    const recoInfra = profil.recommandation;
    if (recoInfra === undefined) return null;

    const catalogue = seedBesoinCatalogue(this.store);
    return {
      scenario: recoInfra.scenario,
      offres: recoInfra.offres.map((or) => ({
        offre: mapperOffre(or.offre, catalogue),
        rang: or.rang === 2 ? 2 : 1,
        evaluations: or.evaluations.map((e) => projeterEvaluationVersDomaine(e)),
        angle: or.angle,
        pointsForts: [...or.pointsForts],
        friction: projeterFrictionVersDomaine(or.friction),
      })),
    };
  }

  enregistrer(profilId: string, recommandation: RecommandationDomain): void {
    const profil = this.store.profils.read(profilId);
    if (profil === undefined) {
      throw new Error(`RecommandationRepositoryStore.enregistrer : profil inconnu "${profilId}"`);
    }
    if (profil.recommandation !== undefined) {
      this.supprimerRecommandation(profil.recommandation.id);
    }

    const offresRecommandees = recommandation.offres.map((or) =>
      this.creerOffreRecommandee(or),
    );
    const recoInfra = this.store.recommandations.create({
      scenario: recommandation.scenario,
      dateCreation: new Date(),
      offres: offresRecommandees,
    });
    this.store.profils.update(profilId, { recommandation: recoInfra });
  }

  private creerOffreRecommandee(
    or: OffreRecommandeeDomain,
  ): OffreRecommandeeInfra {
    const offreInfra = this.trouverOffreInfra(or.offre);
    const evaluations = or.evaluations.map((e) =>
      this.store.evaluationsBesoin.create({
        besoinId: BESOIN_ID_VERS_CLE[e.besoinId],
        etat: e.etat,
        detail: e.detail,
        subtilite: e.subtilite,
        veto: e.veto,
      }),
    );
    return this.store.offresRecommandees.create({
      rang: or.rang,
      angle: or.angle,
      pointsForts: [...or.pointsForts],
      friction: projeterFrictionVersInfra(or.friction),
      offre: offreInfra,
      evaluations,
    });
  }

  private trouverOffreInfra(offre: OffreDomain): OffreInfra {
    const trouvee = this.store.offres.read(offre.id);
    if (trouvee === undefined) {
      throw new Error(
        `RecommandationRepositoryStore : Offre infra introuvable pour id "${offre.id}"`,
      );
    }
    return trouvee;
  }

  private supprimerRecommandation(id: string): void {
    const reco = this.store.recommandations.read(id);
    if (reco === undefined) return;
    for (const or of reco.offres) {
      for (const e of or.evaluations) {
        this.store.evaluationsBesoin.delete(e.id);
      }
      this.store.offresRecommandees.delete(or.id);
    }
    this.store.recommandations.delete(id);
  }
}

const CLE_VERS_BESOIN_ID: Partial<Record<CleBesoin, BesoinId>> = (() => {
  const inverse: Partial<Record<CleBesoin, BesoinId>> = {};
  for (const besoinId of Object.keys(BESOIN_ID_VERS_CLE) as BesoinId[]) {
    inverse[BESOIN_ID_VERS_CLE[besoinId]] = besoinId;
  }
  return inverse;
})();

function projeterEvaluationVersDomaine(
  e: EvaluationBesoinInfra,
): EvaluationBesoinDomain {
  const besoinId = CLE_VERS_BESOIN_ID[e.besoinId];
  if (besoinId === undefined) {
    throw new Error(
      `RecommandationRepositoryStore : CleBesoin "${e.besoinId}" non projetable vers BesoinId`,
    );
  }
  return {
    besoinId,
    etat: e.etat,
    detail: e.detail,
    subtilite: e.subtilite,
    veto: e.veto,
  };
}

function projeterFrictionVersDomaine(f: FrictionInfra | null): FrictionDomain | null {
  if (f === null) return null;
  const besoinId = CLE_VERS_BESOIN_ID[f.besoinId];
  if (besoinId === undefined) {
    throw new Error(
      `RecommandationRepositoryStore : CleBesoin "${f.besoinId}" non projetable vers BesoinId`,
    );
  }
  return {
    besoinId,
    etat: f.etat,
    subtilite: f.subtilite,
    detail: f.detail,
    veto: f.veto,
  };
}

function projeterFrictionVersInfra(f: FrictionDomain | null): FrictionInfra | null {
  if (f === null) return null;
  return {
    besoinId: BESOIN_ID_VERS_CLE[f.besoinId],
    etat: f.etat,
    subtilite: f.subtilite,
    detail: f.detail,
    veto: f.veto,
  };
}
