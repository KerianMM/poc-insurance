import type { Offre, CaracteristiqueStructurelle, Composant } from '../offre.ts';
import type { Store } from '../store.ts';
import type { BesoinCatalogue } from '../catalogue-besoins.ts';
import type { VoisinageOffre, VoisinagesGamme } from './voisinages-gamme.ts';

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

export interface ResultatSeedAprilFlexiSante {
  readonly offres: Offre[];
  readonly voisinages: VoisinagesGamme;
  /**
   * Identifiant de l'offre de base de la gamme (HSC N1 + ODA N1, sans
   * renfort). Utilisée par l'adaptateur comparateur pour servir
   * `configurationDeBase('APRIL')` côté port.
   */
  readonly baseOffreId: string;
  /**
   * Niveau max figé par besoin pour la gamme APRIL. Clés conformes aux
   * besoins exposés par la gamme ; valeurs strictement positives.
   */
  readonly niveauxMaxParPoste: Readonly<Record<string, number>>;
  /**
   * Pour chaque offre, le `niveauCourant` de chaque besoin exposé par
   * la gamme. Valeurs ∈ [0, niveauMax]. Utilisé par l'adaptateur pour
   * construire les `CurseurPoste` lors du `chargerOffre`.
   */
  readonly niveauxCourantsParOffre: ReadonlyMap<string, Readonly<Record<string, number>>>;
}

export function seedAprilFlexiSante(
  store: Store,
  catalogue: BesoinCatalogue,
): ResultatSeedAprilFlexiSante {
  // ==============================================================================
  // Caractéristiques structurelles globales (partagées par toutes les Offres)
  // ==============================================================================
  const caractModulabilite = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'modulabilite',
    valeur:
      "Le contrat se compose de deux modules choisis indépendamment : Hospitalisation & Soins Courants d'un côté, Optique / Dentaire / Audio de l'autre. Chaque module se règle sur 6 niveaux, avec un écart maximum de 2 niveaux entre les deux — utile pour renforcer le dentaire ou l'hospitalisation sans booster le reste.",
  });
  const caractBonusFidelite = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'bonus_fidelite',
    valeur:
      "Sur plusieurs postes (hospitalisation, soins courants, prothèses dentaires, optique hors 100% Santé, paramédical), le remboursement augmente automatiquement après 1 ou 2 ans d'adhésion sans démarche à faire.",
  });
  const caractExtensibilite = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'extensibilite',
    valeur:
      "Deux renforts facultatifs (Confort et Senior) peuvent être ajoutés, chacun en deux niveaux. Le niveau le plus élevé n'est accessible qu'à partir du niveau 3 sur le module Hospitalisation & Soins Courants, et les deux renforts ne se cumulent que s'ils sont souscrits au même niveau.",
  });
  const caractComplexiteStructurelle = store.caracteristiquesStructurelles.create({
    axe: 'LISIBILITE',
    cle: 'complexite_structurelle',
    valeur:
      "Les montants dépendent à la fois du niveau choisi et de l'ancienneté dans le contrat : le bonus fidélité se déclenche en deux paliers (1 an puis 2 ans selon les postes), et sur l'optique hors 100% Santé le remboursement passe d'un pourcentage au niveau le plus bas à un forfait fixe aux niveaux supérieurs. Comparer deux offres suppose de fixer le même horizon d'ancienneté.",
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
    montant: 'intégral',
    perimetre: "Frais de séjour en secteur conventionné (hébergement et traitement) en médecine, chirurgie et hospitalisation à domicile",
    contraintes: [],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieFraisSejourMaternite = store.garanties.create({
    unite: 'frais réels',
    montant: 'intégral',
    perimetre: "Frais de séjour en secteur conventionné pour une hospitalisation maternité (hébergement et traitement)",
    contraintes: [
      { categorie: 'alerte', libelle: "Couvre l'hospitalisation pour maternité mais pas les forfaits naissance, allocations ni les garanties maternité hors hospitalisation" },
    ],
    besoin: catalogue.get('MATERNITE'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieForfaitJournalierHospi = store.garanties.create({
    unite: 'frais réels',
    montant: 'intégral',
    perimetre: "Forfait journalier hospitalier (participation aux frais d'hébergement)",
    contraintes: [
      { categorie: 'alerte', libelle: "Montant réglementé fixe (20 €/jour en hôpital, 15 €/jour en psychiatrie) — prise en charge intégrale de ce montant, pas un remboursement variable" },
    ],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieFraisSejourSmr = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Frais de séjour en soins médicaux et réadaptation (SMR) et psychiatrie, secteur conventionné",
    contraintes: [],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieForfaitJournalierSmr = store.garanties.create({
    unite: 'frais réels',
    montant: 'intégral',
    perimetre: "Forfait journalier en séjour SMR ou psychiatrie",
    contraintes: [
      { categorie: 'alerte', libelle: "Montant réglementé fixe pris en charge intégralement (même logique que le forfait journalier hospitalier standard)" },
    ],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHonorairesSmr = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Honoraires et frais médicaux en soins médicaux et réadaptation (SMR) et psychiatrie, secteur conventionné",
    contraintes: [],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieForfaitPatientUrgences = store.garanties.create({
    unite: 'frais réels',
    montant: 'intégral',
    perimetre: "Forfait Patient Urgences et actes lourds",
    contraintes: [
      { categorie: 'alerte', libelle: "Montant réglementé fixe (19,61 € en 2024) pris en charge intégralement" },
    ],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieTransport = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Transport sanitaire pris en charge par la Sécurité sociale",
    contraintes: [],
  });
  const garantieMedicamentsSs = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Médicaments remboursés par la Sécurité sociale (couvre le ticket modérateur)",
    contraintes: [
      { categorie: 'alerte', libelle: "Les médicaments non remboursés par la Sécurité sociale ne sont pas pris en charge" },
    ],
  });
  const garantiePsychologuesSs = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Séances avec un psychologue conventionné remboursées par la Sécurité sociale",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Dispositif MonParcoursPsy — limites en nombre de séances par an et conditions d'accès appliquées côté Sécurité sociale" },
    ],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  const garantieCureThermaleSs = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Cure thermale — uniquement les soins pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'alerte', libelle: "Les frais annexes d'une cure thermale (hébergement, transport) ne sont pas couverts" },
    ],
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantieDepensesEtrangerSs = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Dépenses médicales engagées à l'étranger remboursées par la Sécurité sociale française",
    contraintes: [
      { categorie: 'alerte', libelle: "Pas de couverture hors du cadre de remboursement de la Sécurité sociale française" },
    ],
  });

  const garantiesHscPartagees: Composant['garanties'] = [
    garantieFraisSejourHospi,
    garantieFraisSejourMaternite,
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
    montant: 'intégral',
    perimetre: "Soins et prothèses dentaires du dispositif 100 % Santé (tarifs plafonnés par la réglementation)",
    contraintes: [],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieOrthodontieSs = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Orthodontie remboursée par la Sécurité sociale",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Réservé aux enfants de moins de 16 ans (sauf cas exceptionnels)" },
      { categorie: 'alerte', libelle: "L'orthodontie adulte (plus de 16 ans) n'est généralement pas remboursée par la Sécurité sociale et n'entre donc pas dans cette garantie" },
    ],
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieOptique100SanteClasseA = store.garanties.create({
    unite: 'frais réels',
    montant: 'intégral',
    perimetre: "Équipement optique 100 % Santé Classe A (1 monture + 2 verres, avec prestation d'appairage et d'adaptation de la correction visuelle)",
    contraintes: [],
    besoin: catalogue.get('OPTIQUE'),
    familleAffichageComparateur: 'OPTIQUE',
  });
  const garantieLentillesSs = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Lentilles de contact remboursées par la Sécurité sociale",
    contraintes: [
      { categorie: 'alerte', libelle: "Les lentilles non remboursées par la Sécurité sociale (majorité des cas adultes) ne sont pas prises en charge" },
    ],
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieAuditifs100SanteClasseI = store.garanties.create({
    unite: 'frais réels',
    montant: 'intégral',
    perimetre: "Équipements auditifs 100 % Santé Classe I",
    contraintes: [],
    familleAffichageComparateur: 'AUDITION',
  });
  const garantieAuditifsClasseIi = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Équipements auditifs Offre libre Classe II, par oreille",
    contraintes: [
      { categorie: 'alerte', libelle: "Coût réel d'une aide auditive Classe II : 1 500 à 2 000 € par oreille — à 100 % BR, le reste à charge peut être très élevé" },
    ],
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });
  const garantieAccessoiresAuditifs = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Accessoires et consommables auditifs",
    contraintes: [],
    familleAffichageComparateur: 'AUDITION',
  });

  const garantiesOdaPartagees: Composant['garanties'] = [
    garantieSoinsProtheses100Sante,
    garantieOrthodontieSs,
    garantieOptique100SanteClasseA,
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
    montant: '100',
    perimetre: "Prothèses orthopédiques, petit et gros appareillage (hors prothèse auditive et accessoire optique, traités dans le module Optique / Dentaire / Audiologie)",
    contraintes: [],
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  // N5 et N6 HSC : honoraires hospitalisation non DPTAM au plafond contractuel (200% BR, pas de bonus)
  const garantieHonorairesHospiNonDptam200BR = store.garanties.create({
    unite: '% BR',
    montant: '200',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins non signataires du DPTAM (non engagés dans la limitation des dépassements)",
    contraintes: [
      { categorie: 'plafond', libelle: "200 % BR représente le plafond contractuel applicable aux médecins non DPTAM — pas de bonus fidélité sur ce poste" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, le reste à charge est intégral pour l'assuré" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });

  // N2 à N6 ODA : prestations d'adaptation à 50% des frais réels
  const garantieAdaptationOptique50FraisReels = store.garanties.create({
    unite: '% frais réels',
    montant: '50',
    perimetre: "Prestations d'adaptation de la correction visuelle pour 1 équipement complet Classe B",
    contraintes: [
      { categorie: 'alerte', libelle: "Unité en pourcentage des frais réels (et non de la base de remboursement)" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });

  // ==============================================================================
  // Composants
  // ==============================================================================
  const composants: Record<string, Composant> = {};

  // --- Module HSC - Niveau 1 ---------------------------------------------------
  const garantieHonorairesHospiDptam100BR = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins signataires du DPTAM (Dispositif de Pratique Tarifaire Maîtrisée)",
    contraintes: [
      { categorie: 'alerte', libelle: "Couverture limitée à la base de remboursement — les dépassements d'honoraires facturés par le médecin DPTAM ne sont pas pris en charge" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHonorairesHospiNonDptam100BR = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins non signataires du DPTAM (non engagés dans la limitation des dépassements)",
    contraintes: [
      { categorie: 'alerte', libelle: "Couverture limitée à la base de remboursement — pour un médecin non DPTAM, les dépassements d'honoraires peuvent être importants et ne sont pas couverts" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHonorairesSoinsCourantsDptam100BRSansBonus = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (soins externes et à domicile inclus) auprès de médecins DPTAM",
    contraintes: [
      { categorie: 'alerte', libelle: "Couverture limitée à la base de remboursement — les dépassements d'honoraires des médecins DPTAM ne sont pas pris en charge" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam100BRSansBonus = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale auprès de médecins non DPTAM",
    contraintes: [
      { categorie: 'alerte', libelle: "Couverture limitée à la base de remboursement — pour les médecins non DPTAM, les dépassements d'honoraires peuvent être significatifs et ne sont pas couverts" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo100BRSansBonus = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Honoraires paramédicaux, analyses et examens de laboratoire (soins externes et à domicile inclus)",
    contraintes: [],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });

  composants['HSC_N1'] = store.composants.create({
    nom: 'Module Hospitalisation / Soins Courants - Niveau 1',
    type: 'BASE',
    garanties: [
      garantieHonorairesHospiDptam100BR,
      garantieHonorairesHospiNonDptam100BR,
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
    montant: '125',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins signataires du DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : passage à 150 % BR, sans démarche" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHonorairesHospiNonDptam105BR = store.garanties.create({
    unite: '% BR',
    montant: '105',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins non signataires du DPTAM",
    contraintes: [
      { categorie: 'alerte', libelle: "Pas de bonus fidélité sur ce poste — 105 % BR est marginalement au-dessus du remboursement de la Sécurité sociale seule, dépassements potentiellement importants à votre charge" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreParticuliereHospi30 = store.garanties.create({
    unite: '€/jour',
    montant: '30',
    perimetre: "Chambre particulière en hospitalisation (médecine, chirurgie ou maternité)",
    contraintes: [
      { categorie: 'alerte', libelle: "Coût réel d'une chambre particulière : 50 à 200 €/jour selon l'établissement — reste à charge probable" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant10 = store.garanties.create({
    unite: '€/jour',
    montant: '10',
    perimetre: "Frais de lit et repas d'un accompagnant pendant une hospitalisation",
    contraintes: [],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr30 = store.garanties.create({
    unite: '€/jour',
    montant: '30',
    perimetre: "Chambre particulière en soins médicaux et réadaptation (hors hospitalisation psychiatrique)",
    contraintes: [
      { categorie: 'plafond', libelle: "30 jours par séjour — au-delà, plus aucune prise en charge de la chambre particulière" },
      { categorie: 'eligibilite', libelle: "Hospitalisation psychiatrique exclue" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam100BRAvecBonus = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (soins externes et à domicile inclus) auprès de médecins DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité progressif : 125 % BR après 1 an d'adhésion, 150 % BR après 2 ans (automatique)" },
      { categorie: 'alerte', libelle: "À l'entrée du contrat, couverture limitée à la base de remboursement — équivalent au remboursement Sécurité sociale seule sur les dépassements" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam100BRAvecBonus = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale auprès de médecins non DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité après 1 an d'adhésion : 105 % BR" },
      { categorie: 'alerte', libelle: "Pour un médecin non DPTAM, les dépassements restent largement à votre charge même après le bonus fidélité" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo100BRAvecBonus = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Honoraires paramédicaux, analyses et examens de laboratoire (soins externes et à domicile inclus)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 1 an d'adhésion : 125 % BR, sans démarche" },
    ],
    familleAffichageComparateur: 'SOINS_COURANTS',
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
    montant: '150',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins signataires du DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : passage à 175 % BR (soit +25 % BR de prise en charge supplémentaire sur les dépassements)" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHonorairesHospiNonDptam125BR = store.garanties.create({
    unite: '% BR',
    montant: '125',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins non signataires du DPTAM",
    contraintes: [
      { categorie: 'alerte', libelle: "Pas de bonus fidélité sur ce poste — 125 % BR ne couvre qu'une partie du surcoût facturé au-delà de la base de remboursement" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreParticuliereHospi45 = store.garanties.create({
    unite: '€/jour',
    montant: '45',
    perimetre: "Chambre particulière en hospitalisation (médecine, chirurgie ou maternité)",
    contraintes: [
      { categorie: 'alerte', libelle: "Coût réel d'une chambre particulière : 50 à 200 €/jour selon l'établissement — reste à charge probable" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant15 = store.garanties.create({
    unite: '€/jour',
    montant: '15',
    perimetre: "Frais de lit et repas d'un accompagnant pendant une hospitalisation",
    contraintes: [],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr45 = store.garanties.create({
    unite: '€/jour',
    montant: '45',
    perimetre: "Chambre particulière en soins médicaux et réadaptation (hors hospitalisation psychiatrique)",
    contraintes: [
      { categorie: 'plafond', libelle: "30 jours par séjour — au-delà, plus aucune prise en charge de la chambre particulière" },
      { categorie: 'eligibilite', libelle: "Hospitalisation psychiatrique exclue" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam125BR = store.garanties.create({
    unite: '% BR',
    montant: '125',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (soins externes et à domicile inclus) auprès de médecins DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité progressif : 150 % BR après 1 an d'adhésion, 175 % BR après 2 ans (automatique)" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam105BR = store.garanties.create({
    unite: '% BR',
    montant: '105',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale auprès de médecins non DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité après 1 an d'adhésion : 125 % BR" },
      { categorie: 'alerte', libelle: "Pour un médecin non DPTAM, les dépassements restent largement à votre charge même après le bonus fidélité" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo125BR = store.garanties.create({
    unite: '% BR',
    montant: '125',
    perimetre: "Honoraires paramédicaux, analyses et examens de laboratoire (soins externes et à domicile inclus)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 1 an d'adhésion : 150 % BR, sans démarche" },
    ],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  const garantieMaterielMedical125BR = store.garanties.create({
    unite: '% BR',
    montant: '125',
    perimetre: "Prothèses orthopédiques, petit et gros appareillage (hors prothèse auditive et accessoire optique, traités dans le module Optique / Dentaire / Audiologie)",
    contraintes: [],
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
    montant: '200',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins signataires du DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : passage à 225 % BR (soit +25 % BR sur les dépassements)" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHonorairesHospiNonDptam150BR = store.garanties.create({
    unite: '% BR',
    montant: '150',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins non signataires du DPTAM",
    contraintes: [
      { categorie: 'alerte', libelle: "Pas de bonus fidélité sur ce poste — 150 % BR peut rester insuffisant face aux frais réels pour un médecin non DPTAM" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreParticuliereHospi60 = store.garanties.create({
    unite: '€/jour',
    montant: '60',
    perimetre: "Chambre particulière en hospitalisation (médecine, chirurgie ou maternité)",
    contraintes: [
      { categorie: 'alerte', libelle: "Coût réel d'une chambre particulière : 50 à 200 €/jour selon l'établissement — reste à charge possible pour les établissements haut de gamme" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant20 = store.garanties.create({
    unite: '€/jour',
    montant: '20',
    perimetre: "Frais de lit et repas d'un accompagnant pendant une hospitalisation",
    contraintes: [],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr60 = store.garanties.create({
    unite: '€/jour',
    montant: '60',
    perimetre: "Chambre particulière en soins médicaux et réadaptation (hors hospitalisation psychiatrique)",
    contraintes: [
      { categorie: 'plafond', libelle: "30 jours par séjour — au-delà, plus aucune prise en charge de la chambre particulière" },
      { categorie: 'eligibilite', libelle: "Hospitalisation psychiatrique exclue" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam150BR = store.garanties.create({
    unite: '% BR',
    montant: '150',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (soins externes et à domicile inclus) auprès de médecins DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité progressif : 175 % BR après 1 an d'adhésion, 200 % BR après 2 ans (automatique)" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam125BR = store.garanties.create({
    unite: '% BR',
    montant: '125',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale auprès de médecins non DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité après 1 an d'adhésion : 150 % BR" },
      { categorie: 'alerte', libelle: "Pour un médecin non DPTAM, les dépassements peuvent largement dépasser la base de remboursement — reste à charge probable" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo150BR = store.garanties.create({
    unite: '% BR',
    montant: '150',
    perimetre: "Honoraires paramédicaux, analyses et examens de laboratoire (soins externes et à domicile inclus)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 1 an d'adhésion : 175 % BR, sans démarche" },
    ],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  const garantieMaterielMedical150BR = store.garanties.create({
    unite: '% BR',
    montant: '150',
    perimetre: "Prothèses orthopédiques, petit et gros appareillage (hors prothèse auditive et accessoire optique)",
    contraintes: [],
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
    montant: '250',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins signataires du DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : passage à 275 % BR (soit +25 % BR sur les dépassements)" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreParticuliereHospi70 = store.garanties.create({
    unite: '€/jour',
    montant: '70',
    perimetre: "Chambre particulière en hospitalisation (médecine, chirurgie ou maternité)",
    contraintes: [
      { categorie: 'alerte', libelle: "Coût réel d'une chambre particulière : 50 à 200 €/jour selon l'établissement — reste à charge possible pour les établissements haut de gamme" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant25 = store.garanties.create({
    unite: '€/jour',
    montant: '25',
    perimetre: "Frais de lit et repas d'un accompagnant pendant une hospitalisation",
    contraintes: [],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr70 = store.garanties.create({
    unite: '€/jour',
    montant: '70',
    perimetre: "Chambre particulière en soins médicaux et réadaptation (hors hospitalisation psychiatrique)",
    contraintes: [
      { categorie: 'plafond', libelle: "30 jours par séjour — au-delà, plus aucune prise en charge de la chambre particulière" },
      { categorie: 'eligibilite', libelle: "Hospitalisation psychiatrique exclue" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam200BR = store.garanties.create({
    unite: '% BR',
    montant: '200',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (soins externes et à domicile inclus) auprès de médecins DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité progressif : 225 % BR après 1 an d'adhésion, 250 % BR après 2 ans (automatique)" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam150BR = store.garanties.create({
    unite: '% BR',
    montant: '150',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale auprès de médecins non DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité après 1 an d'adhésion : 200 % BR" },
      { categorie: 'alerte', libelle: "Pour un médecin non DPTAM, les dépassements peuvent rester supérieurs à la prise en charge — reste à charge possible" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo200BR = store.garanties.create({
    unite: '% BR',
    montant: '200',
    perimetre: "Honoraires paramédicaux, analyses et examens de laboratoire (soins externes et à domicile inclus)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 1 an d'adhésion : 225 % BR, sans démarche" },
    ],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  const garantieMaterielMedical200BR = store.garanties.create({
    unite: '% BR',
    montant: '200',
    perimetre: "Prothèses orthopédiques, petit et gros appareillage (hors prothèse auditive et accessoire optique)",
    contraintes: [],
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
    montant: '300',
    perimetre: "Hospitalisation en secteur conventionné auprès de médecins signataires du DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : passage à 325 % BR (soit +25 % BR sur les dépassements)" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreParticuliereHospi80 = store.garanties.create({
    unite: '€/jour',
    montant: '80',
    perimetre: "Chambre particulière en hospitalisation (médecine, chirurgie ou maternité)",
    contraintes: [
      { categorie: 'alerte', libelle: "Coût réel d'une chambre particulière : 50 à 200 €/jour selon l'établissement — reste à charge possible pour les établissements haut de gamme" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieFraisAccompagnant30 = store.garanties.create({
    unite: '€/jour',
    montant: '30',
    perimetre: "Frais de lit et repas d'un accompagnant pendant une hospitalisation",
    contraintes: [],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieChambreParticuliereSmr80 = store.garanties.create({
    unite: '€/jour',
    montant: '80',
    perimetre: "Chambre particulière en soins médicaux et réadaptation (hors hospitalisation psychiatrique)",
    contraintes: [
      { categorie: 'plafond', libelle: "30 jours par séjour — au-delà, plus aucune prise en charge de la chambre particulière" },
      { categorie: 'eligibilite', libelle: "Hospitalisation psychiatrique exclue" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieHonorairesSoinsCourantsDptam250BR = store.garanties.create({
    unite: '% BR',
    montant: '250',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale (soins externes et à domicile inclus) auprès de médecins DPTAM",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité progressif : 275 % BR après 1 an d'adhésion, 300 % BR après 2 ans (automatique)" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHonorairesSoinsCourantsNonDptam200BRSansBonus = store.garanties.create({
    unite: '% BR',
    montant: '200',
    perimetre: "Consultations généralistes et spécialistes, actes médicaux, imagerie médicale auprès de médecins non DPTAM",
    contraintes: [
      { categorie: 'plafond', libelle: "200 % BR représente le plafond contractuel pour les médecins non DPTAM en soins courants — pas de bonus fidélité sur ce poste" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, le dépassement d'honoraires reste entièrement à votre charge" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicauxLabo250BR = store.garanties.create({
    unite: '% BR',
    montant: '250',
    perimetre: "Honoraires paramédicaux, analyses et examens de laboratoire (soins externes et à domicile inclus)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 1 an d'adhésion : 275 % BR, sans démarche" },
    ],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  const garantieMaterielMedical250BR = store.garanties.create({
    unite: '% BR',
    montant: '250',
    perimetre: "Prothèses orthopédiques, petit et gros appareillage (hors prothèse auditive et accessoire optique)",
    contraintes: [],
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
    montant: '100',
    perimetre: "Soins dentaires et inlays-onlays remboursés par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieProthesesOffreLibre100BR = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100 % Santé)",
    contraintes: [
      { categorie: 'alerte', libelle: "Couverture limitée à la base de remboursement — le prix d'une prothèse dentaire hors 100 % Santé (1 000 à 2 500 € selon les actes) laisse un reste à charge très significatif à ce niveau" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples100BR = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Équipement optique Offre libre Classe B — verres simples (catégorie 1), 1 monture + 2 verres",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue)" },
      { categorie: 'alerte', libelle: "Base de remboursement optique Sécurité sociale très faible (quelques euros) — prise en charge quasi-nulle en pratique sur la monture et les verres de Classe B à ce niveau" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes100BR = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Équipement optique Offre libre Classe B — verres complexes ou très complexes (catégorie 2 ou 3), ou 1 monture + 1 verre simple + 1 verre complexe",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue)" },
      { categorie: 'alerte', libelle: "Base de remboursement optique très faible — reste à charge très important sur des verres complexes ou très complexes à ce niveau" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieAdaptationOptique100BR = store.garanties.create({
    unite: '% BR',
    montant: '100',
    perimetre: "Prestations d'adaptation de la correction visuelle pour 1 équipement complet Classe B",
    contraintes: [],
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N1'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 1',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs100BR,
      garantieProthesesOffreLibre100BR,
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
    montant: '125',
    perimetre: "Soins dentaires et inlays-onlays remboursés par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieProthesesOffreLibre125BR = store.garanties.create({
    unite: '% BR',
    montant: '125',
    perimetre: "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100 % Santé)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 175 % BR, sans démarche" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples100 = store.garanties.create({
    unite: 'forfait €',
    montant: '100',
    perimetre: "Équipement optique Offre libre Classe B — verres simples (catégorie 1), 1 monture + 2 verres, forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'plafond', libelle: "Monture limitée à 100 € en Classe B" },
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 175 €" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes200SansBonus = store.garanties.create({
    unite: 'forfait €',
    montant: '200',
    perimetre: "Équipement optique Offre libre Classe B — verres complexes ou très complexes (catégorie 2 ou 3), forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'alerte', libelle: "Pas de bonus fidélité à ce niveau — le prix réel d'un équipement avec verres complexes peut largement dépasser ce forfait, reste à charge probable" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N2'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 2',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs125BR,
      garantieProthesesOffreLibre125BR,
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
    montant: '150',
    perimetre: "Soins dentaires et inlays-onlays remboursés par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieProthesesOffreLibre150BR = store.garanties.create({
    unite: '% BR',
    montant: '150',
    perimetre: "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100 % Santé)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 200 % BR, sans démarche" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples150 = store.garanties.create({
    unite: 'forfait €',
    montant: '150',
    perimetre: "Équipement optique Offre libre Classe B — verres simples (catégorie 1), forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'plafond', libelle: "Monture limitée à 100 € en Classe B" },
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 225 €" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes200AvecBonus = store.garanties.create({
    unite: 'forfait €',
    montant: '200',
    perimetre: "Équipement optique Offre libre Classe B — verres complexes ou très complexes (catégorie 2 ou 3), forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 300 €" },
      { categorie: 'alerte', libelle: "Le prix réel d'un équipement avec verres complexes peut dépasser ce forfait — reste à charge possible" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N3'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 3',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs150BR,
      garantieProthesesOffreLibre150BR,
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
    montant: '200',
    perimetre: "Soins dentaires et inlays-onlays remboursés par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieProthesesOffreLibre200BR = store.garanties.create({
    unite: '% BR',
    montant: '200',
    perimetre: "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100 % Santé)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 250 % BR, sans démarche" },
      { categorie: 'plafond', libelle: "Plafond annuel de remboursement : 1 500 €/an — au-delà, prise en charge réduite à 100 % BR uniquement" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples200 = store.garanties.create({
    unite: 'forfait €',
    montant: '200',
    perimetre: "Équipement optique Offre libre Classe B — verres simples (catégorie 1), forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'plafond', libelle: "Monture limitée à 100 € en Classe B" },
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 275 €" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes250 = store.garanties.create({
    unite: 'forfait €',
    montant: '250',
    perimetre: "Équipement optique Offre libre Classe B — verres complexes ou très complexes (catégorie 2 ou 3), forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 350 €" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N4'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 4',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs200BR,
      garantieProthesesOffreLibre200BR,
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
    montant: '250',
    perimetre: "Soins dentaires et inlays-onlays remboursés par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieProthesesOffreLibre250BR = store.garanties.create({
    unite: '% BR',
    montant: '250',
    perimetre: "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100 % Santé)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 300 % BR, sans démarche" },
      { categorie: 'plafond', libelle: "Plafond annuel de remboursement : 1 800 €/an — au-delà, prise en charge réduite à 100 % BR uniquement" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples250 = store.garanties.create({
    unite: 'forfait €',
    montant: '250',
    perimetre: "Équipement optique Offre libre Classe B — verres simples (catégorie 1), forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'plafond', libelle: "Monture limitée à 100 € en Classe B" },
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 325 €" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes300 = store.garanties.create({
    unite: 'forfait €',
    montant: '300',
    perimetre: "Équipement optique Offre libre Classe B — verres complexes ou très complexes (catégorie 2 ou 3), forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 400 €" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N5'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 5',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs250BR,
      garantieProthesesOffreLibre250BR,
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
    montant: '300',
    perimetre: "Soins dentaires et inlays-onlays remboursés par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieProthesesOffreLibre300BR = store.garanties.create({
    unite: '% BR',
    montant: '300',
    perimetre: "Prothèses Offre Modérée et Offre Libre remboursées par la Sécurité sociale (hors dispositif 100 % Santé)",
    contraintes: [
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 350 % BR, sans démarche" },
      { categorie: 'plafond', libelle: "Plafond annuel de remboursement : 2 000 €/an — au-delà, prise en charge réduite à 100 % BR uniquement" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOptiqueClasseBSimples300 = store.garanties.create({
    unite: 'forfait €',
    montant: '300',
    perimetre: "Équipement optique Offre libre Classe B — verres simples (catégorie 1), forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'plafond', libelle: "Monture limitée à 100 € en Classe B" },
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 375 €" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueClasseBComplexes350 = store.garanties.create({
    unite: 'forfait €',
    montant: '350',
    perimetre: "Équipement optique Offre libre Classe B — verres complexes ou très complexes (catégorie 2 ou 3), forfait Sécurité sociale et ticket modérateur inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans minimum (tous les ans pour les enfants de moins de 16 ans ou en cas d'évolution de la vue). Non cumulable d'une année sur l'autre" },
      { categorie: 'delai', libelle: "Bonus fidélité automatique après 2 ans d'adhésion : 450 €" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });

  composants['ODA_N6'] = store.composants.create({
    nom: 'Module Optique / Dentaire / Audiologie - Niveau 6',
    type: 'BASE',
    garanties: [
      garantieSoinsDentairesSs300BR,
      garantieProthesesOffreLibre300BR,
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
    montant: '10',
    perimetre: "Supplément sur le forfait chambre particulière du module Hospitalisation / Soins Courants — le total de prise en charge est le forfait de base + ce supplément",
    contraintes: [
      { categorie: 'alerte', libelle: "Non précisé si ce supplément s'applique aussi aux séjours en soins médicaux et réadaptation (SMR) ou uniquement à l'hospitalisation en médecine, chirurgie et maternité" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieMedicamentsHorsSs30 = store.garanties.create({
    unite: '€/an',
    montant: '30',
    perimetre: "Médicaments et vaccins prescrits non remboursés par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "30 € par année d'adhésion" },
      { categorie: 'formalite', libelle: "Ordonnance requise — l'automédication n'est pas couverte" },
      { categorie: 'alerte', libelle: "Un vaccin non remboursé (grippe hors population cible, vaccin voyage) coûte entre 20 € et 100 € par injection — le plafond annuel peut être épuisé par une seule injection" },
    ],
  });
  const garantieMedecinesNaturelles80 = store.garanties.create({
    unite: '€/an',
    montant: '80',
    perimetre: "Médecines naturelles (ostéopathe, homéopathe, acupuncteur, naturopathe, étiopathe, diététicien, chiropracteur, micro-kinésithérapeute, podologue, réflexologue, pédicure, sophrologue, luminothérapeute, hypnothérapeute)",
    contraintes: [
      { categorie: 'plafond', libelle: "80 € par année d'adhésion, 40 € maximum remboursés par séance" },
      { categorie: 'alerte', libelle: "Coût réel d'une séance d'ostéopathie ou de naturopathie : 50 à 80 € — le plafond par séance de 40 € laisse un reste à charge de 10 à 40 € par séance, en plus de la limitation annuelle" },
    ],
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieChirurgieRefractive125 = store.garanties.create({
    unite: '€/an',
    montant: '125',
    perimetre: "Chirurgie réfractive et traitement au laser",
    contraintes: [
      { categorie: 'plafond', libelle: "125 € par année d'adhésion" },
      { categorie: 'alerte', libelle: "Coût réel d'une chirurgie réfractive (LASIK, PKR) : 1 000 à 3 000 € par œil — reste à charge significatif. Le périmètre (par œil ou global, traitements laser non réfractifs comme rétine) n'est pas précisé" },
    ],
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieLentillesForfait75 = store.garanties.create({
    unite: '€/an',
    montant: '75',
    perimetre: "Lentilles de contact (remboursées ou non par la Sécurité sociale), complémentaire de la garantie lentilles SS du module de base",
    contraintes: [
      { categorie: 'plafond', libelle: "75 € par année d'adhésion" },
      { categorie: 'alerte', libelle: "Coût annuel de lentilles jetables journalières : 400 à 800 € — ce forfait couvre 10 à 19 % du budget. Le périmètre (lentilles de couleur sans correction, lentilles rigides, orthokératologie) n'est pas précisé" },
    ],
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
    montant: '20',
    perimetre: "Supplément sur le forfait chambre particulière du module Hospitalisation / Soins Courants — le total de prise en charge est le forfait de base + ce supplément",
    contraintes: [
      { categorie: 'alerte', libelle: "Non précisé si ce supplément s'applique aussi aux séjours en soins médicaux et réadaptation (SMR) ou uniquement à l'hospitalisation en médecine, chirurgie et maternité" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieMedicamentsHorsSs70 = store.garanties.create({
    unite: '€/an',
    montant: '70',
    perimetre: "Médicaments et vaccins prescrits non remboursés par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "70 € par année d'adhésion" },
      { categorie: 'formalite', libelle: "Ordonnance requise — l'automédication n'est pas couverte" },
      { categorie: 'alerte', libelle: "Un vaccin non remboursé coûte 20 à 100 € par injection — ce plafond annuel couvre 1 à 3 injections selon les prix pratiqués" },
    ],
  });
  const garantieMedecinesNaturelles180 = store.garanties.create({
    unite: '€/an',
    montant: '180',
    perimetre: "Médecines naturelles (ostéopathe, homéopathe, acupuncteur, naturopathe, étiopathe, diététicien, chiropracteur, micro-kinésithérapeute, podologue, réflexologue, pédicure, sophrologue, luminothérapeute, hypnothérapeute)",
    contraintes: [
      { categorie: 'plafond', libelle: "180 € par année d'adhésion, 40 € maximum remboursés par séance" },
      { categorie: 'alerte', libelle: "Coût réel d'une séance d'ostéopathie ou de naturopathie : 50 à 80 € — le plafond par séance de 40 € laisse un reste à charge de 10 à 40 € par séance, en plus de la limitation annuelle" },
    ],
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieChirurgieRefractive250 = store.garanties.create({
    unite: '€/an',
    montant: '250',
    perimetre: "Chirurgie réfractive et traitement au laser",
    contraintes: [
      { categorie: 'plafond', libelle: "250 € par année d'adhésion" },
      { categorie: 'alerte', libelle: "Coût réel d'une chirurgie réfractive (LASIK, PKR) : 1 000 à 3 000 € par œil — reste à charge significatif. Le périmètre (par œil ou global, traitements laser non réfractifs comme rétine) n'est pas précisé" },
    ],
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieLentillesForfait150 = store.garanties.create({
    unite: '€/an',
    montant: '150',
    perimetre: "Lentilles de contact (remboursées ou non par la Sécurité sociale), complémentaire de la garantie lentilles SS du module de base",
    contraintes: [
      { categorie: 'plafond', libelle: "150 € par année d'adhésion" },
      { categorie: 'alerte', libelle: "Coût annuel de lentilles jetables journalières : 400 à 800 € — ce forfait couvre 19 à 38 % du budget" },
    ],
    besoin: catalogue.get('LENTILLES'),
  });

  const caractConditionAccesConfortN2 = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'condition_acces',
    valeur:
      "Ce niveau n'est accessible que si le module Hospitalisation & Soins Courants du contrat principal est souscrit au niveau 3 ou plus.",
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
    montant: '125',
    perimetre: "Frais annexes (hébergement, transport, repas) d'une cure thermale — les soins thermaux ne sont pas couverts par cette garantie",
    contraintes: [
      { categorie: 'plafond', libelle: "125 € par année d'adhésion" },
      { categorie: 'formalite', libelle: "Prescription médicale et accord préalable de la Sécurité sociale requis pour la cure" },
      { categorie: 'alerte', libelle: "La liste exacte des frais annexes éligibles et la granularité (par cure ou global pour l'année) ne sont pas précisées" },
    ],
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantieDentairesHorsSsProtheses150 = store.garanties.create({
    unite: '€/an',
    montant: '150',
    perimetre: "Prothèses non remboursées par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "150 € par année d'adhésion, forfait fongible commun aux prothèses, implants et parodontologie (chaque euro consommé sur un poste réduit d'autant le reste disponible pour les autres)" },
      { categorie: 'alerte', libelle: "Face aux coûts réels d'une prothèse non Sécurité sociale (quelques centaines d'euros), le forfait ne couvre qu'une partie modeste" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieDentairesHorsSsImplants150 = store.garanties.create({
    unite: '€/an',
    montant: '150',
    perimetre: "Implantologie non remboursée par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "150 € par année d'adhésion, forfait fongible commun aux prothèses, implants et parodontologie" },
      { categorie: 'alerte', libelle: "Coût réel d'un implant dentaire : 1 000 à 2 500 € — ce forfait ne constitue pas une couverture significative de l'implantologie" },
    ],
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieDentairesHorsSsParodonto150 = store.garanties.create({
    unite: '€/an',
    montant: '150',
    perimetre: "Parodontologie non remboursée par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "150 € par année d'adhésion, forfait fongible commun aux prothèses, implants et parodontologie" },
      { categorie: 'alerte', libelle: "Coût d'un traitement parodontologique complet : 500 à 1 500 € — ce forfait peut couvrir une partie d'un acte mais pas un traitement lourd" },
    ],
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieAuditifsClasseIiComplement225 = store.garanties.create({
    unite: '€/oreille',
    montant: '225',
    perimetre: "Complément au remboursement des équipements auditifs Classe II prévu par le module de base (100 % BR)",
    contraintes: [
      { categorie: 'alerte', libelle: "Prix moyen d'un équipement auditif Classe II : 1 000 à 2 000 € par oreille — après remboursement Sécurité sociale (240 € en BR) et 100 % BR du module de base, ce complément réduit mais ne supprime pas le reste à charge" },
    ],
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
    montant: '250',
    perimetre: "Frais annexes (hébergement, transport, repas) d'une cure thermale — les soins thermaux ne sont pas couverts par cette garantie",
    contraintes: [
      { categorie: 'plafond', libelle: "250 € par année d'adhésion" },
      { categorie: 'formalite', libelle: "Prescription médicale et accord préalable de la Sécurité sociale requis pour la cure" },
      { categorie: 'alerte', libelle: "La liste exacte des frais annexes éligibles et la granularité (par cure ou global pour l'année) ne sont pas précisées" },
    ],
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantieDentairesHorsSsProtheses300 = store.garanties.create({
    unite: '€/an',
    montant: '300',
    perimetre: "Prothèses non remboursées par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "300 € par année d'adhésion, forfait fongible commun aux prothèses, implants et parodontologie (chaque euro consommé sur un poste réduit d'autant le reste disponible pour les autres)" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieDentairesHorsSsImplants300 = store.garanties.create({
    unite: '€/an',
    montant: '300',
    perimetre: "Implantologie non remboursée par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "300 € par année d'adhésion, forfait fongible commun aux prothèses, implants et parodontologie" },
      { categorie: 'alerte', libelle: "Coût réel d'un implant dentaire : 1 000 à 2 500 € — ce forfait ne constitue pas une couverture significative de l'implantologie" },
    ],
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieDentairesHorsSsParodonto300 = store.garanties.create({
    unite: '€/an',
    montant: '300',
    perimetre: "Parodontologie non remboursée par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "300 € par année d'adhésion, forfait fongible commun aux prothèses, implants et parodontologie" },
      { categorie: 'alerte', libelle: "Coût d'un traitement parodontologique complet : 500 à 1 500 € — ce forfait peut couvrir une partie d'un traitement" },
    ],
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieAuditifsClasseIiComplement450 = store.garanties.create({
    unite: '€/oreille',
    montant: '450',
    perimetre: "Complément au remboursement des équipements auditifs Classe II prévu par le module de base (100 % BR)",
    contraintes: [
      { categorie: 'alerte', libelle: "Prix moyen d'un équipement auditif Classe II : 1 000 à 2 000 € par oreille — après remboursement Sécurité sociale (240 € en BR) et 100 % BR du module de base, ce complément réduit sensiblement le reste à charge sans toujours le supprimer" },
    ],
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });

  const caractConditionAccesSeniorN2 = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'condition_acces',
    valeur:
      "Ce niveau n'est accessible que si le module Hospitalisation & Soins Courants du contrat principal est souscrit au niveau 3 ou plus.",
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
  // Offres (configurations souscriptibles) + index des tuples de configuration
  // ==============================================================================
  const offres: Offre[] = [];
  const offreIdParTuple = new Map<string, string>();
  const tupleParOffreId = new Map<string, TupleAPRIL>();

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

          const offre = store.offres.create({
            nom: `APRIL Flexi Santé ${nomParts.join(' + ')}`,
            assureur: 'APRIL',
            composants: composantsSelection,
            caracteristiques: caracteristiquesGamme,
            anglesParAxe: ANGLES_GAMME,
          });

          const tuple: TupleAPRIL = {
            hsc: niveauHsc,
            oda: niveauOda,
            confort: niveauConfort === null ? 0 : Number(niveauConfort.slice(-1)),
            senior: niveauSenior === null ? 0 : Number(niveauSenior.slice(-1)),
          };
          offres.push(offre);
          offreIdParTuple.set(cleTupleAPRIL(tuple), offre.id);
          tupleParOffreId.set(offre.id, tuple);
        }
      }
    }
  }

  // ==============================================================================
  // Voisinages : pour chaque offre × besoin × sens, résoudre l'offre cible
  // via le chaînage déterministe des leviers. Voir FEATURE.md — Comparateur.
  // ==============================================================================
  const voisinages = new Map<string, VoisinageOffre[]>();

  for (const offre of offres) {
    const tuple = tupleParOffreId.get(offre.id)!;
    const transitions: VoisinageOffre[] = [];

    for (const besoin of BESOINS_APRIL) {
      for (const sens of ['+', '-'] as const) {
        const cible = nextAPRIL(tuple, besoin, sens);
        if (cible === null) continue;
        const offreCibleId = offreIdParTuple.get(cleTupleAPRIL(cible));
        if (offreCibleId === undefined) continue;
        transitions.push({ posteId: besoin, sens, offreCibleId });
      }
    }

    voisinages.set(offre.id, transitions);
  }

  const baseOffreId = offreIdParTuple.get(cleTupleAPRIL({ hsc: 1, oda: 1, confort: 0, senior: 0 }));
  if (baseOffreId === undefined) {
    throw new Error('Seed APRIL : offre de base introuvable');
  }

  // Projections par besoin pour chaque offre — utilisées par l'adaptateur
  // pour construire les CurseurPoste (niveauCourant).
  const niveauxCourantsParOffre = new Map<string, Readonly<Record<string, number>>>();
  for (const [offreId, tuple] of tupleParOffreId) {
    niveauxCourantsParOffre.set(offreId, projeterAPRIL(tuple));
  }

  return {
    offres,
    voisinages,
    baseOffreId,
    niveauxMaxParPoste: NIVEAUX_MAX_APRIL,
    niveauxCourantsParOffre,
  };
}

/**
 * Niveaux max par besoin pour la gamme APRIL — correspond à la longueur
 * totale du chaînage des leviers pour chaque besoin (voir
 * `essaisAPRIL`).
 */
const NIVEAUX_MAX_APRIL: Readonly<Record<BesoinAPRIL, number>> = {
  HOSPITALISATION: 5,
  SOINS_COURANTS: 5,
  OPTIQUE: 5,
  DENTAIRE: 7,
  AUDITION: 7,
  MEDECINES_DOUCES: 2,
  CHIRURGIE_REFRACTIVE: 2,
  CURE_THERMALE: 2,
};

/**
 * Projection d'un tuple de configuration APRIL sur chaque besoin exposé.
 * Le niveauCourant sur un besoin correspond à la somme des crans
 * parcourus dans son chaînage de leviers (ODA puis Senior pour DENTAIRE
 * et AUDITION ; HSC seul pour HOSPITALISATION et SOINS_COURANTS ; etc.).
 */
function projeterAPRIL(t: TupleAPRIL): Record<BesoinAPRIL, number> {
  return {
    HOSPITALISATION: t.hsc - 1,
    SOINS_COURANTS: t.hsc - 1,
    OPTIQUE: t.oda - 1,
    DENTAIRE: t.oda - 1 + t.senior,
    AUDITION: t.oda - 1 + t.senior,
    MEDECINES_DOUCES: t.confort,
    CHIRURGIE_REFRACTIVE: t.confort,
    CURE_THERMALE: t.senior,
  };
}

// ================================================================================
// Enumeration et voisinage APRIL
// ================================================================================

interface TupleAPRIL {
  readonly hsc: number; // 1..6
  readonly oda: number; // 1..6
  readonly confort: number; // 0..2 (0 = pas souscrit)
  readonly senior: number; // 0..2 (0 = pas souscrit)
}

type BesoinAPRIL =
  | 'HOSPITALISATION'
  | 'SOINS_COURANTS'
  | 'OPTIQUE'
  | 'DENTAIRE'
  | 'AUDITION'
  | 'MEDECINES_DOUCES'
  | 'CHIRURGIE_REFRACTIVE'
  | 'CURE_THERMALE';

const BESOINS_APRIL: readonly BesoinAPRIL[] = [
  'HOSPITALISATION',
  'SOINS_COURANTS',
  'OPTIQUE',
  'DENTAIRE',
  'AUDITION',
  'MEDECINES_DOUCES',
  'CHIRURGIE_REFRACTIVE',
  'CURE_THERMALE',
];

function cleTupleAPRIL(t: TupleAPRIL): string {
  return `${t.hsc}-${t.oda}-${t.confort}-${t.senior}`;
}

function valideAPRIL(t: TupleAPRIL): boolean {
  if (t.hsc < 1 || t.hsc > 6) return false;
  if (t.oda < 1 || t.oda > 6) return false;
  if (Math.abs(t.hsc - t.oda) > 2) return false;
  if (t.confort < 0 || t.confort > 2) return false;
  if (t.senior < 0 || t.senior > 2) return false;
  if (t.confort === 2 && t.hsc < 3) return false;
  if (t.senior === 2 && t.hsc < 3) return false;
  if (t.confort > 0 && t.senior > 0 && t.confort !== t.senior) return false;
  return true;
}

/**
 * Chaînage APRIL — ordre des leviers essayés pour chaque besoin.
 * `+` essaie dans l'ordre, `-` dans l'ordre inverse. Le premier essai
 * qui produit un tuple valide l'emporte ; sinon retourne null.
 */
function nextAPRIL(
  t: TupleAPRIL,
  besoin: BesoinAPRIL,
  sens: '+' | '-',
): TupleAPRIL | null {
  const essais = essaisAPRIL(besoin, sens);
  for (const essai of essais) {
    const cible = essai(t);
    if (cible !== null && valideAPRIL(cible)) return cible;
  }
  return null;
}

function essaisAPRIL(
  besoin: BesoinAPRIL,
  sens: '+' | '-',
): ReadonlyArray<(t: TupleAPRIL) => TupleAPRIL | null> {
  const delta = sens === '+' ? 1 : -1;
  switch (besoin) {
    case 'HOSPITALISATION':
    case 'SOINS_COURANTS':
      return [(t) => ({ ...t, hsc: t.hsc + delta })];
    case 'OPTIQUE':
      return [(t) => ({ ...t, oda: t.oda + delta })];
    case 'DENTAIRE':
    case 'AUDITION':
      // + : ODA en premier, puis Senior. - : Senior en premier, puis ODA.
      return sens === '+'
        ? [
            (t) => ({ ...t, oda: t.oda + 1 }),
            (t) => ({ ...t, senior: t.senior + 1 }),
          ]
        : [
            (t) => ({ ...t, senior: t.senior - 1 }),
            (t) => ({ ...t, oda: t.oda - 1 }),
          ];
    case 'MEDECINES_DOUCES':
    case 'CHIRURGIE_REFRACTIVE':
      return [(t) => ({ ...t, confort: t.confort + delta })];
    case 'CURE_THERMALE':
      return [(t) => ({ ...t, senior: t.senior + delta })];
  }
}
