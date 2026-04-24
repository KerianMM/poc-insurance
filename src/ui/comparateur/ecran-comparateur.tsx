import type { ReactElement } from 'react';
import type { ColonneComparaison } from '../../domain/comparateur/colonne-comparaison.ts';
import type { CurseurPoste } from '../../domain/comparateur/curseurs.ts';
import type { FamilleSoins } from '../../domain/comparateur/famille-soins.ts';
import type { Gamme } from '../../domain/comparateur/gamme.ts';
import type { PosteGarantie } from '../../domain/comparateur/garantie.ts';
import { useComparaison } from './use-comparaison.ts';

export interface ProprietesEcranComparateur {
  readonly offreRecommandeeId: string;
  readonly onRetour: () => void;
}

const LIBELLES_FAMILLE: Readonly<Record<FamilleSoins, string>> = {
  DENTAIRE: 'Dentaire',
  OPTIQUE: 'Optique',
  HOSPITALISATION: 'Hospitalisation',
  SOINS_COURANTS: 'Soins courants',
  MEDECINES_DOUCES: 'Médecines douces',
  AUDITION: 'Audition',
  EQUIPEMENTS_MEDICAUX: 'Équipements médicaux',
  SITUATIONS_PARTICULIERES: 'Situations particulières',
  SOCLE: 'Socle du contrat',
};

export function EcranComparateur({
  offreRecommandeeId,
  onRetour,
}: ProprietesEcranComparateur): ReactElement {
  const { comparaison, ajuster, reinitialiser } = useComparaison(offreRecommandeeId);

  return (
    <div className="min-h-screen bg-base-200">
      <header className="sticky top-0 z-10 border-b border-base-300 bg-base-100">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onRetour}>
            ← Retour
          </button>
          <h1 className="text-lg font-bold">Comparer les offres en détail</h1>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-4 px-4 py-4 md:grid-cols-2">
        <ColonneView
          colonne={comparaison.colonneGauche}
          position="gauche"
          gammeRecommandation={comparaison.gammeRecommandation}
          ordreFamilles={comparaison.ordreFamilles}
          onAjuster={ajuster}
          onReset={reinitialiser}
        />
        <ColonneView
          colonne={comparaison.colonneDroite}
          position="droite"
          gammeRecommandation={comparaison.gammeRecommandation}
          ordreFamilles={comparaison.ordreFamilles}
          onAjuster={ajuster}
          onReset={reinitialiser}
        />
      </main>
    </div>
  );
}

interface ProprietesColonneView {
  readonly colonne: ColonneComparaison;
  readonly position: 'gauche' | 'droite';
  readonly gammeRecommandation: Gamme;
  readonly ordreFamilles: readonly FamilleSoins[];
  readonly onAjuster: (gamme: Gamme, ajustement: { posteId: string; sens: '+' | '-' }) => void;
  readonly onReset: (gamme: Gamme) => void;
}

function ColonneView({
  colonne,
  position,
  gammeRecommandation,
  ordreFamilles,
  onAjuster,
  onReset,
}: ProprietesColonneView): ReactElement {
  const gamme = colonne.offreReference.gamme;
  const estGammeReco = gamme === gammeRecommandation;
  const etat = colonne.estModifiee
    ? 'ajustée'
    : estGammeReco
    ? 'recommandation'
    : 'base';
  const libelleReset = estGammeReco ? 'Revenir à la recommandation' : 'Revenir à la base';

  return (
    <section
      className={[
        'card bg-base-100 shadow-md',
        position === 'gauche' ? 'border-l-4 border-l-primary' : 'border-l-4 border-l-secondary',
      ].join(' ')}
      aria-label={`Colonne ${colonne.offreCourante.libelleGamme}`}
    >
      <header className="sticky top-[3.5rem] z-[5] rounded-t-2xl bg-base-100/95 px-4 py-3 backdrop-blur">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">{colonne.offreCourante.libelleGamme}</h2>
            <p className="text-xs uppercase tracking-wide text-base-content/60">
              · {etat}
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm">
            Souscrire
          </button>
        </div>
      </header>

      <div className="border-t border-base-300 px-4 py-3">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-base-content/60">
          Ajuster la couverture
        </h3>
        <ul className="flex flex-col gap-1">
          {colonne.offreCourante.curseurs.postes.map((c) => (
            <CurseurView
              key={c.posteId}
              curseur={c}
              onPlus={() => onAjuster(gamme, { posteId: c.posteId, sens: '+' })}
              onMoins={() => onAjuster(gamme, { posteId: c.posteId, sens: '-' })}
            />
          ))}
        </ul>
        {colonne.estModifiee && (
          <button
            type="button"
            className="btn btn-ghost btn-sm mt-2"
            onClick={() => onReset(gamme)}
          >
            ↺ {libelleReset}
          </button>
        )}
      </div>

      <div className="border-t border-base-300 px-4 py-3">
        <GarantiesParFamille
          postes={colonne.offreCourante.postes}
          ordreFamilles={ordreFamilles}
        />
      </div>
    </section>
  );
}

function CurseurView({
  curseur,
  onPlus,
  onMoins,
}: {
  curseur: CurseurPoste;
  onPlus: () => void;
  onMoins: () => void;
}): ReactElement {
  const plusDisponible = curseur.sensDisponibles.includes('+');
  const moinsDisponible = curseur.sensDisponibles.includes('-');
  return (
    <li className="flex items-center justify-between gap-3 py-1">
      <span className="flex-1 text-sm">{curseur.libelle}</span>
      <span className="font-mono text-xs text-base-content/60" aria-label="progression">
        {curseur.niveauCourant} / {curseur.niveauMax}
      </span>
      <div className="join">
        <button
          type="button"
          className="btn btn-xs btn-outline join-item"
          disabled={!moinsDisponible}
          onClick={onMoins}
          aria-label={`Réduire ${curseur.libelle}`}
        >
          −
        </button>
        <button
          type="button"
          className="btn btn-xs btn-outline join-item"
          disabled={!plusDisponible}
          onClick={onPlus}
          aria-label={`Augmenter ${curseur.libelle}`}
        >
          +
        </button>
      </div>
    </li>
  );
}

function GarantiesParFamille({
  postes,
  ordreFamilles,
}: {
  postes: readonly PosteGarantie[];
  ordreFamilles: readonly FamilleSoins[];
}): ReactElement {
  const postesParFamille = new Map<FamilleSoins, PosteGarantie[]>();
  for (const p of postes) {
    const liste = postesParFamille.get(p.famille) ?? [];
    liste.push(p);
    postesParFamille.set(p.famille, liste);
  }

  const collator = new Intl.Collator('fr', { sensitivity: 'base' });

  return (
    <div className="flex flex-col gap-4">
      {ordreFamilles.map((famille) => {
        const postesFamille = postesParFamille.get(famille);
        if (!postesFamille || postesFamille.length === 0) return null;
        const tries = [...postesFamille].sort((a, b) =>
          collator.compare(a.libelle, b.libelle),
        );
        return (
          <section key={famille}>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-base-content/80">
              {LIBELLES_FAMILLE[famille]}
            </h3>
            <ul className="flex flex-col gap-2">
              {tries.map((p) => (
                <PosteView key={p.id} poste={p} collator={collator} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function PosteView({
  poste,
  collator,
}: {
  poste: PosteGarantie;
  collator: Intl.Collator;
}): ReactElement {
  const garantiesTriees = [...poste.garanties].sort((a, b) => {
    const parPerimetre = collator.compare(a.perimetre, b.perimetre);
    return parPerimetre !== 0 ? parPerimetre : collator.compare(a.libelle, b.libelle);
  });
  return (
    <li className="rounded border border-base-300 px-3 py-2">
      <div className="text-sm font-medium">{poste.libelle}</div>
      <ul className="mt-1 flex flex-col gap-1">
        {garantiesTriees.map((g, i) => (
          <li key={`${g.libelle}-${g.perimetre}-${i}`} className="text-xs">
            <span className="font-mono">
              {g.montant} {g.unite}
            </span>
            {g.perimetre !== '' && (
              <span className="text-base-content/60"> · {g.perimetre}</span>
            )}
            {g.contraintes
              .filter((c) => c.categorie === 'alerte')
              .map((c, j) => (
                <span key={j} className="mt-0.5 block text-warning">
                  ⚠ {c.libelle}
                </span>
              ))}
          </li>
        ))}
      </ul>
    </li>
  );
}
