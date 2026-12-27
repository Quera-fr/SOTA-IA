export type ModelCategory =
  | 'LLM'
  | 'Raisonnement'
  | 'Omnicanal'
  | 'CV'
  | 'Image Génération'
  | 'Text-to-Speech'
  | 'Code'
  | 'RAG'
  | 'Audio'
  | 'Vidéo'
  | 'Edge';

/**
 * - 'sota'       : En service et à l'état de l'art (génération actuelle recommandée)
 * - 'legacy'     : Toujours disponible ou téléchargeable mais dépassé (hors état de l'art)
 * - 'deprecated' : Retiré du service API / hors service / archivé
 */
export type ModelLifecycle = 'sota' | 'legacy' | 'deprecated';

export type LabLimit = 10 | 15 | 20 | 30;

export type HomeMode = 'models' | 'agents';

export type AgentCategory =
  | 'IDE IA'
  | 'Agent CLI'
  | 'Extension IDE'
  | 'Agent autonome'
  | 'App Builder';

export type CapabilitySupport = 'native' | 'partial' | 'none';

export type AgentCapabilityKey =
  | 'webBrowsing'
  | 'pcControl'
  | 'screenVideoAnalysis'
  | 'terminalExecution'
  | 'multiAgent'
  | 'backgroundCloud';

export interface AgentCapabilityItem {
  key: AgentCapabilityKey;
  label: string;
  support: CapabilitySupport;
  detail: string;
}

export interface AgentExtensibility {
  mcp: CapabilitySupport;
  skillsPlugins: CapabilitySupport;
  hooksRules: CapabilitySupport;
  automationsCron: CapabilitySupport;
  rulesFiles: string;
}

export interface AgentContextMemory {
  windowDisplay: string;
  autoCompaction: boolean;
  persistentMemory: boolean;
  codebaseIndexing: boolean;
  summary: string;
}

export interface AgentSovereignty {
  openSource: boolean;
  license: string;
  byok: boolean;
  localModels: boolean;
  zeroDataRetention: boolean;
  deploymentModes: string[];
}

export interface AIAgent {
  id: string;
  name: string;
  vendor: string;
  popularity: number;
  bubbleSize: number;
  category: AgentCategory;
  country: string;
  countryFlag: string;
  headquarters: string;
  officialUrl: string;
  githubUrl?: string;
  description: string;
  defaultModelSummary: string;
  featuredModelIds: string[];
  modelFreedom: 'Multi-modèles' | 'Éditeur dédié' | 'BYOK / Agnostique';
  pricingSummary: string;
  freeTier: boolean;
  pricingPlans: AccessPlan[];
  trendingSkills: string[];
  contextMemory: AgentContextMemory;
  capabilities: AgentCapabilityItem[];
  extensibility: AgentExtensibility;
  sovereignty: AgentSovereignty;
  platforms: string[];
  peerIds: [string, string];
  initialX: number;
  initialY: number;
  vx: number;
  vy: number;
}

export interface Lab {
  id: string;
  name: string;
  popularity: number;
  bubbleSize: number;
  categoriesSummary: string;
  description: string;
  headquarters: string;
  country: string;
  countryFlag: string;
  website: string;
  modelsDocUrl: string;
  huggingFaceOrgUrl?: string;
  /** Reference layout coordinates in a 1180x680 canvas, scaled dynamically */
  initialX: number;
  initialY: number;
  vx: number;
  vy: number;
}

export interface BenchmarkScores {
  mmluPro: number | null;
  humanEval: number | null;
  mmmu: number | null;
  gpqaDiamond: number | null;
}

export interface ModelUseCase {
  title: string;
  rating: 'Optimal' | 'Recommandé' | 'Adapté';
}

export interface AccessPlan {
  name: string;
  description: string;
  price: string;
}

export interface AIModel {
  id: string;
  labId: string;
  name: string;
  apiId: string;
  releaseDate: string;
  category: ModelCategory;
  lifecycle: ModelLifecycle;
  badge?: 'Référence' | 'Open Weights' | 'Preview';
  status: 'Actif' | 'Preview' | 'Open Weights' | 'Ancienne gén.' | 'Hors service';
  openWeights: boolean;
  /** Nombre de paramètres affiché pour les modèles open source (ex: "671B (37B act.)", "70B", "14B") */
  parametersDisplay?: string;
  /** Nombre total de paramètres en milliards (ex: 671, 70, 14, 1.55) pour le tri */
  parametersB?: number;
  license?: string;
  officialUrl: string;
  huggingFaceUrl?: string;
  successorId?: string;
  description: string;
  contextDisplay: string;
  contextFullDisplay: string;
  contextTokens: number;
  contextDetail: string;
  inputPrice: number | null;
  outputPrice: number | null;
  priceTableDisplay: string;
  inputPriceDisplay: string;
  inputPriceNote: string;
  outputPriceDisplay: string;
  outputPriceNote: string;
  latencyDisplay: string;
  throughputDisplay: string;
  benchmarks: BenchmarkScores;
  useCases: ModelUseCase[];
  accessPlans: AccessPlan[];
  peerIds: [string, string];
}

export type Route =
  | { view: 'home'; mode?: HomeMode }
  | { view: 'lab'; labId: string; initialCategory?: ModelCategory }
  | { view: 'model'; modelId: string }
  | { view: 'index' }
  | { view: 'compare'; modelIds: string[] }
  | { view: 'agent'; agentId: string }
  | { view: 'agents-index' }
  | { view: 'glossary' }
  | { view: 'legal' };
