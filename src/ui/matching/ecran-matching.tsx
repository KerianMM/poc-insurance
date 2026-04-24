import { useState, type ReactElement } from 'react';
import type { OffreRecommandee } from '../../domain/matching/offre-recommandee';
import { DrawerOffre } from './drawer-offre.tsx';
import { PrioritesProfil, SyntheseProfil } from './profil.tsx';
import { formaterFriction, libelleBesoin } from './libelle-besoin.ts';
import { useMatching } from './use-matching.ts';

export interface ProprietesEcranMatching {
  profilId: string;
  onModifier: () => void;
  onComparer?: (offreRecommandeeId: string) => void;
}

export function EcranMatching({
  profilId,
  onModifier,
  onComparer,
}: ProprietesEcranMatching): ReactElement {
  const { besoinsExprimes, ponderations, recommandation } = useMatching(profilId);
  const [offreOuverte, setOffreOuverte] = useState<OffreRecommandee | null>(null);

  if (ponderations === null) {
    return (
      <EtatImpossible
        titre="Recommandation indisponible"
        message="Priorités non renseignées."
        onModifier={onModifier}
      />
    );
  }

  if (recommandation === null) {
    return (
      <EtatImpossible
        titre="Aucune recommandation disponible"
        message="Pas de recommandation possible (catalogue vide)."
        onModifier={onModifier}
      />
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4">
        <section className="card bg-base-100">
          <div className="card-body gap-3">
            <SyntheseProfil scenario={recommandation.scenario} />

            <div className="flex flex-col gap-2 border-t border-base-300 pt-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-base-content/60">
                  Voici ce que nous avons compris
                </h3>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={onModifier}
                >
                  Modifier mes réponses
                </button>
              </div>

              <PrioritesProfil ponderations={ponderations} />

              {besoinsExprimes.length === 0 ? (
                <div className="alert alert-info">
                  <span>Aucun besoin particulier — socle standard suffit.</span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold">Vos besoins :</span>
                  <ul className="flex flex-wrap gap-2">
                    {besoinsExprimes.map((b) => (
                      <li key={b.besoinId}>
                        <span className="badge badge-outline">
                          {libelleBesoin(b.besoinId)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {recommandation.offres.map((or, index) => (
            <CarteOffre
              key={or.offre.id}
              offre={or}
              featured={index === 0}
              onVoirDetail={() => setOffreOuverte(or)}
            />
          ))}
        </section>

        {recommandation.offres.length >= 1 && onComparer !== undefined && (
          <button
            type="button"
            className="btn btn-outline btn-block"
            onClick={() => onComparer(recommandation.offres[0]!.offre.id)}
          >
            Comparer les deux offres en détail →
          </button>
        )}
      </main>

      <DrawerOffre
        offre={offreOuverte ?? recommandation.offres[0]!}
        besoinsExprimes={besoinsExprimes}
        ouvert={offreOuverte !== null}
        onFermer={() => setOffreOuverte(null)}
      />
    </div>
  );
}

function EtatImpossible({
  titre,
  message,
  onModifier,
}: {
  titre: string;
  message: string;
  onModifier: () => void;
}): ReactElement {
  return (
    <div className="hero min-h-screen bg-base-200" role="alert">
      <div className="hero-content text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold">{titre}</h1>
          <p className="py-4 text-base-content/70">{message}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onModifier}
          >
            Modifier mes réponses
          </button>
        </div>
      </div>
    </div>
  );
}

function CarteOffre({
  offre,
  featured,
  onVoirDetail,
}: {
  offre: OffreRecommandee;
  featured: boolean;
  onVoirDetail: () => void;
}): ReactElement {
  return (
    <article
      className={[
        'card bg-base-100 shadow-xl',
        featured ? 'border-2 border-primary' : 'border border-base-300',
      ].join(' ')}
    >
      <div className="card-body gap-4">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`badge ${featured ? 'badge-primary' : 'badge-ghost'}`}
          >
            {featured ? 'Recommandée' : 'Alternative'}
          </span>
        </div>

        <div>
          <h2 className="card-title text-xl">{offre.offre.nom}</h2>
          <p className="text-sm text-base-content/60">{offre.offre.assureur}</p>
        </div>

        {offre.angle.length > 0 && (
          <blockquote className="border-l-4 border-primary pl-4 italic text-base-content/80">
            « {offre.angle} »
          </blockquote>
        )}

        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-base-content/60">
            Pour vous
          </h3>
          {offre.pointsForts.length === 0 ? (
            <p className="text-sm text-base-content/60">
              Aucun point fort spécifique.
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {offre.pointsForts.map((pf) => (
                <li key={pf} className="flex items-center gap-2 text-sm">
                  <span aria-hidden className="text-success">✓</span>
                  <span>{libelleBesoin(pf)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-base-content/60">
            À accepter
          </h3>
          {offre.friction !== null ? (
            <div className="alert alert-warning">
              <span>{formaterFriction(offre.friction)}</span>
            </div>
          ) : (
            <div className="alert alert-success">
              <span>Aucune limite majeure.</span>
            </div>
          )}
        </div>

        <div className="card-actions mt-2 justify-end">
          <button type="button" className="btn btn-ghost" onClick={onVoirDetail}>
            Voir ce qui compte pour vous
          </button>
          <button type="button" className="btn btn-primary">
            Souscrire
          </button>
        </div>
      </div>
    </article>
  );
}
