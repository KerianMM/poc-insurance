import type { ReactElement } from 'react';
import type { OffreRecommandee } from '../../domain/matching/offre-recommandee';
import { humaniser, libelleBesoin } from './libelle-besoin.ts';
import { useMatching } from './use-matching.ts';

export interface ProprietesEcranMatching {
  profilId: string;
  onModifier: () => void;
}

export function EcranMatching({
  profilId,
  onModifier,
}: ProprietesEcranMatching): ReactElement {
  const { besoinsExprimes, ponderations, recommandation } = useMatching(profilId);

  if (ponderations === null) {
    return (
      <div className="ecran-matching">
        <p>Recommandation indisponible : priorités non renseignées.</p>
        <button type="button" onClick={onModifier}>
          Modifier mes réponses
        </button>
      </div>
    );
  }

  if (recommandation === null) {
    return (
      <div className="ecran-matching">
        <p>Aucune recommandation disponible (catalogue vide).</p>
        <button type="button" onClick={onModifier}>
          Modifier mes réponses
        </button>
      </div>
    );
  }

  return (
    <div className="ecran-matching">
      <section className="profil-restitution">
        <h1>Voici ce que nous avons compris de votre besoin</h1>
        {besoinsExprimes.length === 0 ? (
          <p>Aucun besoin particulier — socle standard suffit.</p>
        ) : (
          <ul>
            {besoinsExprimes.map((b) => (
              <li key={b.besoinId}>{libelleBesoin(b.besoinId)}</li>
            ))}
          </ul>
        )}
        <button type="button" onClick={onModifier}>
          Modifier mes réponses
        </button>
      </section>

      <section className="offres">
        {recommandation.offres.map((or) => (
          <CarteOffre key={or.offre.id} offre={or} />
        ))}
      </section>

      {recommandation.offres.length === 2 && (
        <button type="button" className="comparer">
          Comparer les deux offres en détail →
        </button>
      )}
    </div>
  );
}

function CarteOffre({ offre }: { offre: OffreRecommandee }): ReactElement {
  return (
    <article className="carte-offre">
      <h2>
        {offre.offre.assureur} — {offre.offre.nom}
      </h2>
      {offre.angle.length > 0 && <p className="angle">« {offre.angle} »</p>}

      <h3>Pour vous</h3>
      {offre.pointsForts.length === 0 ? (
        <p>—</p>
      ) : (
        <ul>
          {offre.pointsForts.map((pf) => (
            <li key={pf}>{libelleBesoin(pf)}</li>
          ))}
        </ul>
      )}

      <h3>À accepter</h3>
      <p>
        {offre.friction.length > 0
          ? libelleBesoin(offre.friction)
          : 'Aucune limite majeure.'}
      </p>

      <details>
        <summary>Socle garanti</summary>
        <p>{offre.socle.length > 0 ? humaniser(offre.socle) : '—'}</p>
      </details>

      <div className="actions">
        <button type="button">Souscrire</button>
        <button type="button">Voir détail</button>
      </div>
    </article>
  );
}
