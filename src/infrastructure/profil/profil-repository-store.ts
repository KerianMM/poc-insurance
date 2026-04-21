import { Profil } from '../../domain/profil/profil.ts';
import type { ProfilRepository } from '../../domain/profil/profil-repository.ts';
import type {
  OptionReponse as DomainOptionReponse,
  Question as DomainQuestion,
} from '../../domain/profil/question.ts';
import type { Reponse as DomainReponse } from '../../domain/profil/reponse.ts';
import type { Reponse as StockReponse } from '../storage/profil.ts';
import type { OptionReponse as StockOption, Question as StockQuestion } from '../storage/questionnaire.ts';
import type { Store } from '../storage/store.ts';

/**
 * Adaptateur du port `ProfilRepository` branché sur le Store in-memory.
 *
 * Mapping partiel assumé :
 *  - charger : id, dateCreation, reponses (projection Question storage → domaine
 *    sans `conditionAffichage`). Ignore ponderations, besoinsExprimes, recommandation.
 *  - creerNouveau : crée un Profil storage avec pondérations à 0 et listes vides.
 *  - enregistrer : upsert (par question.id) des reponses ; laisse intacts les
 *    champs non gérés par ce contexte.
 */
export class ProfilRepositoryStore implements ProfilRepository {
  constructor(private readonly store: Store) {}

  async charger(id: string): Promise<Profil | null> {
    const stock = this.store.profils.read(id);
    if (stock === undefined) return null;
    const reponses = stock.reponses.map(projectReponse);
    return new Profil(stock.id, stock.dateCreation, reponses);
  }

  async creerNouveau(): Promise<Profil> {
    const stock = this.store.profils.create({
      dateCreation: new Date(),
      ponderationImmediatete: 0,
      ponderationLisibilite: 0,
      ponderationEvolutivite: 0,
      reponses: [],
      besoinsExprimes: [],
    });
    return new Profil(stock.id, stock.dateCreation, []);
  }

  async enregistrer(profil: Profil): Promise<void> {
    const stock = this.store.profils.read(profil.id);
    if (stock === undefined) {
      throw new Error(`Profil "${profil.id}" inexistant en storage`);
    }
    for (const domaine of profil.toutesLesReponses()) {
      const existant = stock.reponses.find(
        (r) => r.question.id === domaine.question.id,
      );
      if (existant !== undefined) {
        this.store.reponses.update(existant.id, {
          valeurs: [...domaine.valeurs],
        });
      } else {
        const stockQuestion = this.store.questions.read(domaine.question.id);
        if (stockQuestion === undefined) {
          throw new Error(
            `Question "${domaine.question.id}" absente du catalogue storage`,
          );
        }
        const creee = this.store.reponses.create({
          question: stockQuestion,
          valeurs: [...domaine.valeurs],
        });
        stock.reponses.push(creee);
      }
    }
  }
}

function projectReponse(stock: StockReponse): DomainReponse {
  return {
    id: stock.id,
    question: projectQuestion(stock.question),
    valeurs: [...stock.valeurs],
  };
}

function projectQuestion(stock: StockQuestion): DomainQuestion {
  return {
    id: stock.id,
    libelle: stock.libelle,
    type: stock.type,
    options: stock.options.map(projectOption),
  };
}

function projectOption(stock: StockOption): DomainOptionReponse {
  return { id: stock.id, libelle: stock.libelle };
}
