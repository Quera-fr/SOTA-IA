# Index IA — Galerie Cinétique

Application web comparative des laboratoires et modèles d'intelligence artificielle du marché, construite selon le système de design architectural suisse 1px défini dans [index_ia_design_system.md](./index_ia_design_system.md).

> **Tâche planifiée / mise à jour automatique du catalogue :**
> Consultez le guide opérationnel dédié **[docs/MAINTENANCE_TACHE_PLANIFIEE.md](./docs/MAINTENANCE_TACHE_PLANIFIEE.md)** avant toute mise à jour de tarifs, benchmarks, statuts (`sota` / `legacy` / `deprecated`) ou ajout de nouveaux modèles / laboratoires.

---

## Fonctionnalités

- **01 / Galerie cinétique (`/`)** : bulles flottantes proportionnelles à la popularité des laboratoires, figeage au survol, sélecteur de densité **10 / 15 / 20 / 30 entreprises** (`10` par défaut), filtre dynamique par **Catégorie** (`LLM`, `Raisonnement`, `Omnicanal`, `Vision (CV)`, `Code`, `RAG`, `Audio`, `Text-to-Speech`, `Vidéo`, `Edge`) et accès **Index Complet**.
- **02 / Catalogue laboratoire (`/lab/:labId`)** : onglets par catégorie, filtres cycle de vie (`Tous`, `SOTA`, `Hors SOTA / Retirés`), tri par colonne (y compris `Paramètres` pour les modèles open source), liens directs Hugging Face / documentation officielle, et sélecteur rapide incluant `Index complet` en tête de liste.
- **03 / Fiche modèle (`/model/:modelId`)** : identifiant API copiable, grille technique (paramètres open source, tarifs API entrée/sortie, fenêtre de contexte, latence/débit), benchmarks comparés aux pairs, cas d'usage, abonnements, bandeau d'archive et lien vers le successeur recommandé si le modèle est hors SOTA ou hors service.
- **04 / Index complet (`/index`)** : recherche plein texte, filtres combinables (Laboratoire, Catégorie, État, Open Weights), tri multi-colonnes (dont `Paramètres`), sélection jusqu'à 3 modèles pour comparaison.
- **05 / Comparateur technique (`/compare`)** : comparaison côte à côte (2 ou 3 modèles), barres de benchmarks avec meilleur score mis en évidence, paramètres open source et simulateur de coût mensuel API.
- **Thème clair / sombre** : mode clair albâtre (`#F7FAFC`) par défaut avec bascule en mode sombre (`#101416`).

---

## Commandes

```bash
npm install        # Installer les dépendances
npm run dev        # Lancer le serveur de développement Vite
npm run validate   # Vérifier l'intégrité du catalogue (doublons, liens, paramètres, références)
npm run build      # Compilation TypeScript + build de production
```

## Clés API optionnelles côté serveur (Heroku) pour « Tester & Code »

Le tiroir **Tester & Code** (`03 / Fiche modèle`) fonctionne en **BYOK** (chaque visiteur peut saisir sa propre clé API en session navigateur) **et** prend en charge des clés par défaut côté serveur via `server.mjs` (`GET /api/providers`, `POST /api/test-model`, avec limite de 20 tests / 10 min par IP sur les clés serveur) :

```bash
# 1 seule clé OpenRouter ou Hugging Face couvre déjà une grande partie du catalogue :
heroku config:set OPENROUTER_API_KEY=sk-or-v1-... -a sota-ia
heroku config:set HF_TOKEN=hf_... -a sota-ia

# Clés fournisseurs natifs optionnelles :
# OPENAI_API_KEY, ANTHROPIC_API_KEY, GEMINI_API_KEY, MISTRAL_API_KEY,
# DEEPSEEK_API_KEY, XAI_API_KEY, PERPLEXITY_API_KEY, COHERE_API_KEY,
# DASHSCOPE_API_KEY, MOONSHOT_API_KEY, ZAI_API_KEY, NVIDIA_API_KEY
```

---

## Architecture du projet

```text
.
├── index.html                           # Polices Sora, Spline Sans Mono, Material Symbols & favicon
├── tailwind.config.js                   # Tokens officiels du design system 1px
├── scripts/
│   └── validate-catalog.mjs             # Script de validation d'intégrité du catalogue
├── docs/
│   └── MAINTENANCE_TACHE_PLANIFIEE.md   # Protocole complet pour la tâche planifiée de mise à jour
├── src/
│   ├── types.ts                         # Schéma TypeScript strict (Lab, AIModel, Route...)
│   ├── App.tsx                          # Routeur History API, état global & date de mise à jour
│   ├── components/
│   │   ├── LayoutShell.tsx              # Barre supérieure 12 colonnes 1px, rails verticaux, footer
│   │   ├── LabLogo.tsx                  # Vrais logos SVG des 30 marques + Hugging Face
│   │   └── ModelSourceLink.tsx          # Liens HF/Officiel, badges et styles gris hors SOTA/service
│   ├── data/
│   │   ├── labs.ts                      # 30 laboratoires triés par popularité décroissante
│   │   ├── models.ts                    # Agrégateur & helpers de requête sur tout le catalogue
│   │   └── models/                      # Catalogues modulaires par laboratoire ou groupe
│   │       ├── openai.ts
│   │       ├── anthropic.ts
│   │       ├── google.ts
│   │       ├── meta.ts
│   │       ├── xai.ts
│   │       ├── qwen.ts
│   │       ├── mistral.ts
│   │       ├── deepseek.ts
│   │       ├── elevenlabs.ts
│   │       ├── cohere.ts
│   │       ├── perplexity.ts
│   │       ├── asia_labs.ts             # ByteDance Seed, Moonshot, Zhipu, Tencent, MiniMax, Baidu, 01.AI
│   │       ├── enterprise_labs.ts       # Microsoft AI, NVIDIA, Amazon Nova, IBM Granite, AI21 Labs
│   │       └── creative_labs.ts         # Midjourney, Black Forest Labs, Runway, Stability, Kling, Suno, Luma
│   └── views/
│       ├── HomeBubblesView.tsx          # 01 / Galerie cinétique
│       ├── LabCatalogView.tsx           # 02 / Catalogue laboratoire
│       ├── ModelDetailView.tsx          # 03 / Fiche modèle
│       ├── FullIndexView.tsx            # 04 / Index complet
│       └── CompareView.tsx              # 05 / Comparateur technique
├── index_ia_design_system.md            # Spécification de référence du design system (ne pas supprimer)
├── accueil_bulles_ia/                   # Maquette Stitch de référence (ne pas modifier)
├── entreprise_mod_les_par_cat_gorie/    # Maquette Stitch de référence (ne pas modifier)
└── fiche_mod_le_d_tails_benchmarks/     # Maquette Stitch de référence (ne pas modifier)
```
