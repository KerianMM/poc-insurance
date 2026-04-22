import { useMemo, useState } from 'react';
import type { ReactElement } from 'react';
import { useMatching } from './use-matching.ts';

export interface ProprietesEcranCalcul {
  profilId: string;
  onModifier: () => void;
}

export function EcranCalcul({
  profilId,
  onModifier,
}: ProprietesEcranCalcul): ReactElement {
  const {
    reponses,
    ponderations,
    besoinsExprimes,
    offres,
    evaluerOffre,
    recommandation,
  } = useMatching(profilId);

  const assureurs = useMemo(
    () => Array.from(new Set(offres.map((o) => o.assureur))).sort(),
    [offres],
  );
  const [assureurSelectionne, setAssureurSelectionne] = useState<string>(
    assureurs[0] ?? '',
  );
  const offresAssureur = useMemo(
    () => offres.filter((o) => o.assureur === assureurSelectionne),
    [offres, assureurSelectionne],
  );
  const [offreNom, setOffreNom] = useState<string>(offresAssureur[0]?.nom ?? '');
  const offreSelectionnee = offresAssureur.find((o) => o.nom === offreNom);
  const evaluations = useMemo(
    () => (offreSelectionnee !== undefined ? evaluerOffre(offreSelectionnee) : []),
    [offreSelectionnee, evaluerOffre],
  );

  function changerAssureur(a: string): void {
    setAssureurSelectionne(a);
    const premiere = offres.find((o) => o.assureur === a);
    setOffreNom(premiere?.nom ?? '');
  }

  return (
    <div className="ecran-calcul">
      <h1>Écran de calcul — matching</h1>

      <section>
        <h2>Entrées — réponses ({reponses.length})</h2>
        {reponses.length === 0 ? (
          <p>Aucune réponse enregistrée.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Question</th>
                <th>Option(s) cochée(s)</th>
              </tr>
            </thead>
            <tbody>
              {reponses.map((r) => (
                <tr key={r.cleQuestion}>
                  <td>{r.cleQuestion}</td>
                  <td>{r.clesOptions.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h2>Entrées — priorités</h2>
        {ponderations === null ? (
          <p>Priorités non renseignées.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Axe</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Immédiateté</td>
                <td>{ponderations.immediatete}</td>
              </tr>
              <tr>
                <td>Lisibilité</td>
                <td>{ponderations.lisibilite}</td>
              </tr>
              <tr>
                <td>Évolutivité</td>
                <td>{ponderations.evolutivite}</td>
              </tr>
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h2>Étape 1 — Besoins exprimés ({besoinsExprimes.length})</h2>
        {besoinsExprimes.length === 0 ? (
          <p>Aucun besoin exprimé (profil au socle).</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>besoinId</th>
                <th>contexte</th>
                <th>eventuel</th>
                <th>questionOrigine</th>
              </tr>
            </thead>
            <tbody>
              {besoinsExprimes.map((b) => (
                <tr key={b.besoinId}>
                  <td>{b.besoinId}</td>
                  <td>{b.contexte}</td>
                  <td>{b.eventuel ? 'oui' : 'non'}</td>
                  <td>{b.questionOrigine.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h2>Étape 2 — Évaluation par offre</h2>
        <div className="selecteurs">
          <label>
            Assureur :{' '}
            <select
              value={assureurSelectionne}
              onChange={(e) => changerAssureur(e.target.value)}
            >
              {assureurs.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>{' '}
          <label>
            Offre :{' '}
            <select value={offreNom} onChange={(e) => setOffreNom(e.target.value)}>
              {offresAssureur.map((o) => (
                <option key={o.nom} value={o.nom}>
                  {o.nom}
                </option>
              ))}
            </select>
          </label>
        </div>

        {offreSelectionnee === undefined ? (
          <p>Aucune offre disponible.</p>
        ) : (
          <div>
            <h3>
              {offreSelectionnee.assureur} — {offreSelectionnee.nom}
            </h3>
            <p>
              {offreSelectionnee.composants.length} composant(s),{' '}
              {offreSelectionnee.composants.reduce((n, c) => n + c.garanties.length, 0)} garantie(s)
            </p>
            {evaluations.length === 0 ? (
              <p>Aucun besoin exprimé à évaluer.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>besoinId</th>
                    <th>etat</th>
                    <th>veto</th>
                    <th>detail</th>
                    <th>subtilite</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluations.map((e) => (
                    <tr
                      key={e.besoinId}
                      className={e.veto ? 'veto' : undefined}
                    >
                      <td>{e.besoinId}</td>
                      <td>{e.etat}</td>
                      <td>{e.veto ? 'VETO' : ''}</td>
                      <td>{e.detail}</td>
                      <td>{e.subtilite}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>

      <section>
        <h2>Étape 3 — Recommandation</h2>
        {recommandation === null ? (
          <p>Recommandation indisponible (priorités ou offres manquantes).</p>
        ) : (
          <>
            <p>
              Scénario : <strong>{recommandation.scenario}</strong>
            </p>
            <table>
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>Assureur</th>
                  <th>Offre</th>
                  <th>Évaluations (non-veto / veto)</th>
                </tr>
              </thead>
              <tbody>
                {recommandation.offres.map((or) => (
                  <tr key={`${or.offre.assureur}-${or.offre.nom}`}>
                    <td>{or.rang}</td>
                    <td>{or.offre.assureur}</td>
                    <td>{or.offre.nom}</td>
                    <td>
                      {or.evaluations.filter((e) => !e.veto).length} /{' '}
                      {or.evaluations.filter((e) => e.veto).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>

      <footer>
        <button type="button" onClick={onModifier}>
          Modifier mes réponses
        </button>
      </footer>
    </div>
  );
}
