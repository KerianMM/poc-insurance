import type { Ajustement } from './ajustement';
import type { CatalogueComparateur } from './catalogue-comparateur';
import type { ColonneComparaison } from './colonne-comparaison';
import type { Comparaison } from './comparaison';
import type { FamilleSoins } from './famille-soins';
import type { Gamme } from './gamme';
import type { OffreComparee } from './offre-comparee';

const ORDRE_FAMILLES: readonly FamilleSoins[] = [
  'DENTAIRE',
  'OPTIQUE',
  'HOSPITALISATION',
  'SOINS_COURANTS',
  'MEDECINES_DOUCES',
  'AUDITION',
  'EQUIPEMENTS_MEDICAUX',
  'SITUATIONS_PARTICULIERES',
  'SOCLE',
];

function autreGamme(gamme: Gamme): Gamme {
  return gamme === 'APRIL' ? 'APICIL' : 'APRIL';
}

function colonneInitiale(offre: OffreComparee): ColonneComparaison {
  return { offreReference: offre, offreCourante: offre, estModifiee: false };
}

function colonneAvecCourante(
  colonne: ColonneComparaison,
  offreCourante: OffreComparee,
): ColonneComparaison {
  return {
    offreReference: colonne.offreReference,
    offreCourante,
    estModifiee: offreCourante.id !== colonne.offreReference.id,
  };
}

export function ouvrirComparaison(
  offreRecommandeeId: string,
  catalogue: CatalogueComparateur,
): Comparaison {
  const recommandee = catalogue.chargerOffre(offreRecommandeeId);
  if (recommandee === null) {
    throw new Error(
      `Offre recommandée introuvable dans le catalogue : ${offreRecommandeeId}`,
    );
  }
  const autre = catalogue.configurationDeBase(autreGamme(recommandee.gamme));
  return {
    gammeRecommandation: recommandee.gamme,
    colonneGauche: colonneInitiale(recommandee),
    colonneDroite: colonneInitiale(autre),
    ordreFamilles: ORDRE_FAMILLES,
  };
}

export function appliquerAjustement(
  comparaison: Comparaison,
  gamme: Gamme,
  ajustement: Ajustement,
  catalogue: CatalogueComparateur,
): Comparaison {
  const estGauche = gamme === comparaison.gammeRecommandation;
  const colonneVisee = estGauche ? comparaison.colonneGauche : comparaison.colonneDroite;
  const nouvelle = catalogue.appliquerAjustement(colonneVisee.offreCourante, ajustement);
  if (nouvelle === null) return comparaison;
  const colonneModifiee = colonneAvecCourante(colonneVisee, nouvelle);
  return {
    gammeRecommandation: comparaison.gammeRecommandation,
    colonneGauche: estGauche ? colonneModifiee : comparaison.colonneGauche,
    colonneDroite: estGauche ? comparaison.colonneDroite : colonneModifiee,
    ordreFamilles: comparaison.ordreFamilles,
  };
}

export function reinitialiserColonne(
  comparaison: Comparaison,
  gamme: Gamme,
): Comparaison {
  const estGauche = gamme === comparaison.gammeRecommandation;
  const colonneVisee = estGauche ? comparaison.colonneGauche : comparaison.colonneDroite;
  const colonneReset: ColonneComparaison = {
    offreReference: colonneVisee.offreReference,
    offreCourante: colonneVisee.offreReference,
    estModifiee: false,
  };
  return {
    gammeRecommandation: comparaison.gammeRecommandation,
    colonneGauche: estGauche ? colonneReset : comparaison.colonneGauche,
    colonneDroite: estGauche ? comparaison.colonneDroite : colonneReset,
    ordreFamilles: comparaison.ordreFamilles,
  };
}
