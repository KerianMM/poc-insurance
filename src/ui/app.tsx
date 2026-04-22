import type { ReactElement } from 'react';
import { EcranMatching } from './matching/ecran-matching.tsx';
import { Questionnaire } from './profil/questionnaire.tsx';
import { useProfil } from './profil/use-profil.ts';

/**
 * Orchestrateur de la couche UI : route entre les racines de domaine
 * (Questionnaire — Profil / EcranCalcul — Matching) en fonction de
 * l'état du profil. Les racines ne se connaissent pas : l'orchestrateur
 * leur passe ce dont elles ont besoin en props explicites.
 */
export function App(): ReactElement {
  const { etat, repondre, revenir, avancer } = useProfil();

  if (etat === 'chargement') return <div>Chargement…</div>;

  if (etat.termine) {
    return <EcranMatching profilId={etat.profil.id} onModifier={revenir} />;
  }

  return (
    <Questionnaire
      etat={etat}
      repondre={repondre}
      revenir={revenir}
      avancer={avancer}
    />
  );
}
