import type { AIModel, ModelCategory } from '../types';
import { OPENAI_MODELS } from './models/openai';
import { ANTHROPIC_MODELS } from './models/anthropic';
import { GOOGLE_MODELS } from './models/google';
import { META_MODELS } from './models/meta';
import { XAI_MODELS } from './models/xai';
import { QWEN_MODELS } from './models/qwen';
import { MISTRAL_MODELS } from './models/mistral';
import { DEEPSEEK_MODELS } from './models/deepseek';
import { ELEVENLABS_MODELS } from './models/elevenlabs';
import { COHERE_MODELS } from './models/cohere';
import { PERPLEXITY_MODELS } from './models/perplexity';
import { ASIA_LABS_MODELS } from './models/asia_labs';
import { ENTERPRISE_LABS_MODELS } from './models/enterprise_labs';
import { CREATIVE_LABS_MODELS } from './models/creative_labs';
import { ULTRALYTICS_MODELS } from './models/ultralytics';

export const CATEGORY_LABELS: Record<ModelCategory, string> = {
  LLM: 'LLM',
  Raisonnement: 'Raisonnement',
  Omnicanal: 'Omnicanal',
  CV: 'Vision (CV)',
  'Image Génération': 'Image Génération',
  'Text-to-Speech': 'Text-to-Speech',
  Code: 'Code',
  RAG: 'RAG',
  Audio: 'Audio',
  Vidéo: 'Vidéo',
  Edge: 'Edge',
};

export const MODELS: AIModel[] = [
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

export const MODELS_BY_ID: Record<string, AIModel> = Object.fromEntries(
  MODELS.map((m) => [m.id, m]),
);

export function getModelsByLab(labId: string): AIModel[] {
  return MODELS.filter((m) => m.labId === labId);
}

export function getLabCategories(labId: string): ModelCategory[] {
  const seen = new Set<ModelCategory>();
  for (const m of MODELS) {
    if (m.labId === labId) {
      seen.add(m.category);
    }
  }
  return Array.from(seen);
}

export function getAllCategories(): ModelCategory[] {
  const seen = new Set<ModelCategory>();
  for (const m of MODELS) {
    seen.add(m.category);
  }
  return Array.from(seen);
}

export function isSubduedModel(model: AIModel): boolean {
  return model.lifecycle === 'legacy' || model.lifecycle === 'deprecated';
}

export function getLifecycleCounts(list: AIModel[] = MODELS): {
  sota: number;
  legacy: number;
  deprecated: number;
} {
  let sota = 0;
  let legacy = 0;
  let deprecated = 0;
  for (const m of list) {
    if (m.lifecycle === 'sota') sota += 1;
    else if (m.lifecycle === 'legacy') legacy += 1;
    else deprecated += 1;
  }
  return { sota, legacy, deprecated };
}
