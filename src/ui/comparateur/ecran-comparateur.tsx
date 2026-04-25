import { useEffect, useState, type ReactElement } from 'react';
import type { Ajustement } from '../../domain/comparateur/ajustement.ts';
import type { ColonneComparaison } from '../../domain/comparateur/colonne-comparaison.ts';
import type { FamilleSoins } from '../../domain/comparateur/famille-soins.ts';
import type { Gamme } from '../../domain/comparateur/gamme.ts';
import type {
  GarantieComparee,
  PosteGarantie,
} from '../../domain/comparateur/garantie.ts';
import { PanneauCurseurs } from './panneau-curseurs.tsx';
import { useComparaison } from './use-comparaison.ts';

interface ProprietesEcranComparateur {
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

function libelleResetPour(estGammeReco: boolean): string {
  return estGammeReco ? 'Revenir à la recommandation' : 'Revenir à la base';
}

type ModeAffichage = 'lecture' | 'comparaison';

export function EcranComparateur({
  offreRecommandeeId,
  onRetour,
}: ProprietesEcranComparateur): ReactElement {
  const { comparaison, ajuster, reinitialiser } = useComparaison(offreRecommandeeId);
  const [mode, setMode] = useState<ModeAffichage>('lecture');
  const [gammeOuverteDansSheet, setGammeOuverteDansSheet] = useState<Gamme | null>(null);

  const colonneSheet =
    gammeOuverteDansSheet === comparaison.colonneGauche.offreReference.gamme
      ? comparaison.colonneGauche
      : gammeOuverteDansSheet === comparaison.colonneDroite.offreReference.gamme
      ? comparaison.colonneDroite
      : null;

  return (
    <div className="min-h-screen bg-base-200 pb-20">
      <header className="sticky top-0 z-10 border-b border-base-300 bg-base-100">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <button type="button" className="btn btn-outline btn-sm" onClick={onRetour}>
            <span className="md:hidden">← Comparer</span>
            <span className="hidden md:inline">← Retour à ma recommandation</span>
          </button>
          <h1 className="hidden text-lg font-bold md:inline">Comparer les offres</h1>
        </div>
      </header>

      <main className="mx-auto max-w-6xl">
        {mode === 'lecture' ? (
          <VueLecture
            colonne={comparaison.colonneGauche}
            ordreFamilles={comparaison.ordreFamilles}
          />
        ) : (
          <VueApparie
            colonneGauche={comparaison.colonneGauche}
            colonneDroite={comparaison.colonneDroite}
            gammeRecommandation={comparaison.gammeRecommandation}
            ordreFamilles={comparaison.ordreFamilles}
          />
        )}
      </main>

      {mode === 'lecture' ? (
        <DrawerLecture onPersonnaliser={() => setMode('comparaison')} />
      ) : (
        <DrawerBottomCurseurs
          colonneGauche={comparaison.colonneGauche}
          colonneDroite={comparaison.colonneDroite}
          gammeOuverte={gammeOuverteDansSheet}
          colonneSheet={colonneSheet}
          gammeRecommandation={comparaison.gammeRecommandation}
          onPillClick={setGammeOuverteDansSheet}
          onFermer={() => setGammeOuverteDansSheet(null)}
          onAjuster={ajuster}
          onReset={reinitialiser}
        />
      )}
    </div>
  );
}

function DrawerLecture({
  onPersonnaliser,
}: {
  onPersonnaliser: () => void;
}): ReactElement {
  return (
    <aside className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-6xl border-t border-base-300 bg-base-100 px-4 py-3 shadow-2xl">
      <button
        type="button"
        className="btn btn-primary w-full"
        onClick={onPersonnaliser}
      >
        Personnaliser et comparer
      </button>
    </aside>
  );
}

interface ProprietesVueLecture {
  readonly colonne: ColonneComparaison;
  readonly ordreFamilles: readonly FamilleSoins[];
}

function VueLecture({
  colonne,
  ordreFamilles,
}: ProprietesVueLecture): ReactElement {
  return (
    <div>
      <div
        aria-label="En-tête comparateur"
        className="sticky top-[3.5rem] z-[5] border-b border-base-300 bg-base-100/95 px-3 py-2 backdrop-blur md:px-4 md:py-3"
      >
        <CelluleEntete colonne={colonne} accent="primary" estReco={true} />
      </div>
      <div
        aria-label="Corps comparateur"
        className="flex flex-col gap-4 px-3 py-3 md:gap-6 md:px-4 md:py-4"
      >
        {ordreFamilles.map((famille) => (
          <SectionFamilleSeule key={famille} famille={famille} colonne={colonne} />
        ))}
      </div>
    </div>
  );
}

function SectionFamilleSeule({
  famille,
  colonne,
}: {
  famille: FamilleSoins;
  colonne: ColonneComparaison;
}): ReactElement | null {
  const collator = new Intl.Collator('fr', { sensitivity: 'base' });
  const postes = colonne.offreCourante.postes
    .filter((p) => p.famille === famille)
    .slice()
    .sort((a, b) => collator.compare(a.libelle, b.libelle));
  if (postes.length === 0) return null;
  return (
    <section>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-base-content/80 md:mb-3 md:text-sm">
        {LIBELLES_FAMILLE[famille]}
      </h3>
      <ul className="flex flex-col gap-3 md:gap-4">
        {postes.map((poste) => (
          <LignePosteSeule
            key={poste.libelle}
            poste={poste}
            libelleGamme={colonne.offreCourante.libelleGamme}
          />
        ))}
      </ul>
    </section>
  );
}

function LignePosteSeule({
  poste,
  libelleGamme,
}: {
  poste: PosteGarantie;
  libelleGamme: string;
}): ReactElement {
  return (
    <li aria-label={`Ligne ${poste.libelle}`} className="flex flex-col gap-1 md:gap-2">
      <div className="text-sm font-medium md:text-base">● {poste.libelle}</div>
      <CelluleGarantie
        poste={poste}
        ariaLabel={`${libelleGamme} · ${poste.libelle}`}
        accent="primary"
      />
    </li>
  );
}

function PillAjuster({
  colonne,
  active,
  onClick,
  accent,
}: {
  colonne: ColonneComparaison;
  active: boolean;
  onClick: (gamme: Gamme) => void;
  accent: 'primary' | 'secondary';
}): ReactElement {
  const gamme = colonne.offreReference.gamme;
  return (
    <button
      type="button"
      className={[
        'btn btn-sm flex-1',
        active ? `btn-${accent}` : `btn-outline btn-${accent}`,
      ].join(' ')}
      onClick={() => onClick(gamme)}
      aria-pressed={active}
    >
      <span>↕ Ajuster {gamme}</span>
    </button>
  );
}

interface ProprietesDrawerBottomCurseurs {
  readonly colonneGauche: ColonneComparaison;
  readonly colonneDroite: ColonneComparaison;
  readonly gammeOuverte: Gamme | null;
  readonly colonneSheet: ColonneComparaison | null;
  readonly gammeRecommandation: Gamme;
  readonly onPillClick: (gamme: Gamme) => void;
  readonly onFermer: () => void;
  readonly onAjuster: (gamme: Gamme, ajustement: Ajustement) => void;
  readonly onReset: (gamme: Gamme) => void;
}

function DrawerBottomCurseurs({
  colonneGauche,
  colonneDroite,
  gammeOuverte,
  colonneSheet,
  gammeRecommandation,
  onPillClick,
  onFermer,
  onAjuster,
  onReset,
}: ProprietesDrawerBottomCurseurs): ReactElement {
  const ouvert = colonneSheet !== null;

  useEffect(() => {
    if (!ouvert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [ouvert, onFermer]);

  return (
    <>
      <div
        className={[
          'fixed inset-0 z-20 bg-black/40 transition-opacity',
          ouvert ? 'opacity-100' : 'pointer-events-none opacity-0',
        ].join(' ')}
        onClick={onFermer}
        aria-hidden="true"
      />
      <aside className="fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-6xl flex-col rounded-t-2xl border-t border-base-300 bg-base-100 shadow-2xl">
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Ajuster la couverture"
          aria-hidden={!ouvert}
          className={[
            'overflow-auto transition-[max-height] duration-300',
            ouvert
              ? 'max-h-[calc(50vh-3.5rem)] md:max-h-[calc(70vh-3.5rem)]'
              : 'max-h-0',
          ].join(' ')}
        >
          {colonneSheet && (
            <PanneauCurseurs
              colonne={colonneSheet}
              libelleReset={libelleResetPour(
                colonneSheet.offreReference.gamme === gammeRecommandation,
              )}
              onAjuster={(a) => onAjuster(colonneSheet.offreReference.gamme, a)}
              onReset={() => onReset(colonneSheet.offreReference.gamme)}
            />
          )}
        </section>
        <div className="mx-auto flex w-full max-w-6xl shrink-0 gap-2 border-t border-base-300 px-4 py-2">
          <PillAjuster
            colonne={colonneGauche}
            active={gammeOuverte === colonneGauche.offreReference.gamme}
            onClick={onPillClick}
            accent="primary"
          />
          <PillAjuster
            colonne={colonneDroite}
            active={gammeOuverte === colonneDroite.offreReference.gamme}
            onClick={onPillClick}
            accent="primary"
          />
        </div>
      </aside>
    </>
  );
}

interface ProprietesVueApparie {
  readonly colonneGauche: ColonneComparaison;
  readonly colonneDroite: ColonneComparaison;
  readonly gammeRecommandation: Gamme;
  readonly ordreFamilles: readonly FamilleSoins[];
}

function VueApparie({
  colonneGauche,
  colonneDroite,
  gammeRecommandation,
  ordreFamilles,
}: ProprietesVueApparie): ReactElement {
  const gaucheEstReco = colonneGauche.offreReference.gamme === gammeRecommandation;
  const droiteEstReco = colonneDroite.offreReference.gamme === gammeRecommandation;
  return (
    <div>
      <div
        aria-label="En-tête comparateur"
        className="sticky top-[3.5rem] z-[5] grid grid-cols-2 gap-2 border-b border-base-300 bg-base-100/95 px-3 py-2 backdrop-blur md:gap-4 md:px-4 md:py-3"
      >
        <CelluleEntete
          colonne={colonneGauche}
          accent="primary"
          estReco={gaucheEstReco}
        />
        <CelluleEntete
          colonne={colonneDroite}
          accent="secondary"
          estReco={droiteEstReco}
        />
      </div>
      <div
        aria-label="Corps comparateur"
        className="flex flex-col gap-4 px-3 py-3 md:gap-6 md:px-4 md:py-4"
      >
        {ordreFamilles.map((famille) => (
          <SectionFamille
            key={famille}
            famille={famille}
            colonneGauche={colonneGauche}
            colonneDroite={colonneDroite}
          />
        ))}
      </div>
    </div>
  );
}

function CelluleEntete({
  colonne,
  accent,
  estReco,
}: {
  colonne: ColonneComparaison;
  accent: 'primary' | 'secondary';
  estReco: boolean;
}): ReactElement {
  const etat = colonne.estModifiee
    ? 'ajustée'
    : estReco
    ? 'recommandation'
    : 'base';
  return (
    <section
      className={`flex flex-col gap-2 border-l-4 border-l-${accent} pl-2 md:pl-3`}
    >
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-3">
        <h2 className="text-sm font-semibold leading-tight md:text-lg">
          {colonne.offreCourante.libelleGamme}
          <span className="block text-[10px] font-normal uppercase tracking-wide text-base-content/60 md:ml-2 md:inline md:text-xs">
            · {etat}
          </span>
        </h2>
        <button
          type="button"
          className={`btn btn-${accent} btn-xs self-start md:btn-sm md:self-auto`}
        >
          Souscrire
        </button>
      </div>
      <details className="text-xs md:text-sm">
        <summary className="cursor-pointer text-base-content/60">
          Configuration retenue
        </summary>
        <ul className="mt-1 flex flex-col gap-0.5 pl-3">
          {colonne.offreCourante.composants.map((nom) => (
            <li key={nom} className="text-base-content/70">
              {nom}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

function SectionFamille({
  famille,
  colonneGauche,
  colonneDroite,
}: {
  famille: FamilleSoins;
  colonneGauche: ColonneComparaison;
  colonneDroite: ColonneComparaison;
}): ReactElement | null {
  const collator = new Intl.Collator('fr', { sensitivity: 'base' });
  const postesGauche = colonneGauche.offreCourante.postes.filter(
    (p) => p.famille === famille,
  );
  const postesDroite = colonneDroite.offreCourante.postes.filter(
    (p) => p.famille === famille,
  );
  const libelles = [
    ...new Set([
      ...postesGauche.map((p) => p.libelle),
      ...postesDroite.map((p) => p.libelle),
    ]),
  ].sort((a, b) => collator.compare(a, b));
  if (libelles.length === 0) return null;
  return (
    <section>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-base-content/80 md:mb-3 md:text-sm">
        {LIBELLES_FAMILLE[famille]}
      </h3>
      <ul className="flex flex-col gap-3 md:gap-4">
        {libelles.map((libelle) => (
          <LignePosteApparie
            key={libelle}
            libelle={libelle}
            posteGauche={postesGauche.find((p) => p.libelle === libelle)}
            libelleGammeGauche={colonneGauche.offreCourante.libelleGamme}
            posteDroite={postesDroite.find((p) => p.libelle === libelle)}
            libelleGammeDroite={colonneDroite.offreCourante.libelleGamme}
          />
        ))}
      </ul>
    </section>
  );
}

function LignePosteApparie({
  libelle,
  posteGauche,
  libelleGammeGauche,
  posteDroite,
  libelleGammeDroite,
}: {
  libelle: string;
  posteGauche: PosteGarantie | undefined;
  libelleGammeGauche: string;
  posteDroite: PosteGarantie | undefined;
  libelleGammeDroite: string;
}): ReactElement {
  return (
    <li aria-label={`Ligne ${libelle}`} className="flex flex-col gap-1 md:gap-2">
      <div className="text-sm font-medium md:text-base">● {libelle}</div>
      <div className="grid grid-cols-2 gap-2 md:gap-4">
        <CelluleGarantie
          poste={posteGauche}
          ariaLabel={`${libelleGammeGauche} · ${libelle}`}
          accent="primary"
        />
        <CelluleGarantie
          poste={posteDroite}
          ariaLabel={`${libelleGammeDroite} · ${libelle}`}
          accent="secondary"
        />
      </div>
    </li>
  );
}

function CelluleGarantie({
  poste,
  ariaLabel,
  accent,
}: {
  poste: PosteGarantie | undefined;
  ariaLabel: string;
  accent: 'primary' | 'secondary';
}): ReactElement {
  return (
    <div
      aria-label={ariaLabel}
      className={`border-l-2 border-l-${accent}/40 pl-2 md:pl-3`}
    >
      {poste === undefined ? (
        <span className="text-base-content/40">—</span>
      ) : (
        <ListeGarantiesCellule garanties={poste.garanties} />
      )}
    </div>
  );
}

function ListeGarantiesCellule({
  garanties,
}: {
  garanties: readonly GarantieComparee[];
}): ReactElement {
  const collator = new Intl.Collator('fr', { sensitivity: 'base' });
  const triees = [...garanties].sort((a, b) => {
    const parPerimetre = collator.compare(a.perimetre, b.perimetre);
    return parPerimetre !== 0 ? parPerimetre : collator.compare(a.libelle, b.libelle);
  });
  return (
    <ul className="flex flex-col gap-1">
      {triees.map((g, i) => {
        const alertes = g.contraintes.filter((c) => c.categorie === 'alerte');
        const neutres = g.contraintes.filter((c) => c.categorie !== 'alerte');
        return (
          <li key={`${g.libelle}-${g.perimetre}-${i}`} className="text-xs md:text-sm">
            <span className="font-mono">
              {g.montant} {g.unite}
            </span>
            {g.perimetre !== '' && (
              <span className="text-base-content/60"> · {g.perimetre}</span>
            )}
            {alertes.map((c, j) => (
              <span key={j} className="mt-0.5 block text-warning">
                ⚠ {c.libelle}
              </span>
            ))}
            {neutres.length > 0 && (
              <details className="mt-0.5">
                <summary className="cursor-pointer text-base-content/60">
                  Conditions
                </summary>
                <ul className="mt-1 flex flex-col gap-0.5 pl-3">
                  {neutres.map((c, j) => (
                    <li key={j} className="text-base-content/70">
                      {c.libelle}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
}
