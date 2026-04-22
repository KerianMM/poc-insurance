import { useMemo, useState } from 'react';
import type { ReactElement } from 'react';
import type { Offre } from '../../domain/matching/offre';
import type { Profil } from '../../domain/profil/profil';
import { useMatching } from './use-matching.ts';

export interface ProprietesEcranCalcul {
  profil: Profil;
  onModifier: () => void;
}

export function EcranCalcul({
  profil,
  onModifier,
}: ProprietesEcranCalcul): ReactElement {
  const { besoinsExprimes, offres, evaluerOffre } = useMatching(profil);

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
        <h2>Entrées — profil ({profil.toutesLesReponses().length} réponses)</h2>
        <table>
          <thead>
            <tr>
              <th>Question</th>
              <th>Réponse(s)</th>
            </tr>
          </thead>
          <tbody>
            {profil.toutesLesReponses().map((r) => (
              <tr key={r.id}>
                <td>{r.question.cle}</td>
                <td>
                  {r.valeurs
                    .map((v) => {
                      const o = r.question.options.find((op) => op.id === v);
                      return o?.cle ?? v;
                    })
                    .join(', ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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

      <footer>
        <button type="button" onClick={onModifier}>
          Modifier mes réponses
        </button>
      </footer>
    </div>
  );
}
