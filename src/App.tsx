import React, { useCallback, useEffect, useState } from 'react';
import { LABS, LABS_BY_ID } from './data/labs';
import {
  CATEGORY_LABELS,
  getAllCategories,
  getLabCategories,
  getModelsByLab,
  MODELS,
  MODELS_BY_ID,
} from './data/models';
import { LayoutShell } from './components/LayoutShell';
import { HomeBubblesView } from './views/HomeBubblesView';
import { LabCatalogView } from './views/LabCatalogView';
import { ModelDetailView } from './views/ModelDetailView';
import { FullIndexView } from './views/FullIndexView';
import { CompareView } from './views/CompareView';
import type { LabLimit, ModelCategory, Route } from './types';

const ALL_CATEGORIES = new Set<string>(getAllCategories());

function parseRouteFromLocation(): Route {
  const { pathname, search } = window.location;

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

  return { view: 'home' };
}

function routeToUrl(route: Route): string {
  switch (route.view) {
    case 'home':
      return '/';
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
  }
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<Route>(() => parseRouteFromLocation());
  const [homeCategory, setHomeCategory] = useState<'all' | ModelCategory>('all');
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
      setRoute(parseRouteFromLocation());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: Route) => {
    const targetUrl = routeToUrl(nextRoute);
    if (window.location.pathname + window.location.search !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const updateCompareUrl = useCallback((ids: string[]) => {
    const targetUrl = routeToUrl({ view: 'compare', modelIds: ids });
    window.history.replaceState(null, '', targetUrl);
  }, []);

  useEffect(() => {
    switch (route.view) {
      case 'home':
        document.title = 'Index IA — Comparatif des modèles du marché';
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
    }
  }, [route]);

  const toggleDarkMode = () => setDarkMode((d) => !d);

  if (route.view === 'lab') {
    const lab = LABS_BY_ID[route.labId] ?? LABS[0];
    const catCount = String(getLabCategories(lab.id).length).padStart(2, '0');
    return (
      <LayoutShell
        sectionLabel="02 / Catalogue laboratoire"
        metaLeft={lab.name}
        metaRight={`${lab.popularity} / 100`}
        rightActionLabel="← Bulles"
        rightActionRoute={{ view: 'home' }}
        footerLeft="Tarifs API publics · Liens Hugging Face & docs officiels"
        footerRight={`${lab.name} · ${catCount} catégories`}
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
        footerLeft={`Fiche technique · ${model.name} (${lab.name})`}
        footerRight="Données vérifiées · Déc. 2026"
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
        rightActionRoute={{ view: 'home' }}
        footerLeft="Tarifs API publics · Paramètres open source & liens Hugging Face"
        footerRight="Index complet · Déc. 2026"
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
        footerLeft="Comparaison technique · Tarifs, Paramètres & Benchmarks"
        footerRight="Index IA · Déc. 2026"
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

  const matchingHomeLabs =
    homeCategory === 'all'
      ? LABS
      : LABS.filter((l) => getModelsByLab(l.id).some((m) => m.category === homeCategory));
  const displayedHomeLabsCount = Math.min(labLimit, matchingHomeLabs.length);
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
      footerLeft="Indice de popularité pondéré · LLM, Vision, Omnicanal, Vidéo, Audio"
      footerRight="Mise à jour · Déc. 2026"
      darkMode={darkMode}
      onToggleDarkMode={toggleDarkMode}
      onNavigate={navigate}
    >
      <HomeBubblesView
        labLimit={labLimit}
        selectedCategory={homeCategory}
        onChangeLabLimit={handleChangeLabLimit}
        onChangeCategory={setHomeCategory}
        onNavigate={navigate}
      />
    </LayoutShell>
  );
};

export default App;
