import React, { useMemo, useState } from 'react';
import { LABS, LABS_BY_ID } from '../data/labs';
import { getModelsByLab, isSubduedModel, MODELS, MODELS_BY_ID } from '../data/models';
import { LabLogo } from '../components/LabLogo';
import {
  formatReleaseDate,
  LifecycleBadge,
  ModelSourceLink,
} from '../components/ModelSourceLink';
import type { AIModel, BenchmarkScores, Route } from '../types';

interface CompareViewProps {
  initialModelIds: string[];
  onNavigate: (route: Route) => void;
  onUpdateCompareIds: (ids: string[]) => void;
}

const BENCHMARKS: Array<{
  key: keyof BenchmarkScores;
  label: string;
  domain: string;
}> = [
  { key: 'mmluPro', label: 'MMLU-Pro', domain: 'Connaissances générales' },
  { key: 'humanEval', label: 'HumanEval', domain: 'Génération de code' },
  { key: 'mmmu', label: 'MMMU', domain: 'Compréhension visuelle' },
  { key: 'gpqaDiamond', label: 'GPQA Diamond', domain: 'Raisonnement scientifique' },
];

export const CompareView: React.FC<CompareViewProps> = ({
  initialModelIds,
  onNavigate,
  onUpdateCompareIds,
}) => {
  const validInitial = useMemo(() => {
    const cleaned = initialModelIds.filter((id) => Boolean(MODELS_BY_ID[id])).slice(0, 3);
    if (cleaned.length >= 2) return cleaned;
    if (cleaned.length === 1) {
      const peer = MODELS_BY_ID[cleaned[0]].peerIds[0] ?? 'claude-fable-5-2';
      return [cleaned[0], peer !== cleaned[0] ? peer : 'gpt-6-3-astra'];
    }
    return ['gpt-6-3-astra', 'claude-fable-5-2'];
  }, [initialModelIds]);

  const [selectedIds, setSelectedIds] = useState<string[]>(validInitial);
  const [monthlyInputM, setMonthlyInputM] = useState<number>(10);
  const [monthlyOutputM, setMonthlyOutputM] = useState<number>(3);

  React.useEffect(() => {
    setSelectedIds(validInitial);
  }, [validInitial]);

  const models: AIModel[] = selectedIds
    .map((id) => MODELS_BY_ID[id])
    .filter((m): m is AIModel => Boolean(m));

  const handleSlotChange = (index: number, newModelId: string) => {
    const next = [...selectedIds];
    next[index] = newModelId;
    setSelectedIds(next);
    onUpdateCompareIds(next);
  };

  const handleAddThird = () => {
    if (selectedIds.length >= 3) return;
    const candidate =
      MODELS.find(
        (m) => !selectedIds.includes(m.id) && m.lifecycle === 'sota' && m.badge === 'Référence',
      )?.id ??
      MODELS.find((m) => !selectedIds.includes(m.id))?.id ??
      'gemini-4-neon';
    const next = [...selectedIds, candidate];
    setSelectedIds(next);
    onUpdateCompareIds(next);
  };

  const handleRemoveSlot = (index: number) => {
    if (selectedIds.length <= 2) return;
    const next = selectedIds.filter((_, i) => i !== index);
    setSelectedIds(next);
    onUpdateCompareIds(next);
  };

  const estimatedCosts = models.map((m) => {
    if (m.inputPrice === null || m.outputPrice === null) return null;
    return m.inputPrice * monthlyInputM + m.outputPrice * monthlyOutputM;
  });

  const validCosts = estimatedCosts.filter((c): c is number => c !== null);
  const lowestCost = validCosts.length > 0 ? Math.min(...validCosts) : null;
  const maxContext = Math.max(...models.map((m) => m.contextTokens));

  return (
    <div className="flex-1 flex flex-col animate-surface-enter">
      {/* En-tête du comparateur */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl pt-gutter-lg pb-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="mb-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'index' })}
            className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Index complet</span>
          </button>

          {selectedIds.length < 3 && (
            <button
              type="button"
              onClick={handleAddThird}
              className="inline-flex items-center gap-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-tertiary dark:hover:bg-dark-tertiary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Ajouter un 3e modèle</span>
            </button>
          )}
        </div>

        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
          Comparateur technique
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl">
          Comparez tarifs API, fenêtres de contexte, latence et benchmarks côte à côte, y compris entre générations actuelles et modèles archivés.
        </p>
      </section>

      {/* Sélecteurs de modèles en colonnes */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div
          className={`grid grid-cols-1 ${
            models.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          } border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest`}
        >
          {models.map((model, idx) => {
            const lab = LABS_BY_ID[model.labId];
            const subdued = isSubduedModel(model);
            return (
              <div
                key={`${idx}-${model.id}`}
                className={`p-gutter-lg ${
                  subdued ? 'bg-[#E4E8EB]/85 dark:bg-[#1A1F22]' : ''
                } ${
                  idx < models.length - 1
                    ? 'border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between gap-gutter-sm mb-gutter-md">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                      Modèle 0{idx + 1}
                    </span>
                    <LifecycleBadge model={model} />
                  </div>
                  {selectedIds.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-danger transition-colors"
                    >
                      Retirer ×
                    </button>
                  )}
                </div>

                <select
                  aria-label={`Choisir le modèle ${idx + 1}`}
                  value={model.id}
                  onChange={(e) => handleSlotChange(idx, e.target.value)}
                  className="w-full rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-title text-title-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary mb-gutter-md"
                >
                  {LABS.map((l) => (
                    <optgroup key={l.id} label={l.name}>
                      {getModelsByLab(l.id).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.category}
                          {m.lifecycle === 'deprecated'
                            ? ' · Hors service'
                            : m.lifecycle === 'legacy'
                              ? ' · Hors SOTA'
                              : ''}
                          )
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>

                <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-sm">
                  <div className="flex items-center gap-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <LabLogo labId={lab.id} className="w-5 h-5" />
                    <span className="font-mono text-mono-sm">
                      {lab.name} · {formatReleaseDate(model.releaseDate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <ModelSourceLink model={model} variant="compact" />
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'model', modelId: model.id })}
                      className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface uppercase hover:text-light-secondary dark:hover:text-dark-secondary"
                    >
                      Fiche →
                    </button>
                  </div>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {model.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Matrice API, Contexte & Latence */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            01 · Spécifications &amp; Tarifs API
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            USD par million de tokens
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <th className="py-gutter-sm pr-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase w-56">
                  Critère
                </th>
                {models.map((m, idx) => (
                  <th
                    key={`${idx}-${m.id}`}
                    className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface dark:text-dark-on-surface uppercase"
                  >
                    {m.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <td className="py-gutter-md pr-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Statut &amp; Sortie
                </td>
                {models.map((m, idx) => (
                  <td
                    key={`${idx}-${m.id}`}
                    className="py-gutter-md px-gutter-lg font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    {m.status} · {formatReleaseDate(m.releaseDate)}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <td className="py-gutter-md pr-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Paramètres (Open Source)
                </td>
                {models.map((m, idx) => (
                  <td
                    key={`${idx}-${m.id}`}
                    className={`py-gutter-md px-gutter-lg font-mono text-mono-md tabular-nums ${
                      m.parametersDisplay
                        ? 'text-light-on-surface dark:text-dark-on-surface'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {m.parametersDisplay ?? 'Non communiqué (propriétaire)'}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <td className="py-gutter-md pr-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Identifiant API / Repo
                </td>
                {models.map((m, idx) => (
                  <td
                    key={`${idx}-${m.id}`}
                    className="py-gutter-md px-gutter-lg font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface break-all"
                  >
                    {m.apiId}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <td className="py-gutter-md pr-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Entrée / Sortie (1M)
                </td>
                {models.map((m, idx) => (
                  <td
                    key={`${idx}-${m.id}`}
                    className="py-gutter-md px-gutter-lg font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
                  >
                    {m.priceTableDisplay}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <td className="py-gutter-md pr-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Fenêtre de contexte
                </td>
                {models.map((m, idx) => (
                  <td
                    key={`${idx}-${m.id}`}
                    className={`py-gutter-md px-gutter-lg font-mono text-mono-md tabular-nums ${
                      m.contextTokens === maxContext
                        ? 'text-light-secondary dark:text-dark-secondary font-medium'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {m.contextFullDisplay}
                    <span className="block font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {m.contextDetail}
                    </span>
                  </td>
                ))}
              </tr>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <td className="py-gutter-md pr-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Latence &amp; Débit
                </td>
                {models.map((m, idx) => (
                  <td
                    key={`${idx}-${m.id}`}
                    className="py-gutter-md px-gutter-lg font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums"
                  >
                    {m.latencyDisplay}
                    <span className="block font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {m.throughputDisplay}
                    </span>
                  </td>
                ))}
              </tr>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <td className="py-gutter-md pr-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Licence &amp; Accès
                </td>
                {models.map((m, idx) => (
                  <td
                    key={`${idx}-${m.id}`}
                    className="py-gutter-md px-gutter-lg font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    <div>{m.license ?? (m.openWeights ? 'Open Weights' : 'Propriétaire')}</div>
                    <div className="mt-gutter-xs">
                      <ModelSourceLink model={m} variant="compact" />
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Benchmarks comparés */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            02 · Benchmarks comparés
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Scores sur 100
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <th className="py-gutter-sm pr-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase w-56">
                  Évaluation
                </th>
                {models.map((m, idx) => (
                  <th
                    key={`${idx}-${m.id}`}
                    className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface dark:text-dark-on-surface uppercase"
                  >
                    {m.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BENCHMARKS.map((row) => {
                const values = models.map((m) => m.benchmarks[row.key]);
                const valid = values.filter((v): v is number => v !== null);
                const best = valid.length > 0 ? Math.max(...valid) : null;

                return (
                  <tr
                    key={row.key}
                    className="border-b border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <td className="py-gutter-md pr-gutter-lg">
                      <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {row.label}
                      </div>
                      <div className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {row.domain}
                      </div>
                    </td>
                    {models.map((m, idx) => {
                      const score = m.benchmarks[row.key];
                      const isBest = score !== null && score === best;
                      return (
                        <td key={`${idx}-${m.id}`} className="py-gutter-md px-gutter-lg align-middle">
                          {score !== null ? (
                            <div className="space-y-gutter-xs">
                              <div
                                className={`font-mono text-mono-md tabular-nums ${
                                  isBest
                                    ? 'text-light-secondary dark:text-dark-secondary font-medium'
                                    : 'text-light-on-surface dark:text-dark-on-surface'
                                }`}
                              >
                                {score.toFixed(1)}%
                              </div>
                              <div className="w-full h-[3px] bg-light-surface-container-high dark:bg-dark-surface-container-high">
                                <div
                                  className={`h-full ${
                                    isBest
                                      ? 'bg-accent'
                                      : 'bg-light-on-surface-variant dark:bg-dark-on-surface-variant'
                                  }`}
                                  style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                                />
                              </div>
                            </div>
                          ) : (
                            <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Simulateur de coût mensuel API */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            03 · Estimation de coût mensuel API
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Simulation basée sur les tarifs publics standards
          </span>
        </div>

        <div className="border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
          <div className="grid grid-cols-1 md:grid-cols-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div className="p-gutter-lg border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center justify-between mb-gutter-sm">
                <label
                  htmlFor="sim-input"
                  className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                >
                  Tokens d&apos;entrée / mois
                </label>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {monthlyInputM}M tokens
                </span>
              </div>
              <input
                id="sim-input"
                type="range"
                min={1}
                max={200}
                step={1}
                value={monthlyInputM}
                onChange={(e) => setMonthlyInputM(Number(e.target.value))}
                className="w-full accent-accent cursor-pointer"
              />
            </div>

            <div className="p-gutter-lg">
              <div className="flex items-center justify-between mb-gutter-sm">
                <label
                  htmlFor="sim-output"
                  className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                >
                  Tokens de sortie / mois
                </label>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {monthlyOutputM}M tokens
                </span>
              </div>
              <input
                id="sim-output"
                type="range"
                min={1}
                max={100}
                step={1}
                value={monthlyOutputM}
                onChange={(e) => setMonthlyOutputM(Number(e.target.value))}
                className="w-full accent-accent cursor-pointer"
              />
            </div>
          </div>

          <div
            className={`grid grid-cols-1 ${
              models.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
            }`}
          >
            {models.map((m, idx) => {
              const cost = estimatedCosts[idx];
              const isCheapest = cost !== null && lowestCost !== null && cost === lowestCost;

              return (
                <div
                  key={`${idx}-${m.id}`}
                  className={`p-gutter-lg ${
                    idx < models.length - 1
                      ? 'border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {m.name}
                    </span>
                    {isCheapest && (
                      <span className="inline-flex items-center rounded-full bg-light-secondary-container dark:bg-dark-secondary-container px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-secondary-container dark:text-dark-on-secondary-container uppercase">
                        Plus économique
                      </span>
                    )}
                  </div>
                  <div
                    className={`font-mono text-mono-lg tabular-nums ${
                      isCheapest
                        ? 'text-light-secondary dark:text-dark-secondary'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {cost !== null ? `$${cost.toFixed(2)} / mois` : 'Facturation unitaire'}
                  </div>
                  <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
                    {cost !== null
                      ? `${monthlyInputM}M × $${m.inputPrice} + ${monthlyOutputM}M × $${m.outputPrice}`
                      : m.priceTableDisplay}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
