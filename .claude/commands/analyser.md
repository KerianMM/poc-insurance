Analyse un ou plusieurs PDFs de garanties mutuelle sante en suivant un pipeline complet : extraction → analyse → revision.

## Argument

`$ARGUMENTS` : chemin vers un PDF specifique (ex: `garanties/garanties APRIL.pdf`), ou `all` pour traiter tous les PDFs dans `garanties/`.

## Comment invoquer un agent

Les agents du projet (`.claude/agents/*.md`) ne sont pas invocables via `subagent_type`. Pour les utiliser :

1. Lis le fichier de l'agent (ex: `.claude/agents/extracteur.md`)
2. Extrais le contenu du prompt (tout ce qui suit le frontmatter `---`)
3. Lance un `Agent` general-purpose en passant ce contenu comme prompt, complete par le contexte specifique a l'appel (chemin PDF, nom d'offre, etc.)

## Pipeline

### Etape 0 — Chargement des prompts

Lis les 3 fichiers agents **une seule fois** au debut du pipeline :
- `.claude/agents/extracteur.md`
- `.claude/agents/analyste.md`
- `.claude/agents/reviseur.md`

Conserve le contenu de chaque prompt en memoire pour les etapes suivantes. Ne relis plus ces fichiers.

### Etape 1 — Identification des offres

Pour chaque PDF a traiter :

1. Lance un Agent general-purpose avec le prompt extracteur + le chemin complet du PDF
2. L'extracteur repond directement avec la liste des offres identifiees (pas de fichier intermediaire)
3. Affiche les offres identifiees a l'utilisateur

Si plusieurs PDFs : lancer les extracteurs **en parallele** (un Agent par PDF dans le meme message).

### Etape 2 — Analyse par offre

1. Lance **toutes les analyses en parallele** (un Agent par offre dans le meme message), chacun avec le prompt analyste + le contexte de l'offre :
   - Le chemin complet du PDF source
   - Le nom de l'offre a analyser
   - Le type (base / renfort / pack)
   - Les niveaux / formules disponibles
   - Les dependances eventuelles
   - Le slug du fichier de sortie (`results/{slug}.md`)
2. **Verification** : pour chaque agent, verifie que le fichier de sortie existe. Constitue la liste des offres reussies et la liste des echecs.
3. Affiche le bilan de l'etape : offres analysees et erreurs eventuelles

### Etape 3 — Revision

1. Lance **toutes les revisions en parallele** (un Agent par fichier d'analyse reussi), chacun avec le prompt reviseur + :
   - Le chemin du fichier d'analyse a reviser
   - Le chemin du PDF source correspondant
2. **Verification** : pour chaque agent, note les corrections appliquees et les erreurs eventuelles.
3. Affiche le bilan de l'etape : corrections et signalements

### Etape 4 — Bilan

- Liste les fichiers produits dans `results/`
- Signale les ambiguites non resolues (marqueurs ⚠️)
- **Si des echecs ont eu lieu** : liste les offres en echec avec le nom et l'erreur

## Regles

- Les offres sont independantes : les lancer **en parallele** a chaque etape
- Si un agent echoue, ne pas transmettre cette offre a l'etape suivante
- Ne jamais modifier un fichier d'analyse directement — toute correction passe par le reviseur
- Afficher la progression apres chaque etape