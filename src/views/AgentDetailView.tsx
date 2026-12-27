import React from 'react';
import { AGENTS, AGENTS_BY_ID } from '../data/agents';
import { MODELS_BY_ID } from '../data/models';
import { LABS_BY_ID } from '../data/labs';
import { AgentLogo, GitHubIcon } from '../components/AgentLogo';
import { LabLogo } from '../components/LabLogo';
import type { AIAgent, AIModel, CapabilitySupport, Route } from '../types';

interface AgentDetailViewProps {
  agent: AIAgent;
  onNavigate: (route: Route) => void;
}

const SupportBadge: React.FC<{ support: CapabilitySupport }> = ({ support }) => {
  if (support === 'native') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container px-gutter-sm py-0.5 font-label text-[11px] tracking-wider text-light-on-secondary-container dark:text-dark-on-secondary-container uppercase whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
        Natif
      </span>
    );
  }
  if (support === 'partial') {
    return (
      <span className="inline-flex items-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-sm py-0.5 font-label text-[11px] tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase whitespace-nowrap">
        Partiel / MCP
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#E4E8EB] dark:bg-[#1E2326] px-gutter-sm py-0.5 font-label text-[11px] tracking-wider text-[#5A6064] dark:text-[#868C90] uppercase whitespace-nowrap">
      Non
    </span>
  );
};

const BoolPill: React.FC<{ value: boolean; trueLabel?: string; falseLabel?: string }> = ({
  value,
  trueLabel = 'Oui',
  falseLabel = 'Non',
}) => (
  <span
    className={`font-mono text-mono-sm ${
      value
        ? 'text-light-secondary dark:text-dark-secondary font-medium'
        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
    }`}
  >
    {value ? trueLabel : falseLabel}
  </span>
);

export const AgentDetailView: React.FC<AgentDetailViewProps> = ({ agent, onNavigate }) => {
  const featuredModels = agent.featuredModelIds
    .map((id) => MODELS_BY_ID[id])
    .filter((m): m is AIModel => Boolean(m));

  const peers = agent.peerIds
    .map((id) => AGENTS_BY_ID[id])
    .filter((a): a is AIAgent => Boolean(a));

  const extensibilityRows: Array<{
    label: string;
    detail: string;
    support: CapabilitySupport;
  }> = [
    {
      label: 'MCP (Model Context Protocol)',
      detail: 'Connexion standardisée aux outils, bases de données et API externes',
      support: agent.extensibility.mcp,
    },
    {
      label: 'Skills & Plugins',
      detail: 'Modules de procédures réutilisables, commandes ou extensions tierces',
      support: agent.extensibility.skillsPlugins,
    },
    {
      label: 'Hooks & Règles projet',
      detail: 'Instructions versionnées, garde-fous et déclencheurs sur événements',
      support: agent.extensibility.hooksRules,
    },
    {
      label: 'Automatisations & Cron',
      detail: 'Tâches planifiées récurrentes ou réveils autonomes programmés',
      support: agent.extensibility.automationsCron,
    },
  ];

  return (
    <div className="flex-1 flex flex-col animate-surface-enter">
      {/* En-tête fiche agent */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl pt-gutter-lg pb-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="mb-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home', mode: 'agents' })}
            className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Retour aux bulles Agents</span>
          </button>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {agent.githubUrl && (
              <a
                href={agent.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
              >
                <GitHubIcon className="w-3.5 h-3.5" />
                <span>GitHub ↗</span>
              </a>
            )}
            <a
              href={agent.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <span>Site officiel ↗</span>
            </a>
            <select
              aria-label="Changer d'agent"
              value={agent.id}
              onChange={(e) => {
                if (e.target.value === '__agents_index__') {
                  onNavigate({ view: 'agents-index' });
                } else {
                  onNavigate({ view: 'agent', agentId: e.target.value });
                }
              }}
              className="rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs font-mono text-mono-sm focus:outline-none focus:border-light-primary dark:focus:border-dark-primary transition-colors duration-state-change"
            >
              <option value="__agents_index__">Index complet ({AGENTS.length} agents)</option>
              {AGENTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.popularity}/100)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
          <div className="lg:col-span-8 flex items-start sm:items-center gap-gutter-lg">
            <div className="w-16 h-16 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center justify-center shrink-0 text-light-on-surface dark:text-dark-on-surface">
              <AgentLogo agentId={agent.id} className="w-9 h-9" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-gutter-sm md:gap-gutter-md mb-gutter-xs">
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface">
                  {agent.name}
                </h1>
                <span
                  title={`${agent.country} (${agent.headquarters})`}
                  aria-label={`Pays : ${agent.country}`}
                  className="inline-flex items-center justify-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-2.5 py-gutter-xs text-[16px] leading-none select-none"
                >
                  <span aria-hidden="true">{agent.countryFlag}</span>
                </span>
                <span className="inline-flex items-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  {agent.category}
                </span>
                {agent.sovereignty.openSource && (
                  <span className="inline-flex items-center rounded-full bg-light-secondary-container dark:bg-dark-secondary-container px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-secondary-container dark:text-dark-on-secondary-container uppercase">
                    Open Source
                  </span>
                )}
              </div>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {agent.description}
              </p>
            </div>
          </div>

          {/* Synthèse rapide à droite */}
          <div className="lg:col-span-4 grid grid-cols-3 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
            <div className="p-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-xs">
                Popularité
              </div>
              <div className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {agent.popularity}
              </div>
            </div>
            <div className="p-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-xs">
                Éditeur
              </div>
              <div className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface truncate" title={agent.vendor}>
                {agent.vendor}
              </div>
            </div>
            <div className="p-gutter-md">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-xs">
                Local / BYOK
              </div>
              <div className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                {agent.sovereignty.localModels
                  ? 'Local + BYOK'
                  : agent.sovereignty.byok
                    ? 'BYOK'
                    : 'Cloud'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bloc 01 : Synthèse, Modèles actifs & Skills tendance */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            01 · Synthèse, Modèles actifs &amp; Skills tendance
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {agent.modelFreedom} · {agent.platforms.join(' · ')}
          </span>
        </div>

        {/* Bandeau 4 cellules 1px */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest mb-gutter-lg">
          <div className="p-gutter-lg border-b sm:border-r lg:border-b-0 border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Tarification
            </div>
            <div className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
              {agent.pricingSummary}
            </div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
              {agent.freeTier ? 'Palier gratuit disponible' : 'Abonnement ou API requis'}
            </div>
          </div>

          <div className="p-gutter-lg border-b lg:border-r lg:border-b-0 border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Modèle(s) actif(s)
            </div>
            <div className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
              {agent.defaultModelSummary}
            </div>
            <div className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary mt-gutter-xs">
              {agent.modelFreedom}
            </div>
          </div>

          <div className="p-gutter-lg border-b sm:border-b-0 sm:border-r border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Contexte conversation
            </div>
            <div className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
              {agent.contextMemory.windowDisplay}
            </div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
              {agent.contextMemory.autoCompaction ? 'Compaction auto' : 'Gestion manuelle'}
              {agent.contextMemory.persistentMemory ? ' · Mémoire persistante' : ''}
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Licence &amp; Souveraineté
            </div>
            <div className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
              {agent.sovereignty.license}
            </div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
              {agent.sovereignty.zeroDataRetention ? 'ZDR supporté' : 'Cloud standard'}
              {agent.sovereignty.localModels ? ' · 100 % Local possible' : ''}
            </div>
          </div>
        </div>

        {/* Modèles recommandés cliquables (liens croisés vers 03 / Fiche modèle) + Skills tendance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
          <div className="lg:col-span-7">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Modèles phares compatibles (cliquer pour ouvrir la fiche modèle)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {featuredModels.map((model) => {
                const lab = LABS_BY_ID[model.labId];
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => onNavigate({ view: 'model', modelId: model.id })}
                    className="group text-left p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      {lab && <LabLogo labId={lab.id} className="w-5 h-5 shrink-0" />}
                      <div className="min-w-0">
                        <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:text-light-secondary dark:group-hover:text-dark-secondary truncate transition-colors">
                          {model.name}
                        </div>
                        <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {lab?.name} · {model.contextDisplay} · {model.priceTableDisplay}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant group-hover:text-light-secondary dark:group-hover:text-dark-secondary shrink-0">
                      →
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Skills &amp; tendances distinctives
            </div>
            <div className="flex flex-wrap gap-gutter-sm">
              {agent.trendingSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-1.5 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bloc 02 : Matrice des Capacités */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            02 · Capacités &amp; Contrôle de l&apos;environnement
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Navigation web · Contrôle PC · Analyse visuelle · Multi-agents
          </span>
        </div>

        {/* Cartes mobiles (< md) sans scroll horizontal */}
        <div className="md:hidden divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
          {agent.capabilities.map((cap) => (
            <div key={cap.key} className="py-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {cap.label}
                </span>
                <SupportBadge support={cap.support} />
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {cap.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="hidden md:block w-full overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <th
                  scope="col"
                  className="py-gutter-sm pr-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                >
                  Capacité
                </th>
                <th
                  scope="col"
                  className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                >
                  Support
                </th>
                <th
                  scope="col"
                  className="py-gutter-sm pl-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                >
                  Fonctionnement concret
                </th>
              </tr>
            </thead>
            <tbody>
              {agent.capabilities.map((cap) => (
                <tr
                  key={cap.key}
                  className="border-b border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <td className="py-gutter-md pr-gutter-lg font-title text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {cap.label}
                  </td>
                  <td className="py-gutter-md px-gutter-lg whitespace-nowrap">
                    <SupportBadge support={cap.support} />
                  </td>
                  <td className="py-gutter-md pl-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {cap.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bloc 03 : Contexte, Mémoire & Extensibilité */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <div className="lg:col-span-6 lg:pr-gutter-xl lg:border-r border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-md">
            03 · Contexte &amp; Mémoire des conversations
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-lg">
            {agent.contextMemory.summary}
          </p>
          <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-b border-light-outline-variant dark:border-dark-outline-variant">
            <li className="py-gutter-md flex items-center justify-between gap-gutter-md">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Fenêtre effective
              </span>
              <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
                {agent.contextMemory.windowDisplay}
              </span>
            </li>
            <li className="py-gutter-md flex items-center justify-between gap-gutter-md">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Compaction / résumé automatique
              </span>
              <BoolPill value={agent.contextMemory.autoCompaction} />
            </li>
            <li className="py-gutter-md flex items-center justify-between gap-gutter-md">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Mémoire persistante inter-sessions
              </span>
              <BoolPill value={agent.contextMemory.persistentMemory} />
            </li>
            <li className="py-gutter-md flex items-center justify-between gap-gutter-md">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Indexation / cartographie du dépôt
              </span>
              <BoolPill value={agent.contextMemory.codebaseIndexing} />
            </li>
          </ul>
        </div>

        <div className="lg:col-span-6">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-md">
            04 · Extensibilité (MCP, Skills, Hooks &amp; Cron)
          </h2>
          <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-lg">
            Fichiers &amp; standards :{' '}
            <span className="text-light-on-surface dark:text-dark-on-surface">
              {agent.extensibility.rulesFiles}
            </span>
          </div>
          <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-b border-light-outline-variant dark:border-dark-outline-variant">
            {extensibilityRows.map((row) => (
              <li
                key={row.label}
                className="py-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div>
                  <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {row.label}
                  </div>
                  <div className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {row.detail}
                  </div>
                </div>
                <SupportBadge support={row.support} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Bloc 05 & 06 : Tarification, Souveraineté & Alternatives similaires */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <div className="lg:col-span-6 lg:pr-gutter-xl lg:border-r border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-lg">
            05 · Tarification &amp; Abonnements
          </h2>
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-b border-light-outline-variant dark:border-dark-outline-variant">
            {agent.pricingPlans.map((plan) => (
              <div
                key={plan.name}
                className="py-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div>
                  <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {plan.name}
                  </div>
                  <div className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {plan.description}
                  </div>
                </div>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums shrink-0">
                  {plan.price}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between gap-gutter-xl">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-lg">
              06 · Souveraineté &amp; Déploiement
            </h2>
            <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-b border-light-outline-variant dark:border-dark-outline-variant">
              <li className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Open Source
                </span>
                <BoolPill
                  value={agent.sovereignty.openSource}
                  trueLabel={`Oui (${agent.sovereignty.license})`}
                  falseLabel={agent.sovereignty.license}
                />
              </li>
              <li className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  BYOK (vos propres clés API)
                </span>
                <BoolPill value={agent.sovereignty.byok} />
              </li>
              <li className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Modèles 100 % locaux (Ollama / vLLM)
                </span>
                <BoolPill value={agent.sovereignty.localModels} />
              </li>
              <li className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Zero Data Retention (ZDR)
                </span>
                <BoolPill value={agent.sovereignty.zeroDataRetention} />
              </li>
              <li className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Origine / Siège
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  {agent.countryFlag} {agent.headquarters}
                </span>
              </li>
              <li className="py-gutter-sm flex items-start justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                  Formats
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right">
                  {agent.sovereignty.deploymentModes.join(' · ')}
                </span>
              </li>
            </ul>
          </div>

          {peers.length > 0 && (
            <div>
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
                Alternatives similaires à explorer
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {peers.map((peer) => (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => onNavigate({ view: 'agent', agentId: peer.id })}
                    className="group text-left p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:border-light-primary dark:hover:border-dark-primary transition-colors flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <AgentLogo agentId={peer.id} className="w-6 h-6 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:text-light-secondary dark:group-hover:text-dark-secondary truncate">
                          {peer.name}
                        </div>
                        <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {peer.countryFlag} {peer.category} · {peer.pricingSummary}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
