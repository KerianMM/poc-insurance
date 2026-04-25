import type { Offre, CaracteristiqueStructurelle, Composant } from '../offre.ts';
import type { Store } from '../store.ts';
import type { BesoinCatalogue } from '../catalogue-besoins.ts';
import type { VoisinageOffre, VoisinagesGamme } from './voisinages-gamme.ts';

/**
 * Seed de la gamme "API Santé - Gamme Équilibre" (APICIL).
 *
 * Remplit le store avec :
 * - les CaracteristiqueStructurelle globales de la gamme (seedées 1 fois)
 * - les Garantie partagées entre plusieurs composants (seedées 1 fois, référencées par N composants)
 * - les Garantie spécifiques à un composant (seedées 1 fois, référencées par 1 composant)
 * - les Composant (6 niveaux Équilibre + 6 niveaux de packs optionnels)
 * - les Offre (une par configuration souscriptible)
 *
 * Convention de nommage : les garanties partagées sont nommées par leur poste + valeur
 * (ex : garantieConsultationsOptam200BR, garantieChambreStandard50), sans référence au
 * niveau E1-E6 ou PC1-PC3. Cette convention rend explicite le partage et évite la
 * duplication textuelle.
 *
 * Retourne la liste des Offres (configurations) produites.
 */
const ANGLES_GAMME = {
  IMMEDIATETE:
    'Une protection active dès le 1er jour, sans délai de carence sur les postes courants.',
  LISIBILITE: 'Un niveau homogène, lisible, sans surprise administrative.',
  EVOLUTIVITE:
    'Des packs dédiés pour adapter votre couverture à chaque étape de la vie.',
};

export interface ResultatSeedApicilEquilibre {
  readonly offres: Offre[];
  readonly voisinages: VoisinagesGamme;
  /**
   * Identifiant de l'offre de base de la gamme (E1 sans pack). Utilisée par
   * l'adaptateur comparateur pour servir `configurationDeBase('APICIL')`.
   */
  readonly baseOffreId: string;
  /** Niveau max figé par besoin pour la gamme APICIL. */
  readonly niveauxMaxParPoste: Readonly<Record<string, number>>;
  /**
   * Pour chaque offre, le `niveauCourant` de chaque besoin exposé par
   * la gamme. Valeurs ∈ [0, niveauMax].
   */
  readonly niveauxCourantsParOffre: ReadonlyMap<string, Readonly<Record<string, number>>>;
}

export function seedApicilEquilibre(
  store: Store,
  catalogue: BesoinCatalogue,
): ResultatSeedApicilEquilibre {
  // ==============================================================================
  // Caractéristiques structurelles globales (partagées par toutes les Offres)
  // ==============================================================================
  const caractNiveauUnique = store.caracteristiquesStructurelles.create({
    axe: 'LISIBILITE',
    cle: 'niveau_unique',
    valeur:
      "Un seul niveau de couverture s'applique à tous les postes : impossible de renforcer uniquement le dentaire ou l'optique sans élever l'ensemble.",
  });
  const caractDevisObligatoire = store.caracteristiquesStructurelles.create({
    axe: 'LISIBILITE',
    cle: 'devis_obligatoire',
    valeur:
      "Un devis préalable est exigé avant certains équipements (optique et aides auditives hors 100% Santé, soins dentaires au-delà de 1 000 €). Sans ce devis, le remboursement tombe au minimum légal.",
  });
  const caractExtensibilite = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'extensibilite',
    valeur:
      "Des packs de renfort optionnels (Jeunes & Familles ou Seniors, en 3 niveaux) peuvent être ajoutés au contrat, quel que soit le niveau de couverture de base choisi.",
  });
  const caractCarence1ereAnnee = store.caracteristiquesStructurelles.create({
    axe: 'IMMEDIATETE',
    cle: 'carence_1ere_annee',
    valeur:
      "Sur les prothèses dentaires, le plafond de remboursement est réduit la première année d'adhésion, puis monte à son niveau nominal les années suivantes (par exemple 700 € en année 1 puis 1 000 € ensuite sur un niveau intermédiaire).",
  });
  const caractComplexiteStructurelle = store.caracteristiquesStructurelles.create({
    axe: 'LISIBILITE',
    cle: 'complexite_structurelle',
    valeur:
      "Plusieurs postes combinent plusieurs limites simultanées : la chambre particulière est plafonnée à la fois en durée et en montant, les aides auditives sont bornées à 1 700 €/oreille tous remboursements cumulés, et aux niveaux de couverture les plus élevés plusieurs postes (biologie, honoraires hors OPTAM, paramédicaux, transport) restent plafonnés. Comparer un remboursement demande de vérifier chaque limite.",
  });
  const caracteristiquesGamme: CaracteristiqueStructurelle[] = [
    caractNiveauUnique,
    caractExtensibilite,
    caractDevisObligatoire,
    caractCarence1ereAnnee,
    caractComplexiteStructurelle,
  ];

  // ==============================================================================
  // Garanties partagées par tous les niveaux Équilibre (E1-E6)
  // ==============================================================================

  const garantiePsychologuesSs100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Séances de psychologue remboursées par la Sécurité sociale",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Dispositif MonParcoursPsy — bénéficiaire de plus de 3 ans" },
      { categorie: 'plafond', libelle: "8 séances par an maximum" },
    ],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  const garantieVignetteBlanche100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Médicaments à vignette blanche (remboursement Sécurité sociale 65 %)",
    contraintes: [],
  });
  const garantieVignetteBleue100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Médicaments à vignette bleue (remboursement Sécurité sociale 30 %)",
    contraintes: [],
  });
  const garantieVignetteOrange100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Médicaments à vignette orange (remboursement Sécurité sociale 15 %)",
    contraintes: [],
  });
  const garantieGrandAppareillageSs100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Grand appareillage pris en charge par la Sécurité sociale (fauteuil roulant, lit médicalisé…)",
    contraintes: [],
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantieForfaitJournalier100 = store.garanties.create({
    unite: "% FR",
    montant: "100",
    perimetre: "Forfait journalier hospitalier (participation aux frais d'hébergement, montant réglementé)",
    contraintes: [],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieSejourConventionne100 = store.garanties.create({
    unite: "% FR - SS",
    montant: "100",
    perimetre: "Frais de séjour en établissement conventionné",
    contraintes: [],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieSejourNonConventionne100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Frais de séjour en établissement non conventionné",
    contraintes: [
      { categorie: 'alerte', libelle: "Remboursement calculé sur la base de remboursement et non sur les frais réels : en établissement non conventionné, reste à charge significatif si les frais réels dépassent la base" },
    ],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieActesLourds100 = store.garanties.create({
    unite: "% FR",
    montant: "100",
    perimetre: "Participation forfaitaire aux actes lourds (montant réglementé, 18 €)",
    contraintes: [],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieForfaitUrgences100 = store.garanties.create({
    unite: "% FR",
    montant: "100",
    perimetre: "Forfait patient urgences (montant réglementé)",
    contraintes: [],
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieOptique100SanteClasseAZRAC = store.garanties.create({
    unite: "frais réels",
    montant: "intégral",
    perimetre: "Équipement optique 100 % Santé Classe A (verres + monture)",
    contraintes: [],
    besoin: catalogue.get('OPTIQUE'),
    familleAffichageComparateur: 'OPTIQUE',
  });
  const garantieDentaire100SanteZRAC = store.garanties.create({
    unite: "frais réels",
    montant: "intégral",
    perimetre: "Soins et prothèses dentaires 100 % Santé Classe A",
    contraintes: [],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieAuditifs100SanteClasseIZRAC = store.garanties.create({
    unite: "frais réels",
    montant: "intégral",
    perimetre: "Équipements auditifs 100 % Santé Classe I",
    contraintes: [],
    familleAffichageComparateur: 'AUDITION',
  });
  const garantieAuditifsClasseIiAppareil100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Équipement auditif Classe II — appareil",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
      { categorie: 'plafond', libelle: "Remboursement total plafonné à 1 700 € par oreille (Sécurité sociale + mutuelle + forfait supplémentaire inclus)" },
      { categorie: 'alerte', libelle: "Selon le prix de l'appareil, le forfait supplémentaire peut ne pas s'ajouter intégralement — reste à charge possible" },
    ],
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });
  const garantiePiles100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Piles acoustiques, entretien et réparation (pris en charge par la Sécurité sociale)",
    contraintes: [],
    familleAffichageComparateur: 'AUDITION',
  });

  // ==============================================================================
  // Garanties partagées partielles (sous-ensemble de niveaux Équilibre)
  // ==============================================================================

  // partagée : E1, E2
  const garantieBiologie100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Analyses et examens de biologie médicale pris en charge par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  // partagée : E1, E2
  const garantieConsultationsNonConventionne100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Consultations auprès de praticiens non conventionnés",
    contraintes: [
      { categorie: 'alerte', libelle: "Remboursement calculé sur le tarif d'autorité de la Sécurité sociale (quelques euros) — couverture réelle très faible malgré le pourcentage affiché" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  // partagée : E1, E2
  const garantieParamedicaux100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Honoraires paramédicaux pris en charge par la Sécurité sociale (infirmiers, orthophonistes, orthoptistes, kinésithérapeutes, pédicures-podologues, ergothérapeutes, psychomotriciens)",
    contraintes: [],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  // partagée : E1, E2
  const garantieTransport100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Frais de transport pris en charge par la Sécurité sociale",
    contraintes: [],
  });
  // partagée : E1, E2
  const garantieLentillesSs100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Lentilles de contact prises en charge par la Sécurité sociale",
    contraintes: [],
    besoin: catalogue.get('LENTILLES'),
  });
  // partagée : E1, E2
  const garantieSoinsDentairesPaniers100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Soins dentaires (paniers modéré et libre)",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Panier modéré limité aux honoraires limite de facturation (HLF) réglementaires" },
    ],
    familleAffichageComparateur: 'DENTAIRE',
  });
  // partagée : E2, E3
  const garantieMaisonAccueil20 = store.garanties.create({
    unite: "€/jour",
    montant: "20",
    perimetre: "Maisons d'accueil hospitalières pour accompagnants",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Liste fermée : Fédération des maisons d'accueil hospitalières, maison de répit de Lyon" },
      { categorie: 'plafond', libelle: "15 jours par séjour" },
    ],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  // partagée : E4, E5, E6
  const garantieBiologie150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Analyses et examens de biologie médicale pris en charge par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  // partagée : E4, E5, E6
  const garantieConsultationsNonOptam200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Consultations, visites, actes techniques et imagerie auprès de médecins conventionnés non signataires OPTAM",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  // partagée : E4, E5, E6
  const garantieConsultationsNonConventionne150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Consultations auprès de praticiens non conventionnés",
    contraintes: [
      { categorie: 'alerte', libelle: "Remboursement calculé sur le tarif d'autorité de la Sécurité sociale (quelques euros) — couverture réelle très inférieure aux frais réels malgré le pourcentage affiché" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  // partagée : E4, E5, E6
  const garantieParamedicaux150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Honoraires paramédicaux pris en charge par la Sécurité sociale (infirmiers, orthophonistes, orthoptistes, kinésithérapeutes, pédicures-podologues, ergothérapeutes, psychomotriciens)",
    contraintes: [],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  // partagée : E4, E5, E6
  const garantieTransport150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Frais de transport pris en charge par la Sécurité sociale",
    contraintes: [],
  });
  // partagée : E4, E5, E6
  const garantieHospiNonOptam200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation auprès de médecins non signataires OPTAM",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  // partagée : E4, E5, E6
  const garantieHospiNonConventionne200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Hospitalisation auprès de praticiens non conventionnés",
    contraintes: [
      { categorie: 'alerte', libelle: "Remboursement calculé sur le tarif d'autorité de la Sécurité sociale — couverture réelle très inférieure aux frais réels" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  // partagée : E4, E5, E6
  const garantieMaisonAccueil30 = store.garanties.create({
    unite: "€/jour",
    montant: "30",
    perimetre: "Maisons d'accueil hospitalières pour accompagnants",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Liste fermée : Fédération des maisons d'accueil hospitalières, maison de répit de Lyon" },
      { categorie: 'plafond', libelle: "15 jours par séjour" },
    ],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  // partagée : E5, E6
  const garantieProthesesHorsSs300 = store.garanties.create({
    unite: "forfait €/an",
    montant: "300",
    perimetre: "Prothèses dentaires non prises en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "Plafond 300 € par an et par bénéficiaire (année civile)" },
      { categorie: 'plafond', libelle: "Soumis au plafond annuel dentaire commun aux actes prothétiques (voir garanties Prothèses fixes du niveau)" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });

  // ==============================================================================
  // Composants
  // ==============================================================================
  const composants: Record<string, Composant> = {};

  // --- APICIL Équilibre 1 ---
  const garantieConsultationsOptam100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Consultations, visites, téléconsultations, actes techniques et imagerie auprès de médecins conventionnés signataires OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieConsultationsNonOptam100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Consultations, visites, actes techniques et imagerie auprès de médecins conventionnés non signataires OPTAM",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantiePetitAppareillage100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Petit appareillage (orthopédie, prothèses mammaires, prothèse capillaire) pris en charge par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'EQUIPEMENTS_MEDICAUX',
  });
  const garantieHospiOptam100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation (y compris maternité) auprès de médecins OPTAM / OPTAM-CO — chirurgie, anesthésie, réanimation, actes techniques, imagerie, échographie",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHospiNonOptam100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation auprès de médecins non signataires OPTAM",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHospiNonConventionne100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Hospitalisation auprès de praticiens non conventionnés",
    contraintes: [
      { categorie: 'alerte', libelle: "Remboursement calculé sur le tarif d'autorité de la Sécurité sociale — base de calcul bien inférieure aux frais réels en pratique" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieOptiqueSimples100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Équipement optique Classe B — verres simple foyer (unifocaux)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieInlaysOnlays100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Inlays-onlays (paniers modéré et libre)",
    contraintes: [],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Prothèses fixes et inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 € — sans devis, remboursement réduit" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Prothèses fixes et inlay-core sur dents non visibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Facture détaillant les numéros de dents requise" },
      { categorie: 'alerte', libelle: "Montants remboursés inférieurs à ceux des prothèses sur dents visibles" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Orthodontie prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 €" },
    ],
    besoin: catalogue.get('ORTHODONTIE'),
  });
  composants['E1'] = store.composants.create({
    nom: 'APICIL Équilibre 1',
    type: 'BASE',
    garanties: [
      garantieBiologie100,
      garantieConsultationsOptam100,
      garantieConsultationsNonOptam100,
      garantieConsultationsNonConventionne100,
      garantieParamedicaux100,
      garantiePsychologuesSs100BR,
      garantieTransport100,
      garantieVignetteBlanche100BR,
      garantieVignetteBleue100BR,
      garantieVignetteOrange100BR,
      garantieGrandAppareillageSs100,
      garantiePetitAppareillage100,
      garantieHospiOptam100,
      garantieHospiNonOptam100,
      garantieHospiNonConventionne100,
      garantieForfaitJournalier100,
      garantieSejourConventionne100,
      garantieSejourNonConventionne100BR,
      garantieActesLourds100,
      garantieForfaitUrgences100,
      garantieOptique100SanteClasseAZRAC,
      garantieOptiqueSimples100BR,
      garantieOptiqueComplexes100BR,
      garantieOptiqueTresComplexes100BR,
      garantieLentillesSs100,
      garantieDentaire100SanteZRAC,
      garantieSoinsDentairesPaniers100,
      garantieInlaysOnlays100,
      garantieProthesesFixesVisibles100,
      garantieProthesesFixesNonVisibles100,
      garantieOrthodontie100,
      garantieAuditifs100SanteClasseIZRAC,
      garantieAuditifsClasseIiAppareil100BR,
      garantiePiles100BR,
    ],
    caracteristiques: [],
  });

  // --- APICIL Équilibre 2 ---
  const garantieConsultationsOptam150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Consultations, visites, téléconsultations, actes techniques et imagerie auprès de médecins conventionnés signataires OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieConsultationsNonOptam130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130",
    perimetre: "Consultations, visites, actes techniques et imagerie auprès de médecins conventionnés non signataires OPTAM",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieGrandAppareillageForfait100 = store.garanties.create({
    unite: "€/an",
    montant: "100",
    perimetre: "Forfait annuel complémentaire pour grand appareillage",
    contraintes: [
      { categorie: 'plafond', libelle: "100 € par an et par bénéficiaire (année civile)" },
    ],
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Petit appareillage (orthopédie, prothèses mammaires, prothèse capillaire) pris en charge par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'EQUIPEMENTS_MEDICAUX',
  });
  const garantieHospiOptam150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation (y compris maternité) auprès de médecins OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHospiNonOptam130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation auprès de médecins non signataires OPTAM",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHospiNonConventionne130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130",
    perimetre: "Hospitalisation auprès de praticiens non conventionnés",
    contraintes: [
      { categorie: 'alerte', libelle: "Remboursement calculé sur le tarif d'autorité de la Sécurité sociale — base de calcul bien inférieure aux frais réels en pratique" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreStandard30 = store.garanties.create({
    unite: "€/jour",
    montant: "30",
    perimetre: "Chambre particulière hors ambulatoire (y compris maternité)",
    contraintes: [
      { categorie: 'plafond', libelle: "180 jours par an pour les séjours hors psychiatrie (année civile)" },
      { categorie: 'plafond', libelle: "30 jours par an en psychiatrie" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu20 = store.garanties.create({
    unite: "€/jour",
    montant: "20",
    perimetre: "Chambre particulière en hospitalisation ambulatoire",
    contraintes: [
      { categorie: 'plafond', libelle: "15 jours par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Forfait et plafond de durée inférieurs à ceux de la chambre particulière standard" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieOptiqueSimples100 = store.garanties.create({
    unite: "forfait €",
    montant: "100",
    perimetre: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture, remboursement Sécurité sociale inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes200 = store.garanties.create({
    unite: "forfait €",
    montant: "200",
    perimetre: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes250 = store.garanties.create({
    unite: "forfait €",
    montant: "250",
    perimetre: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieInlaysOnlays120 = store.garanties.create({
    unite: "% BR - SS",
    montant: "120",
    perimetre: "Inlays-onlays (paniers modéré et libre)",
    contraintes: [],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Prothèses fixes et inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 € — sans devis, remboursement réduit" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles120 = store.garanties.create({
    unite: "% BR - SS",
    montant: "120",
    perimetre: "Prothèses fixes et inlay-core sur dents non visibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Facture détaillant les numéros de dents requise" },
      { categorie: 'alerte', libelle: "Montants remboursés inférieurs à ceux des prothèses sur dents visibles" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Orthodontie prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 €" },
    ],
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieAuditifsClasseIiForfait100 = store.garanties.create({
    unite: "€/oreille",
    montant: "100",
    perimetre: "Équipements auditifs Classe II — forfait supplémentaire (complément au 100 % BR-SS)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 4 ans minimum par oreille" },
      { categorie: 'plafond', libelle: "Reste dans la limite du plafond global de 1 700 € par oreille" },
    ],
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });
  composants['E2'] = store.composants.create({
    nom: 'APICIL Équilibre 2',
    type: 'BASE',
    garanties: [
      garantieBiologie100,
      garantieConsultationsOptam150,
      garantieConsultationsNonOptam130,
      garantieConsultationsNonConventionne100,
      garantieParamedicaux100,
      garantiePsychologuesSs100BR,
      garantieTransport100,
      garantieVignetteBlanche100BR,
      garantieVignetteBleue100BR,
      garantieVignetteOrange100BR,
      garantieGrandAppareillageSs100,
      garantieGrandAppareillageForfait100,
      garantiePetitAppareillage150,
      garantieHospiOptam150,
      garantieHospiNonOptam130,
      garantieHospiNonConventionne130,
      garantieForfaitJournalier100,
      garantieSejourConventionne100,
      garantieSejourNonConventionne100BR,
      garantieActesLourds100,
      garantieForfaitUrgences100,
      garantieChambreStandard30,
      garantieChambreAmbu20,
      garantieMaisonAccueil20,
      garantieOptique100SanteClasseAZRAC,
      garantieOptiqueSimples100,
      garantieOptiqueComplexes200,
      garantieOptiqueTresComplexes250,
      garantieLentillesSs100,
      garantieDentaire100SanteZRAC,
      garantieSoinsDentairesPaniers100,
      garantieInlaysOnlays120,
      garantieProthesesFixesVisibles150,
      garantieProthesesFixesNonVisibles120,
      garantieOrthodontie150,
      garantieAuditifs100SanteClasseIZRAC,
      garantieAuditifsClasseIiAppareil100BR,
      garantieAuditifsClasseIiForfait100,
      garantiePiles100BR,
    ],
    caracteristiques: [],
  });

  // --- APICIL Équilibre 3 ---
  const garantieBiologie130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130",
    perimetre: "Analyses et examens de biologie médicale pris en charge par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  const garantieConsultationsOptam200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Consultations, visites, téléconsultations, actes techniques et imagerie auprès de médecins conventionnés signataires OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieConsultationsNonOptam180 = store.garanties.create({
    unite: "% BR - SS",
    montant: "180",
    perimetre: "Consultations, visites, actes techniques et imagerie auprès de médecins conventionnés non signataires OPTAM",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieConsultationsNonConventionne130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130",
    perimetre: "Consultations auprès de praticiens non conventionnés",
    contraintes: [
      { categorie: 'alerte', libelle: "Remboursement calculé sur le tarif d'autorité de la Sécurité sociale (quelques euros) — couverture réelle très inférieure aux frais réels malgré le pourcentage affiché" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicaux130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130",
    perimetre: "Honoraires paramédicaux pris en charge par la Sécurité sociale (infirmiers, orthophonistes, orthoptistes, kinésithérapeutes, pédicures-podologues, ergothérapeutes, psychomotriciens)",
    contraintes: [],
    familleAffichageComparateur: 'SOINS_COURANTS',
  });
  const garantieTransport130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130",
    perimetre: "Frais de transport pris en charge par la Sécurité sociale",
    contraintes: [],
  });
  const garantieGrandAppareillageForfait300 = store.garanties.create({
    unite: "€/an",
    montant: "300",
    perimetre: "Forfait annuel complémentaire pour grand appareillage",
    contraintes: [
      { categorie: 'plafond', libelle: "300 € par an et par bénéficiaire (année civile)" },
    ],
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Petit appareillage (orthopédie, prothèses mammaires, prothèse capillaire) pris en charge par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'EQUIPEMENTS_MEDICAUX',
  });
  const garantieHospiOptam200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation (y compris maternité) auprès de médecins OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHospiNonOptam180 = store.garanties.create({
    unite: "% BR - SS",
    montant: "180",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation auprès de médecins non signataires OPTAM",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieHospiNonConventionne180 = store.garanties.create({
    unite: "% BR - SS",
    montant: "180",
    perimetre: "Hospitalisation auprès de praticiens non conventionnés",
    contraintes: [
      { categorie: 'alerte', libelle: "Remboursement calculé sur le tarif d'autorité de la Sécurité sociale — base de calcul bien inférieure aux frais réels en pratique" },
    ],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreStandard50 = store.garanties.create({
    unite: "€/jour",
    montant: "50",
    perimetre: "Chambre particulière hors ambulatoire (y compris maternité)",
    contraintes: [
      { categorie: 'plafond', libelle: "180 jours par an pour les séjours hors psychiatrie (année civile)" },
      { categorie: 'plafond', libelle: "30 jours par an en psychiatrie" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu30 = store.garanties.create({
    unite: "€/jour",
    montant: "30",
    perimetre: "Chambre particulière en hospitalisation ambulatoire",
    contraintes: [
      { categorie: 'plafond', libelle: "15 jours par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Forfait et plafond de durée inférieurs à ceux de la chambre particulière standard" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieNuitee20 = store.garanties.create({
    unite: "€/jour",
    montant: "20",
    perimetre: "Nuitée d'accompagnement (lit + repas du soir)",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Réservé aux enfants de moins de 16 ans et aux adultes de plus de 70 ans" },
      { categorie: 'plafond', libelle: "15 jours par hospitalisation" },
    ],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieOptiqueSimples200 = store.garanties.create({
    unite: "forfait €",
    montant: "200",
    perimetre: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture, remboursement Sécurité sociale inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes300 = store.garanties.create({
    unite: "forfait €",
    montant: "300",
    perimetre: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes350 = store.garanties.create({
    unite: "forfait €",
    montant: "350",
    perimetre: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieLentillesSs125 = store.garanties.create({
    unite: "forfait €/an",
    montant: "125",
    perimetre: "Lentilles de contact prises en charge ou non par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "125 € par an et par bénéficiaire (année civile), ticket modérateur inclus" },
      { categorie: 'alerte', libelle: "Au-delà du forfait, remboursement au ticket modérateur uniquement pour les lentilles prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieSoinsDentairesPaniers120 = store.garanties.create({
    unite: "% BR - SS",
    montant: "120",
    perimetre: "Soins dentaires (paniers modéré et libre)",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Panier modéré limité aux honoraires limite de facturation (HLF) réglementaires" },
    ],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieInlaysOnlays150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Inlays-onlays (paniers modéré et libre)",
    contraintes: [
      { categorie: 'plafond', libelle: "Plafond annuel dentaire commun aux actes prothétiques : 500 € la 1ère année, 800 € à partir de la 2e" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, remboursement au ticket modérateur pour les prothèses prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Prothèses fixes et inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 € — sans devis, remboursement réduit" },
      { categorie: 'delai', libelle: "Plafond réduit la 1ère année d'adhésion : 500 € contre 800 € à partir de la 2e année (carence déguisée)" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, remboursement au ticket modérateur pour les prothèses prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Prothèses fixes et inlay-core sur dents non visibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Facture détaillant les numéros de dents requise" },
      { categorie: 'delai', libelle: "Plafond réduit la 1ère année d'adhésion : 500 € contre 800 € à partir de la 2e année" },
      { categorie: 'alerte', libelle: "Montants remboursés inférieurs à ceux des prothèses sur dents visibles" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesHorsSs100 = store.garanties.create({
    unite: "forfait €/an",
    montant: "100",
    perimetre: "Prothèses dentaires non prises en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "100 € par an et par bénéficiaire (année civile)" },
      { categorie: 'delai', libelle: "Plafond annuel dentaire commun aux actes prothétiques réduit la 1ère année : 500 € contre 800 € à partir de la 2e" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Orthodontie prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 €" },
    ],
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieParodontologie100 = store.garanties.create({
    unite: "forfait €/an",
    montant: "100",
    perimetre: "Parodontologie non prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "100 € par an et par bénéficiaire (année civile)" },
    ],
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieAuditifsClasseIiForfait200 = store.garanties.create({
    unite: "€/oreille",
    montant: "200",
    perimetre: "Équipements auditifs Classe II — forfait supplémentaire (complément au 100 % BR-SS)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 4 ans minimum par oreille" },
      { categorie: 'plafond', libelle: "Reste dans la limite du plafond global de 1 700 € par oreille" },
    ],
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });
  composants['E3'] = store.composants.create({
    nom: 'APICIL Équilibre 3',
    type: 'BASE',
    garanties: [
      garantieBiologie130,
      garantieConsultationsOptam200,
      garantieConsultationsNonOptam180,
      garantieConsultationsNonConventionne130,
      garantieParamedicaux130,
      garantiePsychologuesSs100BR,
      garantieTransport130,
      garantieVignetteBlanche100BR,
      garantieVignetteBleue100BR,
      garantieVignetteOrange100BR,
      garantieGrandAppareillageSs100,
      garantieGrandAppareillageForfait300,
      garantiePetitAppareillage200,
      garantieHospiOptam200,
      garantieHospiNonOptam180,
      garantieHospiNonConventionne180,
      garantieForfaitJournalier100,
      garantieSejourConventionne100,
      garantieSejourNonConventionne100BR,
      garantieActesLourds100,
      garantieForfaitUrgences100,
      garantieChambreStandard50,
      garantieChambreAmbu30,
      garantieMaisonAccueil20,
      garantieNuitee20,
      garantieOptique100SanteClasseAZRAC,
      garantieOptiqueSimples200,
      garantieOptiqueComplexes300,
      garantieOptiqueTresComplexes350,
      garantieLentillesSs125,
      garantieDentaire100SanteZRAC,
      garantieSoinsDentairesPaniers120,
      garantieInlaysOnlays150,
      garantieProthesesFixesVisibles200,
      garantieProthesesFixesNonVisibles150,
      garantieProthesesHorsSs100,
      garantieOrthodontie200,
      garantieParodontologie100,
      garantieAuditifs100SanteClasseIZRAC,
      garantieAuditifsClasseIiAppareil100BR,
      garantieAuditifsClasseIiForfait200,
      garantiePiles100BR,
    ],
    caracteristiques: [],
  });

  // --- APICIL Équilibre 4 ---
  const garantieConsultationsOptam220 = store.garanties.create({
    unite: "% BR - SS",
    montant: "220",
    perimetre: "Consultations, visites, téléconsultations, actes techniques et imagerie auprès de médecins conventionnés signataires OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieGrandAppareillageForfait500 = store.garanties.create({
    unite: "€/an",
    montant: "500",
    perimetre: "Forfait annuel complémentaire pour grand appareillage",
    contraintes: [
      { categorie: 'plafond', libelle: "500 € par an et par bénéficiaire (année civile)" },
    ],
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage220 = store.garanties.create({
    unite: "% BR - SS",
    montant: "220",
    perimetre: "Petit appareillage (orthopédie, prothèses mammaires, prothèse capillaire) pris en charge par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'EQUIPEMENTS_MEDICAUX',
  });
  const garantieHospiOptam250 = store.garanties.create({
    unite: "% BR - SS",
    montant: "250",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation (y compris maternité) auprès de médecins OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreStandard60 = store.garanties.create({
    unite: "€/jour",
    montant: "60",
    perimetre: "Chambre particulière hors ambulatoire (y compris maternité)",
    contraintes: [
      { categorie: 'plafond', libelle: "180 jours par an pour les séjours hors psychiatrie (année civile)" },
      { categorie: 'plafond', libelle: "30 jours par an en psychiatrie" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu40 = store.garanties.create({
    unite: "€/jour",
    montant: "40",
    perimetre: "Chambre particulière en hospitalisation ambulatoire",
    contraintes: [
      { categorie: 'plafond', libelle: "15 jours par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Forfait et plafond de durée inférieurs à ceux de la chambre particulière standard" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieNuitee30 = store.garanties.create({
    unite: "€/jour",
    montant: "30",
    perimetre: "Nuitée d'accompagnement (lit + repas du soir)",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Réservé aux enfants de moins de 16 ans et aux adultes de plus de 70 ans" },
      { categorie: 'plafond', libelle: "15 jours par hospitalisation" },
    ],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieOptiqueSimples250 = store.garanties.create({
    unite: "forfait €",
    montant: "250",
    perimetre: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture, remboursement Sécurité sociale inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes400 = store.garanties.create({
    unite: "forfait €",
    montant: "400",
    perimetre: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes450 = store.garanties.create({
    unite: "forfait €",
    montant: "450",
    perimetre: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieLentillesSs175 = store.garanties.create({
    unite: "forfait €/an",
    montant: "175",
    perimetre: "Lentilles de contact prises en charge ou non par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "175 € par an et par bénéficiaire (année civile), ticket modérateur inclus" },
      { categorie: 'alerte', libelle: "Au-delà du forfait, remboursement au ticket modérateur uniquement pour les lentilles prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieChirurgieRefractive300 = store.garanties.create({
    unite: "€/œil/an",
    montant: "300",
    perimetre: "Chirurgie réfractive des yeux",
    contraintes: [
      { categorie: 'plafond', libelle: "300 € par œil par an et par bénéficiaire (année civile)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
      { categorie: 'alerte', libelle: "Coût réel d'une chirurgie réfractive : 1 000 à 3 000 € par œil — reste à charge significatif" },
    ],
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieSoinsDentairesPaniers150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Soins dentaires (paniers modéré et libre)",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Panier modéré limité aux honoraires limite de facturation (HLF) réglementaires" },
    ],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieInlaysOnlays200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Inlays-onlays (paniers modéré et libre)",
    contraintes: [
      { categorie: 'plafond', libelle: "Plafond annuel dentaire commun aux actes prothétiques : 700 € la 1ère année, 1 000 € à partir de la 2e" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, remboursement au ticket modérateur pour les prothèses prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles250 = store.garanties.create({
    unite: "% BR - SS",
    montant: "250",
    perimetre: "Prothèses fixes et inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 € — sans devis, remboursement réduit" },
      { categorie: 'delai', libelle: "Plafond réduit la 1ère année d'adhésion : 700 € contre 1 000 € à partir de la 2e année (carence déguisée)" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, remboursement au ticket modérateur pour les prothèses prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Prothèses fixes et inlay-core sur dents non visibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Facture détaillant les numéros de dents requise" },
      { categorie: 'delai', libelle: "Plafond réduit la 1ère année d'adhésion : 700 € contre 1 000 € à partir de la 2e année" },
      { categorie: 'alerte', libelle: "Montants remboursés inférieurs à ceux des prothèses sur dents visibles" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesHorsSs200 = store.garanties.create({
    unite: "forfait €/an",
    montant: "200",
    perimetre: "Prothèses dentaires non prises en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "200 € par an et par bénéficiaire (année civile)" },
      { categorie: 'delai', libelle: "Plafond annuel dentaire commun aux actes prothétiques réduit la 1ère année : 700 € contre 1 000 € à partir de la 2e" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300",
    perimetre: "Orthodontie prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 €" },
    ],
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieParodontologie150 = store.garanties.create({
    unite: "forfait €/an",
    montant: "150",
    perimetre: "Parodontologie non prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "150 € par an et par bénéficiaire (année civile)" },
    ],
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieImplantologie250 = store.garanties.create({
    unite: "€/implant",
    montant: "250",
    perimetre: "Forfait Implantologie (couvre l'implant, pas la couronne)",
    contraintes: [
      { categorie: 'plafond', libelle: "Limité à 2 implants par an et par bénéficiaire (année civile)" },
      { categorie: 'plafond', libelle: "Plafond annuel dentaire commun aux actes prothétiques : 700 € la 1ère année, 1 000 € à partir de la 2e" },
      { categorie: 'alerte', libelle: "Coût réel d'un implant : 1 000 à 2 500 € — reste à charge significatif" },
    ],
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieAuditifsClasseIiForfait300 = store.garanties.create({
    unite: "€/oreille",
    montant: "300",
    perimetre: "Équipements auditifs Classe II — forfait supplémentaire (complément au 100 % BR-SS)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 4 ans minimum par oreille" },
      { categorie: 'plafond', libelle: "Reste dans la limite du plafond global de 1 700 € par oreille" },
    ],
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });
  composants['E4'] = store.composants.create({
    nom: 'APICIL Équilibre 4',
    type: 'BASE',
    garanties: [
      garantieBiologie150,
      garantieConsultationsOptam220,
      garantieConsultationsNonOptam200,
      garantieConsultationsNonConventionne150,
      garantieParamedicaux150,
      garantiePsychologuesSs100BR,
      garantieTransport150,
      garantieVignetteBlanche100BR,
      garantieVignetteBleue100BR,
      garantieVignetteOrange100BR,
      garantieGrandAppareillageSs100,
      garantieGrandAppareillageForfait500,
      garantiePetitAppareillage220,
      garantieHospiOptam250,
      garantieHospiNonOptam200,
      garantieHospiNonConventionne200,
      garantieForfaitJournalier100,
      garantieSejourConventionne100,
      garantieSejourNonConventionne100BR,
      garantieActesLourds100,
      garantieForfaitUrgences100,
      garantieChambreStandard60,
      garantieChambreAmbu40,
      garantieMaisonAccueil30,
      garantieNuitee30,
      garantieOptique100SanteClasseAZRAC,
      garantieOptiqueSimples250,
      garantieOptiqueComplexes400,
      garantieOptiqueTresComplexes450,
      garantieLentillesSs175,
      garantieChirurgieRefractive300,
      garantieDentaire100SanteZRAC,
      garantieSoinsDentairesPaniers150,
      garantieInlaysOnlays200,
      garantieProthesesFixesVisibles250,
      garantieProthesesFixesNonVisibles200,
      garantieProthesesHorsSs200,
      garantieOrthodontie300,
      garantieParodontologie150,
      garantieImplantologie250,
      garantieAuditifs100SanteClasseIZRAC,
      garantieAuditifsClasseIiAppareil100BR,
      garantieAuditifsClasseIiForfait300,
      garantiePiles100BR,
    ],
    caracteristiques: [],
  });

  // --- APICIL Équilibre 5 ---
  const garantieConsultationsOptam250 = store.garanties.create({
    unite: "% BR - SS",
    montant: "250",
    perimetre: "Consultations, visites, téléconsultations, actes techniques et imagerie auprès de médecins conventionnés signataires OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieGrandAppareillageForfait1000 = store.garanties.create({
    unite: "€/an",
    montant: "1000",
    perimetre: "Forfait annuel complémentaire pour grand appareillage",
    contraintes: [
      { categorie: 'plafond', libelle: "1 000 € par an et par bénéficiaire (année civile)" },
    ],
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300",
    perimetre: "Petit appareillage (orthopédie, prothèses mammaires, prothèse capillaire) pris en charge par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'EQUIPEMENTS_MEDICAUX',
  });
  const garantieHospiOptam300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation (y compris maternité) auprès de médecins OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreStandard80 = store.garanties.create({
    unite: "€/jour",
    montant: "80",
    perimetre: "Chambre particulière hors ambulatoire (y compris maternité)",
    contraintes: [
      { categorie: 'plafond', libelle: "180 jours par an pour les séjours hors psychiatrie (année civile)" },
      { categorie: 'plafond', libelle: "30 jours par an en psychiatrie" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu60 = store.garanties.create({
    unite: "€/jour",
    montant: "60",
    perimetre: "Chambre particulière en hospitalisation ambulatoire",
    contraintes: [
      { categorie: 'plafond', libelle: "15 jours par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Forfait et plafond de durée inférieurs à ceux de la chambre particulière standard" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieNuitee40 = store.garanties.create({
    unite: "€/jour",
    montant: "40",
    perimetre: "Nuitée d'accompagnement (lit + repas du soir)",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Réservé aux enfants de moins de 16 ans et aux adultes de plus de 70 ans" },
      { categorie: 'plafond', libelle: "15 jours par hospitalisation" },
    ],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieOptiqueSimples300 = store.garanties.create({
    unite: "forfait €",
    montant: "300",
    perimetre: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture, remboursement Sécurité sociale inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes500 = store.garanties.create({
    unite: "forfait €",
    montant: "500",
    perimetre: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes550 = store.garanties.create({
    unite: "forfait €",
    montant: "550",
    perimetre: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieLentillesSs185 = store.garanties.create({
    unite: "forfait €/an",
    montant: "185",
    perimetre: "Lentilles de contact prises en charge ou non par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "185 € par an et par bénéficiaire (année civile), ticket modérateur inclus" },
      { categorie: 'alerte', libelle: "Au-delà du forfait, remboursement au ticket modérateur uniquement pour les lentilles prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieChirurgieRefractive400 = store.garanties.create({
    unite: "€/œil/an",
    montant: "400",
    perimetre: "Chirurgie réfractive des yeux",
    contraintes: [
      { categorie: 'plafond', libelle: "400 € par œil par an et par bénéficiaire (année civile)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
      { categorie: 'alerte', libelle: "Coût réel d'une chirurgie réfractive : 1 000 à 3 000 € par œil — reste à charge significatif" },
    ],
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieSoinsDentairesPaniers180 = store.garanties.create({
    unite: "% BR - SS",
    montant: "180",
    perimetre: "Soins dentaires (paniers modéré et libre)",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Panier modéré limité aux honoraires limite de facturation (HLF) réglementaires" },
    ],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieInlaysOnlays250 = store.garanties.create({
    unite: "% BR - SS",
    montant: "250",
    perimetre: "Inlays-onlays (paniers modéré et libre)",
    contraintes: [
      { categorie: 'plafond', libelle: "Plafond annuel dentaire commun aux actes prothétiques : 800 € la 1ère année, 1 200 € à partir de la 2e" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, remboursement au ticket modérateur pour les prothèses prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles350 = store.garanties.create({
    unite: "% BR - SS",
    montant: "350",
    perimetre: "Prothèses fixes et inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 € — sans devis, remboursement réduit" },
      { categorie: 'delai', libelle: "Plafond réduit la 1ère année d'adhésion : 800 € contre 1 200 € à partir de la 2e année (carence déguisée)" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, remboursement au ticket modérateur pour les prothèses prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300",
    perimetre: "Prothèses fixes et inlay-core sur dents non visibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Facture détaillant les numéros de dents requise" },
      { categorie: 'delai', libelle: "Plafond réduit la 1ère année d'adhésion : 800 € contre 1 200 € à partir de la 2e année" },
      { categorie: 'alerte', libelle: "Montants remboursés inférieurs à ceux des prothèses sur dents visibles" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie400 = store.garanties.create({
    unite: "% BR - SS",
    montant: "400",
    perimetre: "Orthodontie prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 €" },
    ],
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieParodontologie200 = store.garanties.create({
    unite: "forfait €/an",
    montant: "200",
    perimetre: "Parodontologie non prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "200 € par an et par bénéficiaire (année civile)" },
    ],
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieImplantologie500 = store.garanties.create({
    unite: "€/implant",
    montant: "500",
    perimetre: "Forfait Implantologie (couvre l'implant, pas la couronne)",
    contraintes: [
      { categorie: 'plafond', libelle: "Limité à 2 implants par an et par bénéficiaire (année civile)" },
      { categorie: 'plafond', libelle: "Plafond annuel dentaire commun aux actes prothétiques : 800 € la 1ère année, 1 200 € à partir de la 2e" },
      { categorie: 'alerte', libelle: "Coût réel d'un implant : 1 000 à 2 500 € — reste à charge significatif" },
    ],
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieAuditifsClasseIiForfait400 = store.garanties.create({
    unite: "€/oreille",
    montant: "400",
    perimetre: "Équipements auditifs Classe II — forfait supplémentaire (complément au 100 % BR-SS)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 4 ans minimum par oreille" },
      { categorie: 'plafond', libelle: "Reste dans la limite du plafond global de 1 700 € par oreille" },
    ],
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });
  composants['E5'] = store.composants.create({
    nom: 'APICIL Équilibre 5',
    type: 'BASE',
    garanties: [
      garantieBiologie150,
      garantieConsultationsOptam250,
      garantieConsultationsNonOptam200,
      garantieConsultationsNonConventionne150,
      garantieParamedicaux150,
      garantiePsychologuesSs100BR,
      garantieTransport150,
      garantieVignetteBlanche100BR,
      garantieVignetteBleue100BR,
      garantieVignetteOrange100BR,
      garantieGrandAppareillageSs100,
      garantieGrandAppareillageForfait1000,
      garantiePetitAppareillage300,
      garantieHospiOptam300,
      garantieHospiNonOptam200,
      garantieHospiNonConventionne200,
      garantieForfaitJournalier100,
      garantieSejourConventionne100,
      garantieSejourNonConventionne100BR,
      garantieActesLourds100,
      garantieForfaitUrgences100,
      garantieChambreStandard80,
      garantieChambreAmbu60,
      garantieMaisonAccueil30,
      garantieNuitee40,
      garantieOptique100SanteClasseAZRAC,
      garantieOptiqueSimples300,
      garantieOptiqueComplexes500,
      garantieOptiqueTresComplexes550,
      garantieLentillesSs185,
      garantieChirurgieRefractive400,
      garantieDentaire100SanteZRAC,
      garantieSoinsDentairesPaniers180,
      garantieInlaysOnlays250,
      garantieProthesesFixesVisibles350,
      garantieProthesesFixesNonVisibles300,
      garantieProthesesHorsSs300,
      garantieOrthodontie400,
      garantieParodontologie200,
      garantieImplantologie500,
      garantieAuditifs100SanteClasseIZRAC,
      garantieAuditifsClasseIiAppareil100BR,
      garantieAuditifsClasseIiForfait400,
      garantiePiles100BR,
    ],
    caracteristiques: [],
  });

  // --- APICIL Équilibre 6 ---
  const garantieConsultationsOptam300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300",
    perimetre: "Consultations, visites, téléconsultations, actes techniques et imagerie auprès de médecins conventionnés signataires OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieGrandAppareillageForfait2000 = store.garanties.create({
    unite: "€/an",
    montant: "2000",
    perimetre: "Forfait annuel complémentaire pour grand appareillage",
    contraintes: [
      { categorie: 'plafond', libelle: "2 000 € par an et par bénéficiaire (année civile) — forfait maximum de la gamme" },
    ],
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage400 = store.garanties.create({
    unite: "% BR - SS",
    montant: "400",
    perimetre: "Petit appareillage (orthopédie, prothèses mammaires, prothèse capillaire) pris en charge par la Sécurité sociale",
    contraintes: [],
    familleAffichageComparateur: 'EQUIPEMENTS_MEDICAUX',
  });
  const garantieHospiOptam400 = store.garanties.create({
    unite: "% BR - SS",
    montant: "400",
    perimetre: "Honoraires chirurgicaux et médicaux en hospitalisation (y compris maternité) auprès de médecins OPTAM / OPTAM-CO",
    contraintes: [],
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
    familleAffichageComparateur: 'HOSPITALISATION',
  });
  const garantieChambreStandard100 = store.garanties.create({
    unite: "€/jour",
    montant: "100",
    perimetre: "Chambre particulière hors ambulatoire (y compris maternité)",
    contraintes: [
      { categorie: 'plafond', libelle: "180 jours par an pour les séjours hors psychiatrie (année civile)" },
      { categorie: 'plafond', libelle: "30 jours par an en psychiatrie" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu80 = store.garanties.create({
    unite: "€/jour",
    montant: "80",
    perimetre: "Chambre particulière en hospitalisation ambulatoire",
    contraintes: [
      { categorie: 'plafond', libelle: "15 jours par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Forfait et plafond de durée inférieurs à ceux de la chambre particulière standard" },
    ],
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieNuitee50 = store.garanties.create({
    unite: "€/jour",
    montant: "50",
    perimetre: "Nuitée d'accompagnement (lit + repas du soir)",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Réservé aux enfants de moins de 16 ans et aux adultes de plus de 70 ans" },
      { categorie: 'plafond', libelle: "15 jours par hospitalisation" },
    ],
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieOptiqueSimples420 = store.garanties.create({
    unite: "forfait €",
    montant: "420",
    perimetre: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture, remboursement Sécurité sociale inclus",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes650 = store.garanties.create({
    unite: "forfait €",
    montant: "650",
    perimetre: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes700 = store.garanties.create({
    unite: "forfait €",
    montant: "700",
    perimetre: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 2 ans (tous les ans pour les moins de 16 ans)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
    ],
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieLentillesSs300 = store.garanties.create({
    unite: "forfait €/an",
    montant: "300",
    perimetre: "Lentilles de contact prises en charge ou non par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "300 € par an et par bénéficiaire (année civile), ticket modérateur inclus" },
      { categorie: 'alerte', libelle: "Au-delà du forfait, remboursement au ticket modérateur uniquement pour les lentilles prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieChirurgieRefractive500 = store.garanties.create({
    unite: "€/œil/an",
    montant: "500",
    perimetre: "Chirurgie réfractive des yeux",
    contraintes: [
      { categorie: 'plafond', libelle: "500 € par œil par an et par bénéficiaire (année civile)" },
      { categorie: 'formalite', libelle: "Devis préalable obligatoire" },
      { categorie: 'alerte', libelle: "Coût réel d'une chirurgie réfractive : 1 000 à 3 000 € par œil — reste à charge significatif" },
    ],
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieSoinsDentairesPaniers200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200",
    perimetre: "Soins dentaires (paniers modéré et libre)",
    contraintes: [
      { categorie: 'eligibilite', libelle: "Panier modéré limité aux honoraires limite de facturation (HLF) réglementaires" },
    ],
    familleAffichageComparateur: 'DENTAIRE',
  });
  const garantieInlaysOnlays300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300",
    perimetre: "Inlays-onlays (paniers modéré et libre)",
    contraintes: [
      { categorie: 'plafond', libelle: "Plafond annuel dentaire commun aux actes prothétiques : 1 000 € la 1ère année, 1 500 € à partir de la 2e" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, remboursement au ticket modérateur pour les prothèses prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles500 = store.garanties.create({
    unite: "% BR - SS",
    montant: "500",
    perimetre: "Prothèses fixes et inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 € — sans devis, remboursement réduit" },
      { categorie: 'delai', libelle: "Plafond réduit la 1ère année d'adhésion : 1 000 € contre 1 500 € à partir de la 2e année (carence déguisée)" },
      { categorie: 'alerte', libelle: "Au-delà du plafond, remboursement au ticket modérateur pour les prothèses prises en charge par la Sécurité sociale" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles450 = store.garanties.create({
    unite: "% BR - SS",
    montant: "450",
    perimetre: "Prothèses fixes et inlay-core sur dents non visibles (paniers modéré et libre)",
    contraintes: [
      { categorie: 'formalite', libelle: "Facture détaillant les numéros de dents requise" },
      { categorie: 'delai', libelle: "Plafond réduit la 1ère année d'adhésion : 1 000 € contre 1 500 € à partir de la 2e année" },
      { categorie: 'alerte', libelle: "Montants remboursés inférieurs à ceux des prothèses sur dents visibles" },
    ],
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie500 = store.garanties.create({
    unite: "% BR - SS",
    montant: "500",
    perimetre: "Orthodontie prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'formalite', libelle: "Devis préalable obligatoire au-delà de 1 000 €" },
    ],
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieParodontologie350 = store.garanties.create({
    unite: "forfait €/an",
    montant: "350",
    perimetre: "Parodontologie non prise en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "350 € par an et par bénéficiaire (année civile)" },
    ],
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieImplantologie700 = store.garanties.create({
    unite: "€/implant",
    montant: "700",
    perimetre: "Forfait Implantologie (couvre l'implant, pas la couronne)",
    contraintes: [
      { categorie: 'plafond', libelle: "Limité à 2 implants par an et par bénéficiaire (année civile)" },
      { categorie: 'plafond', libelle: "Plafond annuel dentaire commun aux actes prothétiques : 1 000 € la 1ère année, 1 500 € à partir de la 2e" },
      { categorie: 'alerte', libelle: "Coût réel d'un implant : 1 000 à 2 500 € — reste à charge significatif" },
    ],
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieAuditifsClasseIiForfait500 = store.garanties.create({
    unite: "€/oreille",
    montant: "500",
    perimetre: "Équipements auditifs Classe II — forfait supplémentaire (complément au 100 % BR-SS)",
    contraintes: [
      { categorie: 'delai', libelle: "Renouvellement tous les 4 ans minimum par oreille" },
      { categorie: 'plafond', libelle: "Reste dans la limite du plafond global de 1 700 € par oreille" },
    ],
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });
  composants['E6'] = store.composants.create({
    nom: 'APICIL Équilibre 6',
    type: 'BASE',
    garanties: [
      garantieBiologie150,
      garantieConsultationsOptam300,
      garantieConsultationsNonOptam200,
      garantieConsultationsNonConventionne150,
      garantieParamedicaux150,
      garantiePsychologuesSs100BR,
      garantieTransport150,
      garantieVignetteBlanche100BR,
      garantieVignetteBleue100BR,
      garantieVignetteOrange100BR,
      garantieGrandAppareillageSs100,
      garantieGrandAppareillageForfait2000,
      garantiePetitAppareillage400,
      garantieHospiOptam400,
      garantieHospiNonOptam200,
      garantieHospiNonConventionne200,
      garantieForfaitJournalier100,
      garantieSejourConventionne100,
      garantieSejourNonConventionne100BR,
      garantieActesLourds100,
      garantieForfaitUrgences100,
      garantieChambreStandard100,
      garantieChambreAmbu80,
      garantieMaisonAccueil30,
      garantieNuitee50,
      garantieOptique100SanteClasseAZRAC,
      garantieOptiqueSimples420,
      garantieOptiqueComplexes650,
      garantieOptiqueTresComplexes700,
      garantieLentillesSs300,
      garantieChirurgieRefractive500,
      garantieDentaire100SanteZRAC,
      garantieSoinsDentairesPaniers200,
      garantieInlaysOnlays300,
      garantieProthesesFixesVisibles500,
      garantieProthesesFixesNonVisibles450,
      garantieProthesesHorsSs300,
      garantieOrthodontie500,
      garantieParodontologie350,
      garantieImplantologie700,
      garantieAuditifs100SanteClasseIZRAC,
      garantieAuditifsClasseIiAppareil100BR,
      garantieAuditifsClasseIiForfait500,
      garantiePiles100BR,
    ],
    caracteristiques: [],
  });

  // --- APICIL Pack Confort Jeunes et Familles PC1 ---
  const garantieMedecinesDouces30 = store.garanties.create({
    unite: "€/séance",
    montant: "30",
    perimetre: "Professionnels de santé non pris en charge par la Sécurité sociale (médecines douces : ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien / nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue)",
    contraintes: [
      { categorie: 'plafond', libelle: "5 séances par an et par bénéficiaire (année civile), plafond commun à tous les praticiens listés — 3 séances d'ostéopathe + 2 de psychologue épuisent le quota" },
    ],
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsContraception40 = store.garanties.create({
    unite: "€/an",
    montant: "40",
    perimetre: "Vaccins et contraception prescrits non pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "40 € par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Forfait commun aux vaccins hors Sécurité sociale et à la contraception hors Sécurité sociale — ventilation interne non précisée" },
    ],
    besoin: catalogue.get('CONTRACEPTION_HORS_SS'),
  });
  const garantieAllocationNaissance100 = store.garanties.create({
    unite: "€/enfant",
    montant: "100",
    perimetre: "Allocation naissance ou adoption",
    contraintes: [
      { categorie: 'formalite', libelle: "Versée sur présentation de l'acte de naissance ou d'adoption" },
    ],
    besoin: catalogue.get('ALLOCATION_NAISSANCE'),
  });
  const garantieFIV100 = store.garanties.create({
    unite: "€/FIV",
    montant: "100",
    perimetre: "Fécondations in vitro (FIV) non prises en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "2 FIV par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Critère « non prises en charge par la Sécurité sociale » non explicité — probablement tentatives au-delà du quota SS ou hors critères d'âge" },
    ],
    besoin: catalogue.get('FIV'),
  });
  const garantiePostCancer250 = store.garanties.create({
    unite: "€/an",
    montant: "250",
    perimetre: "Complément équipements post cancer (post rayons / chimio) : prothèse capillaire, prothèse mammaire, lingerie post-mastectomie",
    contraintes: [
      { categorie: 'plafond', libelle: "250 € par an et par bénéficiaire (année civile)" },
      { categorie: 'formalite', libelle: "Remboursement sur facture nominative" },
      { categorie: 'alerte', libelle: "Articulation avec le petit appareillage de la base Équilibre non précisée — cumul ou complément après épuisement à vérifier" },
    ],
    besoin: catalogue.get('POST_CANCER'),
  });
  composants['PackJeunesPC1'] = store.composants.create({
    nom: 'APICIL Pack Confort Jeunes et Familles PC1',
    type: 'RENFORT',
    garanties: [
      garantieMedecinesDouces30,
      garantieVaccinsContraception40,
      garantieAllocationNaissance100,
      garantieFIV100,
      garantiePostCancer250,
    ],
    caracteristiques: [],
  });

  // --- APICIL Pack Confort Jeunes et Familles PC2 ---
  const garantieMedecinesDouces40 = store.garanties.create({
    unite: "€/séance",
    montant: "40",
    perimetre: "Professionnels de santé non pris en charge par la Sécurité sociale (médecines douces : ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien / nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue)",
    contraintes: [
      { categorie: 'plafond', libelle: "5 séances par an et par bénéficiaire (année civile), plafond commun à tous les praticiens listés" },
    ],
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsContraception60 = store.garanties.create({
    unite: "€/an",
    montant: "60",
    perimetre: "Vaccins et contraception prescrits non pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "60 € par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Forfait commun aux vaccins hors Sécurité sociale et à la contraception hors Sécurité sociale — ventilation interne non précisée" },
    ],
    besoin: catalogue.get('CONTRACEPTION_HORS_SS'),
  });
  const garantieAllocationNaissance200 = store.garanties.create({
    unite: "€/enfant",
    montant: "200",
    perimetre: "Allocation naissance ou adoption",
    contraintes: [
      { categorie: 'formalite', libelle: "Versée sur présentation de l'acte de naissance ou d'adoption" },
    ],
    besoin: catalogue.get('ALLOCATION_NAISSANCE'),
  });
  const garantieFIV200 = store.garanties.create({
    unite: "€/FIV",
    montant: "200",
    perimetre: "Fécondations in vitro (FIV) non prises en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "2 FIV par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Critère « non prises en charge par la Sécurité sociale » non explicité" },
    ],
    besoin: catalogue.get('FIV'),
  });
  const garantiePostCancer500 = store.garanties.create({
    unite: "€/an",
    montant: "500",
    perimetre: "Complément équipements post cancer (post rayons / chimio) : prothèse capillaire, prothèse mammaire, lingerie post-mastectomie",
    contraintes: [
      { categorie: 'plafond', libelle: "500 € par an et par bénéficiaire (année civile)" },
      { categorie: 'formalite', libelle: "Remboursement sur facture nominative" },
      { categorie: 'alerte', libelle: "Articulation avec le petit appareillage de la base Équilibre non précisée — cumul ou complément après épuisement à vérifier" },
    ],
    besoin: catalogue.get('POST_CANCER'),
  });
  composants['PackJeunesPC2'] = store.composants.create({
    nom: 'APICIL Pack Confort Jeunes et Familles PC2',
    type: 'RENFORT',
    garanties: [
      garantieMedecinesDouces40,
      garantieVaccinsContraception60,
      garantieAllocationNaissance200,
      garantieFIV200,
      garantiePostCancer500,
    ],
    caracteristiques: [],
  });

  // --- APICIL Pack Confort Jeunes et Familles PC3 ---
  const garantieMedecinesDouces50 = store.garanties.create({
    unite: "€/séance",
    montant: "50",
    perimetre: "Professionnels de santé non pris en charge par la Sécurité sociale (médecines douces : ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien / nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue)",
    contraintes: [
      { categorie: 'plafond', libelle: "5 séances par an et par bénéficiaire (année civile), plafond commun à tous les praticiens listés" },
    ],
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsContraception80 = store.garanties.create({
    unite: "€/an",
    montant: "80",
    perimetre: "Vaccins et contraception prescrits non pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "80 € par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Forfait commun aux vaccins hors Sécurité sociale et à la contraception hors Sécurité sociale — ventilation interne non précisée" },
    ],
    besoin: catalogue.get('CONTRACEPTION_HORS_SS'),
  });
  const garantieAllocationNaissance400 = store.garanties.create({
    unite: "€/enfant",
    montant: "400",
    perimetre: "Allocation naissance ou adoption",
    contraintes: [
      { categorie: 'formalite', libelle: "Versée sur présentation de l'acte de naissance ou d'adoption" },
    ],
    besoin: catalogue.get('ALLOCATION_NAISSANCE'),
  });
  const garantieFIV300 = store.garanties.create({
    unite: "€/FIV",
    montant: "300",
    perimetre: "Fécondations in vitro (FIV) non prises en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "2 FIV par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Critère « non prises en charge par la Sécurité sociale » non explicité" },
    ],
    besoin: catalogue.get('FIV'),
  });
  const garantiePostCancer1000 = store.garanties.create({
    unite: "€/an",
    montant: "1000",
    perimetre: "Complément équipements post cancer (post rayons / chimio) : prothèse capillaire, prothèse mammaire, lingerie post-mastectomie",
    contraintes: [
      { categorie: 'plafond', libelle: "1 000 € par an et par bénéficiaire (année civile)" },
      { categorie: 'formalite', libelle: "Remboursement sur facture nominative" },
      { categorie: 'alerte', libelle: "Articulation avec le petit appareillage de la base Équilibre non précisée" },
    ],
    besoin: catalogue.get('POST_CANCER'),
  });
  composants['PackJeunesPC3'] = store.composants.create({
    nom: 'APICIL Pack Confort Jeunes et Familles PC3',
    type: 'RENFORT',
    garanties: [
      garantieMedecinesDouces50,
      garantieVaccinsContraception80,
      garantieAllocationNaissance400,
      garantieFIV300,
      garantiePostCancer1000,
    ],
    caracteristiques: [],
  });

  // --- APICIL Pack Confort Seniors PC1 ---
  const garantieMedecinesDoucesSeniors30 = store.garanties.create({
    unite: "€/séance",
    montant: "30",
    perimetre: "Professionnels de santé non pris en charge par la Sécurité sociale (médecines douces : ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien / nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue)",
    contraintes: [
      { categorie: 'plafond', libelle: "5 séances par an maximum, plafond vraisemblablement commun à tous les praticiens listés" },
    ],
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsHorsSs40 = store.garanties.create({
    unite: "€/an",
    montant: "40",
    perimetre: "Vaccins prescrits non pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "40 € par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Contrairement au Pack Jeunes, la contraception hors Sécurité sociale n'est pas couverte par ce forfait" },
    ],
  });
  const garantieCureThermale100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100",
    perimetre: "Cure thermale — honoraires et frais pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'alerte', libelle: "Périmètre restreint : hébergement, transport et soins hors nomenclature ne sont pas couverts" },
    ],
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantiePostCancerSeniors250 = store.garanties.create({
    unite: "€/an",
    montant: "250",
    perimetre: "Complément équipements post cancer (post rayons / chimio) : prothèse capillaire, prothèse mammaire, lingerie post-mastectomie",
    contraintes: [
      { categorie: 'plafond', libelle: "250 € par an et par bénéficiaire (année civile)" },
      { categorie: 'formalite', libelle: "Remboursement sur facture nominative" },
      { categorie: 'alerte', libelle: "Le libellé général « prestations bien-être » est plus large que le périmètre restrictif réellement couvert" },
    ],
    besoin: catalogue.get('POST_CANCER'),
  });
  composants['PackSeniorsPC1'] = store.composants.create({
    nom: 'APICIL Pack Confort Seniors PC1',
    type: 'RENFORT',
    garanties: [
      garantieMedecinesDoucesSeniors30,
      garantieVaccinsHorsSs40,
      garantieCureThermale100BR,
      garantiePostCancerSeniors250,
    ],
    caracteristiques: [],
  });

  // --- APICIL Pack Confort Seniors PC2 ---
  const garantieMedecinesDoucesSeniors40 = store.garanties.create({
    unite: "€/séance",
    montant: "40",
    perimetre: "Professionnels de santé non pris en charge par la Sécurité sociale (médecines douces : ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien / nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue)",
    contraintes: [
      { categorie: 'plafond', libelle: "5 séances par an maximum, plafond vraisemblablement commun à tous les praticiens listés" },
    ],
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsHorsSs60 = store.garanties.create({
    unite: "€/an",
    montant: "60",
    perimetre: "Vaccins prescrits non pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "60 € par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Contraception hors Sécurité sociale non couverte dans ce pack" },
    ],
  });
  const garantieCureThermale125BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "125",
    perimetre: "Cure thermale — honoraires et frais pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'alerte', libelle: "Périmètre restreint : hébergement, transport et soins hors nomenclature ne sont pas couverts" },
    ],
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantiePostCancerSeniors500 = store.garanties.create({
    unite: "€/an",
    montant: "500",
    perimetre: "Complément équipements post cancer (post rayons / chimio) : prothèse capillaire, prothèse mammaire, lingerie post-mastectomie",
    contraintes: [
      { categorie: 'plafond', libelle: "500 € par an et par bénéficiaire (année civile)" },
      { categorie: 'formalite', libelle: "Remboursement sur facture nominative" },
      { categorie: 'alerte', libelle: "Le libellé général est plus large que le périmètre restrictif réellement couvert" },
    ],
    besoin: catalogue.get('POST_CANCER'),
  });
  composants['PackSeniorsPC2'] = store.composants.create({
    nom: 'APICIL Pack Confort Seniors PC2',
    type: 'RENFORT',
    garanties: [
      garantieMedecinesDoucesSeniors40,
      garantieVaccinsHorsSs60,
      garantieCureThermale125BR,
      garantiePostCancerSeniors500,
    ],
    caracteristiques: [],
  });

  // --- APICIL Pack Confort Seniors PC3 ---
  const garantieMedecinesDoucesSeniors50 = store.garanties.create({
    unite: "€/séance",
    montant: "50",
    perimetre: "Professionnels de santé non pris en charge par la Sécurité sociale (médecines douces : ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien / nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue)",
    contraintes: [
      { categorie: 'plafond', libelle: "5 séances par an maximum, plafond vraisemblablement commun à tous les praticiens listés" },
    ],
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsHorsSs80 = store.garanties.create({
    unite: "€/an",
    montant: "80",
    perimetre: "Vaccins prescrits non pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'plafond', libelle: "80 € par an et par bénéficiaire (année civile)" },
      { categorie: 'alerte', libelle: "Contraception hors Sécurité sociale non couverte dans ce pack" },
    ],
  });
  const garantieCureThermale150BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "150",
    perimetre: "Cure thermale — honoraires et frais pris en charge par la Sécurité sociale",
    contraintes: [
      { categorie: 'alerte', libelle: "Périmètre restreint : hébergement, transport et soins hors nomenclature ne sont pas couverts" },
    ],
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantiePostCancerSeniors1000 = store.garanties.create({
    unite: "€/an",
    montant: "1000",
    perimetre: "Complément équipements post cancer (post rayons / chimio) : prothèse capillaire, prothèse mammaire, lingerie post-mastectomie",
    contraintes: [
      { categorie: 'plafond', libelle: "1 000 € par an et par bénéficiaire (année civile)" },
      { categorie: 'formalite', libelle: "Remboursement sur facture nominative" },
      { categorie: 'alerte', libelle: "Le libellé général est plus large que le périmètre restrictif réellement couvert" },
    ],
    besoin: catalogue.get('POST_CANCER'),
  });
  composants['PackSeniorsPC3'] = store.composants.create({
    nom: 'APICIL Pack Confort Seniors PC3',
    type: 'RENFORT',
    garanties: [
      garantieMedecinesDoucesSeniors50,
      garantieVaccinsHorsSs80,
      garantieCureThermale150BR,
      garantiePostCancerSeniors1000,
    ],
    caracteristiques: [],
  });

  // ==============================================================================
  // Offres (configurations souscriptibles)
  // ==============================================================================
  // Énumération :
  //   1 niveau Équilibre obligatoire parmi E1-E6
  //   0 ou 1 pack optionnel (Jeunes et Seniors mutuellement exclusifs), niveau PC1/PC2/PC3
  //   Aucune contrainte de niveau entre Equilibre et pack.
  // → 6 × (1 sans pack + 3 Jeunes + 3 Seniors) = 42 configurations.
  const offres: Offre[] = [];

  const bases: Array<{ id: string; label: string }> = [
    { id: 'E1', label: 'E1' },
    { id: 'E2', label: 'E2' },
    { id: 'E3', label: 'E3' },
    { id: 'E4', label: 'E4' },
    { id: 'E5', label: 'E5' },
    { id: 'E6', label: 'E6' },
  ];
  const packOptions: Array<{ id: string; label: string } | null> = [
    null,
    { id: 'PackJeunesPC1', label: 'Pack Jeunes PC1' },
    { id: 'PackJeunesPC2', label: 'Pack Jeunes PC2' },
    { id: 'PackJeunesPC3', label: 'Pack Jeunes PC3' },
    { id: 'PackSeniorsPC1', label: 'Pack Seniors PC1' },
    { id: 'PackSeniorsPC2', label: 'Pack Seniors PC2' },
    { id: 'PackSeniorsPC3', label: 'Pack Seniors PC3' },
  ];

  const offreIdParTuple = new Map<string, string>();
  const tupleParOffreId = new Map<string, TupleAPICIL>();

  for (const base of bases) {
    const eLevel = Number(base.id.slice(-1));
    for (const pack of packOptions) {
      const composantsSelection: Composant[] = [composants[base.id]];
      const nomParts: string[] = [base.label];
      if (pack !== null) {
        composantsSelection.push(composants[pack.id]);
        nomParts.push(pack.label);
      }
      const offre = store.offres.create({
        nom: 'APICIL Équilibre ' + nomParts.join(' + '),
        assureur: 'APICIL',
        composants: composantsSelection,
        caracteristiques: caracteristiquesGamme,
        anglesParAxe: ANGLES_GAMME,
      });

      const tuple: TupleAPICIL = pack === null
        ? { eLevel, pack: 'NONE', packLevel: 0 }
        : {
            eLevel,
            pack: pack.id.startsWith('PackJeunes') ? 'JEUNES' : 'SENIORS',
            packLevel: Number(pack.id.slice(-1)),
          };
      offres.push(offre);
      offreIdParTuple.set(cleTupleAPICIL(tuple), offre.id);
      tupleParOffreId.set(offre.id, tuple);
    }
  }

  // ==============================================================================
  // Voisinages : déterministe pour tous les besoins sauf MEDECINES_DOUCES+ depuis
  // un état sans pack (où l'arbre de décision Jeunes/Seniors s'applique côté adaptateur).
  // ==============================================================================
  const voisinages = new Map<string, VoisinageOffre[]>();

  for (const offre of offres) {
    const tuple = tupleParOffreId.get(offre.id)!;
    const transitions: VoisinageOffre[] = [];

    for (const besoin of BESOINS_APICIL) {
      for (const sens of ['+', '-'] as const) {
        // Cas particulier : MEDECINES_DOUCES+ depuis un état sans pack —
        // émettre DEUX voisinages, un par verdict possible de l'arbre.
        if (
          besoin === 'MEDECINES_DOUCES' &&
          sens === '+' &&
          tuple.pack === 'NONE'
        ) {
          const cibleJeunes: TupleAPICIL = { eLevel: tuple.eLevel, pack: 'JEUNES', packLevel: 1 };
          const cibleSeniors: TupleAPICIL = { eLevel: tuple.eLevel, pack: 'SENIORS', packLevel: 1 };
          const idJeunes = offreIdParTuple.get(cleTupleAPICIL(cibleJeunes));
          const idSeniors = offreIdParTuple.get(cleTupleAPICIL(cibleSeniors));
          if (idJeunes !== undefined) {
            transitions.push({ posteId: besoin, sens, offreCibleId: idJeunes, discriminant: 'JEUNES' });
          }
          if (idSeniors !== undefined) {
            transitions.push({ posteId: besoin, sens, offreCibleId: idSeniors, discriminant: 'SENIORS' });
          }
          continue;
        }

        const cible = nextAPICIL(tuple, besoin, sens);
        if (cible === null) continue;
        const offreCibleId = offreIdParTuple.get(cleTupleAPICIL(cible));
        if (offreCibleId === undefined) continue;
        transitions.push({ posteId: besoin, sens, offreCibleId });
      }
    }

    voisinages.set(offre.id, transitions);
  }

  const baseOffreId = offreIdParTuple.get(cleTupleAPICIL({ eLevel: 1, pack: 'NONE', packLevel: 0 }));
  if (baseOffreId === undefined) {
    throw new Error('Seed APICIL : offre de base introuvable');
  }

  const niveauxCourantsParOffre = new Map<string, Readonly<Record<string, number>>>();
  for (const [offreId, tuple] of tupleParOffreId) {
    niveauxCourantsParOffre.set(offreId, projeterAPICIL(tuple));
  }

  return {
    offres,
    voisinages,
    baseOffreId,
    niveauxMaxParPoste: NIVEAUX_MAX_APICIL,
    niveauxCourantsParOffre,
  };
}

const NIVEAUX_MAX_APICIL: Readonly<Record<BesoinAPICIL, number>> = {
  HOSPITALISATION: 5,
  SOINS_COURANTS: 5,
  OPTIQUE: 5,
  DENTAIRE: 5,
  AUDITION: 5,
  MEDECINES_DOUCES: 3,
  MATERNITE_FAMILLES: 3,
  CURE_THERMALE: 3,
};

function projeterAPICIL(t: TupleAPICIL): Record<BesoinAPICIL, number> {
  return {
    HOSPITALISATION: t.eLevel - 1,
    SOINS_COURANTS: t.eLevel - 1,
    OPTIQUE: t.eLevel - 1,
    DENTAIRE: t.eLevel - 1,
    AUDITION: t.eLevel - 1,
    MEDECINES_DOUCES: t.packLevel,
    MATERNITE_FAMILLES: t.pack === 'JEUNES' ? t.packLevel : 0,
    CURE_THERMALE: t.pack === 'SENIORS' ? t.packLevel : 0,
  };
}

// ================================================================================
// Enumeration et voisinage APICIL
// ================================================================================

interface TupleAPICIL {
  readonly eLevel: number; // 1..6
  readonly pack: 'NONE' | 'JEUNES' | 'SENIORS';
  readonly packLevel: number; // 0..3 (0 ssi pack === 'NONE')
}

type BesoinAPICIL =
  | 'HOSPITALISATION'
  | 'SOINS_COURANTS'
  | 'OPTIQUE'
  | 'DENTAIRE'
  | 'AUDITION'
  | 'MEDECINES_DOUCES'
  | 'MATERNITE_FAMILLES'
  | 'CURE_THERMALE';

const BESOINS_APICIL: readonly BesoinAPICIL[] = [
  'HOSPITALISATION',
  'SOINS_COURANTS',
  'OPTIQUE',
  'DENTAIRE',
  'AUDITION',
  'MEDECINES_DOUCES',
  'MATERNITE_FAMILLES',
  'CURE_THERMALE',
];

function cleTupleAPICIL(t: TupleAPICIL): string {
  return `${t.eLevel}-${t.pack}-${t.packLevel}`;
}

function valideAPICIL(t: TupleAPICIL): boolean {
  if (t.eLevel < 1 || t.eLevel > 6) return false;
  if (t.pack === 'NONE' && t.packLevel !== 0) return false;
  if (t.pack !== 'NONE' && (t.packLevel < 1 || t.packLevel > 3)) return false;
  return true;
}

/**
 * Chaînage APICIL — cas déterministes uniquement. MEDECINES_DOUCES+ depuis
 * un état sans pack est géré à part (deux voisinages émis) par le bloc
 * d'appel dans le seed.
 */
function nextAPICIL(
  t: TupleAPICIL,
  besoin: BesoinAPICIL,
  sens: '+' | '-',
): TupleAPICIL | null {
  const delta = sens === '+' ? 1 : -1;

  switch (besoin) {
    case 'HOSPITALISATION':
    case 'SOINS_COURANTS':
    case 'OPTIQUE':
    case 'DENTAIRE':
    case 'AUDITION': {
      const cible: TupleAPICIL = { ...t, eLevel: t.eLevel + delta };
      return valideAPICIL(cible) ? cible : null;
    }
    case 'MEDECINES_DOUCES': {
      // État NONE + `+` est géré en amont (deux alternatives). Ici on gère
      // le reste : bump / réduction d'un pack actif, retour à NONE au
      // niveau 1 en sens -.
      if (t.pack === 'NONE') {
        // Sens '-' : pas de pack à réduire.
        return null;
      }
      if (sens === '+') {
        const cible: TupleAPICIL = { ...t, packLevel: t.packLevel + 1 };
        return valideAPICIL(cible) ? cible : null;
      }
      // sens === '-'
      if (t.packLevel === 1) {
        return { eLevel: t.eLevel, pack: 'NONE', packLevel: 0 };
      }
      const cible: TupleAPICIL = { ...t, packLevel: t.packLevel - 1 };
      return valideAPICIL(cible) ? cible : null;
    }
    case 'MATERNITE_FAMILLES': {
      // Couvert uniquement par Pack Jeunes — activable depuis NONE, pas
      // depuis SENIORS (exclusivité des packs).
      if (t.pack === 'SENIORS') return null;
      if (t.pack === 'NONE') {
        return sens === '+' ? { eLevel: t.eLevel, pack: 'JEUNES', packLevel: 1 } : null;
      }
      // pack === 'JEUNES'
      if (sens === '+') {
        const cible: TupleAPICIL = { ...t, packLevel: t.packLevel + 1 };
        return valideAPICIL(cible) ? cible : null;
      }
      if (t.packLevel === 1) {
        return { eLevel: t.eLevel, pack: 'NONE', packLevel: 0 };
      }
      const cible: TupleAPICIL = { ...t, packLevel: t.packLevel - 1 };
      return valideAPICIL(cible) ? cible : null;
    }
    case 'CURE_THERMALE': {
      // Couvert uniquement par Pack Seniors — activable depuis NONE, pas
      // depuis JEUNES (exclusivité des packs).
      if (t.pack === 'JEUNES') return null;
      if (t.pack === 'NONE') {
        return sens === '+' ? { eLevel: t.eLevel, pack: 'SENIORS', packLevel: 1 } : null;
      }
      // pack === 'SENIORS'
      if (sens === '+') {
        const cible: TupleAPICIL = { ...t, packLevel: t.packLevel + 1 };
        return valideAPICIL(cible) ? cible : null;
      }
      if (t.packLevel === 1) {
        return { eLevel: t.eLevel, pack: 'NONE', packLevel: 0 };
      }
      const cible: TupleAPICIL = { ...t, packLevel: t.packLevel - 1 };
      return valideAPICIL(cible) ? cible : null;
    }
  }
}
