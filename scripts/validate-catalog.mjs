import { LABS } from '../src/data/labs.ts';
import { OPENAI_MODELS } from '../src/data/models/openai.ts';
import { ANTHROPIC_MODELS } from '../src/data/models/anthropic.ts';
import { GOOGLE_MODELS } from '../src/data/models/google.ts';
import { META_MODELS } from '../src/data/models/meta.ts';
import { XAI_MODELS } from '../src/data/models/xai.ts';
import { QWEN_MODELS } from '../src/data/models/qwen.ts';
import { MISTRAL_MODELS } from '../src/data/models/mistral.ts';
import { DEEPSEEK_MODELS } from '../src/data/models/deepseek.ts';
import { ELEVENLABS_MODELS } from '../src/data/models/elevenlabs.ts';
import { COHERE_MODELS } from '../src/data/models/cohere.ts';
import { PERPLEXITY_MODELS } from '../src/data/models/perplexity.ts';
import { ASIA_LABS_MODELS } from '../src/data/models/asia_labs.ts';
import { ENTERPRISE_LABS_MODELS } from '../src/data/models/enterprise_labs.ts';
import { CREATIVE_LABS_MODELS } from '../src/data/models/creative_labs.ts';
import { ULTRALYTICS_MODELS } from '../src/data/models/ultralytics.ts';
import { IDE_AND_EXTENSION_AGENTS } from '../src/data/agents/ide_and_extensions.ts';
import { CLI_AGENTS } from '../src/data/agents/cli_agents.ts';
import { AUTONOMOUS_AND_BUILDER_AGENTS } from '../src/data/agents/autonomous_and_builders.ts';
import { GLOSSARY_TERMS } from '../src/data/glossary.ts';

const VALID_CATEGORIES = new Set([
  'LLM',
  'Raisonnement',
  'Omnicanal',
  'CV',
  'Image Génération',
  'Text-to-Speech',
  'Code',
  'RAG',
  'Audio',
  'Vidéo',
  'Edge',
]);

const VALID_AGENT_CATEGORIES = new Set([
  'IDE IA',
  'Agent CLI',
  'Extension IDE',
  'Agent autonome',
  'App Builder',
]);

const VALID_CAPABILITY_KEYS = new Set([
  'webBrowsing',
  'pcControl',
  'screenVideoAnalysis',
  'terminalExecution',
  'multiAgent',
  'backgroundCloud',
]);

const VALID_CAPABILITY_SUPPORT = new Set(['native', 'partial', 'none']);
const VALID_MODEL_FREEDOMS = new Set(['Multi-modèles', 'Éditeur dédié', 'BYOK / Agnostique']);

const VALID_LIFECYCLES = new Set(['sota', 'legacy', 'deprecated']);
const DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

const ALL_MODELS = [
  ...OPENAI_MODELS,
  ...ANTHROPIC_MODELS,
  ...GOOGLE_MODELS,
  ...META_MODELS,
  ...XAI_MODELS,
  ...QWEN_MODELS,
  ...MISTRAL_MODELS,
  ...DEEPSEEK_MODELS,
  ...ELEVENLABS_MODELS,
  ...COHERE_MODELS,
  ...PERPLEXITY_MODELS,
  ...ASIA_LABS_MODELS,
  ...ENTERPRISE_LABS_MODELS,
  ...CREATIVE_LABS_MODELS,
  ...ULTRALYTICS_MODELS,
];

const errors = [];
const warnings = [];

// 1. Vérification des laboratoires
const labIds = new Set();
for (let i = 0; i < LABS.length; i++) {
  const lab = LABS[i];
  if (labIds.has(lab.id)) {
    errors.push(`Laboratoire dupliqué : ${lab.id}`);
  }
  labIds.add(lab.id);

  if (i > 0 && LABS[i - 1].popularity < lab.popularity) {
    warnings.push(
      `Ordre de popularité non décroissant dans labs.ts : ${LABS[i - 1].id} (${LABS[i - 1].popularity}) avant ${lab.id} (${lab.popularity})`,
    );
  }
  if (!lab.modelsDocUrl?.startsWith('https://')) {
    errors.push(`URL docs officielle invalide pour le labo ${lab.id}`);
  }
  if (!lab.country || !lab.countryFlag) {
    errors.push(`Pays ou drapeau manquant pour le labo ${lab.id}`);
  }
}

// 2. Indexation et détection des doublons de modèles
const modelsById = new Map();
const perLabCount = {};
const stats = {
  labs: LABS.length,
  models: ALL_MODELS.length,
  sota: 0,
  legacy: 0,
  deprecated: 0,
  openWeights: 0,
};

for (const m of ALL_MODELS) {
  if (modelsById.has(m.id)) {
    errors.push(`Modèle dupliqué : ${m.id}`);
  }
  modelsById.set(m.id, m);
  perLabCount[m.labId] = (perLabCount[m.labId] || 0) + 1;

  if (!labIds.has(m.labId)) {
    errors.push(`Modèle ${m.id} référence un laboratoire inconnu : ${m.labId}`);
  }
  if (!VALID_CATEGORIES.has(m.category)) {
    errors.push(`Catégorie invalide pour ${m.id} : ${m.category}`);
  }
  if (!VALID_LIFECYCLES.has(m.lifecycle)) {
    errors.push(`Lifecycle invalide pour ${m.id} : ${m.lifecycle}`);
  } else {
    stats[m.lifecycle]++;
  }
  if (!DATE_REGEX.test(m.releaseDate)) {
    errors.push(`Format releaseDate invalide pour ${m.id} (${m.releaseDate}, attendu YYYY-MM)`);
  }
  if (!m.officialUrl?.startsWith('https://')) {
    errors.push(`officialUrl manquant ou invalide pour ${m.id}`);
  }
  if (m.openWeights) {
    stats.openWeights++;
    if (!m.huggingFaceUrl?.startsWith('https://huggingface.co/')) {
      errors.push(`huggingFaceUrl manquant ou invalide pour le modèle open weights ${m.id}`);
    } else {
      const hfParts = new URL(m.huggingFaceUrl).pathname.split('/').filter(Boolean);
      if (hfParts.length < 2) {
        errors.push(
          `huggingFaceUrl doit pointer vers le dépôt du modèle (<org>/<repo>), pas l'organisation : ${m.id} (${m.huggingFaceUrl})`,
        );
      }
    }
    if (!m.parametersDisplay || typeof m.parametersB !== 'number' || m.parametersB <= 0) {
      errors.push(`parametersDisplay ou parametersB manquant/invalide pour le modèle open weights ${m.id}`);
    }
  }
  if (m.lifecycle !== 'sota' && m.badge === 'Référence') {
    warnings.push(`Le modèle non-SOTA ${m.id} porte encore le badge 'Référence'`);
  }
}

// 3. Vérification des liens croisés (peerIds, successorId) et labos vides
for (const m of ALL_MODELS) {
  if (!Array.isArray(m.peerIds) || m.peerIds.length !== 2) {
    errors.push(`peerIds doit contenir exactement 2 IDs pour ${m.id}`);
  } else {
    for (const peerId of m.peerIds) {
      if (!modelsById.has(peerId)) {
        errors.push(`peerId introuvable pour ${m.id} -> ${peerId}`);
      }
      if (peerId === m.id) {
        errors.push(`peerId auto-référent sur ${m.id}`);
      }
    }
  }
  if (m.successorId) {
    if (!modelsById.has(m.successorId)) {
      errors.push(`successorId introuvable pour ${m.id} -> ${m.successorId}`);
    }
    if (m.successorId === m.id) {
      errors.push(`successorId auto-référent sur ${m.id}`);
    }
  }
}

for (const lab of LABS) {
  if (!perLabCount[lab.id]) {
    errors.push(`Laboratoire sans aucun modèle : ${lab.id}`);
  }
}

// 4. Vérification du catalogue Agents & IDE IA
const ALL_AGENTS = [
  ...IDE_AND_EXTENSION_AGENTS,
  ...CLI_AGENTS,
  ...AUTONOMOUS_AND_BUILDER_AGENTS,
];

const agentsById = new Map();
stats.agents = ALL_AGENTS.length;
stats.openSourceAgents = 0;
stats.localAgents = 0;

for (const a of ALL_AGENTS) {
  if (agentsById.has(a.id)) {
    errors.push(`Agent dupliqué : ${a.id}`);
  }
  agentsById.set(a.id, a);

  if (!VALID_AGENT_CATEGORIES.has(a.category)) {
    errors.push(`Catégorie agent invalide pour ${a.id} : ${a.category}`);
  }
  if (!VALID_MODEL_FREEDOMS.has(a.modelFreedom)) {
    errors.push(`modelFreedom invalide pour ${a.id} : ${a.modelFreedom}`);
  }
  if (!a.country || !a.countryFlag) {
    errors.push(`Pays ou drapeau manquant pour l'agent ${a.id}`);
  }
  if (!a.officialUrl?.startsWith('https://')) {
    errors.push(`officialUrl manquant ou invalide pour l'agent ${a.id}`);
  }
  if (a.sovereignty?.openSource) {
    stats.openSourceAgents++;
    if (!a.githubUrl?.startsWith('https://github.com/')) {
      errors.push(`githubUrl manquant ou invalide pour l'agent open source ${a.id}`);
    }
  }
  if (a.sovereignty?.localModels) {
    stats.localAgents++;
  }
  if (!Array.isArray(a.featuredModelIds) || a.featuredModelIds.length === 0) {
    errors.push(`featuredModelIds vide pour l'agent ${a.id}`);
  } else {
    for (const modelId of a.featuredModelIds) {
      if (!modelsById.has(modelId)) {
        errors.push(`featuredModelId introuvable pour l'agent ${a.id} -> ${modelId}`);
      }
    }
  }
  if (!Array.isArray(a.capabilities) || a.capabilities.length !== 6) {
    errors.push(`capabilities doit contenir exactement 6 entrées pour l'agent ${a.id}`);
  } else {
    const seenKeys = new Set();
    for (const cap of a.capabilities) {
      if (!VALID_CAPABILITY_KEYS.has(cap.key)) {
        errors.push(`Clé de capacité invalide pour ${a.id} : ${cap.key}`);
      }
      if (seenKeys.has(cap.key)) {
        errors.push(`Clé de capacité dupliquée pour ${a.id} : ${cap.key}`);
      }
      seenKeys.add(cap.key);
      if (!VALID_CAPABILITY_SUPPORT.has(cap.support)) {
        errors.push(`Support de capacité invalide pour ${a.id}.${cap.key} : ${cap.support}`);
      }
    }
  }
  for (const extKey of ['mcp', 'skillsPlugins', 'hooksRules', 'automationsCron']) {
    if (!VALID_CAPABILITY_SUPPORT.has(a.extensibility?.[extKey])) {
      errors.push(`Extensibilité invalide pour ${a.id}.${extKey}`);
    }
  }
}

for (const a of ALL_AGENTS) {
  if (!Array.isArray(a.peerIds) || a.peerIds.length !== 2) {
    errors.push(`peerIds doit contenir exactement 2 IDs pour l'agent ${a.id}`);
  } else {
    for (const peerId of a.peerIds) {
      if (!agentsById.has(peerId)) {
        errors.push(`peerId introuvable pour l'agent ${a.id} -> ${peerId}`);
      }
      if (peerId === a.id) {
        errors.push(`peerId auto-référent sur l'agent ${a.id}`);
      }
    }
  }
}

// 5. Vérification du glossaire
const glossaryIds = new Set();
stats.glossaryTerms = GLOSSARY_TERMS.length;
for (let i = 0; i < GLOSSARY_TERMS.length; i++) {
  const g = GLOSSARY_TERMS[i];
  if (glossaryIds.has(g.id)) {
    errors.push(`Terme de glossaire dupliqué : ${g.id}`);
  }
  glossaryIds.add(g.id);
  if (!g.term?.trim() || !g.definition?.trim()) {
    errors.push(`Terme ou définition vide dans le glossaire : ${g.id}`);
  }
  if (i > 0 && GLOSSARY_TERMS[i - 1].term.localeCompare(g.term, 'fr', { sensitivity: 'base' }) > 0) {
    errors.push(`Ordre alphabétique non respecté dans le glossaire : ${GLOSSARY_TERMS[i - 1].term} avant ${g.term}`);
  }
}

console.log('=== Validation Index IA ===');
console.log(JSON.stringify(stats, null, 2));

if (warnings.length > 0) {
  console.warn('\nAvertissements :');
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error('\nErreurs bloquantes :');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('\nOK : Intégrité du catalogue validée (0 erreur).');
