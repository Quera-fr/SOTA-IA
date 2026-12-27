import React, { useState } from 'react';
import { LABS_BY_ID } from '../data/labs';
import { isSubduedModel, MODELS_BY_ID } from '../data/models';
import { LabLogo } from '../components/LabLogo';
import {
  formatReleaseDate,
  LifecycleBadge,
  ModelSourceLink,
} from '../components/ModelSourceLink';
import { ModelLabDrawer } from '../components/ModelLabDrawer';
import type { AIModel, BenchmarkScores, Route } from '../types';

interface ModelDetailViewProps {
  model: AIModel;
  onNavigate: (route: Route) => void;
}

const BENCHMARK_ROWS: Array<{
  key: keyof BenchmarkScores;
  label: string;
  domain: string;
}> = [
  { key: 'mmluPro', label: 'MMLU-Pro', domain: 'Connaissances générales' },
  { key: 'humanEval', label: 'HumanEval', domain: 'Génération de code' },
  { key: 'mmmu', label: 'MMMU', domain: 'Compréhension visuelle' },
  { key: 'gpqaDiamond', label: 'GPQA Diamond', domain: 'Raisonnement scientifique' },
];

export const ModelDetailView: React.FC<ModelDetailViewProps> = ({ model, onNavigate }) => {
  const lab = LABS_BY_ID[model.labId];
  const peers = model.peerIds
    .map((id) => MODELS_BY_ID[id])
    .filter((m): m is AIModel => Boolean(m));
  const successor = model.successorId ? MODELS_BY_ID[model.successorId] : undefined;
  const subdued = isSubduedModel(model);

  const [copied, setCopied] = useState(false);
  const [labDrawerOpen, setLabDrawerOpen] = useState(false);

  const handleCopyApiId = async () => {
    try {
      await navigator.clipboard.writeText(model.apiId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked silently
    }
  };

  const hasAnyBenchmark =
    model.benchmarks.mmluPro !== null ||
    model.benchmarks.humanEval !== null ||
    model.benchmarks.mmmu !== null ||
    model.benchmarks.gpqaDiamond !== null;

  return (
    <div className="flex-1 flex flex-col animate-surface-enter">
      {/* Bandeau d'état pour les modèles hors SOTA ou hors service */}
      {subdued && (
        <div
          role="note"
          className={`px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm ${
            model.lifecycle === 'deprecated'
              ? 'bg-[#D8DDE1] dark:bg-[#171B1E] text-[#3F4448] dark:text-[#9CA2A6]'
              : 'bg-[#E4E8EB] dark:bg-[#1B2023] text-[#454A4E] dark:text-[#A4AAAE]'
          }`}
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {model.lifecycle === 'deprecated' ? 'archive' : 'history'}
            </span>
            <span className="font-body text-body-md">
              {model.lifecycle === 'deprecated'
                ? 'Ce modèle n’est plus en service sur l’API officielle (archivé / déprécié).'
                : 'Modèle d’ancienne génération : toujours accessible mais dépassé par l’état de l’art actuel.'}
            </span>
          </div>
          {successor && (
            <button
              type="button"
              onClick={() => onNavigate({ view: 'model', modelId: successor.id })}
              className="shrink-0 font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary transition-colors underline underline-offset-4"
            >
              Successeur recommandé : {successor.name} →
            </button>
          )}
        </div>
      )}

      {/* En-tête de fiche modèle */}
      <section
        className={`px-4 sm:px-gutter-lg md:px-gutter-xl pt-gutter-lg pb-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant ${
          subdued ? 'bg-[#ECEFF1]/60 dark:bg-[#161A1D]/60' : ''
        }`}
      >
        <div className="mb-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'lab', labId: lab.id })}
            className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <LabLogo labId={lab.id} className="w-4 h-4" />
            <span>{lab.name} · Modèles</span>
          </button>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <ModelSourceLink model={model} variant="pill" />
            <button
              type="button"
              onClick={() => setLabDrawerOpen(true)}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                terminal
              </span>
              <span>Tester &amp; Code</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  view: 'compare',
                  modelIds: [model.id, ...peers.slice(0, 1).map((p) => p.id)],
                })
              }
              className="inline-flex items-center justify-center rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-tertiary dark:hover:bg-dark-tertiary"
            >
              Comparer avec un autre modèle
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-gutter-md mb-gutter-xs">
              <h1
                className={`font-display text-display-lg-mobile md:text-display-lg ${
                  subdued
                    ? 'text-[#474D51] dark:text-[#A0A6AA]'
                    : 'text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {model.name}
              </h1>
              {model.lifecycle === 'sota' ? (
                <span
                  role="status"
                  className="inline-flex items-center rounded-full bg-light-secondary-container dark:bg-dark-secondary-container px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-secondary-container dark:text-dark-on-secondary-container uppercase"
                >
                  {model.status}
                </span>
              ) : (
                <LifecycleBadge model={model} />
              )}
            </div>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-2xl">
              {model.description}
            </p>
          </div>

          <div className="lg:col-span-4 lg:text-right space-y-gutter-sm">
            <div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block mb-gutter-xs">
                Identifiant API / Repo
              </span>
              <button
                type="button"
                onClick={handleCopyApiId}
                title="Copier l'identifiant API"
                className="inline-flex items-center gap-gutter-sm font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary transition-colors duration-state-change break-all"
              >
                <span>{model.apiId}</span>
                <span className="material-symbols-outlined text-[15px] shrink-0" aria-hidden="true">
                  {copied ? 'check' : 'content_copy'}
                </span>
              </button>
              {copied && (
                <span className="block font-mono text-mono-sm text-light-secondary dark:text-dark-secondary mt-gutter-xs">
                  Copié dans le presse-papiers
                </span>
              )}
            </div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sortie : {formatReleaseDate(model.releaseDate)}
              {model.parametersDisplay ? ` · ${model.parametersDisplay} paramètres` : ''}
              {model.license ? ` · ${model.license}` : ''}
            </div>
          </div>
        </div>
      </section>

      {/* Bloc 1 : API, Prix & Limites techniques */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            01 · API, Prix &amp; Limites techniques
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tarification par million de tokens
          </span>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            model.parametersDisplay ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
          } border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest`}
        >
          {model.parametersDisplay && (
            <div className="p-gutter-lg border-b sm:border-r lg:border-b-0 border-light-outline-variant dark:border-dark-outline-variant">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
                Paramètres (Open)
              </div>
              <div className="font-mono text-mono-lg text-light-secondary dark:text-dark-secondary tabular-nums">
                {model.parametersDisplay}
              </div>
              <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
                {model.license ?? 'Open Weights'}
              </div>
            </div>
          )}
          <div className="p-gutter-lg border-b sm:border-r lg:border-b-0 border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Entrée API
            </div>
            <div className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {model.inputPriceDisplay}
            </div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
              {model.inputPriceNote}
            </div>
          </div>

          <div className="p-gutter-lg border-b lg:border-r lg:border-b-0 border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Sortie API
            </div>
            <div className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {model.outputPriceDisplay}
            </div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
              {model.outputPriceNote}
            </div>
          </div>

          <div className="p-gutter-lg border-b sm:border-b-0 sm:border-r border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Fenêtre de contexte
            </div>
            <div className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {model.contextFullDisplay}
            </div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
              {model.contextDetail}
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase mb-gutter-sm">
              Latence &amp; Débit
            </div>
            <div className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {model.latencyDisplay}
            </div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
              {model.throughputDisplay}
            </div>
          </div>
        </div>
      </section>

      {/* Bloc 2 : Benchmarks & Performances */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            02 · Benchmarks &amp; Performances
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Comparé aux modèles phares
          </span>
        </div>

        {hasAnyBenchmark ? (
          <>
            {/* Vue cartes mobiles (< sm) sans scroll horizontal */}
            <div className="sm:hidden divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {BENCHMARK_ROWS.map((row) => {
                const scores = [
                  model.benchmarks[row.key],
                  ...peers.map((p) => p.benchmarks[row.key]),
                ];
                const validScores = scores.filter((v): v is number => v !== null);
                const bestScore = validScores.length > 0 ? Math.max(...validScores) : null;
                const selfVal = model.benchmarks[row.key];

                return (
                  <div key={row.key} className="py-3 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {row.label}
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {row.domain}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
                      <div className="p-2 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
                        <span className="block text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {model.name}
                        </span>
                        <span
                          className={`tabular-nums ${
                            selfVal !== null && selfVal === bestScore
                              ? 'text-light-secondary dark:text-dark-secondary font-medium'
                              : 'text-light-on-surface dark:text-dark-on-surface'
                          }`}
                        >
                          {selfVal !== null ? `${selfVal.toFixed(1)}%` : '—'}
                        </span>
                      </div>
                      {peers.map((peer) => {
                        const val = peer.benchmarks[row.key];
                        return (
                          <button
                            key={peer.id}
                            type="button"
                            onClick={() => onNavigate({ view: 'model', modelId: peer.id })}
                            className="text-left p-2 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest"
                          >
                            <span className="block text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {peer.name}
                            </span>
                            <span
                              className={`tabular-nums ${
                                val !== null && val === bestScore
                                  ? 'text-light-on-surface dark:text-dark-on-surface font-medium'
                                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                              }`}
                            >
                              {val !== null ? `${val.toFixed(1)}%` : '—'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden sm:block w-full overflow-x-auto">
              <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <th
                    scope="col"
                    className="py-gutter-sm pr-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  >
                    Évaluation
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  >
                    Domaine
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface dark:text-dark-on-surface uppercase"
                  >
                    {model.name}
                  </th>
                  {peers.map((peer, idx) => (
                    <th
                      key={peer.id}
                      scope="col"
                      className={`py-gutter-sm ${
                        idx === peers.length - 1 ? 'pl-gutter-lg text-right' : 'px-gutter-lg'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate({ view: 'model', modelId: peer.id })}
                        className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hover:text-light-secondary dark:hover:text-dark-secondary transition-colors duration-state-change"
                      >
                        {peer.name}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BENCHMARK_ROWS.map((row) => {
                  const scores = [
                    model.benchmarks[row.key],
                    ...peers.map((p) => p.benchmarks[row.key]),
                  ];
                  const validScores = scores.filter((v): v is number => v !== null);
                  const bestScore = validScores.length > 0 ? Math.max(...validScores) : null;
                  const selfVal = model.benchmarks[row.key];

                  return (
                    <tr
                      key={row.key}
                      className="border-b border-light-outline-variant dark:border-dark-outline-variant"
                    >
                      <td className="py-gutter-md pr-gutter-lg font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {row.label}
                      </td>
                      <td className="py-gutter-md px-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {row.domain}
                      </td>
                      <td
                        className={`py-gutter-md px-gutter-lg font-mono text-mono-md tabular-nums ${
                          selfVal !== null && selfVal === bestScore
                            ? 'text-light-secondary dark:text-dark-secondary font-medium'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {selfVal !== null ? `${selfVal.toFixed(1)}%` : '—'}
                      </td>
                      {peers.map((peer, idx) => {
                        const val = peer.benchmarks[row.key];
                        return (
                          <td
                            key={peer.id}
                            className={`py-gutter-md font-mono text-mono-md tabular-nums ${
                              idx === peers.length - 1 ? 'pl-gutter-lg text-right' : 'px-gutter-lg'
                            } ${
                              val !== null && val === bestScore
                                ? 'text-light-on-surface dark:text-dark-on-surface'
                                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            }`}
                          >
                            {val !== null ? `${val.toFixed(1)}%` : '—'}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        ) : (
          <div className="border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
                Modalité spécialisée ({model.category})
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Les benchmarks textuels MMLU-Pro, HumanEval et GPQA ne s&apos;appliquent pas à cette catégorie. Évaluez ce modèle sur sa latence ({model.latencyDisplay}) et son coût unitaire ({model.priceTableDisplay}).
              </p>
            </div>
            {peers.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    view: 'compare',
                    modelIds: [model.id, ...peers.map((p) => p.id)],
                  })
                }
                className="shrink-0 font-label text-label-lg text-light-secondary dark:text-dark-secondary hover:underline"
              >
                Comparer avec {peers[0].name} →
              </button>
            )}
          </div>
        )}
      </section>

      {/* Bloc 3 & 4 : Cas d'usage & Abonnements */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <div className="lg:col-span-6 lg:pr-gutter-xl lg:border-r border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-lg">
            03 · Cas d&apos;usage recommandés
          </h2>
          <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-b border-light-outline-variant dark:border-dark-outline-variant">
            {model.useCases.map((uc) => (
              <li
                key={uc.title}
                className="py-gutter-md flex items-baseline justify-between gap-gutter-md"
              >
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {uc.title}
                </span>
                <span
                  className={`font-mono text-mono-sm shrink-0 ${
                    uc.rating === 'Optimal'
                      ? 'text-light-secondary dark:text-dark-secondary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {uc.rating}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-lg">
            04 · Abonnements &amp; Accès
          </h2>
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-b border-light-outline-variant dark:border-dark-outline-variant">
            {model.accessPlans.map((plan) => (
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
      </section>

      <ModelLabDrawer
        model={model}
        successor={successor}
        open={labDrawerOpen}
        onClose={() => setLabDrawerOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
};
