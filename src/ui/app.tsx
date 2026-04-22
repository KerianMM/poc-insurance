import type { ReactElement } from 'react';
import { EcranMatching } from './matching/ecran-matching.tsx';
import { Questionnaire } from './profil/questionnaire.tsx';
import { useProfil } from './profil/use-profil.ts';

/**
 * Orchestrateur de la couche UI : route entre les racines de domaine
 * (Questionnaire — Profil / EcranMatching — Matching) en fonction de
 * l'état du profil. Les racines ne se connaissent pas : l'orchestrateur
 * leur passe ce dont elles ont besoin en props explicites.
 */
export function App(): ReactElement {
  const { etat, repondre, revenir } = useProfil();

  if (etat === 'chargement') {
    return (
      <div
        className="hero min-h-screen bg-base-200"
        role="status"
        aria-live="polite"
      >
        <div className="hero-content text-center">
          <div className="flex flex-col items-center gap-4">
            <span
              aria-hidden
              className="loading loading-spinner loading-lg text-primary"
            />
            <p className="text-base-content/70">Chargement…</p>
          </div>
        </div>
      </div>
    );
  }

  if (etat.termine) {
    return <EcranMatching profilId={etat.profil.id} onModifier={revenir} />;
  }

  return (
    <Questionnaire etat={etat} repondre={repondre} revenir={revenir} />
  );
}
