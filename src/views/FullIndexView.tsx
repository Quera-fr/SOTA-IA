import React, { useMemo, useState } from 'react';
import { LABS, LABS_BY_ID } from '../data/labs';
import {
  CATEGORY_LABELS,
  getAllCategories,
  getLifecycleCounts,
  isSubduedModel,
  MODELS,
} from '../data/models';
import { AGENTS } from '../data/agents';
import { LabLogo } from '../components/LabLogo';
import {
  formatReleaseDate,
  getRowSurfaceClasses,
  LifecycleBadge,
  ModelSourceLink,
} from '../components/ModelSourceLink';
import type { ModelCategory, Route } from '../types';

interface FullIndexViewProps {
  onNavigate: (route: Route) => void;
}

type SortKey =
  | 'default'
  | 'name'
  | 'lab'
  | 'country'
  | 'date'
  | 'params'
  | 'context'
  | 'price'
  | 'mmlu';
type LifecycleFilter = 'all' | 'sota' | 'archived';
type SizeFilter = 'all' | '<2' | '<10' | '<30' | '<50' | '50+';

const LIFECYCLE_ORDER = { sota: 0, legacy: 1, deprecated: 2 } as const;

const SIZE_FILTER_LABELS: Record<SizeFilter, string> = {
  all: 'Toutes',
  '<2': '< 2B',
  '<10': '< 10B',
  '<30': '< 30B',
  '<50': '< 50B',
  '50+': '50B et +',
};

export const FullIndexView: React.FC<FullIndexViewProps> = ({ onNavigate }) => {
  const allCategories = useMemo(() => getAllCategories(), []);
  const counts = useMemo(() => getLifecycleCounts(MODELS), []);

  const [query, setQuery] = useState('');
  const [selectedLab, setSelectedLab] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ModelCategory>('all');
  const [lifecycleFilter, setLifecycleFilter] = useState<LifecycleFilter>('all');
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>('all');
  const [openWeightsOnly, setOpenWeightsOnly] = useState(false);
  const [referenceOnly, setReferenceOnly] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [compareSelection, setCompareSelection] = useState<string[]>([]);

  const filteredModels = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = MODELS.filter((m) => {
      if (selectedLab !== 'all' && m.labId !== selectedLab) return false;
      if (selectedCategory !== 'all' && m.category !== selectedCategory) return false;
      if (openWeightsOnly && !m.openWeights) return false;
      if (referenceOnly && m.badge !== 'Référence') return false;
      if (lifecycleFilter === 'sota' && m.lifecycle !== 'sota') return false;
      if (lifecycleFilter === 'archived' && m.lifecycle === 'sota') return false;
      if (sizeFilter !== 'all') {
        if (typeof m.parametersB !== 'number') return false;
        if (sizeFilter === '<2' && !(m.parametersB < 2)) return false;
        if (sizeFilter === '<10' && !(m.parametersB < 10)) return false;
        if (sizeFilter === '<30' && !(m.parametersB < 30)) return false;
        if (sizeFilter === '<50' && !(m.parametersB < 50)) return false;
        if (sizeFilter === '50+' && !(m.parametersB >= 50)) return false;
      }
      if (q) {
        const lab = LABS_BY_ID[m.labId];
        const labName = lab?.name.toLowerCase() ?? '';
        const country = lab?.country.toLowerCase() ?? '';
        const haystack =
          `${m.name} ${m.apiId} ${labName} ${country} ${m.category} ${m.description} ${m.license ?? ''} ${m.parametersDisplay ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      switch (sortKey) {
        case 'default': {
          // SOTA en premier, puis Ancienne gén., puis Hors service ; au sein de chaque groupe par popularité labo puis date
          const lcDiff = LIFECYCLE_ORDER[a.lifecycle] - LIFECYCLE_ORDER[b.lifecycle];
          if (lcDiff !== 0) return lcDiff;
          const popA = LABS_BY_ID[a.labId]?.popularity ?? 0;
          const popB = LABS_BY_ID[b.labId]?.popularity ?? 0;
          if (popA !== popB) return popB - popA;
          return b.releaseDate.localeCompare(a.releaseDate);
        }
        case 'name':
          return a.name.localeCompare(b.name) * mul;
        case 'lab': {
          const labA = LABS_BY_ID[a.labId]?.name ?? '';
          const labB = LABS_BY_ID[b.labId]?.name ?? '';
          return labA.localeCompare(labB) * mul;
        }
        case 'country': {
          const cA = LABS_BY_ID[a.labId]?.country ?? '';
          const cB = LABS_BY_ID[b.labId]?.country ?? '';
          return cA.localeCompare(cB, 'fr') * mul;
        }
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
  }, [
    query,
    selectedLab,
    selectedCategory,
    lifecycleFilter,
    sizeFilter,
    openWeightsOnly,
    referenceOnly,
    sortKey,
    sortDir,
  ]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(
        key === 'name' || key === 'lab' || key === 'country' || key === 'price' ? 'asc' : 'desc',
      );
    }
  };

  const toggleCompare = (modelId: string) => {
    setCompareSelection((prev) => {
      if (prev.includes(modelId)) {
        return prev.filter((id) => id !== modelId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), modelId];
      }
      return [...prev, modelId];
    });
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
    setSelectedLab('all');
    setSelectedCategory('all');
    setLifecycleFilter('all');
    setSizeFilter('all');
    setOpenWeightsOnly(false);
    setReferenceOnly(false);
    setSortKey('default');
    setSortDir('desc');
  };

  const hasActiveFilters =
    query !== '' ||
    selectedLab !== 'all' ||
    selectedCategory !== 'all' ||
    lifecycleFilter !== 'all' ||
    sizeFilter !== 'all' ||
    openWeightsOnly ||
    referenceOnly;

  const archivedTotal = counts.legacy + counts.deprecated;

  return (
    <div className="flex-1 flex flex-col animate-surface-enter">
      {/* En-tête de l'index complet */}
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
            <button
              type="button"
              onClick={() => onNavigate({ view: 'agents-index' })}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary"
            >
              <span>Index Agents ({AGENTS.length})</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
            {compareSelection.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareSelection([])}
                className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface px-gutter-sm py-gutter-xs"
              >
                Effacer ({compareSelection.length})
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  view: 'compare',
                  modelIds:
                    compareSelection.length >= 2
                      ? compareSelection
                      : compareSelection.length === 1
                        ? [
                            compareSelection[0],
                            compareSelection[0] === 'gpt-6-3-astra'
                              ? 'claude-fable-5-2'
                              : 'gpt-6-3-astra',
                          ]
                        : ['gpt-6-3-astra', 'claude-fable-5-2', 'gemini-4-neon'],
                })
              }
              className="inline-flex items-center gap-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-tertiary dark:hover:bg-dark-tertiary"
            >
              <span>
                {compareSelection.length >= 2
                  ? `Comparer (${compareSelection.length})`
                  : 'Ouvrir le comparateur'}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
          <div className="max-w-2xl">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
              Index complet des modèles
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Historique complet des {MODELS.length} modèles sortis par les {LABS.length} laboratoires. Les modèles hors état de l&apos;art ou retirés du service apparaissent en gris.
            </p>
          </div>
          <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {filteredModels.length} / {MODELS.length} affichés · {counts.sota} SOTA · {archivedTotal} archivés
          </div>
        </div>
      </section>

      {/* Barre de filtres architecturale 1px */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
        <div className="flex flex-col lg:flex-row lg:items-stretch">
          <label className="lg:flex-[1.3] lg:min-w-[175px] px-gutter-md py-gutter-md border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm cursor-text hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60 focus-within:bg-light-surface-container-low/60 dark:focus-within:bg-dark-surface-container-low/60 transition-colors duration-state-change">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Modèle, API ID, licence..."
              aria-label="Rechercher un modèle"
              className="w-full bg-transparent text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-body text-body-md focus:outline-none"
            />
          </label>

          <div className="relative lg:flex-1 lg:min-w-[140px] px-gutter-md py-gutter-md border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-xs cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low focus-within:bg-light-surface-container-low dark:focus-within:bg-dark-surface-container-low transition-colors duration-state-change">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0 pointer-events-none">
              Labo
            </span>
            <span className="inline-flex items-center gap-0.5 min-w-0 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface pointer-events-none">
              <span className="truncate">
                {selectedLab === 'all'
                  ? `Tous (${LABS.length})`
                  : (LABS_BY_ID[selectedLab]?.name ?? selectedLab)}
              </span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                expand_more
              </span>
            </span>
            <select
              id="filter-lab"
              aria-label="Filtrer par laboratoire"
              value={selectedLab}
              onChange={(e) => setSelectedLab(e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              <option value="all">Tous ({LABS.length})</option>
              {LABS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative lg:flex-[1.2] lg:min-w-[175px] px-gutter-md py-gutter-md border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-xs cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low focus-within:bg-light-surface-container-low dark:focus-within:bg-dark-surface-container-low transition-colors duration-state-change">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0 pointer-events-none">
              Catégorie
            </span>
            <span className="inline-flex items-center gap-0.5 min-w-0 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface pointer-events-none">
              <span className="truncate">
                {selectedCategory === 'all'
                  ? `Toutes (${allCategories.length})`
                  : CATEGORY_LABELS[selectedCategory]}
              </span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                expand_more
              </span>
            </span>
            <select
              id="filter-cat"
              aria-label="Filtrer par catégorie"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'all' | ModelCategory)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              <option value="all">Toutes ({allCategories.length})</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="relative lg:flex-1 lg:min-w-[140px] px-gutter-md py-gutter-md border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-xs cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low focus-within:bg-light-surface-container-low dark:focus-within:bg-dark-surface-container-low transition-colors duration-state-change">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0 pointer-events-none">
              État
            </span>
            <span className="inline-flex items-center gap-0.5 min-w-0 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface pointer-events-none">
              <span className="truncate">
                {lifecycleFilter === 'all'
                  ? `Tous (${MODELS.length})`
                  : lifecycleFilter === 'sota'
                    ? `SOTA (${counts.sota})`
                    : `Archivés (${archivedTotal})`}
              </span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                expand_more
              </span>
            </span>
            <select
              id="filter-lifecycle"
              aria-label="Filtrer par état"
              value={lifecycleFilter}
              onChange={(e) => setLifecycleFilter(e.target.value as LifecycleFilter)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              <option value="all">Tous ({MODELS.length})</option>
              <option value="sota">SOTA ({counts.sota})</option>
              <option value="archived">Archivés ({archivedTotal})</option>
            </select>
          </div>

          <div className="relative lg:flex-[0.85] lg:min-w-[125px] px-gutter-md py-gutter-md border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-xs cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low focus-within:bg-light-surface-container-low dark:focus-within:bg-dark-surface-container-low transition-colors duration-state-change">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0 pointer-events-none">
              Taille
            </span>
            <span className="inline-flex items-center gap-0.5 min-w-0 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface pointer-events-none">
              <span className="truncate">{SIZE_FILTER_LABELS[sizeFilter]}</span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                expand_more
              </span>
            </span>
            <select
              id="filter-size"
              aria-label="Filtrer par taille de modèle"
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value as SizeFilter)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              <option value="all">Toutes</option>
              <option value="<2">&lt; 2B</option>
              <option value="<10">&lt; 10B</option>
              <option value="<30">&lt; 30B</option>
              <option value="<50">&lt; 50B</option>
              <option value="50+">50B et +</option>
            </select>
          </div>

          <div className="grid grid-cols-2 lg:flex lg:shrink-0 items-stretch">
            <label
              title="Afficher uniquement les modèles Open Weights"
              className="px-gutter-md py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center gap-1.5 cursor-pointer select-none hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change whitespace-nowrap"
            >
              <input
                id="filter-open"
                type="checkbox"
                checked={openWeightsOnly}
                onChange={(e) => setOpenWeightsOnly(e.target.checked)}
                className="w-4 h-4 rounded-sm border-light-outline-variant dark:border-dark-outline-variant text-light-secondary focus:ring-0 accent-accent cursor-pointer"
              />
              <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface uppercase">
                Open
              </span>
            </label>

            <label
              title="Afficher uniquement les modèles phares (Référence) de chaque laboratoire"
              className="px-gutter-md py-gutter-md flex items-center justify-center gap-1.5 cursor-pointer select-none hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change whitespace-nowrap"
            >
              <input
                id="filter-reference"
                type="checkbox"
                checked={referenceOnly}
                onChange={(e) => setReferenceOnly(e.target.checked)}
                className="w-4 h-4 rounded-sm border-light-outline-variant dark:border-dark-outline-variant text-light-secondary focus:ring-0 accent-accent cursor-pointer"
              />
              <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface uppercase">
                Référence
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* Tableau complet (md+) + cartes mobiles (< md) */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-lg flex-1">
        {filteredModels.length === 0 ? (
          <div className="py-section text-center border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mb-gutter-sm">
              Aucun modèle ne correspond à ces filtres.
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
            {/* Vue cartes mobiles (< md) sans scroll horizontal */}
            <div className="md:hidden divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {filteredModels.map((model) => {
                const lab = LABS_BY_ID[model.labId];
                const isChecked = compareSelection.includes(model.id);
                const subdued = isSubduedModel(model);

                return (
                  <article
                    key={model.id}
                    onClick={() => onNavigate({ view: 'model', modelId: model.id })}
                    className={`p-3.5 space-y-2.5 cursor-pointer transition-colors ${getRowSurfaceClasses(
                      model.lifecycle,
                      isChecked,
                    )}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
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
                        <div className="mt-1 flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          <LabLogo labId={lab.id} className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{lab.name}</span>
                          <span aria-label={lab.country}>{lab.countryFlag}</span>
                          <span>·</span>
                          <span className="font-mono text-[11px] tabular-nums">
                            {formatReleaseDate(model.releaseDate)}
                          </span>
                        </div>
                      </div>
                      <label
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 shrink-0 py-0.5 font-mono text-[10px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCompare(model.id)}
                          aria-label={`Sélectionner ${model.name} pour comparaison`}
                          className="w-4 h-4 rounded-sm accent-accent cursor-pointer"
                        />
                        <span>Cmp</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
                      <div>
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block text-[10px]">
                          {model.parametersDisplay ? 'Paramètres' : 'Catégorie'}
                        </span>
                        <span className="text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {model.parametersDisplay ?? model.category}
                        </span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block text-[10px]">
                          Contexte
                        </span>
                        <span className="text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {model.contextDisplay}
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
                  <th
                    scope="col"
                    className="py-gutter-sm pl-gutter-sm pr-gutter-sm w-10 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  >
                    Cmp
                  </th>
                  <th scope="col" className="py-gutter-sm pr-gutter-md">
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Modèle{renderSortArrow('name')}
                    </button>
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-sm">
                    <button
                      type="button"
                      onClick={() => toggleSort('lab')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Labo{renderSortArrow('lab')}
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
                  <th scope="col" className="py-gutter-sm px-gutter-sm">
                    <button
                      type="button"
                      onClick={() => toggleSort('date')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Sortie{renderSortArrow('date')}
                    </button>
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-sm">
                    <button
                      type="button"
                      onClick={() => toggleSort('params')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Paramètres{renderSortArrow('params')}
                    </button>
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-sm">
                    <button
                      type="button"
                      onClick={() => toggleSort('context')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Contexte{renderSortArrow('context')}
                    </button>
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-sm">
                    <button
                      type="button"
                      onClick={() => toggleSort('price')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      API (1M){renderSortArrow('price')}
                    </button>
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-sm">
                    <button
                      type="button"
                      onClick={() => toggleSort('mmlu')}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      MMLU-Pro{renderSortArrow('mmlu')}
                    </button>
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
                {filteredModels.map((model) => {
                  const lab = LABS_BY_ID[model.labId];
                  const isChecked = compareSelection.includes(model.id);
                  const subdued = isSubduedModel(model);

                  return (
                    <tr
                      key={model.id}
                      onClick={() => onNavigate({ view: 'model', modelId: model.id })}
                      className={`border-b border-light-outline-variant dark:border-dark-outline-variant transition-colors duration-state-change ease-state-change cursor-pointer ${getRowSurfaceClasses(
                        model.lifecycle,
                        isChecked,
                      )}`}
                    >
                      <td
                        className="py-gutter-md pl-gutter-sm pr-gutter-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCompare(model.id)}
                          aria-label={`Sélectionner ${model.name} pour comparaison`}
                          className="w-4 h-4 rounded-sm border-light-outline-variant dark:border-dark-outline-variant accent-accent cursor-pointer"
                        />
                      </td>
                      <td className="py-gutter-md pr-gutter-md">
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
                      <td className="py-gutter-md px-gutter-sm whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigate({ view: 'lab', labId: lab.id });
                          }}
                          className="inline-flex items-center gap-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                        >
                          <LabLogo labId={lab.id} className="w-4 h-4 shrink-0" />
                          <span>{lab.name}</span>
                        </button>
                      </td>
                      <td
                        className="py-gutter-md px-gutter-sm text-center whitespace-nowrap"
                        title={`${lab.country} (${lab.headquarters})`}
                      >
                        <span
                          className="text-[16px] leading-none select-none"
                          role="img"
                          aria-label={lab.country}
                        >
                          {lab.countryFlag}
                        </span>
                      </td>
                      <td className="py-gutter-md px-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                        {formatReleaseDate(model.releaseDate)}
                      </td>
                      <td
                        className={`py-gutter-md px-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap ${
                          model.parametersDisplay
                            ? ''
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {model.parametersDisplay ?? '—'}
                      </td>
                      <td className="py-gutter-md px-gutter-sm font-mono text-mono-md tabular-nums whitespace-nowrap">
                        {model.contextDisplay}
                      </td>
                      <td className="py-gutter-md px-gutter-sm font-mono text-mono-md tabular-nums whitespace-nowrap">
                        {model.priceTableDisplay}
                      </td>
                      <td
                        className={`py-gutter-md px-gutter-sm font-mono text-mono-md tabular-nums ${
                          model.benchmarks.mmluPro === null
                            ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            : ''
                        }`}
                      >
                        {model.benchmarks.mmluPro !== null
                          ? `${model.benchmarks.mmluPro.toFixed(1)}%`
                          : '—'}
                      </td>
                      <td className="py-gutter-md px-gutter-sm">
                        <ModelSourceLink model={model} variant="compact" />
                      </td>
                      <td className="py-gutter-md pl-gutter-sm pr-gutter-sm text-right whitespace-nowrap">
                        <span
                          className={`font-label text-label-lg ${
                            subdued
                              ? 'text-[#4C5256] dark:text-[#8E9498] hover:text-light-on-surface dark:hover:text-dark-on-surface'
                              : 'text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary'
                          }`}
                        >
                          Ouvrir →
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        )}

        {/* Légende discrète des états */}
        <div className="mt-gutter-lg pt-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-wrap items-center gap-gutter-lg font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-3 h-3 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest" />
            État de l&apos;art / actif ({counts.sota})
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-3 h-3 border border-light-outline-variant dark:border-dark-outline-variant bg-[#E4E8EB] dark:bg-[#1B2023]" />
            Ancienne génération / hors SOTA ({counts.legacy})
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-3 h-3 border border-light-outline-variant dark:border-dark-outline-variant bg-[#D8DDE1] dark:bg-[#171B1E]" />
            Hors service / déprécié ({counts.deprecated})
          </span>
        </div>
      </section>
    </div>
  );
};
