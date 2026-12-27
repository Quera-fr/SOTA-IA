import React, { useCallback, useEffect, useState } from 'react';
import { LABS, LABS_BY_ID } from './data/labs';
import {
  CATEGORY_LABELS,
  getAllCategories,
  getModelsByLab,
  MODELS,
  MODELS_BY_ID,
} from './data/models';
import { AGENT_CATEGORY_LABELS, AGENTS, AGENTS_BY_ID } from './data/agents';
import { LayoutShell } from './components/LayoutShell';
import { HomeBubblesView } from './views/HomeBubblesView';
import { LabCatalogView } from './views/LabCatalogView';
import { ModelDetailView } from './views/ModelDetailView';
import { FullIndexView } from './views/FullIndexView';
import { CompareView } from './views/CompareView';
import { AgentDetailView } from './views/AgentDetailView';
import { AgentsIndexView } from './views/AgentsIndexView';
import { GlossaryView } from './views/GlossaryView';
import { LegalView } from './views/LegalView';
import { GLOSSARY_TERMS } from './data/glossary';
import type { AgentCategory, HomeMode, LabLimit, ModelCategory, Route } from './types';

const ALL_CATEGORIES = new Set<string>(getAllCategories());

function parseRouteFromLocation(): Route {
  const { pathname, search } = window.location;

  if (pathname === '/agents') {
    return { view: 'home', mode: 'agents' };
  }

  if (pathname === '/agents/index') {
    return { view: 'agents-index' };
  }

  if (pathname === '/glossaire') {
    return { view: 'glossary' };
  }

  if (pathname === '/mentions-legales') {
    return { view: 'legal' };
  }

  if (pathname.startsWith('/agent/')) {
    const agentId = decodeURIComponent(pathname.slice('/agent/'.length));
    if (AGENTS_BY_ID[agentId]) {
      return { view: 'agent', agentId };
    }
  }

  if (pathname.startsWith('/lab/')) {
    const labId = decodeURIComponent(pathname.slice('/lab/'.length));
    if (LABS_BY_ID[labId]) {
      const params = new URLSearchParams(search);
      const cat = params.get('cat');
      const initialCategory =
        cat && ALL_CATEGORIES.has(cat) ? (cat as ModelCategory) : undefined;
      return { view: 'lab', labId, initialCategory };
    }
  }

  if (pathname.startsWith('/model/')) {
    const modelId = decodeURIComponent(pathname.slice('/model/'.length));
    if (MODELS_BY_ID[modelId]) return { view: 'model', modelId };
  }

  if (pathname === '/index') {
    return { view: 'index' };
  }

  if (pathname === '/compare') {
    const params = new URLSearchParams(search);
    const idsParam = params.get('models');
    const modelIds = idsParam
      ? idsParam
          .split(',')
          .map((s) => s.trim())
          .filter((id) => Boolean(MODELS_BY_ID[id]))
      : ['gpt-6-3-astra', 'claude-fable-5-2'];
    return { view: 'compare', modelIds };
  }

  return { view: 'home', mode: 'models' };
}

function routeToUrl(route: Route): string {
  switch (route.view) {
    case 'home':
      return route.mode === 'agents' ? '/agents' : '/';
    case 'lab':
      return route.initialCategory
        ? `/lab/${encodeURIComponent(route.labId)}?cat=${encodeURIComponent(route.initialCategory)}`
        : `/lab/${encodeURIComponent(route.labId)}`;
    case 'model':
      return `/model/${encodeURIComponent(route.modelId)}`;
    case 'index':
      return '/index';
    case 'compare':
      return `/compare?models=${encodeURIComponent(route.modelIds.join(','))}`;
    case 'agent':
      return `/agent/${encodeURIComponent(route.agentId)}`;
    case 'agents-index':
      return '/agents/index';
    case 'glossary':
      return '/glossaire';
    case 'legal':
      return '/mentions-legales';
  }
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<Route>(() => parseRouteFromLocation());
  const [homeMode, setHomeMode] = useState<HomeMode>(() => {
    const initial = parseRouteFromLocation();
    return initial.view === 'home' && initial.mode === 'agents' ? 'agents' : 'models';
  });
  const [homeCategory, setHomeCategory] = useState<'all' | ModelCategory>('all');
  const [homeAgentCategory, setHomeAgentCategory] = useState<'all' | AgentCategory>('all');
  const [labLimit, setLabLimit] = useState<LabLimit>(() => {
    try {
      const saved = Number(window.localStorage.getItem('index-ia-lab-limit'));
      if (saved === 10 || saved === 15 || saved === 20 || saved === 30) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 10;
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('index-ia-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const handleChangeLabLimit = useCallback((limit: LabLimit) => {
    setLabLimit(limit);
    try {
      window.localStorage.setItem('index-ia-lab-limit', String(limit));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('index-ia-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromLocation();
      setRoute(parsed);
      if (parsed.view === 'home' && parsed.mode) {
        setHomeMode(parsed.mode);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: Route) => {
    if (nextRoute.view === 'home' && nextRoute.mode) {
      setHomeMode(nextRoute.mode);
    }
    const targetUrl = routeToUrl(nextRoute);
    if (window.location.pathname + window.location.search !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleChangeHomeMode = useCallback((mode: HomeMode) => {
    setHomeMode(mode);
    const targetUrl = mode === 'agents' ? '/agents' : '/';
    if (window.location.pathname !== targetUrl) {
      window.history.replaceState(null, '', targetUrl);
    }
    setRoute({ view: 'home', mode });
  }, []);

  const updateCompareUrl = useCallback((ids: string[]) => {
    const targetUrl = routeToUrl({ view: 'compare', modelIds: ids });
    window.history.replaceState(null, '', targetUrl);
  }, []);

  useEffect(() => {
    switch (route.view) {
      case 'home':
        document.title =
          homeMode === 'agents'
            ? 'Index IA — Comparatif des agents & IDE IA du marché'
            : 'Index IA — Comparatif des modèles du marché';
        break;
      case 'lab': {
        const lab = LABS_BY_ID[route.labId];
        document.title = `${lab?.name ?? 'Laboratoire'} — Modèles par catégorie · Index IA`;
        break;
      }
      case 'model': {
        const model = MODELS_BY_ID[route.modelId];
        document.title = `${model?.name ?? 'Modèle'} — Fiche Modèle · Index IA`;
        break;
      }
      case 'index':
        document.title = `Index complet (${MODELS.length} modèles) · Index IA`;
        break;
      case 'compare':
        document.title = 'Comparateur technique · Index IA';
        break;
      case 'agent': {
        const agent = AGENTS_BY_ID[route.agentId];
        document.title = `${agent?.name ?? 'Agent'} — Fiche Agent · Index IA`;
        break;
      }
      case 'agents-index':
        document.title = `Index complet Agents (${AGENTS.length} outils) · Index IA`;
        break;
      case 'glossary':
        document.title = `Glossaire (${GLOSSARY_TERMS.length} définitions) · Index IA`;
        break;
      case 'legal':
        document.title = 'Mentions légales & Confidentialité · Index IA · Quera';
        break;
    }
  }, [route, homeMode]);

  const toggleDarkMode = () => setDarkMode((d) => !d);

  if (route.view === 'lab') {
    const lab = LABS_BY_ID[route.labId] ?? LABS[0];
    return (
      <LayoutShell
        sectionLabel="02 / Catalogue laboratoire"
        metaLeft={lab.name}
        metaRight={`${lab.popularity} / 100`}
        rightActionLabel="← Bulles"
        rightActionRoute={{ view: 'home', mode: 'models' }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigate}
      >
        <LabCatalogView
          lab={lab}
          initialCategory={route.initialCategory}
          onNavigate={navigate}
        />
      </LayoutShell>
    );
  }

  if (route.view === 'model') {
    const model = MODELS_BY_ID[route.modelId] ?? MODELS[0];
    const lab = LABS_BY_ID[model.labId];
    return (
      <LayoutShell
        sectionLabel="03 / Fiche modèle"
        metaLeft={`${lab.name} · ${model.category}`}
        metaRight={model.parametersDisplay ?? model.contextDisplay}
        rightActionLabel="← Catalogue"
        rightActionRoute={{ view: 'lab', labId: lab.id }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigate}
      >
        <ModelDetailView model={model} onNavigate={navigate} />
      </LayoutShell>
    );
  }

  if (route.view === 'index') {
    return (
      <LayoutShell
        sectionLabel="04 / Index complet"
        metaLeft={`${LABS.length} laboratoires`}
        metaRight={`${MODELS.length} modèles`}
        rightActionLabel="← Bulles"
        rightActionRoute={{ view: 'home', mode: 'models' }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigate}
      >
        <FullIndexView onNavigate={navigate} />
      </LayoutShell>
    );
  }

  if (route.view === 'compare') {
    return (
      <LayoutShell
        sectionLabel="05 / Comparateur"
        metaLeft={`${route.modelIds.length} modèles`}
        metaRight="Côte à côte"
        rightActionLabel="← Index"
        rightActionRoute={{ view: 'index' }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigate}
      >
        <CompareView
          initialModelIds={route.modelIds}
          onNavigate={navigate}
          onUpdateCompareIds={updateCompareUrl}
        />
      </LayoutShell>
    );
  }

  if (route.view === 'agent') {
    const agent = AGENTS_BY_ID[route.agentId] ?? AGENTS[0];
    return (
      <LayoutShell
        sectionLabel="02 / Fiche agent & IDE"
        metaLeft={`${agent.name} · ${agent.category}`}
        metaRight={`${agent.popularity} / 100`}
        rightActionLabel="← Bulles"
        rightActionRoute={{ view: 'home', mode: 'agents' }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigate}
      >
        <AgentDetailView agent={agent} onNavigate={navigate} />
      </LayoutShell>
    );
  }

  if (route.view === 'agents-index') {
    const openCount = AGENTS.filter((a) => a.sovereignty.openSource).length;
    return (
      <LayoutShell
        sectionLabel="04 / Index complet Agents"
        metaLeft={`${AGENTS.length} agents & IDE`}
        metaRight={`${openCount} Open Source`}
        rightActionLabel="← Bulles"
        rightActionRoute={{ view: 'home', mode: 'agents' }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigate}
      >
        <AgentsIndexView onNavigate={navigate} />
      </LayoutShell>
    );
  }

  if (route.view === 'glossary') {
    return (
      <LayoutShell
        sectionLabel="06 / Glossaire"
        metaLeft={`${GLOSSARY_TERMS.length} définitions`}
        metaRight="A → Z"
        rightActionLabel="← Bulles"
        rightActionRoute={{ view: 'home', mode: homeMode }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigate}
      >
        <GlossaryView onNavigate={navigate} />
      </LayoutShell>
    );
  }

  if (route.view === 'legal') {
    return (
      <LayoutShell
        sectionLabel="07 / Mentions légales"
        metaLeft="Quera · LCEN & RGPD"
        metaRight="sota-ia.quera.fr"
        rightActionLabel="← Bulles"
        rightActionRoute={{ view: 'home', mode: homeMode }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigate}
      >
        <LegalView onNavigate={navigate} />
      </LayoutShell>
    );
  }

  if (homeMode === 'agents') {
    const matchingAgents =
      homeAgentCategory === 'all'
        ? AGENTS
        : AGENTS.filter((a) => a.category === homeAgentCategory);
    const displayedAgentsCount =
      labLimit === 30 ? matchingAgents.length : Math.min(labLimit, matchingAgents.length);
    const openCount = matchingAgents.filter((a) => a.sovereignty.openSource).length;

    return (
      <LayoutShell
        sectionLabel="01 / Galerie cinétique · Agents"
        metaLeft={
          homeAgentCategory === 'all'
            ? `${displayedAgentsCount} / ${AGENTS.length} agents & IDE`
            : `${displayedAgentsCount} outils · ${AGENT_CATEGORY_LABELS[homeAgentCategory]}`
        }
        metaRight={`${openCount} Open Source`}
        fitViewport
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigate}
      >
        <HomeBubblesView
          homeMode="agents"
          labLimit={labLimit}
          selectedCategory={homeCategory}
          selectedAgentCategory={homeAgentCategory}
          onChangeHomeMode={handleChangeHomeMode}
          onChangeLabLimit={handleChangeLabLimit}
          onChangeCategory={setHomeCategory}
          onChangeAgentCategory={setHomeAgentCategory}
          onNavigate={navigate}
        />
      </LayoutShell>
    );
  }

  const matchingHomeLabs =
    homeCategory === 'all'
      ? LABS
      : LABS.filter((l) => getModelsByLab(l.id).some((m) => m.category === homeCategory));
  const displayedHomeLabsCount =
    labLimit === 30 ? matchingHomeLabs.length : Math.min(labLimit, matchingHomeLabs.length);
  const matchingHomeModelsCount =
    homeCategory === 'all'
      ? MODELS.length
      : MODELS.filter((m) => m.category === homeCategory).length;

  return (
    <LayoutShell
      sectionLabel="01 / Galerie cinétique"
      metaLeft={
        homeCategory === 'all'
          ? `${displayedHomeLabsCount} / ${LABS.length} laboratoires`
          : `${displayedHomeLabsCount} labos · ${CATEGORY_LABELS[homeCategory]}`
      }
      metaRight={`${matchingHomeModelsCount} modèles`}
      fitViewport
      darkMode={darkMode}
      onToggleDarkMode={toggleDarkMode}
      onNavigate={navigate}
    >
      <HomeBubblesView
        homeMode="models"
        labLimit={labLimit}
        selectedCategory={homeCategory}
        selectedAgentCategory={homeAgentCategory}
        onChangeHomeMode={handleChangeHomeMode}
        onChangeLabLimit={handleChangeLabLimit}
        onChangeCategory={setHomeCategory}
        onChangeAgentCategory={setHomeAgentCategory}
        onNavigate={navigate}
      />
    </LayoutShell>
  );
};

export default App;
