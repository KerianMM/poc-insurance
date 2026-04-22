import type { BesoinId } from './besoin';
import type { EtatCouverture } from './etat-couverture';
import {
  QUALITE_ETAT,
  SEVERITE_FRICTION,
  aGarantiesSansBesoinId,
  axeDominantOffre,
} from './narratif-helpers';
import type { OffreRecommandee } from './offre-recommandee';
import type { Ponderations } from './ponderations';
import type { Recommandation } from './recommandation';
import type { RegleNarratif } from './regle-narratif';

const MAX_POINTS_FORTS = 3;

/**
 * Règle narrative pour le scénario TENSION — 2 offres dominent chacune
 * sur un axe PRIORITES pondéré différent (FEATURE.md §129).
 *
 * Particularité : l'angle de CHAQUE offre est celui de son propre axe
 * dominant (pas celui de l'utilisateur commun aux deux). Cela valorise
 * ce que chaque offre apporte spécifiquement, ce qui nourrit la tension
 * narrative entre les deux recommandations.
 *
 * pointsForts, friction, socle : même logique que NOMINAL.
 */
export class RegleNarratifTension implements RegleNarratif {
  readonly scenario = 'TENSION' as const;

  enrichir(
    recommandation: Recommandation,
    _ponderations: Ponderations,
  ): Recommandation {
    return {
      ...recommandation,
      offres: recommandation.offres.map((or) =>
        enrichirOffre(or, recommandation.offres),
      ),
    };
  }
}

function enrichirOffre(
  or: OffreRecommandee,
  toutes: readonly OffreRecommandee[],
): OffreRecommandee {
  const autres = toutes.filter((o) => o !== or);
  const axe = axeDominantOffre(or.offre);
  return {
    ...or,
    angle: axe === null ? '' : or.offre.anglesParAxe[axe],
    pointsForts: pointsForts(or, autres),
    friction: friction(or),
    socle: socle(or, autres),
  };
}

function pointsForts(
  or: OffreRecommandee,
  autres: readonly OffreRecommandee[],
): readonly string[] {
  if (autres.length === 0) return [];
  const autre = autres[0];
  const gains: Array<{ besoinId: BesoinId; ecart: number }> = [];
  for (const ev of or.evaluations) {
    if (ev.veto) continue;
    const autreEv = autre.evaluations.find((e) => e.besoinId === ev.besoinId);
    if (autreEv === undefined || autreEv.veto) continue;
    const ecart = QUALITE_ETAT[ev.etat] - QUALITE_ETAT[autreEv.etat];
    if (ecart > 0) gains.push({ besoinId: ev.besoinId, ecart });
  }
  gains.sort((a, b) => b.ecart - a.ecart);
  return gains.slice(0, MAX_POINTS_FORTS).map((g) => g.besoinId);
}

function friction(or: OffreRecommandee): string {
  let pire: { besoinId: BesoinId; etat: EtatCouverture } | null = null;
  for (const ev of or.evaluations) {
    if (ev.veto) continue;
    if (ev.etat === 'ADEQUAT') continue;
    if (
      pire === null ||
      SEVERITE_FRICTION[ev.etat] > SEVERITE_FRICTION[pire.etat]
    ) {
      pire = { besoinId: ev.besoinId, etat: ev.etat };
    }
  }
  return pire === null ? '' : pire.besoinId;
}

function socle(
  or: OffreRecommandee,
  autres: readonly OffreRecommandee[],
): string {
  const parties: string[] = [];

  if (autres.length > 0) {
    const autre = autres[0];
    const convergents: string[] = [];
    for (const ev of or.evaluations) {
      const autreEv = autre.evaluations.find((e) => e.besoinId === ev.besoinId);
      if (
        autreEv !== undefined &&
        autreEv.etat === ev.etat &&
        autreEv.subtilite === ev.subtilite
      ) {
        convergents.push(ev.besoinId);
      }
    }
    if (convergents.length > 0) parties.push(convergents.join(', '));
  }

  if (aGarantiesSansBesoinId(or.offre)) parties.push('garanties socle');

  return parties.join(' · ');
}
