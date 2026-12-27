import type { AgentCategory, AIAgent } from '../types';
import { IDE_AND_EXTENSION_AGENTS } from './agents/ide_and_extensions';
import { CLI_AGENTS } from './agents/cli_agents';
import { AUTONOMOUS_AND_BUILDER_AGENTS } from './agents/autonomous_and_builders';

/**
 * Catalogue consolidé des 30 agents, IDE IA et plateformes agentiques du marché,
 * triés par popularité décroissante pour les sélections 10 / 15 / 20 / 30 sur la Home.
 */
export const AGENTS: AIAgent[] = [
  ...IDE_AND_EXTENSION_AGENTS,
  ...CLI_AGENTS,
  ...AUTONOMOUS_AND_BUILDER_AGENTS,
].sort((a, b) => b.popularity - a.popularity);

export const AGENTS_BY_ID: Record<string, AIAgent> = Object.fromEntries(
  AGENTS.map((agent) => [agent.id, agent]),
);

export const AGENT_CATEGORY_ORDER: AgentCategory[] = [
  'IDE IA',
  'Agent CLI',
  'Extension IDE',
  'Agent autonome',
  'App Builder',
];

export const AGENT_CATEGORY_LABELS: Record<AgentCategory, string> = {
  'IDE IA': 'IDE IA',
  'Agent CLI': 'Agent CLI',
  'Extension IDE': 'Extension IDE',
  'Agent autonome': 'Agent autonome',
  'App Builder': 'App Builder',
};

export function getAllAgentCategories(): AgentCategory[] {
  const present = new Set<AgentCategory>(AGENTS.map((a) => a.category));
  return AGENT_CATEGORY_ORDER.filter((c) => present.has(c));
}
