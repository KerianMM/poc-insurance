import type { Ajustement } from '../../domain/comparateur/ajustement.ts';
import type { CatalogueComparateur } from '../../domain/comparateur/catalogue-comparateur.ts';
import type { CurseurPoste, Curseurs } from '../../domain/comparateur/curseurs.ts';
import type { Gamme } from '../../domain/comparateur/gamme.ts';
import type { OffreComparee } from '../../domain/comparateur/offre-comparee.ts';
import type { BesoinCatalogue } from '../storage/catalogue-besoins.ts';
import type { Offre } from '../storage/offre.ts';
import type { Profil } from '../storage/profil.ts';
import type { ResultatSeedApicilEquilibre } from '../storage/seed/seed-apicil-equilibre.ts';
import type { ResultatSeedAprilFlexiSante } from '../storage/seed/seed-april-flexi-sante.ts';
import type {
  VoisinageOffre,
  VoisinagesGamme,
} from '../storage/seed/voisinages-gamme.ts';
import type { Store } from '../storage/store.ts';
import { choisirPackApicil } from './arbre-decision-pack-apicil.ts';
import { projeterPostes } from './projection-postes.ts';

interface DependancesCatalogueComparateurStore {
  readonly store: Store;
  readonly catalogue: BesoinCatalogue;
  readonly seedApril: ResultatSeedAprilFlexiSante;
  readonly seedApicil: ResultatSeedApicilEquilibre;
  /**
   * Supplier du profil actif, consulté uniquement lors des ajustements
   * ambigus côté APICIL (MEDECINES_DOUCES+ depuis un état sans pack).
   * Renvoie `null` si aucun profil n'est disponible : l'adaptateur
   * applique alors le défaut de l'arbre (Pack Jeunes).
   */
  readonly profilSupplier: () => Profil | null;
}

interface MetadonneesGamme {
  readonly libelleGamme: string;
  readonly libellesParPoste: Readonly<Record<string, string>>;
}

const METADONNEES_APRIL: MetadonneesGamme = {
  libelleGamme: 'APRIL Flexi Santé',
  libellesParPoste: {
    HOSPITALISATION: 'Hospitalisation',
    SOINS_COURANTS: 'Soins courants',
    OPTIQUE: 'Optique',
    DENTAIRE: 'Dentaire',
    AUDITION: 'Audition',
    MEDECINES_DOUCES: 'Médecines douces',
    CHIRURGIE_REFRACTIVE: 'Chirurgie réfractive',
    CURE_THERMALE: 'Cure thermale',
  },
};

const METADONNEES_APICIL: MetadonneesGamme = {
  libelleGamme: 'APICIL Équilibre',
  libellesParPoste: {
    HOSPITALISATION: 'Hospitalisation',
    SOINS_COURANTS: 'Soins courants',
    OPTIQUE: 'Optique',
    DENTAIRE: 'Dentaire',
    AUDITION: 'Audition',
    MEDECINES_DOUCES: 'Médecines douces',
    MATERNITE_FAMILLES: 'Maternité & familles',
    CURE_THERMALE: 'Cure thermale',
  },
};

export class CatalogueComparateurStore implements CatalogueComparateur {
  private readonly deps: DependancesCatalogueComparateurStore;

  constructor(deps: DependancesCatalogueComparateurStore) {
    this.deps = deps;
  }

  chargerOffre(offreId: string): OffreComparee | null {
    const offre = this.deps.store.offres.read(offreId);
    if (offre === undefined) return null;
    return this.projeter(offre);
  }

  configurationDeBase(gamme: Gamme): OffreComparee {
    const baseId =
      gamme === 'APRIL' ? this.deps.seedApril.baseOffreId : this.deps.seedApicil.baseOffreId;
    const offre = this.chargerOffre(baseId);
    if (offre === null) {
      throw new Error(`Configuration de base introuvable pour la gamme ${gamme}`);
    }
    return offre;
  }

  appliquerAjustement(offre: OffreComparee, ajustement: Ajustement): OffreComparee | null {
    const voisinages = this.voisinagesPour(offre.gamme);
    const transitions = voisinages.get(offre.id) ?? [];
    const candidates = transitions.filter(
      (t) => t.posteId === ajustement.posteId && t.sens === ajustement.sens,
    );
    if (candidates.length === 0) return null;

    const choisie = this.selectionnerTransition(candidates);
    return this.chargerOffre(choisie.offreCibleId);
  }

  private selectionnerTransition(candidates: readonly VoisinageOffre[]): VoisinageOffre {
    if (candidates.length === 1) return candidates[0]!;
    // Ambiguïté APICIL MEDECINES_DOUCES+ : deux entrées avec `discriminant`
    // valant 'JEUNES' ou 'SENIORS'. Arbre de décision appliqué sur le
    // profil courant. Les valeurs possibles du discriminant sont la
    // convention interne de l'adaptateur APICIL — le type `VoisinageOffre`
    // reste gamme-neutre.
    const profil = this.deps.profilSupplier();
    const verdict = choisirPackApicil(profil);
    const match = candidates.find((c) => c.discriminant === verdict);
    if (match !== undefined) return match;
    // Filet de sécurité : si aucun candidat ne matche, prendre le premier.
    return candidates[0]!;
  }

  private voisinagesPour(gamme: Gamme): VoisinagesGamme {
    return gamme === 'APRIL' ? this.deps.seedApril.voisinages : this.deps.seedApicil.voisinages;
  }

  private projeter(offre: Offre): OffreComparee {
    const gamme: Gamme = offre.assureur === 'APRIL' ? 'APRIL' : 'APICIL';
    const meta = gamme === 'APRIL' ? METADONNEES_APRIL : METADONNEES_APICIL;
    const niveauxMax = gamme === 'APRIL'
      ? this.deps.seedApril.niveauxMaxParPoste
      : this.deps.seedApicil.niveauxMaxParPoste;
    const niveauxCourants = gamme === 'APRIL'
      ? this.deps.seedApril.niveauxCourantsParOffre.get(offre.id)
      : this.deps.seedApicil.niveauxCourantsParOffre.get(offre.id);
    if (niveauxCourants === undefined) {
      throw new Error(
        `Projections introuvables pour l'offre ${offre.id} (gamme ${gamme})`,
      );
    }

    const voisinages = this.voisinagesPour(gamme).get(offre.id) ?? [];
    const curseurs = this.construireCurseurs(meta, niveauxMax, niveauxCourants, voisinages);

    return {
      id: offre.id,
      gamme,
      libelleGamme: meta.libelleGamme,
      postes: projeterPostes(offre),
      curseurs,
      composants: offre.composants.map((c) => c.nom),
    };
  }

  private construireCurseurs(
    meta: MetadonneesGamme,
    niveauxMax: Readonly<Record<string, number>>,
    niveauxCourants: Readonly<Record<string, number>>,
    voisinages: readonly VoisinageOffre[],
  ): Curseurs {
    const postes: CurseurPoste[] = [];
    for (const posteId of Object.keys(meta.libellesParPoste)) {
      const max = niveauxMax[posteId];
      const courant = niveauxCourants[posteId];
      if (max === undefined || courant === undefined) continue;
      const sensDisponibles = Array.from(
        new Set(voisinages.filter((v) => v.posteId === posteId).map((v) => v.sens)),
      ) as Array<'+' | '-'>;
      postes.push({
        posteId,
        libelle: meta.libellesParPoste[posteId]!,
        niveauCourant: courant,
        niveauMax: max,
        sensDisponibles,
      });
    }
    return { postes };
  }

}
