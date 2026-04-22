import type {
  Besoin,
  CaracteristiqueStructurelle,
  Composant,
  Garantie,
  Offre,
} from './offre';
import { seedBesoinCatalogue } from './catalogue-besoins';
import type { BesoinExprime, Profil, Reponse } from './profil';
import type { OptionReponse, Question } from './questionnaire';
import type {
  EvaluationBesoin,
  OffreRecommandee,
  Recommandation,
} from './recommandation';
import { seedQuestionnaire } from './seed/seed-questionnaire.ts';

/**
 * Collection CRUD in-memory indexée par `id`. Le container génère l'id à la
 * création. Aucune contrainte référentielle n'est enforcée : les relations
 * portées par les types (ex : `Offre.composants`) sont des tableaux de
 * références JS — c'est à l'appelant d'y injecter des instances déjà
 * présentes dans la Collection correspondante s'il veut un graphe cohérent.
 */
export interface Collection<T extends { id: string }> {
  /** Génère un id, l'assigne à l'input et stocke. Renvoie l'entité créée. */
  create(input: Omit<T, 'id'>): T;
  /** Renvoie l'entité par id, ou `undefined` si absente. */
  read(id: string): T | undefined;
  /** Applique des changements partiels. Renvoie l'entité mise à jour, ou `undefined` si absente. */
  update(id: string, changes: Partial<Omit<T, 'id'>>): T | undefined;
  /** Supprime l'entité. Renvoie `true` si elle existait, `false` sinon. */
  delete(id: string): boolean;
  /** Liste toutes les entités stockées, dans l'ordre d'insertion. */
  list(): T[];
}

/**
 * Container in-memory regroupant une collection par entité. Chaque entité
 * (même imbriquée dans un parent au niveau des types) est CRUDable
 * indépendamment pour permettre une initialisation granulaire.
 */
export interface Store {
  questions: Collection<Question>;
  optionsReponse: Collection<OptionReponse>;
  offres: Collection<Offre>;
  composants: Collection<Composant>;
  besoins: Collection<Besoin>;
  garanties: Collection<Garantie>;
  caracteristiquesStructurelles: Collection<CaracteristiqueStructurelle>;
  profils: Collection<Profil>;
  reponses: Collection<Reponse>;
  besoinsExprimes: Collection<BesoinExprime>;
  recommandations: Collection<Recommandation>;
  offresRecommandees: Collection<OffreRecommandee>;
  evaluationsBesoin: Collection<EvaluationBesoin>;
}

function createCollection<T extends { id: string }>(): Collection<T> {
  const items = new Map<string, T>();
  return {
    create(input) {
      const id = crypto.randomUUID();
      const entity = { ...input, id } as T;
      items.set(id, entity);
      return entity;
    },
    read(id) {
      return items.get(id);
    },
    update(id, changes) {
      const existing = items.get(id);
      if (existing === undefined) return undefined;
      Object.assign(existing, changes);
      return existing;
    },
    delete(id) {
      return items.delete(id);
    },
    list() {
      return Array.from(items.values());
    },
  };
}

/**
 * Construit un store in-memory avec le questionnaire FOYER–PRIORITES et le catalogue
 * des 20 Besoin pré-seedés. Les 10 collections restantes (offres,
 * composants, garanties, caractéristiques, profils et tout le
 * transactionnel) restent vides — les seeds de gammes restent explicites.
 */
export function createStore(): Store {
  const store: Store = {
    questions: createCollection<Question>(),
    optionsReponse: createCollection<OptionReponse>(),
    offres: createCollection<Offre>(),
    composants: createCollection<Composant>(),
    besoins: createCollection<Besoin>(),
    garanties: createCollection<Garantie>(),
    caracteristiquesStructurelles: createCollection<CaracteristiqueStructurelle>(),
    profils: createCollection<Profil>(),
    reponses: createCollection<Reponse>(),
    besoinsExprimes: createCollection<BesoinExprime>(),
    recommandations: createCollection<Recommandation>(),
    offresRecommandees: createCollection<OffreRecommandee>(),
    evaluationsBesoin: createCollection<EvaluationBesoin>(),
  };
  seedQuestionnaire(store);
  seedBesoinCatalogue(store);
  return store;
}