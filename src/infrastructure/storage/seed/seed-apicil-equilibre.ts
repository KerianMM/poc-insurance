import type { Offre, CaracteristiqueStructurelle, Composant } from '../offre.ts';
import type { Store } from '../store.ts';
import type { BesoinCatalogue } from '../catalogue-besoins.ts';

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

export function seedApicilEquilibre(store: Store, catalogue: BesoinCatalogue): Offre[] {
  // ==============================================================================
  // Caractéristiques structurelles globales (partagées par toutes les Offres)
  // ==============================================================================
  const caractNiveauUnique = store.caracteristiquesStructurelles.create({
    axe: 'LISIBILITE',
    cle: 'niveau_unique',
    valeur:
      "Un seul niveau (Equilibre 1 à 6) choisi pour toutes les garanties. Pas de modularité poste par poste.",
  });
  const caractDevisObligatoire = store.caracteristiquesStructurelles.create({
    axe: 'LISIBILITE',
    cle: 'devis_obligatoire',
    valeur:
      "Devis préalable obligatoire sur optique hors 100% Santé, dentaire >1 000€ et aides auditives hors 100% Santé. Sans devis, remboursement réduit au minimum du contrat responsable.",
  });
  const caractExtensibilite = store.caracteristiquesStructurelles.create({
    axe: 'EVOLUTIVITE',
    cle: 'extensibilite',
    valeur:
      "Packs Confort optionnels (Pack Jeunes & Familles ou Pack Seniors, niveaux PC1/PC2/PC3) accessibles sans condition de niveau Equilibre.",
  });
  const caractCarence1ereAnnee = store.caracteristiquesStructurelles.create({
    axe: 'IMMEDIATETE',
    cle: 'carence_1ere_annee',
    valeur:
      "Plafond prothèses dentaires plus bas la 1ère année d'adhésion que les suivantes (ex : E4 = 700€ en année 1, 1 000€ ensuite).",
  });
  const caractComplexiteStructurelle = store.caracteristiquesStructurelles.create({
    axe: 'LISIBILITE',
    cle: 'complexite_structurelle',
    valeur:
      "Plafonds multiples : double plafond chambre particulière (durée + montant), plafond global auditif Classe II à 1 700€/oreille (SS + 100% BR-SS + forfait supplémentaire), plafonnements à partir de E4 sur plusieurs postes (biologie, non OPTAM, non conventionné, paramédicaux, transport).",
  });
  const caracteristiquesGamme: CaracteristiqueStructurelle[] = [
    caractNiveauUnique,
    caractDevisObligatoire,
    caractExtensibilite,
    caractCarence1ereAnnee,
    caractComplexiteStructurelle,
  ];

  // ==============================================================================
  // Garanties partagées par tous les niveaux Équilibre (E1-E6)
  // ==============================================================================

  const garantiePsychologuesSs100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Dispositif MonParcoursPsy, 8 séances/an max, bénéficiaire de plus de 3 ans.",
    subtilite: '',
  });
  const garantieVignetteBlanche100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Vignette blanche (SS 65%). Couvre le ticket modérateur.",
    subtilite: '',
  });
  const garantieVignetteBleue100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Vignette bleue (SS 30%).",
    subtilite: '',
  });
  const garantieVignetteOrange100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Vignette orange (SS 15%).",
    subtilite: '',
  });
  const garantieGrandAppareillageSs100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Grand appareillage pris en charge par la SS (fauteuil roulant, lit médicalisé…).",
    subtilite: '',
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantieForfaitJournalier100 = store.garanties.create({
    unite: "% FR",
    montant: "100% FR",
    conditions: "Participation forfaitaire aux frais d'hébergement (forfait journalier hospitalier), montant réglementé.",
    subtilite: '',
  });
  const garantieSejourConventionne100 = store.garanties.create({
    unite: "% FR - SS",
    montant: "100% FR - SS",
    conditions: "Frais de séjour en établissement conventionné — prise en charge intégrale du reste à charge.",
    subtilite: '',
  });
  const garantieSejourNonConventionne100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Frais de séjour en établissement non conventionné — remboursement sur base de la BR.",
    subtilite: "Changement d'unité par rapport au conventionné (FR→BR) : couverture significativement moindre si frais réels supérieurs à la BR.",
  });
  const garantieActesLourds100 = store.garanties.create({
    unite: "% FR",
    montant: "100% FR",
    conditions: "Participation forfaitaire aux actes lourds (18€ réglementaire).",
    subtilite: '',
  });
  const garantieForfaitUrgences100 = store.garanties.create({
    unite: "% FR",
    montant: "100% FR",
    conditions: "Participation forfait patient urgences, montant réglementé.",
    subtilite: '',
  });
  const garantieOptique100SanteClasseAZRAC = store.garanties.create({
    unite: "frais réels",
    montant: "Zéro reste à charge",
    conditions: "Équipements optiques 100% Santé Classe A (verres + monture).",
    subtilite: '',
  });
  const garantieDentaire100SanteZRAC = store.garanties.create({
    unite: "frais réels",
    montant: "Zéro reste à charge",
    conditions: "Dispositif 100% Santé — soins et prothèses dentaires Classe A.",
    subtilite: '',
  });
  const garantieAuditifs100SanteClasseIZRAC = store.garanties.create({
    unite: "frais réels",
    montant: "Zéro reste à charge",
    conditions: "Équipements auditifs 100% Santé Classe I.",
    subtilite: '',
  });
  const garantieAuditifsClasseIiAppareil100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Équipements auditifs Classe II — appareil. Devis obligatoire. Remboursement total (SS + complémentaire) plafonné à 1 700€/oreille (appareil + forfait supplémentaire inclus).",
    subtilite: "Le plafond de 1 700€/oreille s'applique à la somme SS + 100% BR-SS + forfait ; selon le prix de l'appareil, le forfait peut ne pas s'ajouter intégralement.",
    besoin: catalogue.get('AUDITION_CLASSE_II'),
  });
  const garantiePiles100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Piles acoustiques, entretien et réparation pris en charge par la SS.",
    subtilite: '',
  });

  // ==============================================================================
  // Garanties partagées partielles (sous-ensemble de niveaux Équilibre)
  // ==============================================================================

  // partagée : E1, E2
  const garantieBiologie100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Analyses et examens de biologie médicale pris en charge par la SS.",
    subtilite: '',
  });
  // partagée : E1, E2
  const garantieConsultationsNonConventionne100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Praticiens non conventionnés — remboursement sur base du tarif d'autorité de la SS.",
    subtilite: "Couverture réelle très faible malgré un pourcentage apparemment correct : le tarif d'autorité est de quelques euros.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  // partagée : E1, E2
  const garantieParamedicaux100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Infirmiers, orthophonistes, orthoptistes, kinés, pédicures-podologues, ergothérapeutes, psychomotriciens pris en charge par la SS.",
    subtilite: '',
  });
  // partagée : E1, E2
  const garantieTransport100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Frais de transport pris en charge par la SS.",
    subtilite: '',
  });
  // partagée : E1, E2
  const garantieNuiteeNonCouvert = store.garanties.create({
    unite: "€/jour",
    montant: "non couvert",
    conditions: "Nuitée d'accompagnement (lit + repas du soir). Réservé aux enfants de moins de 16 ans et adultes de plus de 70 ans. Limité à 15 jours par hospitalisation.",
    subtilite: "Condition d'âge restrictive.",
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  // partagée : E1, E2
  const garantieLentillesSs100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Lentilles prises en charge par la SS.",
    subtilite: '',
    besoin: catalogue.get('LENTILLES'),
  });
  // partagée : E1, E2
  const garantieSoinsDentairesPaniers100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Soins dentaires paniers modéré et libre. Panier modéré limité aux HLF réglementaires.",
    subtilite: '',
  });
  // partagée : E1, E2
  const garantieProthesesHorsSsNonCouvert = store.garanties.create({
    unite: "forfait €/an",
    montant: "non couvert",
    conditions: "Prothèses non prises en charge par la SS. Par an et par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  // partagée : E1, E2
  const garantiePlafondDentaire1ASansPlafond = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "pas de plafond mentionné",
    conditions: "Plafond unique commun à tous les actes prothétiques, 1ère année d'adhésion.",
    subtilite: "Plafond réduit la 1ère année d'adhésion.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  // partagée : E1, E2
  const garantiePlafondDentaire2ASansPlafond = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "pas de plafond mentionné",
    conditions: "Plafond commun aux actes prothétiques à partir de la 2ème année d'adhésion.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  // partagée : E1, E2
  const garantieParodontologieNonCouvert = store.garanties.create({
    unite: "forfait €/an",
    montant: "non couvert",
    conditions: "Parodontologie non prise en charge par la SS. Par an et par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  // partagée : E1, E2, E3
  const garantieChirurgieRefractiveNonCouvert = store.garanties.create({
    unite: "€/œil/an",
    montant: "non couvert",
    conditions: "Chirurgie réfractive par an et par bénéficiaire (année civile). Devis obligatoire.",
    subtilite: "Coût réel d'une chirurgie réfractive : 1 000 à 3 000€ par œil.",
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  // partagée : E1, E2, E3
  const garantieImplantologieNonCouvert = store.garanties.create({
    unite: "€/implant",
    montant: "non couvert",
    conditions: "Forfait Implantologie — limité à 2 implants par an et par bénéficiaire (année civile). Couvre uniquement l'implant (pas la couronne).",
    subtilite: "Coût réel d'un implant : 1 000 à 2 500€.",
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  // partagée : E2, E3
  const garantieMaisonAccueil20 = store.garanties.create({
    unite: "€/jour",
    montant: "20€",
    conditions: "Maisons d'accueil hospitalières (Fédération des maisons d'accueil hospitalières, maison de répit de Lyon). Limité à 15 jours par séjour.",
    subtilite: '',
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  // partagée : E4, E5, E6
  const garantieBiologie150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Analyses et examens de biologie médicale pris en charge par la SS.",
    subtilite: '',
  });
  // partagée : E4, E5, E6
  const garantieConsultationsNonOptam200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Médecins conventionnés non signataires OPTAM (consultations, visites, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  // partagée : E4, E5, E6
  const garantieConsultationsNonConventionne150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Praticiens non conventionnés — remboursement sur base du tarif d'autorité de la SS.",
    subtilite: "Base de calcul (tarif d'autorité) très inférieure aux frais réels.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  // partagée : E4, E5, E6
  const garantieParamedicaux150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Infirmiers, orthophonistes, orthoptistes, kinés, pédicures-podologues, ergothérapeutes, psychomotriciens pris en charge par la SS.",
    subtilite: '',
  });
  // partagée : E4, E5, E6
  const garantieTransport150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Frais de transport pris en charge par la SS.",
    subtilite: '',
  });
  // partagée : E4, E5, E6
  const garantieHospiNonOptam200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation) non OPTAM.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  // partagée : E4, E5, E6
  const garantieHospiNonConventionne200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Hospitalisation auprès de praticiens non conventionnés, remboursement sur base du tarif d'autorité.",
    subtilite: "Base de calcul (tarif d'autorité) très inférieure aux frais réels.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  // partagée : E4, E5, E6
  const garantieMaisonAccueil30 = store.garanties.create({
    unite: "€/jour",
    montant: "30€",
    conditions: "Maisons d'accueil hospitalières (Fédération des maisons d'accueil hospitalières, maison de répit de Lyon). Limité à 15 jours par séjour.",
    subtilite: '',
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  // partagée : E5, E6
  const garantieProthesesHorsSs300 = store.garanties.create({
    unite: "forfait €/an",
    montant: "300€",
    conditions: "Prothèses non prises en charge par la SS. Par an et par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });

  // ==============================================================================
  // Composants
  // ==============================================================================
  const composants: Record<string, Composant> = {};

  // --- APICIL Équilibre 1 ---
  const garantieConsultationsOptam100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Médecins conventionnés signataires OPTAM/OPTAM-CO (consultations, visites, téléconsultations, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieConsultationsNonOptam100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Médecins conventionnés non signataires OPTAM (consultations, visites, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieGrandAppareillageForfaitNonCouvert = store.garanties.create({
    unite: "€/an",
    montant: "non couvert",
    conditions: "Forfait annuel complémentaire pour grand appareillage, par bénéficiaire (année civile).",
    subtilite: "Le 100% BR-SS seul couvre uniquement le ticket modérateur, insuffisant sur du matériel coûteux.",
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Orthopédie, prothèses mammaires, prothèse capillaire pris en charge par la SS.",
    subtilite: '',
  });
  const garantieHospiOptam100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation, y compris maternité) OPTAM/OPTAM-CO — chirurgie, anesthésie, réanimation, actes techniques, imagerie, échographie.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHospiNonOptam100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation) non OPTAM.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHospiNonConventionne100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Hospitalisation auprès de praticiens non conventionnés, remboursement sur base du tarif d'autorité.",
    subtilite: "Mêmes montants que non OPTAM mais base de calcul bien inférieure en pratique.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreStandardNonCouvert = store.garanties.create({
    unite: "€/jour",
    montant: "non couvert",
    conditions: "Chambre particulière hors ambulatoire, y compris maternité. Limité à 30 jours/an en psychiatrie, 180 jours/an pour les autres séjours (année civile).",
    subtilite: "Double plafond : durée + montant.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbuNonCouvert = store.garanties.create({
    unite: "€/jour",
    montant: "non couvert",
    conditions: "Chambre particulière en hospitalisation ambulatoire. Limité à 15 jours/an par bénéficiaire (année civile).",
    subtilite: "Forfait et plafond de durée inférieurs à la chambre particulière standard.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieMaisonAccueilNonCouvert = store.garanties.create({
    unite: "€/jour",
    montant: "non couvert",
    conditions: "Maisons d'accueil hospitalières (Fédération des maisons d'accueil hospitalières, maison de répit de Lyon). Limité à 15 jours par séjour.",
    subtilite: '',
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieOptiqueSimples100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Équipement optique Classe B — verres simple foyer (unifocaux). Renouvellement tous les 2 ans (1 an si <16 ans). Devis obligatoire.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux). Mêmes conditions de renouvellement et de devis.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction).",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieInlaysOnlays100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Inlays-onlays paniers modéré et libre.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Prothèses fixes, inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre). Pris en charge par la SS. Devis obligatoire >1 000€, sinon remboursement réduit.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Prothèses fixes, inlay-core sur dents non visibles (paniers modéré et libre). Facture détaillant les numéros de dents requise.",
    subtilite: "Montants inférieurs aux prothèses sur dents visibles.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie100 = store.garanties.create({
    unite: "% BR - SS",
    montant: "100%",
    conditions: "Orthodontie prise en charge par la SS. Devis obligatoire >1 000€.",
    subtilite: '',
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieAuditifsClasseIiForfaitPasDeForfait = store.garanties.create({
    unite: "€/oreille",
    montant: "pas de forfait",
    conditions: "Équipements auditifs Classe II — forfait supplémentaire, complément au 100% BR-SS. Renouvellement tous les 4 ans minimum par oreille. Reste dans la limite du plafond global de 1 700€/oreille.",
    subtilite: '',
    besoin: catalogue.get('AUDITION_CLASSE_II'),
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
      garantieGrandAppareillageForfaitNonCouvert,
      garantiePetitAppareillage100,
      garantieHospiOptam100,
      garantieHospiNonOptam100,
      garantieHospiNonConventionne100,
      garantieForfaitJournalier100,
      garantieSejourConventionne100,
      garantieSejourNonConventionne100BR,
      garantieActesLourds100,
      garantieForfaitUrgences100,
      garantieChambreStandardNonCouvert,
      garantieChambreAmbuNonCouvert,
      garantieMaisonAccueilNonCouvert,
      garantieNuiteeNonCouvert,
      garantieOptique100SanteClasseAZRAC,
      garantieOptiqueSimples100BR,
      garantieOptiqueComplexes100BR,
      garantieOptiqueTresComplexes100BR,
      garantieLentillesSs100,
      garantieChirurgieRefractiveNonCouvert,
      garantieDentaire100SanteZRAC,
      garantieSoinsDentairesPaniers100,
      garantieInlaysOnlays100,
      garantieProthesesFixesVisibles100,
      garantieProthesesFixesNonVisibles100,
      garantieProthesesHorsSsNonCouvert,
      garantiePlafondDentaire1ASansPlafond,
      garantiePlafondDentaire2ASansPlafond,
      garantieOrthodontie100,
      garantieParodontologieNonCouvert,
      garantieImplantologieNonCouvert,
      garantieAuditifs100SanteClasseIZRAC,
      garantieAuditifsClasseIiAppareil100BR,
      garantieAuditifsClasseIiForfaitPasDeForfait,
      garantiePiles100BR,
    ],
    caracteristiques: [],
  });

  // --- APICIL Équilibre 2 ---
  const garantieConsultationsOptam150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Médecins conventionnés signataires OPTAM/OPTAM-CO (consultations, visites, téléconsultations, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieConsultationsNonOptam130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130%",
    conditions: "Médecins conventionnés non signataires OPTAM (consultations, visites, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieGrandAppareillageForfait100 = store.garanties.create({
    unite: "€/an",
    montant: "100€",
    conditions: "Forfait annuel complémentaire pour grand appareillage, par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Orthopédie, prothèses mammaires, prothèse capillaire pris en charge par la SS.",
    subtilite: '',
  });
  const garantieHospiOptam150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation, y compris maternité) OPTAM/OPTAM-CO — chirurgie, anesthésie, réanimation, actes techniques, imagerie, échographie.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHospiNonOptam130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation) non OPTAM.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHospiNonConventionne130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130%",
    conditions: "Hospitalisation auprès de praticiens non conventionnés, remboursement sur base du tarif d'autorité.",
    subtilite: "Mêmes montants que non OPTAM mais base de calcul bien inférieure en pratique.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreStandard30 = store.garanties.create({
    unite: "€/jour",
    montant: "30€",
    conditions: "Chambre particulière hors ambulatoire, y compris maternité. Limité à 30 jours/an en psychiatrie, 180 jours/an pour les autres séjours (année civile).",
    subtilite: "Double plafond : durée + montant.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu20 = store.garanties.create({
    unite: "€/jour",
    montant: "20€",
    conditions: "Chambre particulière en hospitalisation ambulatoire. Limité à 15 jours/an par bénéficiaire (année civile).",
    subtilite: "Forfait et plafond de durée inférieurs à la chambre particulière standard.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieOptiqueSimples100 = store.garanties.create({
    unite: "forfait €",
    montant: "100€ (30€ monture max)",
    conditions: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture. Les forfaits intègrent le remboursement SS. Renouvellement tous les 2 ans (1 an si <16 ans). Devis obligatoire.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes200 = store.garanties.create({
    unite: "forfait €",
    montant: "200€ (30€ monture max)",
    conditions: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux). Mêmes conditions de renouvellement et de devis.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes250 = store.garanties.create({
    unite: "forfait €",
    montant: "250€ (30€ monture max)",
    conditions: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction).",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieInlaysOnlays120 = store.garanties.create({
    unite: "% BR - SS",
    montant: "120%",
    conditions: "Inlays-onlays paniers modéré et libre.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Prothèses fixes, inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre). Pris en charge par la SS. Devis obligatoire >1 000€, sinon remboursement réduit.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles120 = store.garanties.create({
    unite: "% BR - SS",
    montant: "120%",
    conditions: "Prothèses fixes, inlay-core sur dents non visibles (paniers modéré et libre). Facture détaillant les numéros de dents requise.",
    subtilite: "Montants inférieurs aux prothèses sur dents visibles.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Orthodontie prise en charge par la SS. Devis obligatoire >1 000€.",
    subtilite: '',
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieAuditifsClasseIiForfait100 = store.garanties.create({
    unite: "€/oreille",
    montant: "100€",
    conditions: "Équipements auditifs Classe II — forfait supplémentaire, complément au 100% BR-SS. Renouvellement tous les 4 ans minimum par oreille. Reste dans la limite du plafond global de 1 700€/oreille.",
    subtilite: '',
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
      garantieNuiteeNonCouvert,
      garantieOptique100SanteClasseAZRAC,
      garantieOptiqueSimples100,
      garantieOptiqueComplexes200,
      garantieOptiqueTresComplexes250,
      garantieLentillesSs100,
      garantieChirurgieRefractiveNonCouvert,
      garantieDentaire100SanteZRAC,
      garantieSoinsDentairesPaniers100,
      garantieInlaysOnlays120,
      garantieProthesesFixesVisibles150,
      garantieProthesesFixesNonVisibles120,
      garantieProthesesHorsSsNonCouvert,
      garantiePlafondDentaire1ASansPlafond,
      garantiePlafondDentaire2ASansPlafond,
      garantieOrthodontie150,
      garantieParodontologieNonCouvert,
      garantieImplantologieNonCouvert,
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
    montant: "130%",
    conditions: "Analyses et examens de biologie médicale pris en charge par la SS.",
    subtilite: '',
  });
  const garantieConsultationsOptam200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Médecins conventionnés signataires OPTAM/OPTAM-CO (consultations, visites, téléconsultations, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieConsultationsNonOptam180 = store.garanties.create({
    unite: "% BR - SS",
    montant: "180%",
    conditions: "Médecins conventionnés non signataires OPTAM (consultations, visites, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieConsultationsNonConventionne130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130%",
    conditions: "Praticiens non conventionnés — remboursement sur base du tarif d'autorité de la SS.",
    subtilite: "Couverture réelle très faible malgré un pourcentage apparemment correct : le tarif d'autorité est de quelques euros.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieParamedicaux130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130%",
    conditions: "Infirmiers, orthophonistes, orthoptistes, kinés, pédicures-podologues, ergothérapeutes, psychomotriciens pris en charge par la SS.",
    subtilite: '',
  });
  const garantieTransport130 = store.garanties.create({
    unite: "% BR - SS",
    montant: "130%",
    conditions: "Frais de transport pris en charge par la SS.",
    subtilite: '',
  });
  const garantieGrandAppareillageForfait300 = store.garanties.create({
    unite: "€/an",
    montant: "300€",
    conditions: "Forfait annuel complémentaire pour grand appareillage, par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Orthopédie, prothèses mammaires, prothèse capillaire pris en charge par la SS.",
    subtilite: '',
  });
  const garantieHospiOptam200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation, y compris maternité) OPTAM/OPTAM-CO — chirurgie, anesthésie, réanimation, actes techniques, imagerie, échographie.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHospiNonOptam180 = store.garanties.create({
    unite: "% BR - SS",
    montant: "180%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation) non OPTAM.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieHospiNonConventionne180 = store.garanties.create({
    unite: "% BR - SS",
    montant: "180%",
    conditions: "Hospitalisation auprès de praticiens non conventionnés, remboursement sur base du tarif d'autorité.",
    subtilite: "Mêmes montants que non OPTAM mais base de calcul bien inférieure en pratique.",
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreStandard50 = store.garanties.create({
    unite: "€/jour",
    montant: "50€",
    conditions: "Chambre particulière hors ambulatoire, y compris maternité. Limité à 30 jours/an en psychiatrie, 180 jours/an pour les autres séjours (année civile).",
    subtilite: "Double plafond : durée + montant.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu30 = store.garanties.create({
    unite: "€/jour",
    montant: "30€",
    conditions: "Chambre particulière en hospitalisation ambulatoire. Limité à 15 jours/an par bénéficiaire (année civile).",
    subtilite: "Forfait et plafond de durée inférieurs à la chambre particulière standard.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieNuitee20 = store.garanties.create({
    unite: "€/jour",
    montant: "20€",
    conditions: "Nuitée d'accompagnement (lit + repas du soir). Réservé aux enfants de moins de 16 ans et adultes de plus de 70 ans. Limité à 15 jours par hospitalisation.",
    subtilite: "Condition d'âge restrictive.",
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieOptiqueSimples200 = store.garanties.create({
    unite: "forfait €",
    montant: "200€ (80€ monture max)",
    conditions: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture. Les forfaits intègrent le remboursement SS. Renouvellement tous les 2 ans (1 an si <16 ans). Devis obligatoire.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes300 = store.garanties.create({
    unite: "forfait €",
    montant: "300€ (80€ monture max)",
    conditions: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux). Mêmes conditions de renouvellement et de devis.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes350 = store.garanties.create({
    unite: "forfait €",
    montant: "350€ (80€ monture max)",
    conditions: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction).",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieLentillesSs125 = store.garanties.create({
    unite: "forfait €/an",
    montant: "125€",
    conditions: "Lentilles prises en charge ou non par la SS, par an et par bénéficiaire (année civile). Le forfait inclut le ticket modérateur. Au-delà, remboursement au ticket modérateur uniquement pour les lentilles SS.",
    subtilite: '',
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieSoinsDentairesPaniers120 = store.garanties.create({
    unite: "% BR - SS",
    montant: "120%",
    conditions: "Soins dentaires paniers modéré et libre. Panier modéré limité aux HLF réglementaires.",
    subtilite: '',
  });
  const garantieInlaysOnlays150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Inlays-onlays paniers modéré et libre.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Prothèses fixes, inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre). Pris en charge par la SS. Devis obligatoire >1 000€, sinon remboursement réduit.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Prothèses fixes, inlay-core sur dents non visibles (paniers modéré et libre). Facture détaillant les numéros de dents requise.",
    subtilite: "Montants inférieurs aux prothèses sur dents visibles.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesHorsSs100 = store.garanties.create({
    unite: "forfait €/an",
    montant: "100€",
    conditions: "Prothèses non prises en charge par la SS. Par an et par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondDentaire1A500 = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "500€",
    conditions: "Plafond unique commun à tous les actes prothétiques, 1ère année d'adhésion. Au-delà, remboursement au ticket modérateur pour les prothèses SS.",
    subtilite: "Carence déguisée : plafond 1ère année (500€) inférieur aux années suivantes (800€).",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondDentaire2A800 = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "800€",
    conditions: "Plafond commun aux actes prothétiques à partir de la 2ème année d'adhésion.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Orthodontie prise en charge par la SS. Devis obligatoire >1 000€.",
    subtilite: '',
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieParodontologie100 = store.garanties.create({
    unite: "forfait €/an",
    montant: "100€",
    conditions: "Parodontologie non prise en charge par la SS. Par an et par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieAuditifsClasseIiForfait200 = store.garanties.create({
    unite: "€/oreille",
    montant: "200€",
    conditions: "Équipements auditifs Classe II — forfait supplémentaire, complément au 100% BR-SS. Renouvellement tous les 4 ans minimum par oreille. Reste dans la limite du plafond global de 1 700€/oreille.",
    subtilite: '',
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
      garantieChirurgieRefractiveNonCouvert,
      garantieDentaire100SanteZRAC,
      garantieSoinsDentairesPaniers120,
      garantieInlaysOnlays150,
      garantieProthesesFixesVisibles200,
      garantieProthesesFixesNonVisibles150,
      garantieProthesesHorsSs100,
      garantiePlafondDentaire1A500,
      garantiePlafondDentaire2A800,
      garantieOrthodontie200,
      garantieParodontologie100,
      garantieImplantologieNonCouvert,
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
    montant: "220%",
    conditions: "Médecins conventionnés signataires OPTAM/OPTAM-CO (consultations, visites, téléconsultations, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieGrandAppareillageForfait500 = store.garanties.create({
    unite: "€/an",
    montant: "500€",
    conditions: "Forfait annuel complémentaire pour grand appareillage, par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage220 = store.garanties.create({
    unite: "% BR - SS",
    montant: "220%",
    conditions: "Orthopédie, prothèses mammaires, prothèse capillaire pris en charge par la SS.",
    subtilite: '',
  });
  const garantieHospiOptam250 = store.garanties.create({
    unite: "% BR - SS",
    montant: "250%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation, y compris maternité) OPTAM/OPTAM-CO — chirurgie, anesthésie, réanimation, actes techniques, imagerie, échographie.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreStandard60 = store.garanties.create({
    unite: "€/jour",
    montant: "60€",
    conditions: "Chambre particulière hors ambulatoire, y compris maternité. Limité à 30 jours/an en psychiatrie, 180 jours/an pour les autres séjours (année civile).",
    subtilite: "Double plafond : durée + montant.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu40 = store.garanties.create({
    unite: "€/jour",
    montant: "40€",
    conditions: "Chambre particulière en hospitalisation ambulatoire. Limité à 15 jours/an par bénéficiaire (année civile).",
    subtilite: "Forfait et plafond de durée inférieurs à la chambre particulière standard.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieNuitee30 = store.garanties.create({
    unite: "€/jour",
    montant: "30€",
    conditions: "Nuitée d'accompagnement (lit + repas du soir). Réservé aux enfants de moins de 16 ans et adultes de plus de 70 ans. Limité à 15 jours par hospitalisation.",
    subtilite: "Condition d'âge restrictive.",
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieOptiqueSimples250 = store.garanties.create({
    unite: "forfait €",
    montant: "250€ (100€ monture max)",
    conditions: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture. Les forfaits intègrent le remboursement SS. Renouvellement tous les 2 ans (1 an si <16 ans). Devis obligatoire.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes400 = store.garanties.create({
    unite: "forfait €",
    montant: "400€ (100€ monture max)",
    conditions: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux). Mêmes conditions de renouvellement et de devis.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes450 = store.garanties.create({
    unite: "forfait €",
    montant: "450€ (100€ monture max)",
    conditions: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction).",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieLentillesSs175 = store.garanties.create({
    unite: "forfait €/an",
    montant: "175€",
    conditions: "Lentilles prises en charge ou non par la SS, par an et par bénéficiaire (année civile). Le forfait inclut le ticket modérateur. Au-delà, remboursement au ticket modérateur uniquement pour les lentilles SS.",
    subtilite: '',
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieChirurgieRefractive300 = store.garanties.create({
    unite: "€/œil/an",
    montant: "300€",
    conditions: "Chirurgie réfractive par an et par bénéficiaire (année civile). Devis obligatoire.",
    subtilite: "Coût réel d'une chirurgie réfractive : 1 000 à 3 000€ par œil.",
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieSoinsDentairesPaniers150 = store.garanties.create({
    unite: "% BR - SS",
    montant: "150%",
    conditions: "Soins dentaires paniers modéré et libre. Panier modéré limité aux HLF réglementaires.",
    subtilite: '',
  });
  const garantieInlaysOnlays200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Inlays-onlays paniers modéré et libre.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles250 = store.garanties.create({
    unite: "% BR - SS",
    montant: "250%",
    conditions: "Prothèses fixes, inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre). Pris en charge par la SS. Devis obligatoire >1 000€, sinon remboursement réduit.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Prothèses fixes, inlay-core sur dents non visibles (paniers modéré et libre). Facture détaillant les numéros de dents requise.",
    subtilite: "Montants inférieurs aux prothèses sur dents visibles.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesHorsSs200 = store.garanties.create({
    unite: "forfait €/an",
    montant: "200€",
    conditions: "Prothèses non prises en charge par la SS. Par an et par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondDentaire1A700 = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "700€",
    conditions: "Plafond unique commun à tous les actes prothétiques, 1ère année d'adhésion. Au-delà, remboursement au ticket modérateur pour les prothèses SS.",
    subtilite: "Carence déguisée : plafond 1ère année (700€) inférieur aux années suivantes (1 000€).",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondDentaire2A1000 = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "1 000€",
    conditions: "Plafond commun aux actes prothétiques à partir de la 2ème année d'adhésion.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300%",
    conditions: "Orthodontie prise en charge par la SS. Devis obligatoire >1 000€.",
    subtilite: '',
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieParodontologie150 = store.garanties.create({
    unite: "forfait €/an",
    montant: "150€",
    conditions: "Parodontologie non prise en charge par la SS. Par an et par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieImplantologie250 = store.garanties.create({
    unite: "€/implant",
    montant: "250€",
    conditions: "Forfait Implantologie — limité à 2 implants par an et par bénéficiaire (année civile). Couvre uniquement l'implant (pas la couronne).",
    subtilite: "Coût réel d'un implant : 1 000 à 2 500€.",
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieAuditifsClasseIiForfait300 = store.garanties.create({
    unite: "€/oreille",
    montant: "300€",
    conditions: "Équipements auditifs Classe II — forfait supplémentaire, complément au 100% BR-SS. Renouvellement tous les 4 ans minimum par oreille. Reste dans la limite du plafond global de 1 700€/oreille.",
    subtilite: '',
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
      garantiePlafondDentaire1A700,
      garantiePlafondDentaire2A1000,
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
    montant: "250%",
    conditions: "Médecins conventionnés signataires OPTAM/OPTAM-CO (consultations, visites, téléconsultations, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieGrandAppareillageForfait1000 = store.garanties.create({
    unite: "€/an",
    montant: "1 000€",
    conditions: "Forfait annuel complémentaire pour grand appareillage, par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300%",
    conditions: "Orthopédie, prothèses mammaires, prothèse capillaire pris en charge par la SS.",
    subtilite: '',
  });
  const garantieHospiOptam300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation, y compris maternité) OPTAM/OPTAM-CO — chirurgie, anesthésie, réanimation, actes techniques, imagerie, échographie.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreStandard80 = store.garanties.create({
    unite: "€/jour",
    montant: "80€",
    conditions: "Chambre particulière hors ambulatoire, y compris maternité. Limité à 30 jours/an en psychiatrie, 180 jours/an pour les autres séjours (année civile).",
    subtilite: "Double plafond : durée + montant.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu60 = store.garanties.create({
    unite: "€/jour",
    montant: "60€",
    conditions: "Chambre particulière en hospitalisation ambulatoire. Limité à 15 jours/an par bénéficiaire (année civile).",
    subtilite: "Forfait et plafond de durée inférieurs à la chambre particulière standard.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieNuitee40 = store.garanties.create({
    unite: "€/jour",
    montant: "40€",
    conditions: "Nuitée d'accompagnement (lit + repas du soir). Réservé aux enfants de moins de 16 ans et adultes de plus de 70 ans. Limité à 15 jours par hospitalisation.",
    subtilite: "Condition d'âge restrictive.",
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieOptiqueSimples300 = store.garanties.create({
    unite: "forfait €",
    montant: "300€ (100€ monture max)",
    conditions: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture. Les forfaits intègrent le remboursement SS. Renouvellement tous les 2 ans (1 an si <16 ans). Devis obligatoire.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes500 = store.garanties.create({
    unite: "forfait €",
    montant: "500€ (100€ monture max)",
    conditions: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux). Mêmes conditions de renouvellement et de devis.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes550 = store.garanties.create({
    unite: "forfait €",
    montant: "550€ (100€ monture max)",
    conditions: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction).",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieLentillesSs185 = store.garanties.create({
    unite: "forfait €/an",
    montant: "185€",
    conditions: "Lentilles prises en charge ou non par la SS, par an et par bénéficiaire (année civile). Le forfait inclut le ticket modérateur. Au-delà, remboursement au ticket modérateur uniquement pour les lentilles SS.",
    subtilite: '',
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieChirurgieRefractive400 = store.garanties.create({
    unite: "€/œil/an",
    montant: "400€",
    conditions: "Chirurgie réfractive par an et par bénéficiaire (année civile). Devis obligatoire.",
    subtilite: "Coût réel de 1 000-3 000€/œil.",
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieSoinsDentairesPaniers180 = store.garanties.create({
    unite: "% BR - SS",
    montant: "180%",
    conditions: "Soins dentaires paniers modéré et libre. Panier modéré limité aux HLF réglementaires.",
    subtilite: '',
  });
  const garantieInlaysOnlays250 = store.garanties.create({
    unite: "% BR - SS",
    montant: "250%",
    conditions: "Inlays-onlays paniers modéré et libre.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles350 = store.garanties.create({
    unite: "% BR - SS",
    montant: "350%",
    conditions: "Prothèses fixes, inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre). Pris en charge par la SS. Devis obligatoire >1 000€, sinon remboursement réduit.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300%",
    conditions: "Prothèses fixes, inlay-core sur dents non visibles (paniers modéré et libre). Facture détaillant les numéros de dents requise.",
    subtilite: "Montants inférieurs aux prothèses sur dents visibles.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondDentaire1A800 = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "800€",
    conditions: "Plafond unique commun à tous les actes prothétiques, 1ère année d'adhésion. Au-delà, remboursement au ticket modérateur pour les prothèses SS.",
    subtilite: "Carence déguisée : plafond 1ère année (800€) inférieur aux années suivantes (1 200€).",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondDentaire2A1200 = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "1 200€",
    conditions: "Plafond commun aux actes prothétiques à partir de la 2ème année d'adhésion.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie400 = store.garanties.create({
    unite: "% BR - SS",
    montant: "400%",
    conditions: "Orthodontie prise en charge par la SS. Devis obligatoire >1 000€.",
    subtilite: '',
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieParodontologie200 = store.garanties.create({
    unite: "forfait €/an",
    montant: "200€",
    conditions: "Parodontologie non prise en charge par la SS. Par an et par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieImplantologie500 = store.garanties.create({
    unite: "€/implant",
    montant: "500€",
    conditions: "Forfait Implantologie — limité à 2 implants par an et par bénéficiaire (année civile). Couvre uniquement l'implant (pas la couronne).",
    subtilite: "Coût réel : 1 000-2 500€ par implant.",
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieAuditifsClasseIiForfait400 = store.garanties.create({
    unite: "€/oreille",
    montant: "400€",
    conditions: "Équipements auditifs Classe II — forfait supplémentaire, complément au 100% BR-SS. Renouvellement tous les 4 ans minimum par oreille. Reste dans la limite du plafond global de 1 700€/oreille.",
    subtilite: '',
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
      garantiePlafondDentaire1A800,
      garantiePlafondDentaire2A1200,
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
    montant: "300%",
    conditions: "Médecins conventionnés signataires OPTAM/OPTAM-CO (consultations, visites, téléconsultations, actes techniques, imagerie).",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieGrandAppareillageForfait2000 = store.garanties.create({
    unite: "€/an",
    montant: "2 000€",
    conditions: "Forfait annuel complémentaire pour grand appareillage, par bénéficiaire (année civile).",
    subtilite: "Forfait maximum de la gamme.",
    besoin: catalogue.get('GRAND_APPAREILLAGE'),
  });
  const garantiePetitAppareillage400 = store.garanties.create({
    unite: "% BR - SS",
    montant: "400%",
    conditions: "Orthopédie, prothèses mammaires, prothèse capillaire pris en charge par la SS.",
    subtilite: '',
  });
  const garantieHospiOptam400 = store.garanties.create({
    unite: "% BR - SS",
    montant: "400%",
    conditions: "Honoraires chirurgicaux et médicaux (hospitalisation, y compris maternité) OPTAM/OPTAM-CO — chirurgie, anesthésie, réanimation, actes techniques, imagerie, échographie.",
    subtilite: '',
    besoin: catalogue.get('DEPASSEMENTS_HONORAIRES'),
  });
  const garantieChambreStandard100 = store.garanties.create({
    unite: "€/jour",
    montant: "100€",
    conditions: "Chambre particulière hors ambulatoire, y compris maternité. Limité à 30 jours/an en psychiatrie, 180 jours/an pour les autres séjours (année civile).",
    subtilite: "Double plafond : durée + montant.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieChambreAmbu80 = store.garanties.create({
    unite: "€/jour",
    montant: "80€",
    conditions: "Chambre particulière en hospitalisation ambulatoire. Limité à 15 jours/an par bénéficiaire (année civile).",
    subtilite: "Forfait et plafond de durée inférieurs à la chambre particulière standard.",
    besoin: catalogue.get('CHAMBRE_PARTICULIERE'),
  });
  const garantieNuitee50 = store.garanties.create({
    unite: "€/jour",
    montant: "50€",
    conditions: "Nuitée d'accompagnement (lit + repas du soir). Réservé aux enfants de moins de 16 ans et adultes de plus de 70 ans. Limité à 15 jours par hospitalisation.",
    subtilite: "Condition d'âge restrictive.",
    besoin: catalogue.get('LIT_ACCOMPAGNANT'),
  });
  const garantieOptiqueSimples420 = store.garanties.create({
    unite: "forfait €",
    montant: "420€ (100€ monture max)",
    conditions: "Équipement optique Classe B — verres simple foyer (unifocaux). Forfait pour 2 verres + 1 monture. Les forfaits intègrent le remboursement SS. Renouvellement tous les 2 ans (1 an si <16 ans). Devis obligatoire.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueComplexes650 = store.garanties.create({
    unite: "forfait €",
    montant: "650€ (100€ monture max)",
    conditions: "Équipement optique Classe B — verres complexes (unifocaux forte correction, progressifs, multifocaux). Mêmes conditions de renouvellement et de devis.",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieOptiqueTresComplexes700 = store.garanties.create({
    unite: "forfait €",
    montant: "700€ (100€ monture max)",
    conditions: "Équipement optique Classe B — verres très complexes (multifocaux et progressifs à forte correction).",
    subtilite: '',
    besoin: catalogue.get('OPTIQUE'),
  });
  const garantieLentillesSs300 = store.garanties.create({
    unite: "forfait €/an",
    montant: "300€",
    conditions: "Lentilles prises en charge ou non par la SS, par an et par bénéficiaire (année civile). Le forfait inclut le ticket modérateur. Au-delà, remboursement au ticket modérateur uniquement pour les lentilles SS.",
    subtilite: '',
    besoin: catalogue.get('LENTILLES'),
  });
  const garantieChirurgieRefractive500 = store.garanties.create({
    unite: "€/œil/an",
    montant: "500€",
    conditions: "Chirurgie réfractive par an et par bénéficiaire (année civile). Devis obligatoire.",
    subtilite: "Coût réel d'une chirurgie réfractive : 1 000 à 3 000€ par œil.",
    besoin: catalogue.get('CHIRURGIE_REFRACTIVE'),
  });
  const garantieSoinsDentairesPaniers200 = store.garanties.create({
    unite: "% BR - SS",
    montant: "200%",
    conditions: "Soins dentaires paniers modéré et libre. Panier modéré limité aux HLF réglementaires.",
    subtilite: '',
  });
  const garantieInlaysOnlays300 = store.garanties.create({
    unite: "% BR - SS",
    montant: "300%",
    conditions: "Inlays-onlays paniers modéré et libre.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesVisibles500 = store.garanties.create({
    unite: "% BR - SS",
    montant: "500%",
    conditions: "Prothèses fixes, inlay-core sur dents visibles + appareils dentaires amovibles (paniers modéré et libre). Pris en charge par la SS. Devis obligatoire >1 000€, sinon remboursement réduit.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieProthesesFixesNonVisibles450 = store.garanties.create({
    unite: "% BR - SS",
    montant: "450%",
    conditions: "Prothèses fixes, inlay-core sur dents non visibles (paniers modéré et libre). Facture détaillant les numéros de dents requise.",
    subtilite: "Montants inférieurs aux prothèses sur dents visibles.",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondDentaire1A1000 = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "1 000€",
    conditions: "Plafond unique commun à tous les actes prothétiques, 1ère année d'adhésion. Au-delà, remboursement au ticket modérateur pour les prothèses SS.",
    subtilite: "Carence déguisée : plafond 1ère année (1 000€) inférieur aux années suivantes (1 500€).",
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantiePlafondDentaire2A1500 = store.garanties.create({
    unite: "€/année d'adhésion",
    montant: "1 500€",
    conditions: "Plafond commun aux actes prothétiques à partir de la 2ème année d'adhésion.",
    subtilite: '',
    besoin: catalogue.get('PROTHESE_DENTAIRE'),
  });
  const garantieOrthodontie500 = store.garanties.create({
    unite: "% BR - SS",
    montant: "500%",
    conditions: "Orthodontie prise en charge par la SS. Devis obligatoire >1 000€.",
    subtilite: '',
    besoin: catalogue.get('ORTHODONTIE'),
  });
  const garantieParodontologie350 = store.garanties.create({
    unite: "forfait €/an",
    montant: "350€",
    conditions: "Parodontologie non prise en charge par la SS. Par an et par bénéficiaire (année civile).",
    subtilite: '',
    besoin: catalogue.get('PARODONTOLOGIE'),
  });
  const garantieImplantologie700 = store.garanties.create({
    unite: "€/implant",
    montant: "700€",
    conditions: "Forfait Implantologie — limité à 2 implants par an et par bénéficiaire (année civile). Couvre uniquement l'implant (pas la couronne).",
    subtilite: "Coût réel d'un implant : 1 000 à 2 500€.",
    besoin: catalogue.get('IMPLANT_DENTAIRE'),
  });
  const garantieAuditifsClasseIiForfait500 = store.garanties.create({
    unite: "€/oreille",
    montant: "500€",
    conditions: "Équipements auditifs Classe II — forfait supplémentaire, complément au 100% BR-SS. Renouvellement tous les 4 ans minimum par oreille. Reste dans la limite du plafond global de 1 700€/oreille.",
    subtilite: '',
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
      garantiePlafondDentaire1A1000,
      garantiePlafondDentaire2A1500,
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
    montant: "30€/séance",
    conditions: "Professionnels de santé non pris en charge par la SS. Limite de 5 séances par an et par bénéficiaire (année civile), commune à l'ensemble des praticiens listés (ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien/nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue).",
    subtilite: "Plafond de 5 séances/an partagé entre tous les praticiens listés — 3 séances d'ostéopathe + 2 de psychologue épuisent le quota.",
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsContraception40 = store.garanties.create({
    unite: "€/an",
    montant: "40€/an",
    conditions: "Vaccins et contraception prescrits non pris en charge par la SS. Forfait annuel par bénéficiaire (année civile).",
    subtilite: "Forfait commun aux vaccins hors SS et à la contraception hors SS (ventilation interne non précisée).",
    besoin: catalogue.get('CONTRACEPTION_HORS_SS'),
  });
  const garantieAllocationNaissance100 = store.garanties.create({
    unite: "€/enfant",
    montant: "100€/enfant",
    conditions: "Allocation naissance ou adoption, versée sur présentation de l'acte de naissance ou d'adoption.",
    subtilite: '',
    besoin: catalogue.get('ALLOCATION_NAISSANCE'),
  });
  const garantieFIV100 = store.garanties.create({
    unite: "€/FIV",
    montant: "100€/FIV",
    conditions: "Fécondations in vitro (FIV) non prises en charge par la SS. Limité à 2 FIV par an et par bénéficiaire (année civile).",
    subtilite: "Critère « non prises en charge par la SS » non explicité (tentatives au-delà du quota SS ou hors critères d'âge).",
    besoin: catalogue.get('FIV'),
  });
  const garantiePostCancer250 = store.garanties.create({
    unite: "€/an",
    montant: "250€/an",
    conditions: "Complément équipements post cancer — post rayons/chimio. Remboursement sur facture nominative. Postes couverts : complément sur prothèse capillaire, prothèse mammaire, lingerie post-mastectomie. Par an et par bénéficiaire (année civile).",
    subtilite: "Articulation avec le petit appareillage de la base Équilibre (prothèses mammaires / capillaire en % BR-SS) non précisée — cumul ou complément après épuisement.",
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
    montant: "40€/séance",
    conditions: "Professionnels de santé non pris en charge par la SS. Limite de 5 séances par an et par bénéficiaire (année civile), commune à l'ensemble des praticiens listés (ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien/nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue).",
    subtilite: "Plafond de 5 séances/an partagé entre tous les praticiens listés.",
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsContraception60 = store.garanties.create({
    unite: "€/an",
    montant: "60€/an",
    conditions: "Vaccins et contraception prescrits non pris en charge par la SS. Forfait annuel par bénéficiaire (année civile).",
    subtilite: "Forfait commun aux vaccins hors SS et à la contraception hors SS (ventilation interne non précisée).",
    besoin: catalogue.get('CONTRACEPTION_HORS_SS'),
  });
  const garantieAllocationNaissance200 = store.garanties.create({
    unite: "€/enfant",
    montant: "200€/enfant",
    conditions: "Allocation naissance ou adoption, versée sur présentation de l'acte de naissance ou d'adoption.",
    subtilite: '',
    besoin: catalogue.get('ALLOCATION_NAISSANCE'),
  });
  const garantieFIV200 = store.garanties.create({
    unite: "€/FIV",
    montant: "200€/FIV",
    conditions: "Fécondations in vitro (FIV) non prises en charge par la SS. Limité à 2 FIV par an et par bénéficiaire (année civile).",
    subtilite: "Critère « non prises en charge par la SS » non explicité.",
    besoin: catalogue.get('FIV'),
  });
  const garantiePostCancer500 = store.garanties.create({
    unite: "€/an",
    montant: "500€/an",
    conditions: "Complément équipements post cancer — post rayons/chimio. Remboursement sur facture nominative. Postes couverts : complément sur prothèse capillaire, prothèse mammaire, lingerie post-mastectomie. Par an et par bénéficiaire (année civile).",
    subtilite: "Articulation avec le petit appareillage de la base Équilibre non précisée (cumul ou complément après épuisement).",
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
    montant: "50€/séance",
    conditions: "Professionnels de santé non pris en charge par la SS. Limite de 5 séances par an et par bénéficiaire (année civile), commune à l'ensemble des praticiens listés (ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien/nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue).",
    subtilite: "Plafond de 5 séances/an partagé entre tous les praticiens listés.",
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsContraception80 = store.garanties.create({
    unite: "€/an",
    montant: "80€/an",
    conditions: "Vaccins et contraception prescrits non pris en charge par la SS. Forfait annuel par bénéficiaire (année civile).",
    subtilite: "Forfait commun aux vaccins hors SS et à la contraception hors SS (ventilation interne non précisée).",
    besoin: catalogue.get('CONTRACEPTION_HORS_SS'),
  });
  const garantieAllocationNaissance400 = store.garanties.create({
    unite: "€/enfant",
    montant: "400€/enfant",
    conditions: "Allocation naissance ou adoption, versée sur présentation de l'acte de naissance ou d'adoption.",
    subtilite: '',
    besoin: catalogue.get('ALLOCATION_NAISSANCE'),
  });
  const garantieFIV300 = store.garanties.create({
    unite: "€/FIV",
    montant: "300€/FIV",
    conditions: "Fécondations in vitro (FIV) non prises en charge par la SS. Limité à 2 FIV par an et par bénéficiaire (année civile).",
    subtilite: "Critère « non prises en charge par la SS » non explicité.",
    besoin: catalogue.get('FIV'),
  });
  const garantiePostCancer1000 = store.garanties.create({
    unite: "€/an",
    montant: "1 000€/an",
    conditions: "Complément équipements post cancer — post rayons/chimio. Remboursement sur facture nominative. Postes couverts : complément sur prothèse capillaire, prothèse mammaire, lingerie post-mastectomie. Par an et par bénéficiaire (année civile).",
    subtilite: "Articulation avec le petit appareillage de la base Équilibre non précisée.",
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
    montant: "30€/séance",
    conditions: "Professionnels de santé non pris en charge par la SS. 5 séances max par an. Praticiens couverts : ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien/nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue.",
    subtilite: "Plafond de 5 séances/an vraisemblablement commun à tous les praticiens listés (règle explicitement énoncée dans la note (2) du Pack Jeunes, non reprise dans les notes Seniors).",
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsHorsSs40 = store.garanties.create({
    unite: "€/an",
    montant: "40€/an",
    conditions: "Vaccins prescrits non pris en charge par la SS. Forfait annuel par bénéficiaire (année civile).",
    subtilite: "Contrairement au Pack Jeunes, la contraception hors SS n'est PAS couverte.",
  });
  const garantieCureThermale100BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "100% BR - SS",
    conditions: "Cure thermale — honoraires et frais pris en charge par la Sécurité sociale uniquement (note 2).",
    subtilite: "Périmètre restreint : hébergement, transport, soins hors nomenclature non couverts. Pas de plafond annuel en nombre de cures mentionné.",
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantiePostCancerSeniors250 = store.garanties.create({
    unite: "€/an",
    montant: "250€/an",
    conditions: "Complément équipements post cancer — post rayons/chimio. Remboursement sur facture nominative (note 3). Postes couverts : complément sur prothèse capillaire, prothèse mammaire, lingerie post-mastectomie.",
    subtilite: "Le libellé général (« prestations bien-être ») est plus large que le périmètre restrictif défini par la note (3).",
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
    montant: "40€/séance",
    conditions: "Professionnels de santé non pris en charge par la SS. 5 séances max par an. Praticiens couverts : ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien/nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue.",
    subtilite: "Plafond de 5 séances/an vraisemblablement commun à tous les praticiens listés.",
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsHorsSs60 = store.garanties.create({
    unite: "€/an",
    montant: "60€/an",
    conditions: "Vaccins prescrits non pris en charge par la SS. Forfait annuel par bénéficiaire (année civile).",
    subtilite: "Contraception hors SS non couverte dans ce pack.",
  });
  const garantieCureThermale125BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "125% BR - SS",
    conditions: "Cure thermale — honoraires et frais pris en charge par la Sécurité sociale uniquement (note 2).",
    subtilite: "Périmètre restreint : hébergement, transport, soins hors nomenclature non couverts.",
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantiePostCancerSeniors500 = store.garanties.create({
    unite: "€/an",
    montant: "500€/an",
    conditions: "Complément équipements post cancer — post rayons/chimio. Remboursement sur facture nominative (note 3). Postes couverts : complément sur prothèse capillaire, prothèse mammaire, lingerie post-mastectomie.",
    subtilite: "Libellé général plus large que le périmètre défini par la note (3).",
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
    montant: "50€/séance",
    conditions: "Professionnels de santé non pris en charge par la SS. 5 séances max par an. Praticiens couverts : ostéopathe, acupuncteur, pédicure-podologue, étiopathe, chiropracteur, diététicien/nutritionniste, psychomotricien, psychologue, naturopathe, hypnothérapeute, homéopathe, sophrologue.",
    subtilite: "Plafond de 5 séances/an vraisemblablement commun à tous les praticiens listés.",
    besoin: catalogue.get('MEDECINES_DOUCES'),
  });
  const garantieVaccinsHorsSs80 = store.garanties.create({
    unite: "€/an",
    montant: "80€/an",
    conditions: "Vaccins prescrits non pris en charge par la SS. Forfait annuel par bénéficiaire (année civile).",
    subtilite: "Contraception hors SS non couverte dans ce pack.",
  });
  const garantieCureThermale150BR = store.garanties.create({
    unite: "% BR - SS",
    montant: "150% BR - SS",
    conditions: "Cure thermale — honoraires et frais pris en charge par la Sécurité sociale uniquement (note 2).",
    subtilite: "Périmètre restreint : hébergement, transport, soins hors nomenclature non couverts.",
    besoin: catalogue.get('CURE_THERMALE'),
  });
  const garantiePostCancerSeniors1000 = store.garanties.create({
    unite: "€/an",
    montant: "1 000€/an",
    conditions: "Complément équipements post cancer — post rayons/chimio. Remboursement sur facture nominative (note 3). Postes couverts : complément sur prothèse capillaire, prothèse mammaire, lingerie post-mastectomie.",
    subtilite: "Libellé général plus large que le périmètre défini par la note (3).",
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

  for (const base of bases) {
    for (const pack of packOptions) {
      const composantsSelection: Composant[] = [composants[base.id]];
      const nomParts: string[] = [base.label];
      if (pack !== null) {
        composantsSelection.push(composants[pack.id]);
        nomParts.push(pack.label);
      }
      offres.push(
        store.offres.create({
          nom: 'APICIL Équilibre ' + nomParts.join(' + '),
          assureur: 'APICIL',
          composants: composantsSelection,
          caracteristiques: caracteristiquesGamme,
          anglesParAxe: ANGLES_GAMME,
        }),
      );
    }
  }

  return offres;
}
