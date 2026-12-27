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

const VALID_CATEGORIES = new Set([
  'LLM',
  'Raisonnement',
  'Omnicanal',
  'CV',
  'Text-to-Speech',
  'Code',
  'RAG',
  'Audio',
  'Vidéo',
  'Edge',
]);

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
