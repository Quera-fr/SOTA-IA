import React, { useMemo, useState } from 'react';
import { AGENT_CATEGORY_LABELS, AGENTS, getAllAgentCategories } from '../data/agents';
import { MODELS } from '../data/models';
import { AgentLogo, GitHubIcon } from '../components/AgentLogo';
import type { AgentCategory, AIAgent, Route } from '../types';

interface AgentsIndexViewProps {
  onNavigate: (route: Route) => void;
}

type SortKey = 'default' | 'name' | 'category' | 'country' | 'popularity';
type FreedomFilter = 'all' | AIAgent['modelFreedom'];
type CapabilityFilter =
  | 'all'
  | 'webBrowsing'
  | 'pcControl'
  | 'screenVideoAnalysis'
  | 'multiAgent'
  | 'mcp'
  | 'skills'
  | 'cron';

const CAPABILITY_FILTER_LABELS: Record<CapabilityFilter, string> = {
  all: 'Toutes',
  webBrowsing: 'Navigation web',
  pcControl: 'Contrôle PC',
  screenVideoAnalysis: 'Analyse écran/vidéo',
  multiAgent: 'Multi-agents',
  mcp: 'MCP natif',
  skills: 'Skills / Plugins',
  cron: 'Automatisations / Cron',
};

export const AgentsIndexView: React.FC<AgentsIndexViewProps> = ({ onNavigate }) => {
  const allCategories = useMemo(() => getAllAgentCategories(), []);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | AgentCategory>('all');
  const [freedomFilter, setFreedomFilter] = useState<FreedomFilter>('all');
  const [capFilter, setCapFilter] = useState<CapabilityFilter>('all');
  const [openSourceOnly, setOpenSourceOnly] = useState(false);
  const [localOnly, setLocalOnly] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const openSourceCount = useMemo(
    () => AGENTS.filter((a) => a.sovereignty.openSource).length,
    [],
  );

  const filteredAgents = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = AGENTS.filter((a) => {
      if (selectedCategory !== 'all' && a.category !== selectedCategory) return false;
      if (freedomFilter !== 'all' && a.modelFreedom !== freedomFilter) return false;
      if (openSourceOnly && !a.sovereignty.openSource) return false;
      if (localOnly && !a.sovereignty.localModels) return false;

      if (capFilter !== 'all') {
        if (capFilter === 'mcp') {
          if (a.extensibility.mcp !== 'native') return false;
        } else if (capFilter === 'skills') {
          if (a.extensibility.skillsPlugins !== 'native') return false;
        } else if (capFilter === 'cron') {
          if (a.extensibility.automationsCron !== 'native') return false;
        } else {
          const cap = a.capabilities.find((c) => c.key === capFilter);
          if (!cap || cap.support !== 'native') return false;
        }
      }

      if (q) {
        const haystack = `${a.name} ${a.vendor} ${a.country} ${a.category} ${a.defaultModelSummary} ${a.pricingSummary} ${a.sovereignty.license} ${a.trendingSkills.join(' ')} ${a.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      switch (sortKey) {
        case 'default':
        case 'popularity':
          return (a.popularity - b.popularity) * mul;
        case 'name':
          return a.name.localeCompare(b.name, 'fr') * mul;
        case 'category':
          return a.category.localeCompare(b.category, 'fr') * mul;
        case 'country':
          return a.country.localeCompare(b.country, 'fr') * mul;
        default:
          return 0;
      }
    });
  }, [
    query,
    selectedCategory,
    freedomFilter,
    capFilter,
    openSourceOnly,
    localOnly,
    sortKey,
    sortDir,
  ]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' || key === 'category' || key === 'country' ? 'asc' : 'desc');
    }
  };

  const renderSortArrow = (key: SortKey) => {
    if (sortKey !== key) return null;
    return (
      <span className="ml-1 text-light-secondary dark:text-dark-secondary" aria-hidden="true">
        {sortDir === 'asc' ? '↑' : '↓'}
      </span>
    );
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setFreedomFilter('all');
    setCapFilter('all');
    setOpenSourceOnly(false);
    setLocalOnly(false);
    setSortKey('default');
    setSortDir('desc');
  };

  const hasActiveFilters =
    query !== '' ||
    selectedCategory !== 'all' ||
    freedomFilter !== 'all' ||
    capFilter !== 'all' ||
    openSourceOnly ||
    localOnly;

  const getCapBadges = (agent: AIAgent) => {
    const badges: string[] = [];
    if (agent.capabilities.find((c) => c.key === 'webBrowsing')?.support === 'native') {
      badges.push('Web');
    }
    if (agent.capabilities.find((c) => c.key === 'pcControl')?.support === 'native') {
      badges.push('PC');
    }
    if (agent.capabilities.find((c) => c.key === 'screenVideoAnalysis')?.support === 'native') {
      badges.push('Vidéo/Écran');
    }
    if (agent.capabilities.find((c) => c.key === 'multiAgent')?.support === 'native') {
      badges.push('Multi-agents');
    }
    if (agent.extensibility.mcp === 'native') {
      badges.push('MCP');
    }
    return badges.slice(0, 4);
  };

  return (
    <div className="flex-1 flex flex-col animate-surface-enter">
      {/* En-tête de l'index Agents */}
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

          <button
            type="button"
            onClick={() => onNavigate({ view: 'index' })}
            className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-lg transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary"
          >
            <span>Index Modèles ({MODELS.length}) →</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
          <div className="max-w-2xl">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
              Index complet des agents &amp; IDE IA
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Comparatif des {AGENTS.length} environnements agentiques majeurs (IDE IA, CLI, extensions, agents autonomes et app builders), propriétaires et open source.
            </p>
          </div>
          <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {filteredAgents.length} / {AGENTS.length} affichés · {openSourceCount} Open Source
          </div>
        </div>
      </section>

      {/* Barre de filtres architecturale 1px — cellules entièrement cliquables */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <label className="md:col-span-3 px-gutter-lg py-gutter-md border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm cursor-text hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60 focus-within:bg-light-surface-container-low/60 dark:focus-within:bg-dark-surface-container-low/60 transition-colors duration-state-change">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="agents-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Agent, éditeur, pays, skill..."
              aria-label="Rechercher un agent"
              className="w-full bg-transparent text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-body text-body-md focus:outline-none"
            />
          </label>

          <div className="relative md:col-span-2 px-gutter-md py-gutter-md border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-xs cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low focus-within:bg-light-surface-container-low dark:focus-within:bg-dark-surface-container-low transition-colors duration-state-change">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0 pointer-events-none">
              Catégorie
            </span>
            <span className="inline-flex items-center gap-0.5 min-w-0 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface pointer-events-none">
              <span className="truncate">
                {selectedCategory === 'all'
                  ? `Toutes (${allCategories.length})`
                  : AGENT_CATEGORY_LABELS[selectedCategory]}
              </span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                expand_more
              </span>
            </span>
            <select
              id="filter-agent-cat"
              aria-label="Filtrer par catégorie d'agent"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'all' | AgentCategory)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              <option value="all">Toutes ({allCategories.length})</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {AGENT_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="relative md:col-span-2 px-gutter-md py-gutter-md border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-xs cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low focus-within:bg-light-surface-container-low dark:focus-within:bg-dark-surface-container-low transition-colors duration-state-change">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0 pointer-events-none">
              Modèles
            </span>
            <span className="inline-flex items-center gap-0.5 min-w-0 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface pointer-events-none">
              <span className="truncate">
                {freedomFilter === 'all' ? 'Tous' : freedomFilter}
              </span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                expand_more
              </span>
            </span>
            <select
              id="filter-agent-freedom"
              aria-label="Filtrer par liberté de modèle"
              value={freedomFilter}
              onChange={(e) => setFreedomFilter(e.target.value as FreedomFilter)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              <option value="all">Tous</option>
              <option value="Multi-modèles">Multi-modèles</option>
              <option value="BYOK / Agnostique">BYOK / Agnostique</option>
              <option value="Éditeur dédié">Éditeur dédié</option>
            </select>
          </div>

          <div className="relative md:col-span-3 px-gutter-md py-gutter-md border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-xs cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low focus-within:bg-light-surface-container-low dark:focus-within:bg-dark-surface-container-low transition-colors duration-state-change">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0 pointer-events-none">
              Capacité
            </span>
            <span className="inline-flex items-center gap-0.5 min-w-0 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface pointer-events-none">
              <span className="truncate">{CAPABILITY_FILTER_LABELS[capFilter]}</span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                expand_more
              </span>
            </span>
            <select
              id="filter-agent-cap"
              aria-label="Filtrer par capacité native"
              value={capFilter}
              onChange={(e) => setCapFilter(e.target.value as CapabilityFilter)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              {Object.entries(CAPABILITY_FILTER_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>
          </div>

          <label
            title="Afficher uniquement les outils Open Source"
            className="md:col-span-1 px-gutter-sm py-gutter-md border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center gap-1.5 cursor-pointer select-none hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change"
          >
            <input
              id="filter-agent-open"
              type="checkbox"
              checked={openSourceOnly}
              onChange={(e) => setOpenSourceOnly(e.target.checked)}
              className="w-4 h-4 rounded-sm border-light-outline-variant dark:border-dark-outline-variant accent-accent cursor-pointer"
            />
            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface uppercase">
              Open
            </span>
          </label>

          <label
            title="Afficher uniquement les outils compatibles 100 % local (Ollama / vLLM)"
            className="md:col-span-1 px-gutter-sm py-gutter-md flex items-center justify-center gap-1.5 cursor-pointer select-none hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change"
          >
            <input
              id="filter-agent-local"
              type="checkbox"
              checked={localOnly}
              onChange={(e) => setLocalOnly(e.target.checked)}
              className="w-4 h-4 rounded-sm border-light-outline-variant dark:border-dark-outline-variant accent-accent cursor-pointer"
            />
            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface uppercase">
              Local
            </span>
          </label>
        </div>
      </section>

      {/* Tableau complet des 30 agents (md+) + cartes mobiles (< md) */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-lg flex-1">
        {filteredAgents.length === 0 ? (
          <div className="py-section text-center border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mb-gutter-sm">
              Aucun agent ne correspond à ces filtres.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-label text-label-lg text-light-secondary dark:text-dark-secondary hover:underline"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Cartes mobiles (< md) sans scroll horizontal */}
            <div className="md:hidden divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {filteredAgents.map((agent) => {
                const capBadges = getCapBadges(agent);
                const isOpen = agent.sovereignty.openSource && Boolean(agent.githubUrl);
                return (
                  <article
                    key={agent.id}
                    onClick={() => onNavigate({ view: 'agent', agentId: agent.id })}
                    className="p-3.5 space-y-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <AgentLogo agentId={agent.id} className="w-5 h-5 shrink-0" />
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {agent.name}
                        </span>
                        {agent.sovereignty.openSource && (
                          <span className="inline-flex items-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-2 py-0.5 font-label text-[10px] text-light-secondary dark:text-dark-secondary uppercase shrink-0">
                            Open
                          </span>
                        )}
                      </div>
                      <span className="text-[16px] leading-none shrink-0" aria-label={agent.country}>
                        {agent.countryFlag}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
                      <div>
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block text-[10px]">
                          Catégorie
                        </span>
                        <span className="text-light-on-surface dark:text-dark-on-surface">
                          {agent.category}
                        </span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block text-[10px]">
                          Modèles
                        </span>
                        <span className="text-light-on-surface dark:text-dark-on-surface">
                          {agent.modelFreedom}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block text-[10px]">
                          Tarif
                        </span>
                        <span className="text-light-on-surface dark:text-dark-on-surface">
                          {agent.pricingSummary}
                        </span>
                      </div>
                    </div>

                    {capBadges.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {capBadges.map((b) => (
                          <span
                            key={b}
                            className="inline-flex items-center rounded-full border border-light-outline-variant/80 dark:border-dark-outline-variant px-2 py-0.5 font-mono text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-1 flex items-center justify-between gap-2">
                      <a
                        href={isOpen ? agent.githubUrl! : agent.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant/80 dark:border-dark-outline-variant px-2.5 py-0.5 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface"
                      >
                        {isOpen ? (
                          <>
                            <GitHubIcon className="w-3.5 h-3.5" />
                            <span>GitHub ↗</span>
                          </>
                        ) : (
                          <span>Officiel ↗</span>
                        )}
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate({ view: 'agent', agentId: agent.id });
                        }}
                        className="font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary"
                      >
                        Ouvrir →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="hidden md:block w-full overflow-x-auto">
              <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <th scope="col" className="py-gutter-sm pl-gutter-sm pr-gutter-md">
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Agent{renderSortArrow('name')}
                    </button>
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-sm">
                    <button
                      type="button"
                      onClick={() => toggleSort('category')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Catégorie{renderSortArrow('category')}
                    </button>
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-sm text-center">
                    <button
                      type="button"
                      onClick={() => toggleSort('country')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Pays{renderSortArrow('country')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  >
                    Tarif
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  >
                    Modèles
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  >
                    Capacités clés
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  >
                    Source
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm pl-gutter-sm pr-gutter-sm text-right font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  >
                    Fiche
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAgents.map((agent) => {
                  const capBadges = getCapBadges(agent);
                  const isOpen = agent.sovereignty.openSource && Boolean(agent.githubUrl);
                  return (
                    <tr
                      key={agent.id}
                      onClick={() => onNavigate({ view: 'agent', agentId: agent.id })}
                      className="border-b border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change cursor-pointer"
                    >
                      <td className="py-gutter-md pl-gutter-sm pr-gutter-md whitespace-nowrap">
                        <div className="flex items-center gap-gutter-sm">
                          <AgentLogo agentId={agent.id} className="w-5 h-5 shrink-0" />
                          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {agent.name}
                          </span>
                          {agent.sovereignty.openSource && (
                            <span className="inline-flex items-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-sm py-0.5 font-label text-[10px] tracking-wider text-light-secondary dark:text-dark-secondary uppercase">
                              Open
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-gutter-md px-gutter-sm font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                        {agent.category}
                      </td>
                      <td
                        className="py-gutter-md px-gutter-sm text-center whitespace-nowrap"
                        title={`${agent.country} (${agent.headquarters})`}
                      >
                        <span
                          className="text-[16px] leading-none select-none"
                          role="img"
                          aria-label={agent.country}
                        >
                          {agent.countryFlag}
                        </span>
                      </td>
                      <td className="py-gutter-md px-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                        {agent.pricingSummary}
                      </td>
                      <td className="py-gutter-md px-gutter-sm font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                        {agent.modelFreedom}
                      </td>
                      <td className="py-gutter-md px-gutter-sm">
                        <div className="flex flex-wrap items-center gap-1">
                          {capBadges.map((b) => (
                            <span
                              key={b}
                              className="inline-flex items-center rounded-full border border-light-outline-variant/80 dark:border-dark-outline-variant px-2 py-0.5 font-mono text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-gutter-md px-gutter-sm whitespace-nowrap">
                        <a
                          href={isOpen ? agent.githubUrl! : agent.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title={
                            isOpen
                              ? `Ouvrir ${agent.name} sur GitHub`
                              : `Ouvrir le site officiel de ${agent.name}`
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant/80 dark:border-dark-outline-variant bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 px-2.5 py-0.5 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary hover:text-light-secondary dark:hover:text-dark-secondary transition-colors whitespace-nowrap"
                        >
                          {isOpen ? (
                            <>
                              <GitHubIcon className="w-3.5 h-3.5" />
                              <span>GitHub ↗</span>
                            </>
                          ) : (
                            <span>Officiel ↗</span>
                          )}
                        </a>
                      </td>
                      <td className="py-gutter-md pl-gutter-sm pr-gutter-sm text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigate({ view: 'agent', agentId: agent.id });
                          }}
                          className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary transition-colors"
                        >
                          Ouvrir →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
