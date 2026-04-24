import { useState, type ReactElement } from 'react';
import { EcranComparateur } from './comparateur/ecran-comparateur.tsx';
import { EcranMatching } from './matching/ecran-matching.tsx';
import { Questionnaire } from './profil/questionnaire.tsx';
import { useProfil } from './profil/use-profil.ts';

/**
 * Orchestrateur de la couche UI : route entre les racines de domaine
 * (Questionnaire — Profil / EcranMatching — Matching / EcranComparateur —
 * Comparateur) en fonction de l'état du profil et d'un drapeau de vue
 * comparateur local. Les racines ne se connaissent pas : l'orchestrateur
 * leur passe ce dont elles ont besoin en props explicites.
 */
export function App(): ReactElement {
  const { etat, repondre, revenir } = useProfil();
  const [vueComparateur, setVueComparateur] = useState<{ offreId: string } | null>(null);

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
    if (vueComparateur !== null) {
      return (
        <EcranComparateur
          offreRecommandeeId={vueComparateur.offreId}
          onRetour={() => setVueComparateur(null)}
        />
      );
    }
    return (
      <EcranMatching
        profilId={etat.profil.id}
        onModifier={revenir}
        onComparer={(offreId) => setVueComparateur({ offreId })}
      />
    );
  }

  return (
    <Questionnaire etat={etat} repondre={repondre} revenir={revenir} />
  );
}
