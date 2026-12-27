export type GlossaryTopic =
  | 'Modèles'
  | 'Benchmarks'
  | 'Agents & IDE'
  | 'Capacités'
  | 'Souveraineté'
  | 'Tarification & Métriques';

export interface GlossaryTerm {
  id: string;
  term: string;
  topic: GlossaryTopic;
  definition: string;
}

const RAW_GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'agent-autonome',
    term: 'Agent autonome',
    topic: 'Agents & IDE',
    definition:
      'Système d’intelligence artificielle capable de planifier et d’exécuter seul une suite complète d’actions pour atteindre un objectif complexe : rechercher sur le web, écrire du code, lancer des commandes, corriger ses propres erreurs et livrer un résultat exploitable sans supervision à chaque étape. Contrairement à un simple chatbot qui se contente de répondre par du texte, un agent autonome dispose d’outils (terminal, navigateur, fichiers, connecteurs externes) et d’une boucle de décision persistante. Sur Index IA, cette catégorie regroupe par exemple Hermes Agent, OpenClaw, Devin, Manus ou OpenHands.',
  },
  {
    id: 'agent-cli',
    term: 'Agent CLI',
    topic: 'Agents & IDE',
    definition:
      'Agent de développement conçu pour fonctionner directement dans un terminal en ligne de commande (Command-Line Interface), au plus près du système d’exploitation, de Git et des outils de build. Très appréciés des développeurs pour leur rapidité, leur légèreté et leur capacité à être scriptés dans des pipelines CI/CD, les agents CLI lisent et modifient les fichiers du dépôt, exécutent les tests et orchestrent des sous-agents sans imposer d’éditeur graphique particulier. Exemples majeurs : Claude Code, OpenAI Codex CLI, Gemini CLI, OpenCode, Goose, Mistral Vibe, Qwen Code et Aider.',
  },
  {
    id: 'ancienne-generation',
    term: 'Ancienne gén. (Legacy / Hors SOTA)',
    topic: 'Modèles',
    definition:
      'Statut attribué sur Index IA aux modèles qui restent accessibles en API ou téléchargeables sur Hugging Face, mais qui ont été remplacés par une génération plus récente et plus performante au sein du même laboratoire. Afin de préserver la mémoire historique du marché sans polluer la comparaison des références actuelles, ces modèles apparaissent volontairement en gris dans les tableaux et les fiches, accompagnés d’un lien direct vers leur successeur recommandé.',
  },
  {
    id: 'api-id',
    term: 'API & Identifiant API (API ID)',
    topic: 'Modèles',
    definition:
      'Une API (Application Programming Interface) est la passerelle logicielle qui permet à une application, un site web ou un agent d’interroger un modèle IA à distance de manière automatisée. L’identifiant API (API ID) désigne la chaîne exacte attendue dans le code lors de l’appel — par exemple « claude-sonnet-5-6 » ou le nom du dépôt Hugging Face pour un modèle open weights — afin de cibler une version précise et reproductible.',
  },
  {
    id: 'app-builder-ia',
    term: 'App Builder IA',
    topic: 'Agents & IDE',
    definition:
      'Plateforme tout-en-un qui transforme une description en langage naturel, une maquette ou un brief fonctionnel en une application web ou full-stack déployable, incluant l’interface, la base de données, l’authentification et l’hébergement. L’utilisateur itère visuellement en direct sur le rendu sans nécessairement manipuler un environnement de développement local. Cette famille inclut Lovable, v0 (Vercel), Bolt.new et Replit Agent.',
  },
  {
    id: 'audio-voix',
    term: 'Audio & Modèles vocaux',
    topic: 'Modèles',
    definition:
      'Famille de modèles spécialisés dans le traitement ou la génération de flux sonores : reconnaissance vocale (Speech-to-Text), dialogues vocaux temps réel à faible latence, création musicale ou effets sonores. Contrairement aux architectures en cascade qui transcrivent puis resynthétisent la voix, les modèles audio natifs captent directement les intonations, les pauses, les émotions et le rythme de la parole.',
  },
  {
    id: 'auto-compaction',
    term: 'Auto-compaction (Compaction de contexte)',
    topic: 'Agents & IDE',
    definition:
      'Mécanisme intégré aux agents modernes qui résume et compresse automatiquement l’historique d’une longue conversation lorsqu’elle approche de la limite de la fenêtre de contexte. L’auto-compaction préserve les décisions clés, l’état des fichiers modifiés et les objectifs en cours tout en libérant de la mémoire active, ce qui évite les coupures brutales et les pertes de cohérence sur les sessions longues.',
  },
  {
    id: 'automations-cron',
    term: 'Automations & Cron',
    topic: 'Capacités',
    definition:
      'Capacité d’un agent à exécuter des missions de façon récurrente selon un calendrier (tâches Cron : chaque matin, chaque lundi, toutes les heures) ou en réaction à un événement externe (nouvelle Pull Request, alerte de monitoring, réception d’un email). Ces automatisations transforment un assistant ponctuel en véritable collaborateur proactif qui assure une veille, une maintenance ou des rapports réguliers en arrière-plan.',
  },
  {
    id: 'benchmark',
    term: 'Benchmark',
    topic: 'Benchmarks',
    definition:
      'Épreuve standardisée composée de centaines ou de milliers de questions, problèmes de code ou exercices scientifiques permettant de comparer objectivement plusieurs modèles IA sur des critères identiques. Un benchmark fournit un repère chiffré précieux pour observer la progression d’un laboratoire dans le temps, même s’il doit toujours être complété par des tests sur vos cas d’usage réels pour éviter les biais d’entraînement ou de saturation.',
  },
  {
    id: 'byok',
    term: 'BYOK (Bring Your Own Key)',
    topic: 'Souveraineté',
    definition:
      'Sigle de « Bring Your Own Key » (« apportez votre propre clé »). Un agent compatible BYOK vous permet de renseigner directement vos clés API personnelles (OpenAI, Anthropic, Google, Mistral, DeepSeek, OpenRouter, AWS Bedrock, etc.) plutôt que de payer une marge supplémentaire sur l’abonnement de l’outil. Vous gardez le contrôle direct de votre facturation, de vos plafonds de dépenses et de vos contrats de confidentialité avec les fournisseurs de modèles.',
  },
  {
    id: 'cache-de-prompt',
    term: 'Cache de prompt (Prompt Caching)',
    topic: 'Tarification & Métriques',
    definition:
      'Optimisation technique proposée par la plupart des API modernes consistant à mémoriser temporairement côté serveur le préfixe répétitif d’une requête (instructions système, documentation volumineuse, base de code d’un projet). Tant que ce préfixe reste en cache, les requêtes suivantes coûtent généralement entre 50 % et 90 % moins cher sur les tokens d’entrée et répondent nettement plus vite.',
  },
  {
    id: 'code-categorie',
    term: 'Code (Modèles spécialisés)',
    topic: 'Modèles',
    definition:
      'Catégorie regroupant les modèles spécifiquement entraînés ou affinés pour l’ingénierie logicielle : complétion instantanée (FIM — Fill-In-the-Middle), génération multi-fichiers, refactoring, revue de code, rédaction de tests et résolution de tickets complexes. Ils sont souvent optimisés pour respecter des formats de diff stricts et utiliser des outils de terminal avec une grande fiabilité.',
  },
  {
    id: 'codebase-indexing',
    term: 'Codebase Indexing (Indexation du dépôt)',
    topic: 'Agents & IDE',
    definition:
      'Processus par lequel un IDE IA ou un agent analyse l’ensemble des fichiers d’un projet (arbre syntaxique, dépendances, embeddings vectoriels) pour construire une carte sémantique interrogeable en quelques millisecondes. Grâce à cette indexation, l’agent retrouve automatiquement les fonctions, types et conventions pertinents d’un grand dépôt sans devoir lui indiquer manuellement chaque fichier à lire.',
  },
  {
    id: 'controle-pc-os',
    term: 'Contrôle PC / OS (Computer Use)',
    topic: 'Capacités',
    definition:
      'Aptitude d’un agent à piloter l’ordinateur au-delà de l’éditeur de code. Index IA distingue deux niveaux : le niveau « Partiel » couvre le pilotage du terminal, des fichiers locaux et d’un navigateur web (comme Antigravity ou Claude Code), tandis que le niveau « Natif » désigne le Computer Use graphique complet, capable d’observer tout l’écran du système d’exploitation et de déplacer la souris ou saisir au clavier dans n’importe quelle application desktop tierce (OpenClaw, Manus, OpenHands ou environnements bureau complets).',
  },
  {
    id: 'cv-vision',
    term: 'CV (Computer Vision / Vision)',
    topic: 'Modèles',
    definition:
      'Domaine de l’intelligence artificielle dédié à l’analyse et à la compréhension d’images ou de flux vidéo : détection d’objets temps réel (YOLO26, YOLO11, RT-DETR, OWLv2), segmentation d’instance (SAM 2.1), classification et transfer learning industriel (TensorFlow EfficientNet, MobileNetV2, DINOv2, SigLIP 2), estimation de pose et reconnaissance optique de documents (OCR). À ne pas confondre avec la catégorie « Image Génération » dédiée à la création d’images.',
  },
  {
    id: 'debit-tokens-sec',
    term: 'Débit (Tokens / sec)',
    topic: 'Tarification & Métriques',
    definition:
      'Vitesse de génération d’un modèle, exprimée en nombre de tokens produits par seconde. Un débit élevé (supérieur à 80–100 tokens/sec) rend l’expérience quasi instantanée en lecture humaine et accélère fortement les boucles d’agents qui enchaînent des dizaines d’appels successifs pour éditer du code ou parcourir des fichiers.',
  },
  {
    id: 'deprecie-hors-service',
    term: 'Déprécié / Hors service (Deprecated)',
    topic: 'Modèles',
    definition:
      'Modèle dont le point d’accès API a été officiellement fermé par son éditeur ou qui est désormais archivé pour des raisons historiques. Sur Index IA, ces modèles ne sont jamais supprimés afin de documenter l’histoire complète des laboratoires, mais ils sont clairement identifiés en gris soutenu avec la pastille « Hors service ».',
  },
  {
    id: 'edge-ia-embarquee',
    term: 'Edge (IA embarquée / On-device)',
    topic: 'Modèles',
    definition:
      'Modèles compacts (généralement sous les 10 milliards de paramètres, souvent quantifiés en 4 ou 8 bits) conçus pour s’exécuter localement sur un smartphone, un ordinateur portable, un navigateur WebGPU ou un équipement industriel sans connexion internet. L’IA Edge garantit une latence quasi nulle, un coût d’inférence marginal nul et une confidentialité totale puisque aucune donnée ne quitte l’appareil.',
  },
  {
    id: 'etat-de-l-art-sota',
    term: 'État de l’art (SOTA)',
    topic: 'Modèles',
    definition:
      'Abréviation de « State of the Art ». Un modèle qualifié de SOTA représente le meilleur niveau de performance actuellement disponible sur le marché ou au sein de la gamme active d’un laboratoire pour une catégorie donnée. Sur Index IA, les modèles SOTA sont mis en avant sur fond clair avec le badge « Référence » pour le modèle phare de chaque laboratoire.',
  },
  {
    id: 'execution-cloud-arriere-plan',
    term: 'Exécution Cloud / Arrière-plan',
    topic: 'Capacités',
    definition:
      'Mode de fonctionnement dans lequel un agent exécute ses tâches de façon asynchrone — soit dans un environnement isolé dans le cloud (VM, conteneur Docker, sandbox distant), soit en tâche de fond locale — pendant que vous travaillez sur autre chose. Vous pouvez ainsi déléguer la correction de plusieurs bugs, la mise à jour de dépendances ou la rédaction d’une Pull Request et récupérer le travail terminé plus tard.',
  },
  {
    id: 'extension-ide',
    term: 'Extension IDE',
    topic: 'Agents & IDE',
    definition:
      'Module complémentaire qui s’installe directement dans votre éditeur de code habituel (VS Code, JetBrains, Xcode, Neovim) sans vous obliger à changer d’environnement de travail. Les extensions comme GitHub Copilot, Cline, Roo Code, Kilo Code ou JetBrains Junie s’appuient sur vos raccourcis, votre thème et vos plugins existants tout en ajoutant des capacités d’agent autonome.',
  },
  {
    id: 'fenetre-de-contexte',
    term: 'Fenêtre de contexte (Context Window)',
    topic: 'Tarification & Métriques',
    definition:
      'Capacité de mémoire de travail maximale d’un modèle sur une seule requête, mesurée en tokens (par exemple 128K, 200K, 1M ou 2M tokens). Elle englobe à la fois l’historique de la conversation, les fichiers fournis, les instructions système et la réponse générée. À titre d’ordre de grandeur, 1 million de tokens correspond environ à 700 000 mots ou plusieurs dizaines de milliers de lignes de code.',
  },
  {
    id: 'frontiere-sota',
    term: 'Frontière SOTA (Courbe d’évolution)',
    topic: 'Benchmarks',
    definition:
      'Ligne tracée sur le graphique d’évolution de chaque laboratoire reliant les records successifs atteints au fil du temps sur un benchmark donné. Elle permet de visualiser d’un seul coup d’œil le rythme d’innovation réel d’une entreprise, les sauts générationnels majeurs et le positionnement de chaque modèle par rapport à son meilleur niveau historique.',
  },
  {
    id: 'gpqa-diamond',
    term: 'GPQA Diamond',
    topic: 'Benchmarks',
    definition:
      'Sous-ensemble le plus exigeant du benchmark GPQA (Graduate-Level Google-Proof Q&A), composé de 198 questions de physique, chimie et biologie rédigées par des docteurs dans leur discipline. Conçu pour résister aux simples recherches web, GPQA Diamond est aujourd’hui l’un des indicateurs les plus fiables pour mesurer la profondeur du raisonnement scientifique des modèles frontière.',
  },
  {
    id: 'hooks-et-rules',
    term: 'Hooks & Rules (Règles d’agent)',
    topic: 'Capacités',
    definition:
      'Mécanismes permettant d’encadrer finement le comportement d’un agent au sein d’une équipe ou d’un projet. Les Rules sont des fichiers d’instructions permanentes (comme AGENTS.md, CLAUDE.md ou .cursorrules) qui dictent les conventions de code, le style et les garde-fous métier ; les Hooks sont des scripts déclenchés automatiquement à des moments clés (avant une commande, après une édition de fichier) pour formater, vérifier ou bloquer une action risquée.',
  },
  {
    id: 'hugging-face',
    term: 'Hugging Face',
    topic: 'Souveraineté',
    definition:
      'Plateforme collaborative mondiale de référence pour l’IA open source, souvent décrite comme le « GitHub du machine learning ». Elle héberge les poids téléchargeables des modèles open weights, leurs licences, leurs fiches techniques (Model Cards) ainsi que des jeux de données et des démos. Sur Index IA, chaque modèle open weights possède un lien direct vers son dépôt officiel Hugging Face.',
  },
  {
    id: 'humaneval',
    term: 'HumanEval',
    topic: 'Benchmarks',
    definition:
      'Benchmark de programmation introduit par OpenAI qui évalue la capacité d’un modèle à générer des fonctions Python exactes à partir d’une spécification et à passer automatiquement une batterie de tests unitaires cachés. Bien que les meilleurs modèles dépassent désormais 90–95 % sur cette épreuve, HumanEval reste un repère historique utile pour comparer les générations entre elles.',
  },
  {
    id: 'ide-ia',
    term: 'IDE IA (AI-Native IDE)',
    topic: 'Agents & IDE',
    definition:
      'Environnement de développement intégré (Integrated Development Environment) entièrement conçu ou refondu autour de l’IA agentique : édition multi-fichiers, terminal piloté, navigateur intégré, revues de diff et orchestration d’agents natifs. Contrairement à une simple extension, un IDE IA (Cursor, Antigravity, Windsurf, Kiro, Trae, Qoder) contrôle toute l’interface et l’expérience utilisateur de bout en bout.',
  },
  {
    id: 'image-generation',
    term: 'Image Génération',
    topic: 'Modèles',
    definition:
      'Catégorie regroupant les modèles génératifs capables de créer ou d’éditer des images photoréalistes, illustrations ou compositions typographiques à partir d’un prompt texte ou d’images de référence, généralement via des architectures de diffusion ou Rectified Flow (Midjourney, FLUX.2, Stable Diffusion 3.5, Imagen 4, DALL·E 3, Luma Photon). Distincte de la catégorie « Vision (CV) » dédiée à la détection, la segmentation et l’analyse visuelle.',
  },
  {
    id: 'indice-de-popularite',
    term: 'Indice de popularité',
    topic: 'Tarification & Métriques',
    definition:
      'Indicateur synthétique sur 100 utilisé par Index IA pour dimensionner les bulles sur la page d’accueil et classer par défaut les laboratoires et les agents. Il reflète l’adoption globale sur le marché, la notoriété auprès des développeurs et des entreprises, l’activité de l’écosystème (API, téléchargements open source, communauté) et le poids actuel de chaque acteur.',
  },
  {
    id: 'latence-ttft',
    term: 'Latence (TTFT)',
    topic: 'Tarification & Métriques',
    definition:
      'Temps de réponse initial d’un modèle, généralement mesuré par le TTFT (Time To First Token), c’est-à-dire le délai en secondes entre l’envoi de votre prompt et l’affichage du premier morceau de réponse. Une faible latence est décisive pour les interfaces conversationnelles, la voix temps réel et l’autocomplétion dans les IDE, tandis que les modèles de raisonnement profond acceptent volontairement une latence plus élevée pour réfléchir avant de répondre.',
  },
  {
    id: 'llm',
    term: 'LLM (Large Language Model)',
    topic: 'Modèles',
    definition:
      'Grand modèle de langage fondé sur l’architecture Transformer et entraîné sur des milliards de textes et de lignes de code afin de prédire, comprendre et structurer le langage humain et informatique. Les LLM forment le socle de la majorité des assistants conversationnels, moteurs d’analyse documentaire et agents logiciels actuels.',
  },
  {
    id: 'local-ollama-vllm',
    term: 'Local (100 % Local / Ollama / vLLM)',
    topic: 'Souveraineté',
    definition:
      'Désigne le lieu physique d’exécution des calculs : un outil compatible « Local » peut fonctionner directement sur votre ordinateur ou votre serveur privé grâce à des moteurs comme Ollama, LM Studio, llama.cpp, MLX ou vLLM, sans qu’aucune donnée ne transite par un cloud tiers. Attention à ne pas confondre « Local » et « Open Source » : Open Source concerne la licence et l’accès au code ou aux poids, tandis que Local concerne la capacité à tourner hors ligne sur votre propre matériel. Un agent open source peut très bien dépendre d’une API cloud, et inversement un outil propriétaire peut autoriser des modèles locaux.',
  },
  {
    id: 'mcp',
    term: 'MCP (Model Context Protocol)',
    topic: 'Capacités',
    definition:
      'Protocole standard ouvert (initié par Anthropic puis adopté par tout l’écosystème : OpenAI, Google, Cursor, Claude Code, Antigravity, VS Code…) qui sert de « prise USB-C universelle » pour les agents IA. Grâce à un serveur MCP, un agent peut se connecter proprement et de manière sécurisée à des sources de données et outils externes : navigateur Chrome, bases SQL, Notion, Figma, GitHub, Google Drive, Slack ou API métiers internes.',
  },
  {
    id: 'memoire-persistante',
    term: 'Mémoire persistante',
    topic: 'Agents & IDE',
    definition:
      'Faculté d’un agent à conserver durablement, d’une session à l’autre, les informations importantes concernant votre projet, vos préférences techniques, vos décisions d’architecture ou vos procédures métier. Elle évite de répéter le même contexte à chaque nouvelle conversation et permet à l’agent de gagner en pertinence au fil du temps.',
  },
  {
    id: 'mmlu-pro',
    term: 'MMLU-Pro',
    topic: 'Benchmarks',
    definition:
      'Version renforcée et plus exigeante du célèbre benchmark MMLU (Massive Multitask Language Understanding). Elle soumet aux modèles plus de 12 000 questions de niveau universitaire couvrant 14 disciplines (mathématiques, physique, droit, économie, médecine, ingénierie, informatique) avec 10 choix de réponse au lieu de 4, limitant fortement les bonnes réponses obtenues par hasard.',
  },
  {
    id: 'mmmu',
    term: 'MMMU',
    topic: 'Benchmarks',
    definition:
      'Sigle de « Massive Multi-discipline Multimodal Understanding ». Ce benchmark évalue la capacité d’un modèle à raisonner conjointement sur du texte et des contenus visuels complexes de niveau universitaire : graphiques scientifiques, schémas électriques, partitions musicales, radiographies, tableaux financiers ou figures géométriques.',
  },
  {
    id: 'moe-parametres-actifs',
    term: 'MoE (Mixture of Experts / Paramètres actifs)',
    topic: 'Modèles',
    definition:
      'Architecture de réseau de neurones composée de nombreux sous-modèles spécialisés (« experts ») dont seule une petite fraction est activée pour traiter chaque token. Par exemple, un modèle affiché en « 671B (37B act.) » possède 671 milliards de paramètres au total pour sa connaissance générale, mais n’en mobilise que 37 milliards à chaque calcul, offrant la qualité d’un très grand modèle avec la vitesse et le coût d’un modèle beaucoup plus léger.',
  },
  {
    id: 'multi-agents-subagents',
    term: 'Multi-agents & Subagents (Swarm)',
    topic: 'Capacités',
    definition:
      'Architecture dans laquelle un agent coordinateur découpe un projet complexe en sous-tâches indépendantes confiées en parallèle à plusieurs agents spécialisés (recherche documentaire, édition backend, tests navigateur, revue de sécurité). Ce parallélisme réduit considérablement le temps de réalisation et évite de saturer une seule fenêtre de contexte.',
  },
  {
    id: 'multi-modeles-vs-editeur-dedie',
    term: 'Multi-modèles vs Éditeur dédié',
    topic: 'Agents & IDE',
    definition:
      'Indique votre degré de liberté dans le choix du cerveau qui alimente un agent. Un outil « Multi-modèles » (Cursor, Antigravity, GitHub Copilot) ou « BYOK / Agnostique » (Cline, OpenCode, Hermes Agent) vous laisse combiner librement Gemini, Claude, GPT, DeepSeek ou Qwen selon chaque tâche, alors qu’un outil « Éditeur dédié » (Claude Code, Codex, Gemini CLI) est optimisé spécifiquement pour la famille de modèles de son propre laboratoire.',
  },
  {
    id: 'navigation-web',
    term: 'Navigation web (Browser-in-the-loop)',
    topic: 'Capacités',
    definition:
      'Capacité d’un agent à piloter un véritable navigateur web (Chrome, Chromium, Playwright) : ouvrir des pages, cliquer sur des boutons, remplir des formulaires, lire les erreurs de console, inspecter le réseau et vérifier visuellement l’interface d’une application qu’il vient de coder. Cette boucle de vérification en direct réduit drastiquement les bugs visuels et fonctionnels.',
  },
  {
    id: 'omnicanal-multimodal',
    term: 'Omnicanal (Multimodal natif)',
    topic: 'Modèles',
    definition:
      'Modèle unifié capable de comprendre et de combiner nativement plusieurs modalités — texte, images, documents PDF, audio et vidéo — au sein d’une même architecture et d’une même conversation, sans avoir besoin d’enchaîner des modules séparés. C’est la catégorie phare des grands modèles généralistes modernes (GPT, Gemini, Claude, Qwen Omni).',
  },
  {
    id: 'open-source-vs-open-weights',
    term: 'Open Source vs Open Weights',
    topic: 'Souveraineté',
    definition:
      'Deux notions juridiques et techniques proches mais distinctes, toutes deux différentes de « Local ». Un agent « Open Source » publie l’intégralité de son code source sur GitHub sous licence ouverte (MIT, Apache 2.0…), permettant de l’auditer, le modifier et l’auto-héberger librement. Un modèle « Open Weights » rend ses poids téléchargeables (sur Hugging Face) pour être déployé chez soi ou sur un cloud souverain, même lorsque les jeux de données et scripts d’entraînement restent privés. Un outil peut être Open Source tout en consommant une API cloud, et un modèle Open Weights très volumineux peut exiger un serveur dédié plutôt qu’un simple PC portable.',
  },
  {
    id: 'parametres-b-t',
    term: 'Paramètres (B / T)',
    topic: 'Modèles',
    definition:
      'Nombre de poids numériques internes appris par un modèle lors de son entraînement, exprimé en milliards (B, Billions) ou en milliers de milliards (T, Trillions). Plus un modèle comporte de paramètres, plus sa capacité de mémorisation et de raisonnement est généralement élevée, mais plus il demande de mémoire graphique (VRAM) pour être exécuté localement : un modèle < 10B tourne sur un ordinateur portable, tandis qu’un modèle > 70B nécessite un poste workstation ou des serveurs GPU.',
  },
  {
    id: 'proprietaire',
    term: 'Propriétaire (Modèle ou outil fermé)',
    topic: 'Souveraineté',
    definition:
      'Modèle ou logiciel dont les poids et/ou le code source restent la propriété exclusive de son éditeur et ne peuvent pas être téléchargés ni inspectés librement. L’accès s’effectue via un abonnement ou une API hébergée, en échange d’une simplicité d’utilisation immédiate, d’une infrastructure gérée et souvent des performances de pointe du moment.',
  },
  {
    id: 'rag',
    term: 'RAG (Retrieval-Augmented Generation)',
    topic: 'Modèles',
    definition:
      'Architecture combinant un modèle de langage avec un moteur de recherche interne ou web : avant de rédiger sa réponse, le système va chercher les passages les plus pertinents dans vos documents (PDF, base de connaissances, CRM, pages web) puis les injecte dans le contexte du modèle. Le RAG limite les hallucinations, permet de citer les sources exactes et évite de réentraîner le modèle dès que vos données changent.',
  },
  {
    id: 'raisonnement',
    term: 'Raisonnement (Reasoning Models)',
    topic: 'Modèles',
    definition:
      'Catégorie de modèles entraînés par apprentissage par renforcement à consacrer du temps de calcul supplémentaire au moment de la réponse (test-time compute) pour décomposer un problème, explorer des hypothèses et vérifier leur propre démarche étape par étape avant de répondre. Ils excellent en mathématiques, algorithmique, débogage complexe et planification stratégique.',
  },
  {
    id: 'sandbox',
    term: 'Sandbox (Bac à sable)',
    topic: 'Souveraineté',
    definition:
      'Environnement d’exécution cloisonné dans lequel un agent lance ses commandes shell, ses scripts ou ses builds afin de protéger la machine hôte. Une sandbox restreint par défaut l’accès au réseau ou aux dossiers situés hors du projet et demande une autorisation explicite de l’utilisateur avant toute opération sensible.',
  },
  {
    id: 'skills-et-plugins',
    term: 'Skills & Plugins',
    topic: 'Capacités',
    definition:
      'Extensions modulaires qui enrichissent un agent avec des savoir-faire réutilisables. Un Skill encapsule une méthode de travail, des bonnes pratiques et des scripts prêts à l’emploi (audit d’accessibilité, déploiement cloud, génération de slides) chargés à la demande ; un Plugin regroupe en un seul paquet des skills, des règles, des sous-agents et des connecteurs MCP partageables en équipe.',
  },
  {
    id: 'souverainete-ia',
    term: 'Souveraineté (Données & IA)',
    topic: 'Souveraineté',
    definition:
      'Ensemble des garanties permettant à une organisation ou un indépendant de maîtriser ses données, sa conformité (RGPD, secret des affaires) et sa dépendance technologique vis-à-vis des fournisseurs d’IA. Sur Index IA, la souveraineté est évaluée à travers cinq critères concrets : pays d’origine de l’éditeur, caractère Open Source / Open Weights, compatibilité BYOK, exécution 100 % locale et politique Zero Data Retention (ZDR).',
  },
  {
    id: 'tarif-api',
    term: 'Tarif API ($ / 1M tokens)',
    topic: 'Tarification & Métriques',
    definition:
      'Unité de facturation standard des modèles IA accessibles par API, exprimée en dollars américains par million de tokens. On distingue systématiquement le tarif d’entrée (Input, le texte envoyé au modèle) et le tarif de sortie (Output, le texte généré par le modèle, généralement 3 à 5 fois plus cher car plus coûteux en calcul). Sur Index IA, les tableaux affichent le format condensé « Input / Output ».',
  },
  {
    id: 'text-to-speech-tts',
    term: 'Text-to-Speech (TTS)',
    topic: 'Modèles',
    definition:
      'Technologie de synthèse vocale qui convertit un texte écrit en une voix parlée réaliste, avec contrôle de la langue, de l’accent, du rythme et de l’intonation. Utilisée pour les assistants vocaux, le doublage multilingue, l’accessibilité ou les contenus audio, elle est notamment représentée sur Index IA par ElevenLabs et les modèles vocaux d’OpenAI ou MiniMax.',
  },
  {
    id: 'token',
    term: 'Token',
    topic: 'Tarification & Métriques',
    definition:
      'Unité de base dans laquelle un modèle IA découpe le texte avant de le traiter : un token peut correspondre à un mot court, une syllabe, une ponctuation ou un fragment de code. En français, on compte en moyenne environ 1,3 à 1,5 token par mot (soit approximativement 700 mots pour 1 000 tokens). Les fenêtres de contexte, les débits et les tarifs API sont tous exprimés en tokens.',
  },
  {
    id: 'video-generation-analyse',
    term: 'Vidéo (Génération & Analyse)',
    topic: 'Modèles',
    definition:
      'Regroupe d’une part les modèles génératifs capables de créer des séquences vidéo réalistes ou stylisées avec audio synchronisé à partir de texte ou d’images (Sora, Veo, Kling, Runway, Luma), et d’autre part la capacité des agents et modèles multimodaux à analyser une vidéo existante ou une capture d’écran animée image par image pour en comprendre le contenu ou détecter un bug d’interface.',
  },
  {
    id: 'zero-data-retention-zdr',
    term: 'Zero Data Retention (ZDR)',
    topic: 'Souveraineté',
    definition:
      'Engagement technique et contractuel selon lequel un fournisseur d’IA ou d’agent ne conserve aucune trace des prompts, du code source ni des réponses générées une fois la requête traitée, et garantit qu’aucune donnée client n’est utilisée pour entraîner ses futurs modèles. C’est un critère clé pour les entreprises soumises à des exigences strictes de confidentialité ou de conformité réglementaire.',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [...RAW_GLOSSARY_TERMS].sort((a, b) =>
  a.term.localeCompare(b.term, 'fr', { sensitivity: 'base' }),
);

export function getGlossaryInitial(term: string): string {
  const normalized = term
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
  const first = normalized.charAt(0);
  return /[A-Z]/.test(first) ? first : '#';
}
