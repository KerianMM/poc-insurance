import { describe, expect, it } from 'vitest';
import type { BesoinExprime } from '../../domain/matching/besoin-exprime';
import type { BesoinId } from '../../domain/matching/besoin';
import type { EvaluationBesoin } from '../../domain/matching/evaluation-besoin/evaluation-besoin';
import type { Offre } from '../../domain/matching/offre';
import { partitionnerBesoins } from './partitionner-besoins';

function be(besoinId: BesoinId, eventuel = false): BesoinExprime {
  return { besoinId, contexte: 'test', eventuel, questionOrigine: ['OPTIQUE'] };
}

function ev(
  besoinId: BesoinId,
  etat: EvaluationBesoin['etat'],
  veto = false,
): EvaluationBesoin {
  return { besoinId, etat, detail: '', veto };
}

function offreAvec(
  garanties: readonly {
    besoinId?: BesoinId;
    contraintes?: readonly { categorie: 'plafond' | 'delai' | 'formalite' | 'eligibilite' | 'alerte'; libelle: string }[];
  }[],
): Offre {
  return {
    id: 'o1',
    nom: 'Offre',
    assureur: 'A',
    composants: [
      {
        nom: 'BASE',
        type: 'BASE',
        garanties: garanties.map((g) => ({
          unite: 'forfait',
          montant: '100€',
          perimetre: '',
          contraintes: g.contraintes ?? [],
          besoinId: g.besoinId,
        })),
      },
    ],
    caracteristiques: [],
    anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' },
  };
}

describe('partitionnerBesoins', () => {
  it('renvoie deux listes vides si aucun besoin exprimé', () => {
    const partition = partitionnerBesoins([], offreAvec([]), []);
    expect(partition.aExaminer).toEqual([]);
    expect(partition.autresCouverts).toEqual([]);
  });

  it('place dans "autresCouverts" un besoin adéquat sans alerte ni veto', () => {
    const besoin = be('OPTIQUE');
    const partition = partitionnerBesoins(
      [besoin],
      offreAvec([{ besoinId: 'OPTIQUE' }]),
      [ev('OPTIQUE', 'ADEQUAT')],
    );
    expect(partition.aExaminer).toEqual([]);
    expect(partition.autresCouverts).toEqual([besoin]);
  });

  it('place dans "aExaminer" un besoin en veto', () => {
    const besoin = be('PROTHESE_DENTAIRE', true);
    const partition = partitionnerBesoins(
      [besoin],
      offreAvec([{ besoinId: 'PROTHESE_DENTAIRE' }]),
      [ev('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT', true)],
    );
    expect(partition.aExaminer).toEqual([besoin]);
    expect(partition.autresCouverts).toEqual([]);
  });

  it('place dans "aExaminer" un besoin MAL_COUVERT', () => {
    const besoin = be('MEDECINES_DOUCES');
    const partition = partitionnerBesoins(
      [besoin],
      offreAvec([]),
      [ev('MEDECINES_DOUCES', 'MAL_COUVERT')],
    );
    expect(partition.aExaminer).toEqual([besoin]);
    expect(partition.autresCouverts).toEqual([]);
  });

  it('place dans "aExaminer" un besoin dont au moins une garantie porte une contrainte "alerte"', () => {
    const besoin = be('PROTHESE_DENTAIRE');
    const partition = partitionnerBesoins(
      [besoin],
      offreAvec([
        {
          besoinId: 'PROTHESE_DENTAIRE',
          contraintes: [
            { categorie: 'alerte', libelle: 'Au-delà du plafond, ticket modérateur' },
          ],
        },
      ]),
      [ev('PROTHESE_DENTAIRE', 'PARTIELLEMENT_COUVERT')],
    );
    expect(partition.aExaminer).toEqual([besoin]);
    expect(partition.autresCouverts).toEqual([]);
  });

  it("garde dans 'autresCouverts' un besoin dont les contraintes sont toutes neutres", () => {
    const besoin = be('OPTIQUE');
    const partition = partitionnerBesoins(
      [besoin],
      offreAvec([
        {
          besoinId: 'OPTIQUE',
          contraintes: [
            { categorie: 'plafond', libelle: 'Plafond 300€/an' },
            { categorie: 'delai', libelle: 'Renouvellement 2 ans' },
          ],
        },
      ]),
      [ev('OPTIQUE', 'ADEQUAT')],
    );
    expect(partition.aExaminer).toEqual([]);
    expect(partition.autresCouverts).toEqual([besoin]);
  });

  it("bascule si au moins une garantie parmi plusieurs porte une 'alerte'", () => {
    const besoin = be('PROTHESE_DENTAIRE');
    const partition = partitionnerBesoins(
      [besoin],
      offreAvec([
        {
          besoinId: 'PROTHESE_DENTAIRE',
          contraintes: [{ categorie: 'plafond', libelle: 'Plafond 1000€' }],
        },
        {
          besoinId: 'PROTHESE_DENTAIRE',
          contraintes: [{ categorie: 'alerte', libelle: 'Reste à charge probable' }],
        },
      ]),
      [ev('PROTHESE_DENTAIRE', 'ADEQUAT')],
    );
    expect(partition.aExaminer).toEqual([besoin]);
  });

  it('préserve l\'ordre des besoins exprimés dans chaque liste', () => {
    const besoin1 = be('OPTIQUE');
    const besoin2 = be('PROTHESE_DENTAIRE');
    const besoin3 = be('MEDECINES_DOUCES');
    const partition = partitionnerBesoins(
      [besoin1, besoin2, besoin3],
      offreAvec([
        { besoinId: 'OPTIQUE' },
        {
          besoinId: 'PROTHESE_DENTAIRE',
          contraintes: [{ categorie: 'alerte', libelle: 'attention' }],
        },
        { besoinId: 'MEDECINES_DOUCES' },
      ]),
      [
        ev('OPTIQUE', 'ADEQUAT'),
        ev('PROTHESE_DENTAIRE', 'ADEQUAT'),
        ev('MEDECINES_DOUCES', 'ADEQUAT'),
      ],
    );
    expect(partition.aExaminer).toEqual([besoin2]);
    expect(partition.autresCouverts).toEqual([besoin1, besoin3]);
  });

  it("ignore les contraintes des garanties d'un autre besoin", () => {
    const besoin = be('OPTIQUE');
    const partition = partitionnerBesoins(
      [besoin],
      offreAvec([
        { besoinId: 'OPTIQUE' },
        {
          besoinId: 'PROTHESE_DENTAIRE',
          contraintes: [{ categorie: 'alerte', libelle: 'attention dentaire' }],
        },
      ]),
      [ev('OPTIQUE', 'ADEQUAT')],
    );
    expect(partition.autresCouverts).toEqual([besoin]);
  });

  it("ignore les contraintes des garanties d'un renfort non liées au besoin", () => {
    const besoin = be('OPTIQUE');
    const offre: Offre = {
      id: 'o1',
      nom: 'Offre',
      assureur: 'A',
      composants: [
        {
          nom: 'BASE',
          type: 'BASE',
          garanties: [
            {
              unite: 'forfait',
              montant: '100€',
              perimetre: '',
              contraintes: [],
              besoinId: 'OPTIQUE',
            },
          ],
        },
        {
          nom: 'RENFORT',
          type: 'RENFORT',
          garanties: [
            {
              unite: 'forfait',
              montant: '50€',
              perimetre: '',
              contraintes: [{ categorie: 'alerte', libelle: 'hors périmètre' }],
              besoinId: 'PROTHESE_DENTAIRE',
            },
          ],
        },
      ],
      caracteristiques: [],
      anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' },
    };
    const partition = partitionnerBesoins(
      [besoin],
      offre,
      [ev('OPTIQUE', 'ADEQUAT')],
    );
    expect(partition.autresCouverts).toEqual([besoin]);
    expect(partition.aExaminer).toEqual([]);
  });

  it("traite un besoin sans évaluation comme 'autresCouverts' (ni alerte ni garantie → pas de signal)", () => {
    const besoin = be('CURE_THERMALE');
    const partition = partitionnerBesoins(
      [besoin],
      offreAvec([{ besoinId: 'CURE_THERMALE' }]),
      [],
    );
    expect(partition.autresCouverts).toEqual([besoin]);
  });

  it("regarde les contraintes dans TOUS les composants (BASE + renforts)", () => {
    const besoin = be('MEDECINES_DOUCES');
    const offre: Offre = {
      id: 'o1',
      nom: 'Offre',
      assureur: 'A',
      composants: [
        {
          nom: 'BASE',
          type: 'BASE',
          garanties: [
            {
              unite: 'forfait',
              montant: '100€',
              perimetre: '',
              contraintes: [],
              besoinId: 'MEDECINES_DOUCES',
            },
          ],
        },
        {
          nom: 'RENFORT',
          type: 'RENFORT',
          garanties: [
            {
              unite: 'forfait',
              montant: '50€',
              perimetre: '',
              contraintes: [{ categorie: 'alerte', libelle: 'liste fermée' }],
              besoinId: 'MEDECINES_DOUCES',
            },
          ],
        },
      ],
      caracteristiques: [],
      anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' },
    };
    const partition = partitionnerBesoins(
      [besoin],
      offre,
      [ev('MEDECINES_DOUCES', 'ADEQUAT')],
    );
    expect(partition.aExaminer).toEqual([besoin]);
  });
});
