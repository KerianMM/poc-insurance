import { ExpressionBesoinsService } from './expression-besoin/expression-besoins-service';
import { RegleAllocationNaissance } from './expression-besoin/regle-allocation-naissance';
import { RegleAuditionClasseII } from './expression-besoin/regle-audition-classe-ii';
import { RegleChambreParticuliere } from './expression-besoin/regle-chambre-particuliere';
import { RegleChirurgieRefractive } from './expression-besoin/regle-chirurgie-refractive';
import { RegleContraceptionHorsSS } from './expression-besoin/regle-contraception-hors-ss';
import { RegleCureThermale } from './expression-besoin/regle-cure-thermale';
import { RegleDepassementsHonoraires } from './expression-besoin/regle-depassements-honoraires';
import type { RegleExpressionBesoin } from './expression-besoin/regle-expression-besoin';
import { RegleGrandAppareillage } from './expression-besoin/regle-grand-appareillage';
import { RegleImplantDentaire } from './expression-besoin/regle-implant-dentaire';
import { RegleLentilles } from './expression-besoin/regle-lentilles';
import { RegleLitAccompagnant } from './expression-besoin/regle-lit-accompagnant';
import { RegleMaternite } from './expression-besoin/regle-maternite';
import { RegleMedecinesDouces } from './expression-besoin/regle-medecines-douces';
import { RegleOptique } from './expression-besoin/regle-optique';
import { RegleOptiqueEnfant } from './expression-besoin/regle-optique-enfant';
import { RegleOrthodontie } from './expression-besoin/regle-orthodontie';
import { RegleParodontologie } from './expression-besoin/regle-parodontologie';
import { ReglePostCancer } from './expression-besoin/regle-post-cancer';
import { RegleProtheseDentaire } from './expression-besoin/regle-prothese-dentaire';

/**
 * Catalogue complet des règles d'expression du contexte Matching.
 * Une règle par BesoinId du catalogue. L'ordre détermine l'ordre de
 * restitution des BesoinExprime dans la liste produite par le service.
 */
export function creerCatalogueRegles(): RegleExpressionBesoin[] {
  return [
    new RegleOptique(),
    new RegleOptiqueEnfant(),
    new RegleLentilles(),
    new RegleChirurgieRefractive(),
    new RegleProtheseDentaire(),
    new RegleImplantDentaire(),
    new RegleOrthodontie(),
    new RegleParodontologie(),
    new RegleChambreParticuliere(),
    new RegleLitAccompagnant(),
    new RegleDepassementsHonoraires(),
    new RegleMedecinesDouces(),
    new RegleAuditionClasseII(),
    new RegleCureThermale(),
    new RegleMaternite(),
    new RegleContraceptionHorsSS(),
    new RegleAllocationNaissance(),
    new ReglePostCancer(),
    new RegleGrandAppareillage(),
  ];
}

/**
 * Factory du service d'expression des besoins avec le catalogue complet
 * des règles. Point d'entrée pour la couche applicative.
 */
export function creerExpressionBesoinsService(): ExpressionBesoinsService {
  return new ExpressionBesoinsService(creerCatalogueRegles());
}
