import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ProfilRepositoryStore } from './infrastructure/profil/profil-repository-store.ts';
import { createStore } from './infrastructure/storage/store.ts';
import { ProfilProvider } from './ui/profil/profil-context.tsx';
import { Questionnaire } from './ui/profil/questionnaire.tsx';

const store = createStore();
const repository = new ProfilRepositoryStore(store);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProfilProvider repository={repository}>
      <Questionnaire />
    </ProfilProvider>
  </StrictMode>,
);
