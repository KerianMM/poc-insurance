import { ExpressionBesoinsService } from './expression-besoins-service';
import { RegleAllocationNaissance } from './regle-allocation-naissance';
import { RegleAuditionClasseII } from './regle-audition-classe-ii';
import { RegleChambreParticuliere } from './regle-chambre-particuliere';
import { RegleChirurgieRefractive } from './regle-chirurgie-refractive';
import { RegleContraceptionHorsSS } from './regle-contraception-hors-ss';
import { RegleCureThermale } from './regle-cure-thermale';
import { RegleDepassementsHonoraires } from './regle-depassements-honoraires';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { RegleGrandAppareillage } from './regle-grand-appareillage';
import { RegleImplantDentaire } from './regle-implant-dentaire';
import { RegleLentilles } from './regle-lentilles';
import { RegleLitAccompagnant } from './regle-lit-accompagnant';
import { RegleMaternite } from './regle-maternite';
import { RegleMedecinesDouces } from './regle-medecines-douces';
import { RegleOptique } from './regle-optique';
import { RegleOptiqueEnfant } from './regle-optique-enfant';
import { RegleOrthodontie } from './regle-orthodontie';
import { RegleParodontologie } from './regle-parodontologie';
import { ReglePostCancer } from './regle-post-cancer';
import { RegleProtheseDentaire } from './regle-prothese-dentaire';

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
