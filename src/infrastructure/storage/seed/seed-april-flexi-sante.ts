import type { Offre, CaracteristiqueStructurelle, Composant } from '../offre.ts';
import type { Store } from '../store.ts';
import type { BesoinCatalogue } from '../catalogue-besoins.ts';

/**
 * Seed de la gamme "Flexi Santé - Formule Complète" (APRIL).
 *
 * Remplit le store avec :
 * - les CaracteristiqueStructurelle globales de la gamme (seedées 1 fois)
 * - les Garantie partagées entre plusieurs niveaux (seedées 1 fois, référencées par plusieurs Composant)
 * - les Garantie spécifiques à un niveau (seedées 1 fois, référencées par un seul Composant)
 * - les Composant (12 niveaux BASE + 4 niveaux RENFORT)
 * - les Offre (une par configuration souscriptible)
 *
 * Convention de nommage : les garanties partagées sont nommées par leur poste + valeur
 * (ex : garantieHonorairesHospiDptam125BR, garantieChambreParticuliereHospi30), sans
 * référence au niveau N1-N6 de la grille. Cette convention rend explicite le partage
 * entre composants et évite la duplication textuelle.
 *
 * Retourne la liste des Offres (configurations) produites.
 */
const ANGLES_GAMME = {
  IMMEDIATETE:
    'Un socle opérationnel dès le 1er jour, renforts activables à la carte.',
  LISIBILITE:
    'Une base claire à choisir, enrichie par les renforts que vous sélectionnez.',
  EVOLUTIVITE:
    "Une couverture qui se module poste par poste et s'améliore avec l'ancienneté.",
};

export function seedAprilFlexiSante(store: Store, catalogue: BesoinCatalogue): Offre[] {
  // ==============================================================================
  // Caractéristiques structurelles globales (partagées par toutes les Offres)
  // ==============================================================================
  const caractModulabilite = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'modulabilite',
    valeur:
      "Deux modules indépendants (HSC : Hospitalisation / Soins Courants, et ODA : Optique / Dentaire / Audiologie), chacun décliné en 6 niveaux (N1 à N6). L'assuré choisit un niveau par module, avec un écart maximum de 2 niveaux entre les deux.",
  });
  const caractBonusFidelite = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'bonus_fidelite',
    valeur:
      "Plusieurs postes (honoraires DPTAM et non DPTAM en hospitalisation et en soins courants, prothèses dentaires Offre Modérée/Libre, optique Classe B, paramédicaux) voient leur remboursement augmenter après 1 ou 2 ans d'adhésion sans action de l'assuré. La comparaison à l'entrée diffère de la comparaison à moyen terme.",
  });
  const caractExtensibilite = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'extensibilite',
    valeur:
      "Deux renforts facultatifs (Confort et Senior), chacun à 2 niveaux, peuvent être ajoutés au contrat. Le niveau 2 des renforts n'est accessible que si le module HSC est au niveau 3 ou plus. Les deux renforts sont cumulables entre eux uniquement s'ils sont souscrits au même niveau.",
  });
  const caractComplexiteStructurelle = store.caracteristiquesStructurelles.create({
    axe: 'LISIBILITE',
    cle: 'complexite_structurelle',
    valeur:
      "Double palier de bonus fidélité (1 an puis 2 ans selon les postes), changement d'unité entre N1 (% BR) et N2-N6 (forfait €) sur l'optique libre Classe B et les prestations d'adaptation, calcul spécifique pour l'équipement optique mixte Classes A + B. Rend la lecture des montants dépendante du niveau et de l'ancienneté.",
  });
  const caracteristiquesGamme: CaracteristiqueStructurelle[] = [
    caractModulabilite,
    caractBonusFidelite,
    caractExtensibilite,
    caractComplexiteStructurelle,
  ];

  // ==============================================================================
  // Garanties partagées — Module HSC (invariantes entre niveaux N1-N6)
  // ==============================================================================

  const garantieFraisSejourHospi = store.garanties.create({
    unite: 'frais réels',
    montant: 'Frais réels',
    conditions:
      "Secteur conventionné. Couvre les frais d'hébergement et de traitement pendant le séjour en médecine, chirurgie, HAD et maternité.",
    subtilite:
      "Couvre l'hospitalisation pour maternité (séjour en établissement conventionné). Les forfaits naissance, allocations et garanties maternité hors hospitalisation ne sont pas inclus dans cette garantie.",
    besoin: catalogue.get('MATERNITE'),
  });
  const garantieForfaitJournalierHospi = store.garanties.create({
    unite: 'frais réels',
    montant: 'Frais réels',
    conditions: "Pris en charge pendant toute la durée du séjour hospitalier.",
    subtilite:
      "Le forfait journalier hospitalier est un montant réglementé (20€/jour en hôpital, 15€/jour en psychiatrie). « Frais réels » signifie ici prise en charge intégrale de ce montant fixe, pas un remboursement variable.",
  });
  const garantieFraisSejourSmr = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions: "Soins médicaux et réadaptation, psychiatrie. Secteur conventionné.",
    subtilite: '',
  });
  const garantieForfaitJournalierSmr = store.garanties.create({
    unite: 'frais réels',
    montant: 'Frais réels',
    conditions: "Forfait journalier en séjour SMR ou psychiatrie.",
    subtilite:
      "Même logique que le forfait journalier hospitalier standard : montant réglementé pris en charge intégralement.",
  });
  const garantieHonorairesSmr = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Honoraires et frais médicaux en SMR et psychiatrie. Secteur conventionné.",
    subtilite: '',
  });
  const garantieForfaitPatientUrgences = store.garanties.create({
    unite: 'frais réels',
    montant: 'Frais réels',
    conditions: "Forfait Patient Urgences et actes lourds.",
    subtilite:
      "Le forfait patient urgences est un montant réglementé (19,61€ en 2024). « Frais réels » signifie prise en charge intégrale de ce montant fixe.",
  });
  const garantieTransport = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions: "Transport sanitaire pris en charge par la Sécurité sociale.",
    subtilite: '',
  });
  const garantieMedicamentsSs = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Médicaments remboursés par la Sécurité sociale. Couvre le ticket modérateur.",
    subtilite:
      "Les médicaments non remboursés par la Sécurité sociale ne sont pas pris en charge par cette garantie.",
  });
  const garantiePsychologuesSs = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Séances avec un psychologue conventionné remboursées par la Sécurité sociale.",
    subtilite:
      "Les limites du dispositif MonParcoursPsy (nombre de séances par an, conditions d'accès) s'appliquent côté Sécurité sociale.",
  });
  const garantieCureThermaleSs = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Cure thermale : uniquement les soins pris en charge par la Sécurité sociale.",
    subtilite:
      "Les frais annexes d'une cure thermale (hébergement, transport) ne sont pas couverts par cette garantie.",
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantieDepensesEtrangerSs = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Dépenses médicales engagées à l'étranger remboursées par la Sécurité sociale française.",
    subtilite:
      "Couverture uniquement si la Sécurité sociale française rembourse. Pas de couverture hors cadre SS.",
  });

  const garantiesHscPartagees: Composant['garanties'] = [
    garantieFraisSejourHospi,
    garantieForfaitJournalierHospi,
    garantieFraisSejourSmr,
    garantieForfaitJournalierSmr,
    garantieHonorairesSmr,
    garantieForfaitPatientUrgences,
    garantieTransport,
    garantieMedicamentsSs,
    garantiePsychologuesSs,
    garantieCureThermaleSs,
    garantieDepensesEtrangerSs,
  ];

  // ==============================================================================
  // Garanties partagées — Module ODA (invariantes entre niveaux N1-N6)
  // ==============================================================================

  const garantieSoinsProtheses100Sante = store.garanties.create({
    unite: 'frais réels',
    montant: 'Frais réels',
    conditions:
      "Soins et prothèses du dispositif 100% Santé, tarifs plafonnés par la réglementation.",
    subtilite:
      "« Frais réels » signifie ici zéro reste à charge conformément au dispositif 100% Santé réglementaire.",
  });
  const garantieOrthodontieSs = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Orthodontie remboursée par la Sécurité sociale. L'orthodontie SS est réservée aux enfants de moins de 16 ans (sauf cas exceptionnels).",
    subtilite:
      "L'orthodontie adulte (plus de 16 ans) n'est généralement pas remboursée par la Sécurité sociale et n'entre donc pas dans cette garantie.",
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieOptique100SanteClasseA = store.garanties.create({
    unite: 'frais réels',
    montant: 'Frais réels',
    conditions:
      "Équipement optique 100% Santé Classe A : 1 monture + 2 verres, avec prestation d'appairage et d'adaptation de la correction visuelle.",
    subtilite:
      "« Frais réels » signifie ici zéro reste à charge conformément au dispositif 100% Santé réglementaire.",
  });
  const garantieOptiqueMixte = store.garanties.create({
    unite: 'calcul',
    montant:
      "Se référer aux montants des équipements de Classe B, sous déduction des remboursements de Classe A pris en charge à hauteur des frais réels (y compris Régime Obligatoire).",
    conditions:
      "Équipement optique mixte : combinaison d'un verre Classe A et d'un verre Classe B, ou d'une monture de l'une et de verres de l'autre.",
    subtilite:
      "Le remboursement d'un équipement mixte nécessite un calcul spécifique. Demandez un devis détaillé avant tout engagement.",
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieLentillesSs = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions: "Lentilles de contact remboursées par la Sécurité sociale.",
    subtilite:
      "Les lentilles non remboursées par la Sécurité sociale (majorité des cas adultes) ne sont pas prises en charge par cette garantie.",
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieAuditifs100SanteClasseI = store.garanties.create({
    unite: 'frais réels',
    montant: 'Frais réels',
    conditions: "Équipements auditifs du dispositif 100% Santé Classe I.",
    subtilite:
      "« Frais réels » signifie ici zéro reste à charge conformément au dispositif 100% Santé réglementaire.",
  });
  const garantieAuditifsClasseIi = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Équipements auditifs Offre libre Classe II, par oreille. 100% BR est le minimum réglementaire pour un contrat responsable.",
    subtilite:
      "Le coût réel d'une aide auditive Classe II varie de 1 500 à 2 000€ par oreille. À 100% BR, le reste à charge peut être très élevé.",
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });
  const garantieAccessoiresAuditifs = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions: "Accessoires et consommables auditifs.",
    subtilite: '',
  });

  const garantiesOdaPartagees: Composant['garanties'] = [
    garantieSoinsProtheses100Sante,
    garantieOrthodontieSs,
    garantieOptique100SanteClasseA,
    garantieOptiqueMixte,
    garantieLentillesSs,
    garantieAuditifs100SanteClasseI,
    garantieAuditifsClasseIi,
    garantieAccessoiresAuditifs,
  ];

  // ==============================================================================
  // Garanties partagées partielles (sous-ensemble de niveaux)
  // ==============================================================================

  // N1 et N2 HSC : matériel médical au même montant (100% BR) avec conditions identiques
  const garantieMaterielMedical100BR = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Prothèses orthopédiques, petit et gros appareillage. Hors prothèse auditive et accessoire optique (traités dans le module Optique / Dentaire / Audiologie).",
    subtilite:
      "Couvre le grand appareillage (fauteuil roulant, lit médicalisé, etc.) au même titre que les prothèses orthopédiques et le petit appareillage.",
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  // N5 et N6 HSC : honoraires hospitalisation non DPTAM au plafond contractuel (200% BR, pas de bonus)
  const garantieHonorairesHospiNonDptam200BR = store.garanties.create({
    unite: '% BR',
    montant: '200% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins non DPTAM, non engagés dans la limitation des dépassements. Pas de bonus fidélité sur ce poste.",
    subtilite:
      "200% BR représente le plafond contractuel applicable aux médecins non DPTAM. Au-delà, le reste à charge est intégral pour l'assuré.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });

  // N1, N2 et N3 ODA : plafond prothèses absent
  const garantiePlafondProthesesSansPlafond = store.garanties.create({
    unite: "€/an d'adhésion",
    montant: 'pas de plafond',
    conditions:
      "Plafond annuel applicable au remboursement des prothèses Offre Modérée et Offre Libre, hors dispositif 100% Santé.",
    subtilite:
      "Absence de plafond : le remboursement en pourcentage s'applique sans limite annuelle.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  // N2 à N6 ODA : prestations d'adaptation à 50% des frais réels
  const garantieAdaptationOptique50FraisReels = store.garanties.create({
    unite: '% frais réels',
    montant: '50% frais réels',
    conditions:
      "Prestations d'adaptation de la correction visuelle pour 1 équipement complet Classe B.",
    subtilite:
      "Unité en pourcentage des frais réels (et non de la base de remboursement).",
    besoin: catalogue.get('OPTIQUE'),
  });

  // ==============================================================================
  // Composants
  // ==============================================================================
  const composants: Record<string, Composant> = {};

  // --- Module HSC - Niveau 1 ---------------------------------------------------
  const garantieHonorairesHospiDptam100BR = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins signataires du DPTAM (Dispositif de Pratique Tarifaire Maîtrisée), qui s'engagent à limiter leurs dépassements d'honoraires.",
    subtilite:
      "Couverture au niveau de la base de remboursement. Les dépassements d'honoraires facturés par le médecin DPTAM ne sont pas pris en charge par cette garantie.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesHospiNonDptam100BR = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins non DPTAM, non engagés dans la limitation des dépassements.",
    subtilite:
      "Couverture au niveau de la base de remboursement. Pour un médecin non DPTAM, les dépassements d'honoraires peuvent être importants et ne sont pas couverts par cette garantie.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreParticuliereHospiNonCouverte = store.garanties.create({
    unite: '€/jour',
    montant: 'non couvert',
    conditions: "Hospitalisation en médecine, chirurgie ou maternité.",
    subtilite:
      "Le coût réel d'une chambre particulière varie de 50 à 200€/jour selon l'établissement. Ce poste n'est pas pris en charge par cette garantie.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnantNonCouvert = store.garanties.create({
    unite: '€/jour',
    montant: 'non couvert',
    conditions:
      "Frais de lit et repas d'un accompagnant pendant une hospitalisation. Aucune limite de durée contractuelle mentionnée.",
    subtilite:
      "Ce poste n'est pas pris en charge par cette garantie. Les frais d'un accompagnant restent entièrement à votre charge.",
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmrNonCouverte = store.garanties.create({
    unite: '€/jour',
    montant: 'non couvert',
    conditions:
      "Chambre particulière en soins médicaux et réadaptation, hors hospitalisation psychiatrique.",
    subtilite:
      "Ce poste n'est pas pris en charge par cette garantie. Les frais de chambre particulière en SMR restent à votre charge.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam100BRSansBonus = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (y compris soins externes et à domicile). Médecins DPTAM.",
    subtilite:
      "Couverture au niveau de la base de remboursement. Les dépassements d'honoraires des médecins DPTAM ne sont pas pris en charge par cette garantie.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam100BRSansBonus = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale. Médecins non DPTAM.",
    subtilite:
      "Couverture au niveau de la base de remboursement. Pour les médecins non DPTAM, les dépassements d'honoraires peuvent être significatifs et ne sont pas couverts.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo100BRSansBonus = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Honoraires paramédicaux, analyses et examens de laboratoire (y compris soins externes et à domicile).",
    subtilite: '',
  });

  composants['HSC_N1'] = store.composants.create({
    nom: 'Module Hospitalisation / Soins Courants - Niveau 1',
    type: 'BASE',
    garanties: [
      garantieHonorairesHospiDptam100BR,
      garantieHonorairesHospiNonDptam100BR,
      garantieChambreParticuliereHospiNonCouverte,
      garantieFraisAccompagnantNonCouvert,
      garantieChambreParticuliereSmrNonCouverte,
      garantieHonorairesSoinsCourantsDptam100BRSansBonus,
      garantieHonorairesSoinsCourantsNonDptam100BRSansBonus,
      garantieParamedicauxLabo100BRSansBonus,
      garantieMaterielMedical100BR,
      ...garantiesHscPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module HSC - Niveau 2 ---------------------------------------------------
  const garantieHonorairesHospiDptam125BR = store.garanties.create({
    unite: '% BR',
    montant: '125% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins signataires du DPTAM. Bonus fidélité après 2 ans d'adhésion : passage à 150% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 2 ans d'adhésion, sans démarche de votre part. Il représente une prise en charge supplémentaire de 25% BR sur les dépassements d'honoraires.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesHospiNonDptam105BR = store.garanties.create({
    unite: '% BR',
    montant: '105% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins non DPTAM, non engagés dans la limitation des dépassements. Pas de bonus fidélité sur ce poste.",
    subtilite:
      "Pour un médecin non DPTAM, les dépassements d'honoraires peuvent être importants : 105% BR est marginalement au-dessus du remboursement de la Sécurité sociale seule.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreParticuliereHospi30 = store.garanties.create({
    unite: '€/jour',
    montant: '30€/jour',
    conditions: "Hospitalisation en médecine, chirurgie ou maternité.",
    subtilite:
      "Le coût réel d'une chambre particulière varie de 50 à 200€/jour selon l'établissement. Un reste à charge reste probable.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant10 = store.garanties.create({
    unite: '€/jour',
    montant: '10€/jour',
    conditions:
      "Frais de lit et repas d'un accompagnant pendant une hospitalisation. Aucune limite de durée contractuelle mentionnée.",
    subtilite: '',
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr30 = store.garanties.create({
    unite: '€/jour',
    montant: '30€/jour',
    conditions:
      "Chambre particulière en soins médicaux et réadaptation, hors hospitalisation psychiatrique. Limitée à 30 jours par séjour.",
    subtilite:
      "Au-delà de 30 jours de séjour, plus aucune prise en charge de la chambre particulière. L'hospitalisation psychiatrique est exclue.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam100BRAvecBonus = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (y compris soins externes et à domicile). Médecins DPTAM. Bonus fidélité après 1 an d'adhésion : 125% BR. Bonus fidélité après 2 ans : 150% BR.",
    subtilite:
      "À l'entrée du contrat, ce poste est pris en charge au niveau de la base de remboursement — équivalent au remboursement de la Sécurité sociale seule sur les dépassements. Le bonus fidélité fait progresser automatiquement la prise en charge après 1 an puis 2 ans d'adhésion.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam100BRAvecBonus = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale. Médecins non DPTAM. Bonus fidélité après 1 an d'adhésion : 105% BR.",
    subtilite:
      "À l'entrée, couverture au niveau de la base de remboursement. Pour un médecin non DPTAM, les dépassements restent largement à votre charge, même après le bonus fidélité.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo100BRAvecBonus = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Honoraires paramédicaux, analyses et examens de laboratoire (y compris soins externes et à domicile). Bonus fidélité après 1 an d'adhésion : 125% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 1 an d'adhésion, sans démarche de votre part.",
  });

  composants['HSC_N2'] = store.composants.create({
    nom: 'Module Hospitalisation / Soins Courants - Niveau 2',
    type: 'BASE',
    garanties: [
      garantieHonorairesHospiDptam125BR,
      garantieHonorairesHospiNonDptam105BR,
      garantieChambreParticuliereHospi30,
      garantieFraisAccompagnant10,
      garantieChambreParticuliereSmr30,
      garantieHonorairesSoinsCourantsDptam100BRAvecBonus,
      garantieHonorairesSoinsCourantsNonDptam100BRAvecBonus,
      garantieParamedicauxLabo100BRAvecBonus,
      garantieMaterielMedical100BR,
      ...garantiesHscPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module HSC - Niveau 3 ---------------------------------------------------
  const garantieHonorairesHospiDptam150BR = store.garanties.create({
    unite: '% BR',
    montant: '150% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins signataires du DPTAM. Bonus fidélité après 2 ans d'adhésion : passage à 175% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 2 ans d'adhésion, sans démarche de votre part. Il représente une prise en charge supplémentaire de 25% BR sur les dépassements d'honoraires.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesHospiNonDptam125BR = store.garanties.create({
    unite: '% BR',
    montant: '125% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins non DPTAM, non engagés dans la limitation des dépassements. Pas de bonus fidélité sur ce poste.",
    subtilite:
      "Pour un médecin non DPTAM, les dépassements peuvent être significatifs ; 125% BR ne couvre qu'une partie du surcoût facturé au-delà de la base de remboursement.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreParticuliereHospi45 = store.garanties.create({
    unite: '€/jour',
    montant: '45€/jour',
    conditions: "Hospitalisation en médecine, chirurgie ou maternité.",
    subtilite:
      "Le coût réel d'une chambre particulière varie de 50 à 200€/jour selon l'établissement. Un reste à charge reste probable.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant15 = store.garanties.create({
    unite: '€/jour',
    montant: '15€/jour',
    conditions:
      "Frais de lit et repas d'un accompagnant pendant une hospitalisation. Aucune limite de durée contractuelle mentionnée.",
    subtilite: '',
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr45 = store.garanties.create({
    unite: '€/jour',
    montant: '45€/jour',
    conditions:
      "Chambre particulière en soins médicaux et réadaptation, hors hospitalisation psychiatrique. Limitée à 30 jours par séjour.",
    subtilite:
      "Au-delà de 30 jours de séjour, plus aucune prise en charge de la chambre particulière. L'hospitalisation psychiatrique est exclue.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam125BR = store.garanties.create({
    unite: '% BR',
    montant: '125% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (y compris soins externes et à domicile). Médecins DPTAM. Bonus fidélité après 1 an d'adhésion : 150% BR. Bonus fidélité après 2 ans : 175% BR.",
    subtilite:
      "Le bonus fidélité fait progresser automatiquement la prise en charge après 1 an puis 2 ans d'adhésion, sans démarche de votre part.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam105BR = store.garanties.create({
    unite: '% BR',
    montant: '105% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale. Médecins non DPTAM. Bonus fidélité après 1 an d'adhésion : 125% BR.",
    subtilite:
      "Pour un médecin non DPTAM, les dépassements restent largement à votre charge, même après le bonus fidélité.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo125BR = store.garanties.create({
    unite: '% BR',
    montant: '125% BR',
    conditions:
      "Honoraires paramédicaux, analyses et examens de laboratoire (y compris soins externes et à domicile). Bonus fidélité après 1 an d'adhésion : 150% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 1 an d'adhésion, sans démarche de votre part.",
  });
  const garantieMaterielMedical125BR = store.garanties.create({
    unite: '% BR',
    montant: '125% BR',
    conditions:
      "Prothèses orthopédiques, petit et gros appareillage. Hors prothèse auditive et accessoire optique (traités dans le module Optique / Dentaire / Audiologie).",
    subtilite:
      "Couvre le grand appareillage (fauteuil roulant, lit médicalisé, etc.) au même titre que les prothèses orthopédiques et le petit appareillage.",
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });

  composants['HSC_N3'] = store.composants.create({
    nom: 'Module Hospitalisation / Soins Courants - Niveau 3',
    type: 'BASE',
    garanties: [
      garantieHonorairesHospiDptam150BR,
      garantieHonorairesHospiNonDptam125BR,
      garantieChambreParticuliereHospi45,
      garantieFraisAccompagnant15,
      garantieChambreParticuliereSmr45,
      garantieHonorairesSoinsCourantsDptam125BR,
      garantieHonorairesSoinsCourantsNonDptam105BR,
      garantieParamedicauxLabo125BR,
      garantieMaterielMedical125BR,
      ...garantiesHscPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module HSC - Niveau 4 ---------------------------------------------------
  const garantieHonorairesHospiDptam200BR = store.garanties.create({
    unite: '% BR',
    montant: '200% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins signataires du DPTAM. Bonus fidélité après 2 ans d'adhésion : passage à 225% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 2 ans d'adhésion, sans démarche de votre part. Il représente une prise en charge supplémentaire de 25% BR sur les dépassements d'honoraires.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesHospiNonDptam150BR = store.garanties.create({
    unite: '% BR',
    montant: '150% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins non DPTAM, non engagés dans la limitation des dépassements. Pas de bonus fidélité sur ce poste.",
    subtilite:
      "Pour un médecin non DPTAM, les dépassements peuvent être largement supérieurs à la base de remboursement : 150% BR peut rester insuffisant face aux frais réels.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreParticuliereHospi60 = store.garanties.create({
    unite: '€/jour',
    montant: '60€/jour',
    conditions: "Hospitalisation en médecine, chirurgie ou maternité.",
    subtilite:
      "Le coût réel d'une chambre particulière varie de 50 à 200€/jour selon l'établissement ; un reste à charge peut subsister pour les établissements haut de gamme.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant20 = store.garanties.create({
    unite: '€/jour',
    montant: '20€/jour',
    conditions:
      "Frais de lit et repas d'un accompagnant pendant une hospitalisation. Aucune limite de durée contractuelle mentionnée.",
    subtilite: '',
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr60 = store.garanties.create({
    unite: '€/jour',
    montant: '60€/jour',
    conditions:
      "Chambre particulière en soins médicaux et réadaptation, hors hospitalisation psychiatrique. Limitée à 30 jours par séjour.",
    subtilite:
      "Au-delà de 30 jours de séjour, plus aucune prise en charge de la chambre particulière. L'hospitalisation psychiatrique est exclue.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam150BR = store.garanties.create({
    unite: '% BR',
    montant: '150% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (y compris soins externes et à domicile). Médecins DPTAM. Bonus fidélité après 1 an d'adhésion : 175% BR. Bonus fidélité après 2 ans : 200% BR.",
    subtilite:
      "Le bonus fidélité fait progresser automatiquement la prise en charge après 1 an puis 2 ans d'adhésion, sans démarche de votre part.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam125BR = store.garanties.create({
    unite: '% BR',
    montant: '125% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale. Médecins non DPTAM. Bonus fidélité après 1 an d'adhésion : 150% BR.",
    subtilite:
      "Pour un médecin non DPTAM, les dépassements peuvent largement dépasser la base de remboursement ; un reste à charge demeure probable.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo150BR = store.garanties.create({
    unite: '% BR',
    montant: '150% BR',
    conditions:
      "Honoraires paramédicaux, analyses et examens de laboratoire (y compris soins externes et à domicile). Bonus fidélité après 1 an d'adhésion : 175% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 1 an d'adhésion, sans démarche de votre part.",
  });
  const garantieMaterielMedical150BR = store.garanties.create({
    unite: '% BR',
    montant: '150% BR',
    conditions:
      "Prothèses orthopédiques, petit et gros appareillage. Hors prothèse auditive et accessoire optique (traités dans le module Optique / Dentaire / Audiologie).",
    subtilite:
      "Couvre le grand appareillage (fauteuil roulant, lit médicalisé, etc.) au même titre que les prothèses orthopédiques et le petit appareillage.",
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });

  composants['HSC_N4'] = store.composants.create({
    nom: 'Module Hospitalisation / Soins Courants - Niveau 4',
    type: 'BASE',
    garanties: [
      garantieHonorairesHospiDptam200BR,
      garantieHonorairesHospiNonDptam150BR,
      garantieChambreParticuliereHospi60,
      garantieFraisAccompagnant20,
      garantieChambreParticuliereSmr60,
      garantieHonorairesSoinsCourantsDptam150BR,
      garantieHonorairesSoinsCourantsNonDptam125BR,
      garantieParamedicauxLabo150BR,
      garantieMaterielMedical150BR,
      ...garantiesHscPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module HSC - Niveau 5 ---------------------------------------------------
  const garantieHonorairesHospiDptam250BR = store.garanties.create({
    unite: '% BR',
    montant: '250% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins signataires du DPTAM. Bonus fidélité après 2 ans d'adhésion : passage à 275% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 2 ans d'adhésion, sans démarche de votre part. Il représente une prise en charge supplémentaire de 25% BR sur les dépassements d'honoraires.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreParticuliereHospi70 = store.garanties.create({
    unite: '€/jour',
    montant: '70€/jour',
    conditions: "Hospitalisation en médecine, chirurgie ou maternité.",
    subtilite:
      "Le coût réel d'une chambre particulière varie de 50 à 200€/jour selon l'établissement ; un reste à charge peut subsister pour les établissements haut de gamme.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant25 = store.garanties.create({
    unite: '€/jour',
    montant: '25€/jour',
    conditions:
      "Frais de lit et repas d'un accompagnant pendant une hospitalisation. Aucune limite de durée contractuelle mentionnée.",
    subtilite: '',
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr70 = store.garanties.create({
    unite: '€/jour',
    montant: '70€/jour',
    conditions:
      "Chambre particulière en soins médicaux et réadaptation, hors hospitalisation psychiatrique. Limitée à 30 jours par séjour.",
    subtilite:
      "Au-delà de 30 jours de séjour, plus aucune prise en charge de la chambre particulière. L'hospitalisation psychiatrique est exclue.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam200BR = store.garanties.create({
    unite: '% BR',
    montant: '200% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (y compris soins externes et à domicile). Médecins DPTAM. Bonus fidélité après 1 an d'adhésion : 225% BR. Bonus fidélité après 2 ans : 250% BR.",
    subtilite:
      "Le bonus fidélité fait progresser automatiquement la prise en charge après 1 an puis 2 ans d'adhésion, sans démarche de votre part.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam150BR = store.garanties.create({
    unite: '% BR',
    montant: '150% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale. Médecins non DPTAM. Bonus fidélité après 1 an d'adhésion : 200% BR.",
    subtilite:
      "Pour un médecin non DPTAM, les dépassements peuvent rester supérieurs à la prise en charge ; un reste à charge demeure possible.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo200BR = store.garanties.create({
    unite: '% BR',
    montant: '200% BR',
    conditions:
      "Honoraires paramédicaux, analyses et examens de laboratoire (y compris soins externes et à domicile). Bonus fidélité après 1 an d'adhésion : 225% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 1 an d'adhésion, sans démarche de votre part.",
  });
  const garantieMaterielMedical200BR = store.garanties.create({
    unite: '% BR',
    montant: '200% BR',
    conditions:
      "Prothèses orthopédiques, petit et gros appareillage. Hors prothèse auditive et accessoire optique (traités dans le module Optique / Dentaire / Audiologie).",
    subtilite:
      "Couvre le grand appareillage (fauteuil roulant, lit médicalisé, etc.) au même titre que les prothèses orthopédiques et le petit appareillage.",
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });

  composants['HSC_N5'] = store.composants.create({
    nom: 'Module Hospitalisation / Soins Courants - Niveau 5',
    type: 'BASE',
    garanties: [
      garantieHonorairesHospiDptam250BR,
      garantieHonorairesHospiNonDptam200BR,
      garantieChambreParticuliereHospi70,
      garantieFraisAccompagnant25,
      garantieChambreParticuliereSmr70,
      garantieHonorairesSoinsCourantsDptam200BR,
      garantieHonorairesSoinsCourantsNonDptam150BR,
      garantieParamedicauxLabo200BR,
      garantieMaterielMedical200BR,
      ...garantiesHscPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module HSC - Niveau 6 ---------------------------------------------------
  const garantieHonorairesHospiDptam300BR = store.garanties.create({
    unite: '% BR',
    montant: '300% BR',
    conditions:
      "Hospitalisation en secteur conventionné. Médecins signataires du DPTAM. Bonus fidélité après 2 ans d'adhésion : passage à 325% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 2 ans d'adhésion, sans démarche de votre part. Il représente une prise en charge supplémentaire de 25% BR sur les dépassements d'honoraires.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreParticuliereHospi80 = store.garanties.create({
    unite: '€/jour',
    montant: '80€/jour',
    conditions: "Hospitalisation en médecine, chirurgie ou maternité.",
    subtilite:
      "Le coût réel d'une chambre particulière varie de 50 à 200€/jour selon l'établissement ; un reste à charge peut subsister pour les établissements haut de gamme.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant30 = store.garanties.create({
    unite: '€/jour',
    montant: '30€/jour',
    conditions:
      "Frais de lit et repas d'un accompagnant pendant une hospitalisation. Aucune limite de durée contractuelle mentionnée.",
    subtilite: '',
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr80 = store.garanties.create({
    unite: '€/jour',
    montant: '80€/jour',
    conditions:
      "Chambre particulière en soins médicaux et réadaptation, hors hospitalisation psychiatrique. Limitée à 30 jours par séjour.",
    subtilite:
      "Au-delà de 30 jours de séjour, plus aucune prise en charge de la chambre particulière. L'hospitalisation psychiatrique est exclue.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam250BR = store.garanties.create({
    unite: '% BR',
    montant: '250% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (y compris soins externes et à domicile). Médecins DPTAM. Bonus fidélité après 1 an d'adhésion : 275% BR. Bonus fidélité après 2 ans : 300% BR.",
    subtilite:
      "Le bonus fidélité fait progresser automatiquement la prise en charge après 1 an puis 2 ans d'adhésion, sans démarche de votre part.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam200BRSansBonus = store.garanties.create({
    unite: '% BR',
    montant: '200% BR',
    conditions:
      "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale. Médecins non DPTAM. Pas de bonus fidélité sur ce poste (montant déjà au plafond contractuel non DPTAM).",
    subtilite:
      "200% BR représente le plafond contractuel pour les médecins non DPTAM en soins courants. Au-delà, le dépassement d'honoraires reste entièrement à votre charge.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo250BR = store.garanties.create({
    unite: '% BR',
    montant: '250% BR',
    conditions:
      "Honoraires paramédicaux, analyses et examens de laboratoire (y compris soins externes et à domicile). Bonus fidélité après 1 an d'adhésion : 275% BR.",
    subtilite:
      "Le bonus fidélité est automatique après 1 an d'adhésion, sans démarche de votre part.",
  });
  const garantieMaterielMedical250BR = store.garanties.create({
    unite: '% BR',
    montant: '250% BR',
    conditions:
      "Prothèses orthopédiques, petit et gros appareillage. Hors prothèse auditive et accessoire optique (traités dans le module Optique / Dentaire / Audiologie).",
    subtilite:
      "Couvre le grand appareillage (fauteuil roulant, lit médicalisé, etc.) au même titre que les prothèses orthopédiques et le petit appareillage.",
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });

  composants['HSC_N6'] = store.composants.create({
    nom: 'Module Hospitalisation / Soins Courants - Niveau 6',
    type: 'BASE',
    garanties: [
      garantieHonorairesHospiDptam300BR,
      garantieHonorairesHospiNonDptam200BR,
      garantieChambreParticuliereHospi80,
      garantieFraisAccompagnant30,
      garantieChambreParticuliereSmr80,
      garantieHonorairesSoinsCourantsDptam250BR,
      garantieHonorairesSoinsCourantsNonDptam200BRSansBonus,
      garantieParamedicauxLabo250BR,
      garantieMaterielMedical250BR,
      ...garantiesHscPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module ODA - Niveau 1 ---------------------------------------------------
  const garantieSoinsDentairesSs100BR = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Soins dentaires et Inlays-Onlays remboursés par la Sécurité sociale.",
    subtilite: '',
  });
  const garantieProthesesOffreLibre100BR = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100% Santé). Pas de bonus fidélité à ce niveau.",
    subtilite:
      "Couverture au niveau de la base de remboursement. Le prix d'une prothèse dentaire hors 100% Santé (1 000 à 2 500€ selon les actes) laisse un reste à charge très significatif à ce niveau de prise en charge.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples100BR = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres simples (catégorie 1). Renouvellement tous les 2 ans minimum (1 an si enfant <16 ans ou évolution de la vue).",
    subtilite:
      "Couverture au niveau de la base de remboursement de la Sécurité sociale. La base de remboursement sur l'optique est très faible (quelques euros) ; en pratique, la prise en charge de la monture et des verres en Classe B est quasi-nulle à ce niveau.",
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes100BR = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres complexes ou très complexes (catégorie 2 ou 3), ou 1 monture + 1 verre simple + 1 verre complexe. Renouvellement tous les 2 ans minimum (1 an si enfant <16 ans ou évolution de la vue).",
    subtilite:
      "Couverture au niveau de la base de remboursement. La base étant très faible, le reste à charge sur des verres complexes ou très complexes est très important à ce niveau.",
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieAdaptationOptique100BR = store.garanties.create({
    unite: '% BR',
    montant: '100% BR',
    conditions:
      "Prestations d'adaptation de la correction visuelle pour 1 équipement complet Classe B.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N1'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 1',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs100BR,
      garantieProthesesOffreLibre100BR,
      garantiePlafondProthesesSansPlafond,
      garantieOptiqueClasseBSimples100BR,
      garantieOptiqueClasseBComplexes100BR,
      garantieAdaptationOptique100BR,
      ...garantiesOdaPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module ODA - Niveau 2 ---------------------------------------------------
  const garantieSoinsDentairesSs125BR = store.garanties.create({
    unite: '% BR',
    montant: '125% BR',
    conditions:
      "Soins dentaires et Inlays-Onlays remboursés par la Sécurité sociale.",
    subtilite: '',
  });
  const garantieProthesesOffreLibre125BR = store.garanties.create({
    unite: '% BR',
    montant: '125% BR',
    conditions:
      "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100% Santé). Bonus fidélité après 2 ans d'adhésion : 175% BR.",
    subtilite:
      "Le bonus fidélité fait progresser automatiquement la prise en charge après 2 ans d'adhésion, sans démarche de votre part.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples100 = store.garanties.create({
    unite: 'forfait €',
    montant: '100€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres simples (catégorie 1). Monture limitée à 100€ en Classe B. Renouvellement tous les 2 ans minimum (1 an si enfant <16 ans ou évolution de la vue). Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Bonus fidélité après 2 ans d'adhésion : 175€.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur, et couvre monture + 2 verres simples. Le bonus fidélité augmente automatiquement le forfait après 2 ans d'adhésion.",
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes200SansBonus = store.garanties.create({
    unite: 'forfait €',
    montant: '200€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres complexes ou très complexes (catégorie 2 ou 3), ou 1 monture + 1 verre simple + 1 verre complexe. Mêmes conditions de renouvellement que la catégorie 1. Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Pas de bonus fidélité à ce niveau.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur. Le prix réel d'un équipement avec verres complexes peut largement dépasser ce forfait ; un reste à charge est probable.",
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N2'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 2',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs125BR,
      garantieProthesesOffreLibre125BR,
      garantiePlafondProthesesSansPlafond,
      garantieOptiqueClasseBSimples100,
      garantieOptiqueClasseBComplexes200SansBonus,
      garantieAdaptationOptique50FraisReels,
      ...garantiesOdaPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module ODA - Niveau 3 ---------------------------------------------------
  const garantieSoinsDentairesSs150BR = store.garanties.create({
    unite: '% BR',
    montant: '150% BR',
    conditions:
      "Soins dentaires et Inlays-Onlays remboursés par la Sécurité sociale.",
    subtilite: '',
  });
  const garantieProthesesOffreLibre150BR = store.garanties.create({
    unite: '% BR',
    montant: '150% BR',
    conditions:
      "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100% Santé). Bonus fidélité après 2 ans d'adhésion : 200% BR.",
    subtilite:
      "Le bonus fidélité fait progresser automatiquement la prise en charge après 2 ans d'adhésion, sans démarche de votre part.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples150 = store.garanties.create({
    unite: 'forfait €',
    montant: '150€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres simples (catégorie 1). Monture limitée à 100€ en Classe B. Renouvellement tous les 2 ans minimum (1 an si enfant <16 ans ou évolution de la vue). Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Bonus fidélité après 2 ans d'adhésion : 225€.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur. Le bonus fidélité augmente automatiquement le forfait après 2 ans d'adhésion.",
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes200AvecBonus = store.garanties.create({
    unite: 'forfait €',
    montant: '200€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres complexes ou très complexes (catégorie 2 ou 3), ou 1 monture + 1 verre simple + 1 verre complexe. Mêmes conditions de renouvellement que la catégorie 1. Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Bonus fidélité après 2 ans d'adhésion : 300€.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur. Le prix réel d'un équipement avec verres complexes peut dépasser ce forfait ; un reste à charge est possible.",
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N3'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 3',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs150BR,
      garantieProthesesOffreLibre150BR,
      garantiePlafondProthesesSansPlafond,
      garantieOptiqueClasseBSimples150,
      garantieOptiqueClasseBComplexes200AvecBonus,
      garantieAdaptationOptique50FraisReels,
      ...garantiesOdaPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module ODA - Niveau 4 ---------------------------------------------------
  const garantieSoinsDentairesSs200BR = store.garanties.create({
    unite: '% BR',
    montant: '200% BR',
    conditions:
      "Soins dentaires et Inlays-Onlays remboursés par la Sécurité sociale.",
    subtilite: '',
  });
  const garantieProthesesOffreLibre200BR = store.garanties.create({
    unite: '% BR',
    montant: '200% BR',
    conditions:
      "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100% Santé). Bonus fidélité après 2 ans d'adhésion : 250% BR.",
    subtilite:
      "Le bonus fidélité fait progresser automatiquement la prise en charge après 2 ans d'adhésion, sans démarche de votre part.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondProtheses1500 = store.garanties.create({
    unite: "€/an d'adhésion",
    montant: '1 500€',
    conditions:
      "Plafond annuel applicable au remboursement des prothèses Offre Modérée et Offre Libre, hors dispositif 100% Santé. Au-delà du plafond, remboursement réduit à 100% BR uniquement.",
    subtilite:
      "Au-delà de 1 500€ de remboursement cumulé sur l'année, la prise en charge bascule à 100% BR, même si le pourcentage affiché pour les prothèses est plus élevé.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples200 = store.garanties.create({
    unite: 'forfait €',
    montant: '200€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres simples (catégorie 1). Monture limitée à 100€ en Classe B. Renouvellement tous les 2 ans minimum (1 an si enfant <16 ans ou évolution de la vue). Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Bonus fidélité après 2 ans d'adhésion : 275€.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur. Le bonus fidélité augmente automatiquement le forfait après 2 ans d'adhésion.",
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes250 = store.garanties.create({
    unite: 'forfait €',
    montant: '250€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres complexes ou très complexes (catégorie 2 ou 3), ou 1 monture + 1 verre simple + 1 verre complexe. Mêmes conditions de renouvellement que la catégorie 1. Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Bonus fidélité après 2 ans d'adhésion : 350€.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur. Le bonus fidélité augmente automatiquement le forfait après 2 ans d'adhésion.",
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N4'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 4',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs200BR,
      garantieProthesesOffreLibre200BR,
      garantiePlafondProtheses1500,
      garantieOptiqueClasseBSimples200,
      garantieOptiqueClasseBComplexes250,
      garantieAdaptationOptique50FraisReels,
      ...garantiesOdaPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module ODA - Niveau 5 ---------------------------------------------------
  const garantieSoinsDentairesSs250BR = store.garanties.create({
    unite: '% BR',
    montant: '250% BR',
    conditions:
      "Soins dentaires et Inlays-Onlays remboursés par la Sécurité sociale.",
    subtilite: '',
  });
  const garantieProthesesOffreLibre250BR = store.garanties.create({
    unite: '% BR',
    montant: '250% BR',
    conditions:
      "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100% Santé). Bonus fidélité après 2 ans d'adhésion : 300% BR.",
    subtilite:
      "Le bonus fidélité fait progresser automatiquement la prise en charge après 2 ans d'adhésion, sans démarche de votre part.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondProtheses1800 = store.garanties.create({
    unite: "€/an d'adhésion",
    montant: '1 800€',
    conditions:
      "Plafond annuel applicable au remboursement des prothèses Offre Modérée et Offre Libre, hors dispositif 100% Santé. Au-delà du plafond, remboursement réduit à 100% BR uniquement.",
    subtilite:
      "Au-delà de 1 800€ de remboursement cumulé sur l'année, la prise en charge bascule à 100% BR, même si le pourcentage affiché pour les prothèses est plus élevé.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples250 = store.garanties.create({
    unite: 'forfait €',
    montant: '250€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres simples (catégorie 1). Monture limitée à 100€ en Classe B. Renouvellement tous les 2 ans minimum (1 an si enfant <16 ans ou évolution de la vue). Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Bonus fidélité après 2 ans d'adhésion : 325€.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur. Le bonus fidélité augmente automatiquement le forfait après 2 ans d'adhésion.",
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes300 = store.garanties.create({
    unite: 'forfait €',
    montant: '300€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres complexes ou très complexes (catégorie 2 ou 3), ou 1 monture + 1 verre simple + 1 verre complexe. Mêmes conditions de renouvellement que la catégorie 1. Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Bonus fidélité après 2 ans d'adhésion : 400€.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur. Le bonus fidélité augmente automatiquement le forfait après 2 ans d'adhésion.",
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N5'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 5',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs250BR,
      garantieProthesesOffreLibre250BR,
      garantiePlafondProtheses1800,
      garantieOptiqueClasseBSimples250,
      garantieOptiqueClasseBComplexes300,
      garantieAdaptationOptique50FraisReels,
      ...garantiesOdaPartagees,
    ],
    caracteristiques: [],
  });

  // --- Module ODA - Niveau 6 ---------------------------------------------------
  const garantieSoinsDentairesSs300BR = store.garanties.create({
    unite: '% BR',
    montant: '300% BR',
    conditions:
      "Soins dentaires et Inlays-Onlays remboursés par la Sécurité sociale.",
    subtilite: '',
  });
  const garantieProthesesOffreLibre300BR = store.garanties.create({
    unite: '% BR',
    montant: '300% BR',
    conditions:
      "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100% Santé). Bonus fidélité après 2 ans d'adhésion : 350% BR.",
    subtilite:
      "Le bonus fidélité fait progresser automatiquement la prise en charge après 2 ans d'adhésion, sans démarche de votre part.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondProtheses2000 = store.garanties.create({
    unite: "€/an d'adhésion",
    montant: '2 000€',
    conditions:
      "Plafond annuel applicable au remboursement des prothèses Offre Modérée et Offre Libre, hors dispositif 100% Santé. Au-delà du plafond, remboursement réduit à 100% BR uniquement.",
    subtilite:
      "Au-delà de 2 000€ de remboursement cumulé sur l'année, la prise en charge bascule à 100% BR, même si le pourcentage affiché pour les prothèses est plus élevé.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples300 = store.garanties.create({
    unite: 'forfait €',
    montant: '300€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres simples (catégorie 1). Monture limitée à 100€ en Classe B. Renouvellement tous les 2 ans minimum (1 an si enfant <16 ans ou évolution de la vue). Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Bonus fidélité après 2 ans d'adhésion : 375€.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur. Le bonus fidélité augmente automatiquement le forfait après 2 ans d'adhésion.",
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes350 = store.garanties.create({
    unite: 'forfait €',
    montant: '350€',
    conditions:
      "Équipement optique Offre libre Classe B : 1 monture + 2 verres complexes ou très complexes (catégorie 2 ou 3), ou 1 monture + 1 verre simple + 1 verre complexe. Mêmes conditions de renouvellement que la catégorie 1. Non cumulable d'une année sur l'autre. Le forfait inclut le remboursement SS et le ticket modérateur. Bonus fidélité après 2 ans d'adhésion : 450€.",
    subtilite:
      "Le forfait inclut la Sécurité sociale et le ticket modérateur. Le bonus fidélité augmente automatiquement le forfait après 2 ans d'adhésion.",
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N6'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 6',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs300BR,
      garantieProthesesOffreLibre300BR,
      garantiePlafondProtheses2000,
      garantieOptiqueClasseBSimples300,
      garantieOptiqueClasseBComplexes350,
      garantieAdaptationOptique50FraisReels,
      ...garantiesOdaPartagees,
    ],
    caracteristiques: [],
  });

  // --- Renfort Confort - Niveau 1 ----------------------------------------------
  const garantieSuppChambreParticuliere10 = store.garanties.create({
    unite: '€/jour',
    montant: '+10€/jour',
    conditions:
      "Supplément qui s'ajoute au forfait chambre particulière du module Hospitalisation / Soins Courants du contrat principal. Le montant total de prise en charge est donc le forfait du module de base + ce supplément.",
    subtilite:
      "Le document ne précise pas si ce supplément s'applique aussi aux séjours en soins médicaux et de réadaptation (SMR) ou uniquement à l'hospitalisation en médecine, chirurgie et maternité.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieMedicamentsHorsSs30 = store.garanties.create({
    unite: '€/an',
    montant: '30€/an',
    conditions:
      "Par année d'adhésion. Médicaments et vaccins prescrits non remboursés par la Sécurité sociale. Une ordonnance est requise ; l'automédication n'est pas couverte.",
    subtilite:
      "Un vaccin non remboursé (grippe hors population cible, vaccin voyage) coûte entre 20€ et 100€ par injection : le plafond annuel peut être épuisé par une seule injection.",
  });
  const garantieMedecinesNaturelles80 = store.garanties.create({
    unite: '€/an',
    montant: '80€/an (plafond 40€ par séance)',
    conditions:
      "Par année d'adhésion. Maximum 40€ remboursés par séance. Praticiens couverts : ostéopathe, homéopathe, acupuncteur, naturopathe, étiopathe, diététicien, chiropracteur, micro-kinésithérapeute, podologue, réflexologue, pédicure, sophrologue, luminothérapeute, hypnothérapeute.",
    subtilite:
      "Le coût réel d'une séance d'ostéopathie ou de naturopathie est généralement de 50€ à 80€. Le plafond par séance de 40€ laisse donc un reste à charge de 10€ à 40€ par séance, en plus de la limitation annuelle.",
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieChirurgieRefractive125 = store.garanties.create({
    unite: '€/an',
    montant: '125€/an',
    conditions:
      "Par année d'adhésion. Chirurgie réfractive et traitement au laser.",
    subtilite:
      "Le coût réel d'une chirurgie réfractive (LASIK, PKR) est de 1 000€ à 3 000€ par œil. Le document ne précise pas si le forfait est par œil ou global pour les deux yeux, ni si les traitements au laser non réfractifs (ex : rétine) sont inclus.",
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieLentillesForfait75 = store.garanties.create({
    unite: '€/an',
    montant: '75€/an',
    conditions:
      "Par année d'adhésion. Couvre aussi bien les lentilles remboursées que les lentilles non remboursées par la Sécurité sociale. Complémentaire de la garantie « Lentilles remboursées par la SS » du module de base.",
    subtilite:
      "Le coût annuel de lentilles jetables journalières est de 400€ à 800€ ; ce forfait couvre environ 10% à 19% de ce budget. Le document ne précise pas si les lentilles de couleur sans correction, les lentilles rigides ou les lentilles orthokératologiques sont incluses.",
    besoin: catalogue.get('LENTILLES'),
  });

  composants['Confort_N1'] = store.composants.create({
    nom: 'Renfort Confort - Niveau 1',
    type: 'RENFORT',
    garanties: [
      garantieSuppChambreParticuliere10,
      garantieMedicamentsHorsSs30,
      garantieMedecinesNaturelles80,
      garantieChirurgieRefractive125,
      garantieLentillesForfait75,
    ],
    caracteristiques: [],
  });

  // --- Renfort Confort - Niveau 2 ----------------------------------------------
  const garantieSuppChambreParticuliere20 = store.garanties.create({
    unite: '€/jour',
    montant: '+20€/jour',
    conditions:
      "Supplément qui s'ajoute au forfait chambre particulière du module Hospitalisation / Soins Courants du contrat principal. Le montant total de prise en charge est donc le forfait du module de base + ce supplément.",
    subtilite:
      "Le document ne précise pas si ce supplément s'applique aussi aux séjours en soins médicaux et de réadaptation (SMR) ou uniquement à l'hospitalisation en médecine, chirurgie et maternité.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieMedicamentsHorsSs70 = store.garanties.create({
    unite: '€/an',
    montant: '70€/an',
    conditions:
      "Par année d'adhésion. Médicaments et vaccins prescrits non remboursés par la Sécurité sociale. Une ordonnance est requise ; l'automédication n'est pas couverte.",
    subtilite:
      "Un vaccin non remboursé coûte généralement entre 20€ et 100€ par injection : ce plafond annuel couvre environ 1 à 3 injections selon les prix pratiqués.",
  });
  const garantieMedecinesNaturelles180 = store.garanties.create({
    unite: '€/an',
    montant: '180€/an (plafond 40€ par séance)',
    conditions:
      "Par année d'adhésion. Maximum 40€ remboursés par séance. Praticiens couverts : ostéopathe, homéopathe, acupuncteur, naturopathe, étiopathe, diététicien, chiropracteur, micro-kinésithérapeute, podologue, réflexologue, pédicure, sophrologue, luminothérapeute, hypnothérapeute.",
    subtilite:
      "Le coût réel d'une séance d'ostéopathie ou de naturopathie est généralement de 50€ à 80€. Le plafond par séance de 40€ laisse un reste à charge de 10€ à 40€ par séance, en plus de la limitation annuelle.",
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieChirurgieRefractive250 = store.garanties.create({
    unite: '€/an',
    montant: '250€/an',
    conditions:
      "Par année d'adhésion. Chirurgie réfractive et traitement au laser.",
    subtilite:
      "Le coût réel d'une chirurgie réfractive (LASIK, PKR) est de 1 000€ à 3 000€ par œil. Le document ne précise pas si le forfait est par œil ou global pour les deux yeux, ni si les traitements au laser non réfractifs (ex : rétine) sont inclus.",
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieLentillesForfait150 = store.garanties.create({
    unite: '€/an',
    montant: '150€/an',
    conditions:
      "Par année d'adhésion. Couvre aussi bien les lentilles remboursées que les lentilles non remboursées par la Sécurité sociale. Complémentaire de la garantie « Lentilles remboursées par la SS » du module de base.",
    subtilite:
      "Le coût annuel de lentilles jetables journalières est de 400€ à 800€ ; ce forfait couvre environ 19% à 38% de ce budget.",
    besoin: catalogue.get('LENTILLES'),
  });

  const caractConditionAccesConfortN2 = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'condition_acces',
    valeur:
      "Niveau 2 accessible uniquement si le Module Hospitalisation / Soins Courants du contrat principal est souscrit au niveau 3 ou plus.",
  });

  composants['Confort_N2'] = store.composants.create({
    nom: 'Renfort Confort - Niveau 2',
    type: 'RENFORT',
    garanties: [
      garantieSuppChambreParticuliere20,
      garantieMedicamentsHorsSs70,
      garantieMedecinesNaturelles180,
      garantieChirurgieRefractive250,
      garantieLentillesForfait150,
    ],
    caracteristiques: [caractConditionAccesConfortN2],
  });

  // --- Renfort Senior - Niveau 1 -----------------------------------------------
  const garantieCureThermaleFraisAnnexes125 = store.garanties.create({
    unite: '€/an',
    montant: '125€/an',
    conditions:
      "Par année d'adhésion. Forfait frais annexes d'une cure thermale remboursée par la Sécurité sociale (ce qui implique une prescription médicale et un accord préalable de la caisse). Concerne les frais annexes (hébergement, transport, repas), pas les soins thermaux eux-mêmes.",
    subtilite:
      "Le document ne précise pas la liste exacte des frais annexes éligibles ni si le forfait est par cure ou global pour l'année lorsque plusieurs cures sont prescrites dans la même année.",
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantieDentairesHorsSsProtheses150 = store.garanties.create({
    unite: '€/an',
    montant: '150€/an',
    conditions:
      "Par année d'adhésion. Forfait fongible commun aux prothèses, à l'implantologie et à la parodontologie non remboursées par la Sécurité sociale (150€/an global sur ces trois postes).",
    subtilite:
      "Le forfait est fongible entre prothèses, implants et parodontologie : chaque euro consommé sur un de ces postes réduit d'autant le reste disponible pour les autres. Face aux coûts réels d'une prothèse non SS (quelques centaines d'euros), le forfait ne couvre qu'une partie modeste.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieDentairesHorsSsImplants150 = store.garanties.create({
    unite: '€/an',
    montant: '150€/an',
    conditions:
      "Par année d'adhésion. Forfait fongible commun aux prothèses, à l'implantologie et à la parodontologie non remboursées par la Sécurité sociale (150€/an global sur ces trois postes).",
    subtilite:
      "Le coût réel d'un implant dentaire est de 1 000€ à 2 500€ par implant. Ce forfait, fongible avec les prothèses et la parodontologie, ne constitue pas une couverture significative de l'implantologie.",
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieDentairesHorsSsParodonto150 = store.garanties.create({
    unite: '€/an',
    montant: '150€/an',
    conditions:
      "Par année d'adhésion. Forfait fongible commun aux prothèses, à l'implantologie et à la parodontologie non remboursées par la Sécurité sociale (150€/an global sur ces trois postes).",
    subtilite:
      "Le coût d'un traitement parodontologique complet est de 500€ à 1 500€. Ce forfait, fongible avec les prothèses et l'implantologie, peut couvrir une partie d'un acte mais pas un traitement lourd.",
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieAuditifsClasseIiComplement225 = store.garanties.create({
    unite: '€/oreille',
    montant: '225€/oreille',
    conditions:
      "Par oreille appareillée. Forfait qui vient en complément du remboursement prévu par le module de base pour les équipements Classe II (100% BR).",
    subtilite:
      "Le prix moyen d'un équipement auditif Classe II est de 1 000€ à 2 000€ par oreille. Après remboursement SS (240€ en BR) et 100% BR du module de base, ce complément réduit mais ne supprime pas le reste à charge.",
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });

  composants['Senior_N1'] = store.composants.create({
    nom: 'Renfort Senior - Niveau 1',
    type: 'RENFORT',
    garanties: [
      garantieCureThermaleFraisAnnexes125,
      garantieDentairesHorsSsProtheses150,
      garantieDentairesHorsSsImplants150,
      garantieDentairesHorsSsParodonto150,
      garantieAuditifsClasseIiComplement225,
    ],
    caracteristiques: [],
  });

  // --- Renfort Senior - Niveau 2 -----------------------------------------------
  const garantieCureThermaleFraisAnnexes250 = store.garanties.create({
    unite: '€/an',
    montant: '250€/an',
    conditions:
      "Par année d'adhésion. Forfait frais annexes d'une cure thermale remboursée par la Sécurité sociale (prescription médicale et accord préalable de la caisse requis). Concerne les frais annexes (hébergement, transport, repas), pas les soins thermaux eux-mêmes.",
    subtilite:
      "Le document ne précise pas la liste exacte des frais annexes éligibles ni si le forfait est par cure ou global pour l'année lorsque plusieurs cures sont prescrites dans la même année.",
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantieDentairesHorsSsProtheses300 = store.garanties.create({
    unite: '€/an',
    montant: '300€/an',
    conditions:
      "Par année d'adhésion. Forfait fongible commun aux prothèses, à l'implantologie et à la parodontologie non remboursées par la Sécurité sociale (300€/an global sur ces trois postes).",
    subtilite:
      "Le forfait est fongible entre prothèses, implants et parodontologie : chaque euro consommé sur un de ces postes réduit d'autant le reste disponible pour les autres.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieDentairesHorsSsImplants300 = store.garanties.create({
    unite: '€/an',
    montant: '300€/an',
    conditions:
      "Par année d'adhésion. Forfait fongible commun aux prothèses, à l'implantologie et à la parodontologie non remboursées par la Sécurité sociale (300€/an global sur ces trois postes).",
    subtilite:
      "Le coût réel d'un implant dentaire est de 1 000€ à 2 500€ par implant. Ce forfait, fongible avec les prothèses et la parodontologie, ne constitue pas une couverture significative de l'implantologie.",
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieDentairesHorsSsParodonto300 = store.garanties.create({
    unite: '€/an',
    montant: '300€/an',
    conditions:
      "Par année d'adhésion. Forfait fongible commun aux prothèses, à l'implantologie et à la parodontologie non remboursées par la Sécurité sociale (300€/an global sur ces trois postes).",
    subtilite:
      "Le coût d'un traitement parodontologique complet est de 500€ à 1 500€. Ce forfait, fongible avec les prothèses et l'implantologie, peut couvrir une partie d'un traitement.",
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieAuditifsClasseIiComplement450 = store.garanties.create({
    unite: '€/oreille',
    montant: '450€/oreille',
    conditions:
      "Par oreille appareillée. Forfait qui vient en complément du remboursement prévu par le module de base pour les équipements Classe II (100% BR).",
    subtilite:
      "Le prix moyen d'un équipement auditif Classe II est de 1 000€ à 2 000€ par oreille. Après remboursement SS (240€ en BR) et 100% BR du module de base, ce complément réduit sensiblement le reste à charge sans toujours le supprimer.",
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });

  const caractConditionAccesSeniorN2 = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'condition_acces',
    valeur:
      "Niveau 2 accessible uniquement si le Module Hospitalisation / Soins Courants du contrat principal est souscrit au niveau 3 ou plus.",
  });

  composants['Senior_N2'] = store.composants.create({
    nom: 'Renfort Senior - Niveau 2',
    type: 'RENFORT',
    garanties: [
      garantieCureThermaleFraisAnnexes250,
      garantieDentairesHorsSsProtheses300,
      garantieDentairesHorsSsImplants300,
      garantieDentairesHorsSsParodonto300,
      garantieAuditifsClasseIiComplement450,
    ],
    caracteristiques: [caractConditionAccesSeniorN2],
  });

  // ==============================================================================
  // Offres (configurations souscriptibles)
  // ==============================================================================
  const offres: Offre[] = [];

  const hscIds = ['HSC_N1', 'HSC_N2', 'HSC_N3', 'HSC_N4', 'HSC_N5', 'HSC_N6'];
  const odaIds = ['ODA_N1', 'ODA_N2', 'ODA_N3', 'ODA_N4', 'ODA_N5', 'ODA_N6'];
  const niveauxRenfort: Array<null | 'N1' | 'N2'> = [null, 'N1', 'N2'];

  for (const hscId of hscIds) {
    const niveauHsc = Number(hscId.slice(-1));
    for (const odaId of odaIds) {
      const niveauOda = Number(odaId.slice(-1));
      if (Math.abs(niveauHsc - niveauOda) > 2) continue;

      for (const niveauConfort of niveauxRenfort) {
        if (niveauConfort === 'N2' && niveauHsc < 3) continue;

        for (const niveauSenior of niveauxRenfort) {
          if (niveauSenior === 'N2' && niveauHsc < 3) continue;
          if (
            niveauConfort !== null &&
            niveauSenior !== null &&
            niveauConfort !== niveauSenior
          ) {
            continue;
          }

          const composantsSelection: Composant[] = [
            composants[hscId],
            composants[odaId],
          ];
          const nomParts = [`HSC N${niveauHsc} / ODA N${niveauOda}`];

          if (niveauConfort !== null) {
            composantsSelection.push(composants[`Confort_${niveauConfort}`]);
            nomParts.push(`Confort ${niveauConfort}`);
          }
          if (niveauSenior !== null) {
            composantsSelection.push(composants[`Senior_${niveauSenior}`]);
            nomParts.push(`Senior ${niveauSenior}`);
          }

          offres.push(
            store.offres.create({
              nom: `APRIL Flexi Santé ${nomParts.join(' + ')}`,
              assureur: 'APRIL',
              composants: composantsSelection,
              caracteristiques: caracteristiquesGamme,
              anglesParAxe: ANGLES_GAMME,
            }),
          );
        }
      }
    }
  }

  return offres;
}
