import type { Profil } from './profil';

/**
 * Port de persistance du root aggregate `Profil`. Implémenté en infrastructure.
 *
 * Le contrat est scoped au contexte "Édition de profil" : l'implémentation
 * mappe uniquement ce dont le Profil a besoin (id, dateCreation, reponses).
 * Les champs portés par d'autres contextes (recommandation, besoinsExprimes,
 * pondérations dénormalisées) ne sont ni lus ni écrasés par ce port.
 */
export interface ProfilRepository {
  /** Charge le Profil reconstruit depuis la persistance, ou `null` si id inconnu. */
  charger(id: string): Promise<Profil | null>;

  /** Crée et persiste un nouveau Profil vide (aucune Reponse). Renvoie l'entité créée. */
  creerNouveau(): Promise<Profil>;

  /**
   * Persiste l'état courant de l'aggregate. L'implémentation diffuse les
   * réponses (create/update/delete) et laisse intactes les données non mappées
   * par ce contexte.
   */
  enregistrer(profil: Profil): Promise<void>;
}
