import React, { useMemo, useState } from 'react';
import { LABS } from '../data/labs';
import {
  CATEGORY_LABELS,
  getLabCategories,
  getLifecycleCounts,
  getModelsByLab,
  isSubduedModel,
  MODELS,
} from '../data/models';
import { HuggingFaceIcon, LabLogo } from '../components/LabLogo';
import { LabEvolutionChart } from '../components/LabEvolutionChart';
import {
  formatReleaseDate,
  getRowSurfaceClasses,
  LifecycleBadge,
  ModelSourceLink,
} from '../components/ModelSourceLink';
import type { AIModel, Lab, ModelCategory, Route } from '../types';

interface LabCatalogViewProps {
  lab: Lab;
  initialCategory?: ModelCategory;
  onNavigate: (route: Route) => void;
}

type SortKey = 'default' | 'name' | 'date' | 'params' | 'context' | 'price' | 'mmlu';
type LifecycleFilter = 'all' | 'sota' | 'archived';

export const LabCatalogView: React.FC<LabCatalogViewProps> = ({
  lab,
  initialCategory,
  onNavigate,
}) => {
  const labModels = useMemo(() => getModelsByLab(lab.id), [lab.id]);
  const hasOpenWeights = useMemo(() => labModels.some((m) => Boolean(m.parametersDisplay)), [labModels]);
  const categories = useMemo(() => getLabCategories(lab.id), [lab.id]);
  const lifecycleCounts = useMemo(() => getLifecycleCounts(labModels), [labModels]);

  const [selectedCategory, setSelectedCategory] = useState<'all' | ModelCategory>(() =>
    initialCategory && categories.includes(initialCategory) ? initialCategory : 'all',
  );
  const [lifecycleFilter, setLifecycleFilter] = useState<LifecycleFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  React.useEffect(() => {
    setSelectedCategory(
      initialCategory && categories.includes(initialCategory) ? initialCategory : 'all',
    );
    setLifecycleFilter('all');
    setSortKey('default');
  }, [lab.id, initialCategory, categories]);

  const filteredModels = useMemo(() => {
    const base = labModels.filter((m) => {
      if (selectedCategory !== 'all' && m.category !== selectedCategory) return false;
      if (lifecycleFilter === 'sota' && m.lifecycle !== 'sota') return false;
      if (lifecycleFilter === 'archived' && m.lifecycle === 'sota') return false;
      return true;
    });

    if (sortKey === 'default') return base;

    return [...base].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      switch (sortKey) {
        case 'name':
          return a.name.localeCompare(b.name) * mul;
        case 'date':
          return a.releaseDate.localeCompare(b.releaseDate) * mul;
        case 'params':
          return ((a.parametersB ?? -1) - (b.parametersB ?? -1)) * mul;
        case 'context':
          return (a.contextTokens - b.contextTokens) * mul;
        case 'price':
          return ((a.inputPrice ?? Infinity) - (b.inputPrice ?? Infinity)) * mul;
        case 'mmlu':
          return ((a.benchmarks.mmluPro ?? -1) - (b.benchmarks.mmluPro ?? -1)) * mul;
        default:
          return 0;
      }
    });
  }, [labModels, selectedCategory, lifecycleFilter, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' || key === 'price' ? 'asc' : 'desc');
    }
  };

  const tabItems: Array<{ id: 'all' | ModelCategory; label: string }> = [
    { id: 'all', label: `Tous (${labModels.length})` },
    ...categories.map((cat) => ({ id: cat, label: CATEGORY_LABELS[cat] })),
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = tabItems[(idx + 1) % tabItems.length];
      setSelectedCategory(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = tabItems[(idx - 1 + tabItems.length) % tabItems.length];
      setSelectedCategory(prev.id);
    }
  };

  const renderSortIndicator = (key: SortKey) => {
    if (sortKey !== key) return null;
    return (
      <span className="ml-1 text-light-secondary dark:text-dark-secondary" aria-hidden="true">
        {sortDir === 'asc' ? '↑' : '↓'}
      </span>
    );
  };

  const archivedCount = lifecycleCounts.legacy + lifecycleCounts.deprecated;

  return (
    <div className="flex-1 flex flex-col animate-surface-enter">
      {/* Fil d'Ariane et identité laboratoire */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl pt-gutter-lg pb-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="mb-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Retour aux bulles</span>
          </button>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {lab.huggingFaceOrgUrl && (
              <a
                href={lab.huggingFaceOrgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
              >
                <HuggingFaceIcon className="w-3.5 h-3.5" />
                <span>Hugging Face ↗</span>
              </a>
            )}
            <a
              href={lab.modelsDocUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <span>Docs officiels ↗</span>
            </a>
            <select
              aria-label="Changer de laboratoire"
              value={lab.id}
              onChange={(e) => {
                if (e.target.value === '__index__') {
                  onNavigate({ view: 'index' });
                } else {
                  onNavigate({ view: 'lab', labId: e.target.value });
                }
              }}
              className="rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs font-mono text-mono-sm focus:outline-none focus:border-light-primary dark:focus:border-dark-primary transition-colors duration-state-change"
            >
              <option value="__index__">Index complet ({MODELS.length} modèles)</option>
              {LABS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.popularity}/100)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
          <div className="lg:col-span-8 flex flex-col sm:flex-row sm:items-center gap-gutter-md sm:gap-gutter-lg">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center justify-center shrink-0 text-light-on-surface dark:text-dark-on-surface">
              <LabLogo labId={lab.id} className="w-8 h-8 sm:w-9 sm:h-9" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-gutter-md mb-gutter-xs">
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface">
                  {lab.name}
                </h1>
                <span
                  title={`${lab.country} (${lab.headquarters})`}
                  aria-label={`Pays : ${lab.country}`}
                  className="inline-flex items-center justify-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-2.5 py-gutter-xs text-[16px] leading-none select-none"
                >
                  <span aria-hidden="true">{lab.countryFlag}</span>
                </span>
                <span
                  role="status"
                  className="inline-flex items-center justify-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                >
                  {labModels.length} modèles
                </span>
              </div>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {lab.description}
              </p>
            </div>
          </div>

          {/* Métriques synthétiques à droite */}
          <div className="lg:col-span-4 grid grid-cols-3 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
            <div className="p-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-xs">
                Popularité
              </div>
              <div className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {lab.popularity}
              </div>
            </div>
            <div className="p-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-xs">
                Actifs SOTA
              </div>
              <div className="font-mono text-mono-lg text-light-secondary dark:text-dark-secondary tabular-nums">
                {String(lifecycleCounts.sota).padStart(2, '0')}
              </div>
            </div>
            <div className="p-gutter-md">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-xs">
                Archivés
              </div>
              <div className="font-mono text-mono-lg text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {String(archivedCount).padStart(2, '0')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Graphique d'évolution des modèles (hauteur fixe identique à la frame des bulles) avant la liste */}
      <LabEvolutionChart lab={lab} models={labModels} onNavigate={onNavigate} />

      {/* Onglets par catégorie + Filtre cycle de vie */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl pt-gutter-lg flex-1 flex flex-col">
        <div className="w-full">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div
              role="tablist"
              aria-label="Catégories de modèles"
              className="flex items-center gap-gutter-md md:gap-gutter-xl overflow-x-auto max-w-full"
            >
              {tabItems.map((tab, idx) => {
                const active = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setSelectedCategory(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`pb-gutter-md font-label text-label-lg border-b-2 transition-colors duration-state-change ease-state-change ${
                      active
                        ? 'text-light-on-surface dark:text-dark-on-surface border-light-primary dark:border-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant border-transparent hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Filtre état (Tous / État de l'art / Hors SOTA & Dépréciés) */}
            <div className="flex items-center gap-1 pb-gutter-sm">
              {(
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'sota', label: `SOTA (${lifecycleCounts.sota})` },
                  { id: 'archived', label: `Hors SOTA / Retirés (${archivedCount})` },
                ] as const
              ).map((opt) => {
                const active = lifecycleFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLifecycleFilter(opt.id)}
                    className={`px-gutter-sm py-1 rounded-full font-mono text-[11px] transition-colors duration-state-change ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Liste cartes mobile (< md) + tableau complet (md+) */}
          <div role="tabpanel" className="py-gutter-lg">
            {/* Cartes mobiles sans scroll horizontal */}
            <div className="md:hidden divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {filteredModels.map((model: AIModel) => {
                const subdued = isSubduedModel(model);
                return (
                  <article
                    key={model.id}
                    onClick={() => onNavigate({ view: 'model', modelId: model.id })}
                    className={`p-3.5 space-y-2.5 cursor-pointer transition-colors ${getRowSurfaceClasses(
                      model.lifecycle,
                    )}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span
                          className={`font-title text-title-md ${
                            subdued
                              ? 'text-[#444A4E] dark:text-[#9AA0A4]'
                              : 'text-light-on-surface dark:text-dark-on-surface'
                          }`}
                        >
                          {model.name}
                        </span>
                        <LifecycleBadge model={model} />
                      </div>
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                        {formatReleaseDate(model.releaseDate)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
                      <div>
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block text-[10px]">
                          Catégorie
                        </span>
                        <span className="text-light-on-surface dark:text-dark-on-surface">
                          {model.category}
                        </span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block text-[10px]">
                          {model.parametersDisplay ? 'Paramètres' : 'Contexte'}
                        </span>
                        <span className="text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {model.parametersDisplay ?? model.contextDisplay}
                        </span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block text-[10px]">
                          Tarif
                        </span>
                        <span className="text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {model.priceTableDisplay}
                        </span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block text-[10px]">
                          MMLU-Pro
                        </span>
                        <span className="text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {model.benchmarks.mmluPro !== null
                            ? `${model.benchmarks.mmluPro.toFixed(1)}%`
                            : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-1 flex items-center justify-between gap-2">
                      <ModelSourceLink model={model} variant="compact" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate({ view: 'model', modelId: model.id });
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
                        className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
                      >
                        Modèle{renderSortIndicator('name')}
                      </button>
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                    >
                      Catégorie
                    </th>
                    <th scope="col" className="py-gutter-sm px-gutter-md">
                      <button
                        type="button"
                        onClick={() => toggleSort('date')}
                        className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
                      >
                        Sortie{renderSortIndicator('date')}
                      </button>
                    </th>
                    {hasOpenWeights && (
                      <th scope="col" className="py-gutter-sm px-gutter-md">
                        <button
                          type="button"
                          onClick={() => toggleSort('params')}
                          className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
                        >
                          Paramètres{renderSortIndicator('params')}
                        </button>
                      </th>
                    )}
                    <th scope="col" className="py-gutter-sm px-gutter-md">
                      <button
                        type="button"
                        onClick={() => toggleSort('context')}
                        className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
                      >
                        Contexte{renderSortIndicator('context')}
                      </button>
                    </th>
                    <th scope="col" className="py-gutter-sm px-gutter-md">
                      <button
                        type="button"
                        onClick={() => toggleSort('price')}
                        className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
                      >
                        Entrée / Sortie (1M){renderSortIndicator('price')}
                      </button>
                    </th>
                    <th scope="col" className="py-gutter-sm px-gutter-md">
                      <button
                        type="button"
                        onClick={() => toggleSort('mmlu')}
                        className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
                      >
                        MMLU-Pro{renderSortIndicator('mmlu')}
                      </button>
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                    >
                      Source
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm pl-gutter-md pr-gutter-sm text-right font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                    >
                      Fiche
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredModels.map((model: AIModel) => {
                    const subdued = isSubduedModel(model);
                    return (
                      <tr
                        key={model.id}
                        onClick={() => onNavigate({ view: 'model', modelId: model.id })}
                        className={`border-b border-light-outline-variant dark:border-dark-outline-variant transition-colors duration-state-change ease-state-change cursor-pointer ${getRowSurfaceClasses(
                          model.lifecycle,
                        )}`}
                      >
                        <td className="py-gutter-md pl-gutter-sm pr-gutter-md">
                          <div className="flex flex-wrap items-center gap-gutter-sm">
                            <span
                              className={`font-title text-title-md ${
                                subdued
                                  ? 'text-[#444A4E] dark:text-[#9AA0A4]'
                                  : 'text-light-on-surface dark:text-dark-on-surface'
                              }`}
                            >
                              {model.name}
                            </span>
                            <LifecycleBadge model={model} />
                          </div>
                        </td>
                        <td className="py-gutter-md px-gutter-md font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                          {model.category}
                        </td>
                        <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatReleaseDate(model.releaseDate)}
                        </td>
                        {hasOpenWeights && (
                          <td
                            className={`py-gutter-md px-gutter-md font-mono text-mono-sm tabular-nums whitespace-nowrap ${
                              model.parametersDisplay
                                ? ''
                                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            }`}
                          >
                            {model.parametersDisplay ?? '—'}
                          </td>
                        )}
                        <td className="py-gutter-md px-gutter-md font-mono text-mono-md tabular-nums whitespace-nowrap">
                          {model.contextDisplay}
                        </td>
                        <td className="py-gutter-md px-gutter-md font-mono text-mono-md tabular-nums whitespace-nowrap">
                          {model.priceTableDisplay}
                        </td>
                        <td
                          className={`py-gutter-md px-gutter-md font-mono text-mono-md tabular-nums ${
                            model.benchmarks.mmluPro === null
                              ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                              : ''
                          }`}
                        >
                          {model.benchmarks.mmluPro !== null
                            ? `${model.benchmarks.mmluPro.toFixed(1)}%`
                            : '—'}
                        </td>
                        <td className="py-gutter-md px-gutter-md">
                          <ModelSourceLink model={model} variant="compact" />
                        </td>
                        <td className="py-gutter-md pl-gutter-md pr-gutter-sm text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate({ view: 'model', modelId: model.id });
                            }}
                            className={`font-label text-label-lg transition-colors duration-state-change ${
                              subdued
                                ? 'text-[#4C5256] dark:text-[#8E9498] hover:text-light-on-surface dark:hover:text-dark-on-surface'
                                : 'text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary'
                            }`}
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

            {/* Légende discrète des statuts */}
            <div className="mt-gutter-lg pt-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-wrap items-center gap-gutter-lg font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-2">
                <span className="inline-block w-3 h-3 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest" />
                État de l&apos;art / actif
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-block w-3 h-3 border border-light-outline-variant dark:border-dark-outline-variant bg-[#E4E8EB] dark:bg-[#1B2023]" />
                Ancienne génération (hors SOTA)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-block w-3 h-3 border border-light-outline-variant dark:border-dark-outline-variant bg-[#D8DDE1] dark:bg-[#171B1E]" />
                Hors service / déprécié
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
