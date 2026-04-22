import type { ReponseMatching } from './reponse-matching';

/**
 * Port de chargement des réponses vues du contexte Matching, rattachées
 * à un profil identifié par son id.
 *
 * Vit dans le domaine Matching pour que le contexte consomme **sa**
 * représentation (ReponseMatching) sans jamais dépendre du contexte
 * Profil. L'implémentation infrastructure lit le stockage et projette
 * vers cette représentation — c'est elle qui absorbe la traduction.
 *
 * Invariants :
 *  - Retourne une liste vide si le profil est inconnu (pas d'exception —
 *    l'UI affiche simplement zéro réponse).
 *  - Pas d'effet de bord.
 */
export interface ReponsesMatchingRepository {
  chargerPourProfil(profilId: string): readonly ReponseMatching[];
}
