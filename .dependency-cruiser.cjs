/**
 * dependency-cruiser — règles d'architecture
 *
 * Principes :
 *  - Architecture hexagonale : le domaine ne connaît ni infra ni UI.
 *  - Isolation des contextes : deux contextes d'une même couche ne
 *    s'importent pas mutuellement. Un `shared/` (ou son équivalent
 *    `storage/` en infra) expose le strict minimum partagé.
 *
 * Les règles d'isolation sont écrites **par couche, pas par contexte** :
 * ajouter un nouveau contexte (ex : `src/domain/recommandation/`) ne
 * demande pas de modifier ce fichier.
 */
module.exports = {
  forbidden: [
    // ────────────────────────────────────────────────────────────────────
    // Hexagonal : le domaine ne connaît pas les couches externes
    // ────────────────────────────────────────────────────────────────────
    {
      name: 'domain-does-not-know-infrastructure',
      severity: 'error',
      comment:
        "Le domaine ne doit pas importer depuis l'infrastructure. Architecture hexagonale.",
      from: { path: '^src/domain' },
      to: { path: '^src/infrastructure' },
    },
    {
      name: 'domain-does-not-know-ui',
      severity: 'error',
      comment: 'Le domaine ne doit pas importer depuis la UI.',
      from: { path: '^src/domain' },
      to: { path: '^src/ui' },
    },

    // ────────────────────────────────────────────────────────────────────
    // Isolation des contextes — règles génériques par couche
    // (utilisent la référence de capture `$1` pour désigner le contexte
    // d'origine, sans nommer explicitement les contextes)
    // ────────────────────────────────────────────────────────────────────
    {
      name: 'domain-contexts-isolated',
      severity: 'error',
      comment:
        "Un contexte de domaine ne doit pas importer d'un autre contexte de domaine. Seul `src/domain/shared/` est accessible de tous.",
      from: { path: '^src/domain/([^/]+)/' },
      to: {
        path: '^src/domain/',
        pathNot: '^src/domain/(shared|$1)(/|$)',
      },
    },
    {
      name: 'infrastructure-contexts-isolated',
      severity: 'error',
      comment:
        "Un contexte d'infrastructure ne doit pas importer d'un autre contexte. Seul `src/infrastructure/storage/` est accessible de tous.",
      from: { path: '^src/infrastructure/([^/]+)/' },
      to: {
        path: '^src/infrastructure/',
        pathNot: '^src/infrastructure/(storage|$1)(/|$)',
      },
    },
    {
      name: 'ui-contexts-isolated',
      severity: 'error',
      comment:
        "Une racine UI de contexte ne doit pas importer d'une autre racine UI. L'orchestrateur `src/ui/app.tsx` fait le routing.",
      from: { path: '^src/ui/([^/]+)/' },
      to: {
        path: '^src/ui/',
        pathNot: '^src/ui/(shared|$1)(/|$)',
      },
    },

    // ────────────────────────────────────────────────────────────────────
    // Alignement UI/Infra ↔ Domain : un contexte n'accède qu'à son domain
    // ────────────────────────────────────────────────────────────────────
    {
      name: 'ui-context-accesses-only-its-domain',
      severity: 'error',
      comment:
        "Un contexte UI n'accède qu'à son propre contexte de domaine (+ `src/domain/shared/`). La traduction d'un domaine à un autre se fait via un port implémenté côté infra.",
      from: {
        path: '^src/ui/([^/]+)/',
        pathNot: '^src/ui/shared/',
      },
      to: {
        path: '^src/domain/',
        pathNot: '^src/domain/(shared|$1)(/|$)',
      },
    },
    {
      name: 'infrastructure-context-accesses-only-its-domain',
      severity: 'error',
      comment:
        "Un contexte d'infrastructure n'accède qu'à son propre contexte de domaine (+ `src/domain/shared/`). `src/infrastructure/storage/` est exempté : il ne porte pas de contrat de domaine.",
      from: {
        path: '^src/infrastructure/([^/]+)/',
        pathNot: '^src/infrastructure/storage/',
      },
      to: {
        path: '^src/domain/',
        pathNot: '^src/domain/(shared|$1)(/|$)',
      },
    },

    // ────────────────────────────────────────────────────────────────────
    // Règles génériques
    // ────────────────────────────────────────────────────────────────────
    {
      name: 'no-circular',
      severity: 'error',
      comment:
        "Pas de cycle de dépendance. Exception : `src/infrastructure/storage/` — le store en mémoire et ses seeds forment un hub assumé (store importe les seeds, les seeds typent via store).",
      from: { pathNot: '^src/infrastructure/storage/' },
      to: { circular: true },
    },
    {
      name: 'no-orphans',
      severity: 'warn',
      comment: "Fichier non importé ni point d'entrée — code mort ?",
      from: {
        orphan: true,
        pathNot: [
          '\\.test\\.ts(x)?$',
          '^src/main\\.tsx$',
          '^src/test-setup\\.ts$',
          '\\.d\\.ts$',
          '\\.config\\.',
          '^\\.',
        ],
      },
      to: {},
    },
  ],

  options: {
    doNotFollow: {
      path: ['node_modules'],
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: './tsconfig.app.json',
    },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      mainFields: ['main', 'types'],
    },
    reporterOptions: {
      text: { highlightFocused: true },
    },
  },
};
