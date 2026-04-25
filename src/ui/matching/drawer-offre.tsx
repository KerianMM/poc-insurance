import { useEffect, type ReactElement } from 'react';
import type { BesoinExprime } from '../../domain/matching/besoin-exprime';
import type { BesoinId } from '../../domain/matching/besoin';
import type { Contrainte } from '../../domain/matching/contrainte';
import type { Garantie } from '../../domain/matching/offre';
import type { OffreRecommandee } from '../../domain/matching/offre-recommandee';
import { libelleBesoin } from './libelle-besoin';
import { partitionnerBesoins } from './partitionner-besoins';

export interface ProprietesDrawerOffre {
  offre: OffreRecommandee;
  besoinsExprimes: readonly BesoinExprime[];
  ouvert: boolean;
  onFermer: () => void;
  onComparer?: (offreRecommandeeId: string) => void;
}

export function DrawerOffre({
  offre: offreRecommandee,
  besoinsExprimes,
  ouvert,
  onFermer,
  onComparer,
}: ProprietesDrawerOffre): ReactElement | null {
  useEffect(() => {
    if (!ouvert) return;
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') onFermer();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;

  const { offre, angle, evaluations } = offreRecommandee;
  const { aExaminer, autresCouverts } = partitionnerBesoins(
    besoinsExprimes,
    offre,
    evaluations,
  );

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="drawer-offre-titre">
      <div
        data-testid="drawer-backdrop"
        className="fixed inset-0 z-40 bg-black/50"
        onClick={onFermer}
      />
      <aside className="fixed right-0 top-0 z-50 flex h-screen w-full flex-col bg-base-100 shadow-2xl md:w-[70%] lg:w-[60%]">
        <header className="flex items-start justify-between gap-4 border-b border-base-300 p-6">
          <div className="flex flex-col gap-2">
            <div>
              <h2 id="drawer-offre-titre" className="text-2xl font-bold">
                {offre.nom}
              </h2>
              <p className="text-sm text-base-content/60">{offre.assureur}</p>
            </div>
            {angle.length > 0 && (
              <blockquote className="border-l-4 border-primary pl-4 italic text-base-content/80">
                « {angle} »
              </blockquote>
            )}
            {offre.composants.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold uppercase tracking-wide text-base-content/60">
                  Configuration retenue
                </span>
                <ul className="flex flex-wrap gap-1">
                  {offre.composants.map((c) => (
                    <li key={c.nom}>
                      <span className="badge badge-outline">{c.nom}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-circle btn-ghost"
            aria-label="Fermer"
            onClick={onFermer}
          >
            ✕
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <SectionCeQuiCompte
            offre={offre}
            besoinsExprimes={besoinsExprimes}
            aExaminer={aExaminer}
            autresCouverts={autresCouverts}
          />
          <SectionSocle />
          <SectionConditions caracteristiques={offre.caracteristiques} />
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-base-300 p-4">
          {onComparer !== undefined && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onComparer(offre.id)}
            >
              Voir le détail poste par poste →
            </button>
          )}
          <button type="button" className="btn btn-primary">
            Souscrire
          </button>
        </footer>
      </aside>
    </div>
  );
}

function SectionCeQuiCompte({
  offre,
  besoinsExprimes,
  aExaminer,
  autresCouverts,
}: {
  offre: OffreRecommandee['offre'];
  besoinsExprimes: readonly BesoinExprime[];
  aExaminer: readonly BesoinExprime[];
  autresCouverts: readonly BesoinExprime[];
}): ReactElement {
  return (
    <section className="mb-6">
      <h3 className="mb-3 text-lg font-semibold">Ce qui compte pour vous</h3>
      {besoinsExprimes.length === 0 ? (
        <p className="text-sm text-base-content/70">
          Vous n'avez exprimé aucun besoin particulier. Voir la couverture socle
          ci-dessous.
        </p>
      ) : (
        <>
          <BlocAExaminer aExaminer={aExaminer} offre={offre} />
          {autresCouverts.length > 0 && (
            <BlocAutresCouverts autresCouverts={autresCouverts} offre={offre} />
          )}
        </>
      )}
    </section>
  );
}

function BlocAExaminer({
  aExaminer,
  offre,
}: {
  aExaminer: readonly BesoinExprime[];
  offre: OffreRecommandee['offre'];
}): ReactElement {
  return (
    <div className="mb-4">
      <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-base-content/70">
        À examiner ({aExaminer.length})
      </h4>
      {aExaminer.length === 0 ? (
        <p className="text-sm text-base-content/70">
          Aucun point à examiner sur cette offre pour votre profil.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {aExaminer.map((b) => (
            <EntreePointAttention key={b.besoinId} besoin={b} offre={offre} />
          ))}
        </ul>
      )}
    </div>
  );
}

function BlocAutresCouverts({
  autresCouverts,
  offre,
}: {
  autresCouverts: readonly BesoinExprime[];
  offre: OffreRecommandee['offre'];
}): ReactElement {
  return (
    <div className="mb-4">
      <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-base-content/70">
        Autres besoins couverts ({autresCouverts.length})
      </h4>
      <ul className="flex flex-col divide-y divide-base-200">
        {autresCouverts.map((b) => (
          <EntreeCondense key={b.besoinId} besoin={b} offre={offre} />
        ))}
      </ul>
    </div>
  );
}

function EntreePointAttention({
  besoin,
  offre,
}: {
  besoin: BesoinExprime;
  offre: OffreRecommandee['offre'];
}): ReactElement {
  const garanties = garantiesPourBesoin(offre, besoin.besoinId);
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-baseline gap-2">
        <span aria-hidden className="text-primary">●</span>
        <span className="font-semibold">{libelleBesoin(besoin.besoinId)}</span>
      </div>
      {garanties.length === 0 ? (
        <p className="ml-6 text-sm text-base-content/70">
          Aucune garantie identifiée pour ce besoin.
        </p>
      ) : (
        <ul className="ml-6 flex flex-col gap-1">
          {garanties.map((g, i) => (
            <GarantieDetail key={i} garantie={g} />
          ))}
        </ul>
      )}
    </li>
  );
}

function EntreeCondense({
  besoin,
  offre,
}: {
  besoin: BesoinExprime;
  offre: OffreRecommandee['offre'];
}): ReactElement {
  const garanties = garantiesPourBesoin(offre, besoin.besoinId);
  const synthese =
    garanties.length > 0 ? formaterMontant(garanties[0]!) : '';
  return (
    <li className="flex items-baseline justify-between gap-3 py-2 text-sm">
      <div className="flex items-baseline gap-2">
        <span aria-hidden className="text-base-content/60">●</span>
        <span>{libelleBesoin(besoin.besoinId)}</span>
      </div>
      <span className="text-right text-base-content/70">{synthese}</span>
    </li>
  );
}

function GarantieDetail({ garantie }: { garantie: Garantie }): ReactElement {
  return (
    <li className="flex flex-col gap-0.5 text-sm">
      <span className="text-base-content/80">
        {formaterMontant(garantie)}
        {garantie.perimetre.length > 0 && ` · ${garantie.perimetre}`}
      </span>
      {garantie.contraintes.length > 0 && (
        <ul className="flex flex-col gap-0.5 text-xs text-base-content/60">
          {garantie.contraintes.map((c, i) => (
            <LigneContrainte key={i} contrainte={c} />
          ))}
        </ul>
      )}
    </li>
  );
}

function formaterMontant(garantie: Garantie): string {
  return `${garantie.montant} ${garantie.unite}`.trim();
}

function LigneContrainte({ contrainte }: { contrainte: Contrainte }): ReactElement {
  const estAlerte = contrainte.categorie === 'alerte';
  return (
    <li className={`flex items-baseline gap-1 ${estAlerte ? 'text-warning' : ''}`}>
      <span aria-hidden>{estAlerte ? '⚠' : '◦'}</span>
      <span>{contrainte.libelle}</span>
    </li>
  );
}

function SectionSocle(): ReactElement {
  return (
    <section className="mb-6">
      <h3 className="mb-3 text-lg font-semibold">Ce qui est inclus par défaut</h3>
      <p className="text-sm text-base-content/70">
        Frais d'hospitalisation standard, soins courants au tarif conventionné,
        100 % Santé (optique, dentaire, audition), médicaments prescrits,
        forfait journalier hospitalier.
      </p>
    </section>
  );
}

function SectionConditions({
  caracteristiques,
}: {
  caracteristiques: OffreRecommandee['offre']['caracteristiques'];
}): ReactElement {
  return (
    <section className="mb-6">
      <h3 className="mb-3 text-lg font-semibold">
        Ce qu'il faut savoir sur cette offre
      </h3>
      {caracteristiques.length === 0 ? (
        <p className="text-sm text-base-content/70">
          Aucune particularité structurelle à signaler.
        </p>
      ) : (
        <ul className="flex flex-col gap-1 text-sm">
          {caracteristiques.map((c, i) => (
            <li key={`${c.cle}-${i}`} className="flex items-baseline gap-2">
              <span aria-hidden className="text-base-content/50">◦</span>
              <span>{c.valeur}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function garantiesPourBesoin(
  offre: OffreRecommandee['offre'],
  besoinId: BesoinId,
): readonly Garantie[] {
  return offre.composants.flatMap((c) =>
    c.garanties.filter((g) => g.besoinId === besoinId),
  );
}
