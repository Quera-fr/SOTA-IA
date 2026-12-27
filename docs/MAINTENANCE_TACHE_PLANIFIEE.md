# Guide de maintenance — Tâche planifiée Index IA

Ce document résume **tout ce qu'une tâche planifiée (agent automatique ou cron)** doit savoir pour maintenir les données d'**Index IA** à jour de manière fiable : actualiser tarifs, contextes, benchmarks et statuts de dépréciation, ajouter les nouveaux modèles sortis, et intégrer éventuellement de nouveaux laboratoires.

---

## 1. Résumé rapide de la procédure (7 étapes)

1. **Collecter les nouveautés** depuis les pages officielles des laboratoires, Hugging Face et les leaderboards de référence (Artificial Analysis, OpenRouter, docs officielles).
2. **Ne jamais supprimer un ancien modèle** : conserver l'historique complet et faire évoluer son `lifecycle` (`sota` → `legacy` → `deprecated`).
3. **Mettre à jour ou ajouter les entrées** dans le fichier correspondant sous `src/data/models/*.ts` (en respectant strictement le contrat `AIModel` ci-dessous).
4. **Si un modèle est open source / open weights**, renseigner obligatoirement `openWeights: true`, `huggingFaceUrl`, `parametersDisplay` et `parametersB`.
5. **Mettre à jour les classements** :
   - Ajuster `popularity` / `bubbleSize` dans `src/data/labs.ts` si l'adoption d'un labo a évolué (garder le tableau trié par `popularity` décroissant).
   - La date `Mise à jour · ...` dans le footer (`src/components/LayoutShell.tsx`) est calculée dynamiquement à la date du jour.
6. **Exécuter la validation et le build** :
   ```bash
   npm run validate && npm run build
   ```
   Ne jamais conclure une exécution si l'une des deux commandes retourne un code non nul.
7. **Ne jamais modifier** les dossiers de maquettes Stitch d'origine (`accueil_bulles_ia/`, `entreprise_mod_les_par_cat_gorie/`, `fiche_mod_le_d_tails_benchmarks/`, `index_ia_design_system.md`).

---

## 2. Cartographie des fichiers à modifier

| Besoin | Fichier(s) concerné(s) |
| --- | --- |
| Ajouter / mettre à jour un modèle OpenAI, Anthropic, Google, Meta, xAI, Qwen, Mistral, DeepSeek, ElevenLabs, Cohere, Perplexity | `src/data/models/<labId>.ts` |
| Ajouter / mettre à jour un modèle ByteDance, Moonshot, Zhipu, Tencent, MiniMax, Baidu, 01.AI | `src/data/models/asia_labs.ts` |
| Ajouter / mettre à jour un modèle Microsoft, NVIDIA, Amazon, IBM, AI21 | `src/data/models/enterprise_labs.ts` |
| Ajouter / mettre à jour un modèle Midjourney, BFL, Runway, Stability, Kling, Suno, Luma | `src/data/models/creative_labs.ts` |
| Ajouter / mettre à jour un modèle Ultralytics YOLO | `src/data/models/ultralytics.ts` |
| Ajouter un **nouveau laboratoire** | 1. `src/data/labs.ts` (trié par `popularity` décroissant)<br>2. `src/components/LabLogo.tsx` (logo SVG officiel depuis `@lobehub/icons-static-svg`)<br>3. Nouveau fichier `src/data/models/<labId>.ts` + import dans `src/data/models.ts` + import dans `scripts/validate-catalog.mjs` |
| Ajouter / mettre à jour un **Agent ou IDE IA** (onglet `Agents`) | 1. `src/data/agents/ide_and_extensions.ts` (`IDE IA`, `Extension IDE`)<br>2. `src/data/agents/cli_agents.ts` (`Agent CLI`)<br>3. `src/data/agents/autonomous_and_builders.ts` (`Agent autonome`, `App Builder`)<br>4. Logo officiel dans `src/components/AgentLogo.tsx` si nouvel agent |
| Mettre à jour les modèles par défaut du comparateur | `src/App.tsx` et `src/views/CompareView.tsx` |

---

## 3. Contrat de schéma strict (`AIModel` dans `src/types.ts`)

Chaque entrée ajoutée dans `src/data/models/*.ts` **doit** respecter exactement les règles suivantes :

```ts
{
  id: 'slug-unique-kebab-case',          // Unique sur tout le catalogue (jamais modifié après création)
  labId: 'openai',                       // Doit exister dans src/data/labs.ts
  name: 'Nom lisible du modèle',         // Court, sans redondance inutile
  apiId: 'identifiant-api-ou-repo-hf',   // Identifiant API officiel ou repo Hugging Face (org/model)
  releaseDate: '2026-12',                // Format STRICT YYYY-MM
  category: 'LLM',                       // Valeurs autorisées : 'LLM' | 'Raisonnement' | 'Omnicanal' | 'CV' | 'Image Génération' | 'Text-to-Speech' | 'Code' | 'RAG' | 'Audio' | 'Vidéo' | 'Edge'
  lifecycle: 'sota',                     // 'sota' | 'legacy' | 'deprecated'
  badge: 'Référence',                    // Optionnel : 'Référence' (uniquement 1 modèle phare SOTA par labo), 'Open Weights', ou 'Preview'
  status: 'Actif',                       // 'Actif' | 'Preview' | 'Open Weights' | 'Ancienne gén.' | 'Hors service'
  openWeights: true,                     // true si poids téléchargeables
  parametersDisplay: '397B (17B act.)',  // OBLIGATOIRE si openWeights === true (format: "70B", "14.7B", "671B (37B act.)", "2.4T (95B act.)")
  parametersB: 397,                      // OBLIGATOIRE si openWeights === true (total en milliards pour le tri numérique, ex: 2400 pour 2.4T, 0.6 pour 600M)
  license: 'Apache 2.0',                 // Licence exacte ('Propriétaire', 'Apache 2.0', 'MIT', 'Llama 4 Community License', etc.)
  officialUrl: 'https://...',            // OBLIGATOIRE — URL https:// vers la page/doc officielle du modèle ou des dépréciations
  huggingFaceUrl: 'https://huggingface.co/...', // OBLIGATOIRE si openWeights === true — URL directe du repo ou de l'organisation HF
  successorId: 'id-du-successeur',       // Recommandé dès que lifecycle !== 'sota' (doit exister dans MODELS)
  description: 'Résumé factuel en français (1 à 2 phrases sobres, sans superlatif marketing).',
  contextDisplay: '1M',                  // Abrégé : '128K', '200K', '1M', '2M', '10M', '10 sec.'
  contextFullDisplay: '1 000 000',       // Affichage détaillé en fiche modèle
  contextTokens: 1000000,                // Entier numérique pour le tri (tokens ou valeur comparable)
  contextDetail: 'Tokens · Texte, Vision & Audio',
  inputPrice: 1.5,                       // USD / 1M tokens (nombre ou null si abonnement/sans tarif token)
  outputPrice: 6.0,                      // USD / 1M tokens (nombre ou null si facturation unitaire image/sec/car.)
  priceTableDisplay: '$1.50 / $6.00',    // Format affiché dans les tableaux
  inputPriceDisplay: '$1.50',
  inputPriceNote: 'Cache : $0.375 / 1M',
  outputPriceDisplay: '$6.00',
  outputPriceNote: 'Max sortie : 64K',
  latencyDisplay: '0.42s',
  throughputDisplay: '125 tokens / sec',
  benchmarks: {
    mmluPro: 88.4,                       // Score sur 100 à 1 décimale, ou null si non applicable / non publié
    humanEval: 95.1,
    mmmu: 81.2,
    gpqaDiamond: 83.0,
  },
  useCases: [
    { title: 'Cas d’usage concret', rating: 'Optimal' }, // 'Optimal' | 'Recommandé' | 'Adapté'
  ],
  accessPlans: [
    { name: 'API', description: 'Facturation à l’usage', price: '$1.50 / 1M' },
  ],
  peerIds: ['id-pair-1', 'id-pair-2'],   // EXACTEMENT 2 IDs valides existant dans MODELS (jamais soi-même)
}
```

---

## 4. Règles de gestion du cycle de vie (`lifecycle`)

L'interface grise automatiquement les modèles qui ne sont plus à l'état de l'art ou plus en service :

| État | `lifecycle` | `status` | Effet visuel | Quand l'appliquer |
| --- | --- | --- | --- | --- |
| **État de l'art / Actif** | `'sota'` | `'Actif'`, `'Open Weights'` ou `'Preview'` | Fond clair pur, encre pleine, badge `Référence` vert émeraude sur le phare | Modèle de génération actuelle recommandé en production |
| **Ancienne génération (hors SOTA)** | `'legacy'` | `'Ancienne gén.'` | Fond gris légèrement foncé (`#E4E8EB` / dark `#1B2023`), pastille `Hors SOTA` | Toujours utilisable en API ou téléchargeable sur HF, mais dépassé par une nouvelle version du même labo |
| **Retiré / Hors service** | `'deprecated'` | `'Hors service'` | Fond gris soutenu (`#D8DDE1` / dark `#171B1E`), pastille `Hors service` | Endpoint API déprécié/fermé ou modèle historique archivé |

**Lors de la sortie d'un nouveau modèle phare d'un laboratoire :**
1. Insérer le nouveau modèle **en tête** du tableau de son laboratoire avec `lifecycle: 'sota'` et `badge: 'Référence'`.
2. Sur l'ancien modèle phare :
   - Retirer `badge: 'Référence'` (mettre `badge: 'Open Weights'` s'il est open source, sinon omettre `badge`).
   - Passer `lifecycle` à `'legacy'` (ou `'deprecated'` si l'API ferme).
   - Passer `status` à `'Ancienne gén.'` (ou `'Hors service'`).
   - Ajouter `successorId: '<id-du-nouveau-modele>'`.
3. Mettre à jour les `peerIds` des autres modèles phares si nécessaire pour qu'ils comparent les modèles SOTA actuels.

---

## 5. Règles pour ajouter un vrai logo de marque

Les logos proviennent du package `@lobehub/icons-static-svg` :

1. Vérifier si l'icône existe dans `node_modules/@lobehub/icons-static-svg/icons/` (ou mettre à jour le package avec `npm install @lobehub/icons-static-svg@latest`).
2. Vérifier si le fichier SVG contient `currentColor` :
   - **Si oui** (ex. `openai.svg`, `anthropic.svg`, `kimi-color.svg`) : l'importer en `?raw` et l'ajouter à `RAW_CURRENT_COLOR_LOGOS` dans `src/components/LabLogo.tsx` (adaptation automatique clair/sombre).
   - **Si non** (icône couleur ou avec `<linearGradient>`) : l'importer comme asset statique standard et l'ajouter à `IMAGE_COLOR_LOGOS` dans `src/components/LabLogo.tsx` (évite les collisions d'IDs SVG dans les tableaux).

---

## 6. Sources officielles à consulter lors de la tâche planifiée

- **OpenAI** : `https://platform.openai.com/docs/models` · `https://platform.openai.com/docs/deprecations` · `https://huggingface.co/openai`
- **Anthropic** : `https://docs.anthropic.com/en/docs/about-claude/models/overview` · `https://docs.anthropic.com/en/docs/resources/model-deprecations`
- **Google DeepMind** : `https://ai.google.dev/gemini-api/docs/models` · `https://ai.google.dev/gemini-api/docs/deprecations` · `https://huggingface.co/google`
- **Meta AI** : `https://www.llama.com/docs/overview/` · `https://huggingface.co/meta-llama`
- **xAI** : `https://docs.x.ai/docs/models` · `https://huggingface.co/xai-org`
- **Alibaba Qwen** : `https://qwen.readthedocs.io/en/latest/` · `https://huggingface.co/Qwen`
- **Mistral AI** : `https://docs.mistral.ai/getting-started/models/models_overview/` · `https://huggingface.co/mistralai`
- **DeepSeek** : `https://api-docs.deepseek.com/quick_start/pricing` · `https://huggingface.co/deepseek-ai`
- **ElevenLabs** : `https://elevenlabs.io/docs/models`
- **Perplexity** : `https://docs.perplexity.ai/models/model-cards` · `https://huggingface.co/perplexity-ai`
- **Cohere** : `https://docs.cohere.com/docs/models` · `https://huggingface.co/CohereLabs`
- **Microsoft AI** : `https://azure.microsoft.com/en-us/products/phi` · `https://huggingface.co/microsoft`
- **NVIDIA** : `https://build.nvidia.com/explore/discover` · `https://huggingface.co/nvidia`
- **Moonshot Kimi** : `https://platform.moonshot.ai/docs/overview` · `https://huggingface.co/moonshotai`
- **Zhipu AI (GLM)** : `https://docs.z.ai/` · `https://huggingface.co/zai-org`
- **Black Forest Labs** : `https://docs.bfl.ai/` · `https://huggingface.co/black-forest-labs`
- **ByteDance Seed** : `https://seed.bytedance.com/en/special/seed_models` · `https://huggingface.co/ByteDance-Seed`
- **Amazon Nova** : `https://docs.aws.amazon.com/nova/latest/userguide/what-is-nova.html`
- **Tencent Hunyuan** : `https://hunyuan.tencent.com/` · `https://huggingface.co/tencent`
- **MiniMax** : `https://www.minimax.io/platform/document` · `https://huggingface.co/MiniMaxAI`
- **Baidu ERNIE** : `https://cloud.baidu.com/doc/WENXINWORKSHOP/index.html` · `https://huggingface.co/baidu`
- **IBM Granite** : `https://www.ibm.com/granite/docs/` · `https://huggingface.co/ibm-granite`
- **AI21 Labs** : `https://docs.ai21.com/docs/jamba-foundation-models` · `https://huggingface.co/ai21labs`
- **Midjourney / Runway / Stability / Kling / Suno / Luma / 01.AI** : pages officielles listées dans `src/data/labs.ts`.
- **Agents & IDE IA** : pages officielles et dépôts GitHub listés dans `src/data/agents/*.ts` (`Cursor`, `Claude Code`, `Antigravity`, `GitHub Copilot`, `Codex`, `Windsurf`, `Cline`, `Gemini CLI`, `OpenCode`, `Hermes Agent`, `OpenClaw`, `Devin`, `Lovable`, `v0`, `Roo Code`, `Kiro`, `Manus`, `Replit Agent`, `OpenHands`, `Trae`, `Kilo Code`, `Goose`, `Amp`, `JetBrains Junie`, `Mistral Vibe`, `Qwen Code`, `Aider`, `Bolt.new`, `Qoder`, `Zencoder`).
- **Recoupement tarifs & benchmarks** : Artificial Analysis (`artificialanalysis.ai`), OpenRouter (`openrouter.ai/models`), LMSYS Chatbot Arena.

---

## 7. Validation obligatoire avant fin de tâche

Exécuter systématiquement :

```bash
npm run validate && npm run build
```

`npm run validate` vérifie automatiquement :
- L'absence de doublons d'IDs sur les laboratoires, les modèles et les agents ;
- L'ordre décroissant de `popularity` dans `src/data/labs.ts` ;
- La validité des `category`, `lifecycle`, `releaseDate` (`YYYY-MM`), `country`/`countryFlag` et `officialUrl` (`https://...`) ;
- La présence obligatoire de `huggingFaceUrl`, `parametersDisplay` et `parametersB` sur **100 %** des modèles `openWeights: true` ;
- La présence obligatoire de `githubUrl` sur **100 %** des agents `openSource: true`, de 6 capacités valides, des 4 champs d'extensibilité (`MCP`, `Skills/Plugins`, `Hooks/Rules`, `Automations/Cron`), et la validité des liens croisés `featuredModelIds` (vers `MODELS`) et `peerIds` ;
- L'intégrité de tous les `peerIds` (exactement 2 IDs valides) et `successorId` ;
- Qu'aucun laboratoire dans `labs.ts` n'est vide.
