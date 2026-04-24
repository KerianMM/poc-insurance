import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { creerExpressionBesoinsService } from './domain/matching/matching-setup.ts';
import { creerEvaluationBesoinsService } from './domain/matching/evaluation-besoin/evaluation-setup.ts';
import { creerFabriqueMateriauNarratif } from './domain/matching/narratif/narratif-setup.ts';
import { SelectionService } from './domain/matching/selection-service.ts';
import { CatalogueComparateurStore } from './infrastructure/comparateur/catalogue-comparateur-store.ts';
import { mapperOffre } from './infrastructure/matching/map-offre.ts';
import { PonderationsRepositoryStore } from './infrastructure/matching/ponderations-repository-store.ts';
import { RecommandationRepositoryStore } from './infrastructure/matching/recommandation-repository-store.ts';
import { ReponsesMatchingRepositoryStore } from './infrastructure/matching/reponses-matching-repository-store.ts';
import { ProfilRepositoryStore } from './infrastructure/profil/profil-repository-store.ts';
import { seedBesoinCatalogue } from './infrastructure/storage/catalogue-besoins.ts';
import { seedApicilEquilibre } from './infrastructure/storage/seed/seed-apicil-equilibre.ts';
import { seedAprilFlexiSante } from './infrastructure/storage/seed/seed-april-flexi-sante.ts';
import { createStore } from './infrastructure/storage/store.ts';
import { App } from './ui/app.tsx';
import { ComparateurProvider } from './ui/comparateur/comparateur-context.tsx';
import { MatchingProvider } from './ui/matching/matching-context.tsx';
import { ProfilProvider } from './ui/profil/profil-context.tsx';

const store = createStore();
const catalogue = seedBesoinCatalogue(store);
const resultatApicil = seedApicilEquilibre(store, catalogue);
const resultatApril = seedAprilFlexiSante(store, catalogue);

const catalogueComparateur = new CatalogueComparateurStore({
  store,
  catalogue,
  seedApril: resultatApril,
  seedApicil: resultatApicil,
  profilSupplier: () => {
    const profils = store.profils.list();
    if (profils.length === 0) return null;
    return profils.reduce((max, curr) =>
      curr.dateCreation > max.dateCreation ? curr : max,
    );
  },
});

const repository = new ProfilRepositoryStore(store);
const expressionService = creerExpressionBesoinsService();
const evaluationService = creerEvaluationBesoinsService();
const selectionService = new SelectionService(evaluationService);
const fabriqueMateriauNarratif = creerFabriqueMateriauNarratif();
const reponsesRepository = new ReponsesMatchingRepositoryStore(store);
const ponderationsRepository = new PonderationsRepositoryStore(store);
const recommandationRepository = new RecommandationRepositoryStore(store);
const offres = store.offres.list().map((o) => mapperOffre(o, catalogue));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProfilProvider repository={repository}>
      <MatchingProvider
        expressionService={expressionService}
        evaluationService={evaluationService}
        selectionService={selectionService}
        fabriqueMateriauNarratif={fabriqueMateriauNarratif}
        reponsesRepository={reponsesRepository}
        ponderationsRepository={ponderationsRepository}
        recommandationRepository={recommandationRepository}
        offres={offres}
      >
        <ComparateurProvider catalogue={catalogueComparateur}>
          <App />
        </ComparateurProvider>
      </MatchingProvider>
    </ProfilProvider>
  </StrictMode>,
);
