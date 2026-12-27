import React, { useEffect, useMemo, useState } from 'react';
import type { AIModel, Route } from '../types';
import {
  buildCurlCommand,
  estimateInferenceVram,
  getFineTuningGuide,
  getImportSnippets,
  getOllamaModelUrl,
  getProviderOptionsForModel,
  getSamplePromptsForModel,
  isTextChatTestable,
  type CodeBlock,
  type TestProviderId,
} from '../utils/modelLabSnippets';

interface ModelLabDrawerProps {
  model: AIModel;
  successor?: AIModel;
  open: boolean;
  onClose: () => void;
  onNavigate: (route: Route) => void;
}

type DrawerTab = 'test' | 'python' | 'finetune';

interface TestResult {
  ok: boolean;
  content?: string;
  reasoning?: string;
  model?: string;
  usage?: { inputTokens: number | null; outputTokens: number | null } | null;
  latencyMs?: number;
  authMode?: 'byok' | 'server';
  error?: string;
  status?: number;
}

const SESSION_KEY_PREFIX = 'index-ia-byok-';

function loadSessionKey(providerId: TestProviderId): string {
  try {
    return window.sessionStorage.getItem(`${SESSION_KEY_PREFIX}${providerId}`) || '';
  } catch {
    return '';
  }
}

function saveSessionKey(providerId: TestProviderId, value: string): void {
  try {
    if (value.trim()) {
      window.sessionStorage.setItem(`${SESSION_KEY_PREFIX}${providerId}`, value.trim());
    } else {
      window.sessionStorage.removeItem(`${SESSION_KEY_PREFIX}${providerId}`);
    }
  } catch {
    // ignore storage errors
  }
}

const CopyableCodeCard: React.FC<{ block: CodeBlock }> = ({ block }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-sm overflow-hidden">
      <div className="px-gutter-md py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60">
        <div className="min-w-0">
          <div className="font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface truncate">
            {block.title}
          </div>
          <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {block.subtitle}
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
        >
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            {copied ? 'check' : 'content_copy'}
          </span>
          <span>{copied ? 'Copié' : 'Copier'}</span>
        </button>
      </div>
      <pre className="p-gutter-md overflow-x-auto font-mono text-[12px] leading-relaxed text-light-on-surface dark:text-dark-on-surface bg-light-surface dark:bg-dark-surface">
        <code>{block.code}</code>
      </pre>
    </div>
  );
};

export const ModelLabDrawer: React.FC<ModelLabDrawerProps> = ({
  model,
  successor,
  open,
  onClose,
  onNavigate,
}) => {
  const testable = useMemo(() => isTextChatTestable(model), [model]);
  const providerOptions = useMemo(() => getProviderOptionsForModel(model), [model]);
  const samplePrompts = useMemo(() => getSamplePromptsForModel(model), [model]);
  const importBlocks = useMemo(() => getImportSnippets(model), [model]);
  const fineTuneGuide = useMemo(() => getFineTuningGuide(model), [model]);
  const inferenceVram = useMemo(
    () => estimateInferenceVram(model.parametersB),
    [model.parametersB],
  );
  const ollamaUrl = useMemo(() => getOllamaModelUrl(model), [model]);

  const [activeTab, setActiveTab] = useState<DrawerTab>('python');
  const [serverProviders, setServerProviders] = useState<Record<string, boolean>>({});
  const [providerId, setProviderId] = useState<TestProviderId>(
    providerOptions[0]?.id ?? 'openrouter',
  );
  const [modelIdInput, setModelIdInput] = useState<string>(
    providerOptions[0]?.defaultModelId ?? model.apiId,
  );
  const [apiKey, setApiKey] = useState<string>('');
  const [showKey, setShowKey] = useState(false);
  const [prompt, setPrompt] = useState<string>(samplePrompts[0] ?? '');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [copiedCurl, setCopiedCurl] = useState(false);

  // Réinitialiser proprement quand le modèle change
  useEffect(() => {
    setActiveTab('python');
    const first = providerOptions[0];
    if (first) {
      setProviderId(first.id);
      setModelIdInput(first.defaultModelId);
      setApiKey(loadSessionKey(first.id));
    }
    setPrompt(samplePrompts[0] ?? '');
    setResult(null);
  }, [model.id, testable, providerOptions, samplePrompts]);

  // Charger les fournisseurs ayant une clé par défaut côté serveur Heroku
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch('/api/providers')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.providers) return;
        setServerProviders(data.providers);
        // Si le fournisseur courant n'a pas de clé serveur mais qu'un autre en a une, le présélectionner
        setProviderId((currentId) => {
          if (data.providers[currentId] || loadSessionKey(currentId)) return currentId;
          const ready = providerOptions.find((opt) => data.providers[opt.id]);
          if (ready) {
            setModelIdInput(ready.defaultModelId);
            setApiKey(loadSessionKey(ready.id));
            return ready.id;
          }
          return currentId;
        });
      })
      .catch(() => {
        // Fallback silencieux si serveur API indisponible
      });
    return () => {
      cancelled = true;
    };
  }, [open, providerOptions]);

  // Fermer sur Escape + bloquer le scroll arrière-plan quand ouvert
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const activeProvider =
    providerOptions.find((o) => o.id === providerId) ?? providerOptions[0];
  const hasServerKey = Boolean(serverProviders[activeProvider.id]);
  const curlCommand = buildCurlCommand(activeProvider, modelIdInput, prompt);

  const handleChangeProvider = (nextId: TestProviderId) => {
    setProviderId(nextId);
    const opt = providerOptions.find((o) => o.id === nextId);
    if (opt) setModelIdInput(opt.defaultModelId);
    setApiKey(loadSessionKey(nextId));
    setResult(null);
  };

  const handleChangeKey = (val: string) => {
    setApiKey(val);
    saveSessionKey(activeProvider.id, val);
  };

  const handleCopyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curlCommand);
      setCopiedCurl(true);
      window.setTimeout(() => setCopiedCurl(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleRunTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || running) return;

    setRunning(true);
    setResult(null);
    try {
      const res = await fetch('/api/test-model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: activeProvider.id,
          modelId: modelIdInput.trim() || activeProvider.defaultModelId,
          prompt: prompt.trim(),
          apiKey: apiKey.trim() || undefined,
          maxTokens: 512,
        }),
      });
      const data = (await res.json().catch(() => null)) as TestResult | null;
      if (!data) {
        setResult({
          ok: false,
          status: res.status,
          error: `Réponse inattendue du serveur (HTTP ${res.status}).`,
        });
      } else {
        setResult(data);
      }
    } catch (err) {
      setResult({
        ok: false,
        error: `Impossible de joindre le proxy /api/test-model (${err instanceof Error ? err.message : 'erreur réseau'}).`,
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Tester et importer ${model.name}`}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/35 dark:bg-black/60 backdrop-blur-[1px] transition-opacity"
        aria-hidden="true"
      />

      {/* Panneau latéral 1px */}
      <div className="relative z-10 w-full max-w-2xl h-full bg-light-surface dark:bg-dark-surface border-l border-light-outline-variant dark:border-dark-outline-variant flex flex-col shadow-2xl">
        {/* En-tête du Drawer */}
        <div className="px-4 sm:px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center justify-between gap-gutter-md shrink-0">
          <div className="min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Laboratoire · Tester &amp; Code
            </div>
            <h2 className="font-display text-title-lg font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
              {model.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le panneau Tester & Code"
            className="w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Barre d'onglets 1px */}
        <div
          role="tablist"
          aria-label="Modes du laboratoire modèle"
          className="grid grid-cols-3 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shrink-0"
        >
          {(
            [
              { id: 'python', label: 'Python & Local', icon: 'code' },
              { id: 'test', label: 'Tester (cURL)', icon: 'terminal' },
              { id: 'finetune', label: 'Fine-tuning', icon: 'tune' },
            ] as Array<{ id: DrawerTab; label: string; icon: string }>
          ).map((tab, idx) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`px-2 sm:px-gutter-sm py-gutter-sm flex items-center justify-center gap-1 sm:gap-1.5 font-label text-[11px] sm:text-label-sm uppercase transition-colors ${
                  idx < 2
                    ? 'border-r border-light-outline-variant dark:border-dark-outline-variant'
                    : ''
                } ${
                  selected
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] hidden sm:inline-block" aria-hidden="true">
                  {tab.icon}
                </span>
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Contenu défilable */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-gutter-lg py-gutter-lg space-y-gutter-lg">
          {model.lifecycle === 'deprecated' && (
            <div className="p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-[#E4E8EB] dark:bg-[#1B2023] text-body-sm text-light-on-surface dark:text-dark-on-surface flex flex-col gap-gutter-xs">
              <div className="font-label text-label-sm uppercase">Modèle hors service</div>
              <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Cet endpoint est archivé ou retiré par son éditeur. Les appels API directs peuvent échouer.
              </p>
              {successor && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate({ view: 'model', modelId: successor.id });
                  }}
                  className="self-start font-label text-label-sm underline underline-offset-4 text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary"
                >
                  Basculer vers {successor.name} →
                </button>
              )}
            </div>
          )}

          {/* ===================== ONGLET 1 : TESTER (cURL + EXÉCUTION) ===================== */}
          {activeTab === 'test' && (
            <div className="space-y-gutter-lg">
              {!testable ? (
                <div className="p-gutter-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest space-y-gutter-sm">
                  <div className="font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface">
                    Modèle spécialisé ({model.category})
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Le test conversationnel en direct par texte est conçu pour les modèles LLM, Code, Raisonnement, RAG et Omnicanal. Pour importer et tester ce modèle {model.category}, utilisez l&apos;extrait prêt à copier dans l&apos;onglet <strong>Python &amp; Local</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('python')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs font-label text-label-sm uppercase"
                  >
                    <span>Voir le code Python</span>
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRunTest} className="space-y-gutter-md">
                  {/* Fournisseur + Modèle ID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <div className="relative border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-sm py-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors">
                      <span className="block font-mono text-[10px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Fournisseur API
                      </span>
                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                          {activeProvider.label}
                        </span>
                        <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true">
                          expand_more
                        </span>
                      </div>
                      <select
                        id="drawer-provider-select"
                        aria-label="Fournisseur API"
                        value={activeProvider.id}
                        onChange={(e) => handleChangeProvider(e.target.value as TestProviderId)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      >
                        {providerOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                            {serverProviders[opt.id] ? ' (Clé serveur prête)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <label className="block border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-sm py-gutter-xs">
                      <span className="block font-mono text-[10px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Identifiant envoyé (model)
                      </span>
                      <input
                        type="text"
                        value={modelIdInput}
                        onChange={(e) => setModelIdInput(e.target.value)}
                        className="w-full mt-0.5 bg-transparent font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface focus:outline-none"
                      />
                    </label>
                  </div>

                  {/* Clé API BYOK + statut clé serveur Heroku */}
                  <div className="border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-sm py-gutter-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                      <span className="font-mono text-[10px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Clé API ({activeProvider.envVar})
                      </span>
                      {hasServerKey && !apiKey.trim() ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-light-secondary dark:text-dark-secondary">
                          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                          Clé serveur active (BYOK optionnel)
                        </span>
                      ) : apiKey.trim() ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-light-secondary dark:text-dark-secondary">
                          Mode BYOK · Session navigateur uniquement
                        </span>
                      ) : (
                        <a
                          href={activeProvider.docsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-[10px] underline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary dark:hover:text-dark-secondary"
                        >
                          Obtenir une clé ↗
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-gutter-xs">
                      <input
                        type={showKey ? 'text' : 'password'}
                        value={apiKey}
                        onChange={(e) => handleChangeKey(e.target.value)}
                        placeholder={
                          hasServerKey
                            ? 'Laisser vide pour utiliser la clé serveur par défaut, ou coller votre clé BYOK...'
                            : `${activeProvider.keyHint} (jamais stockée sur le serveur)`
                        }
                        autoComplete="off"
                        className="w-full bg-transparent font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey((s) => !s)}
                        aria-label={showKey ? 'Masquer la clé' : 'Afficher la clé'}
                        className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          {showKey ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                      {apiKey && (
                        <button
                          type="button"
                          onClick={() => handleChangeKey('')}
                          className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                        >
                          Effacer
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Champ de saisie du prompt */}
                  <div className="space-y-gutter-xs">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                      <label
                        htmlFor="drawer-prompt-input"
                        className="font-mono text-[11px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        Votre prompt
                      </label>
                      <div className="flex flex-wrap gap-1">
                        {samplePrompts.map((sample, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setPrompt(sample)}
                            className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary dark:hover:border-dark-primary hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
                          >
                            Exemple {idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      id="drawer-prompt-input"
                      rows={3}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Saisissez un prompt pour tester le modèle et générer la requête cURL..."
                      className="w-full p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary resize-y"
                    />
                  </div>

                  {/* Bouton d'exécution */}
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Proxy sécurisé <code className="text-light-on-surface dark:text-dark-on-surface">/api/test-model</code> · zéro stockage
                    </span>
                    <button
                      type="submit"
                      disabled={running || !prompt.trim()}
                      className="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-lg py-gutter-xs font-label text-label-lg transition-colors hover:bg-light-tertiary dark:hover:bg-dark-tertiary disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        {running ? 'hourglass_top' : 'play_arrow'}
                      </span>
                      <span>{running ? 'Exécution...' : 'Exécuter le test'}</span>
                    </button>
                  </div>

                  {/* Zone de résultat en direct */}
                  {result && (
                    <div
                      className={`border p-gutter-md space-y-gutter-sm ${
                        result.ok
                          ? 'border-light-secondary dark:border-dark-secondary bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest'
                          : 'border-red-500/60 bg-red-500/5'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-gutter-xs font-mono text-[11px]">
                        <span
                          className={
                            result.ok
                              ? 'text-light-secondary dark:text-dark-secondary uppercase font-medium'
                              : 'text-red-600 dark:text-red-400 uppercase font-medium'
                          }
                        >
                          {result.ok
                            ? `Réponse · ${result.model ?? modelIdInput}`
                            : `Erreur${result.status ? ` HTTP ${result.status}` : ''}`}
                        </span>
                        <div className="flex items-center gap-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {result.authMode && (
                            <span>{result.authMode === 'server' ? 'Clé serveur' : 'BYOK'}</span>
                          )}
                          {typeof result.latencyMs === 'number' && (
                            <span>{(result.latencyMs / 1000).toFixed(2)}s</span>
                          )}
                          {result.usage &&
                            (result.usage.inputTokens !== null ||
                              result.usage.outputTokens !== null) && (
                              <span>
                                {result.usage.inputTokens ?? '—'} in /{' '}
                                {result.usage.outputTokens ?? '—'} out
                              </span>
                            )}
                        </div>
                      </div>

                      {result.ok ? (
                        <>
                          {result.reasoning && (
                            <details className="border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xs">
                              <summary className="cursor-pointer font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                Chaîne de raisonnement
                              </summary>
                              <pre className="mt-2 whitespace-pre-wrap font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {result.reasoning}
                              </pre>
                            </details>
                          )}
                          <div className="font-body text-body-md leading-relaxed text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap">
                            {result.content}
                          </div>
                        </>
                      ) : (
                        <p className="font-body text-body-sm text-red-700 dark:text-red-300">
                          {result.error}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Commande cURL générée en temps réel */}
                  <div className="border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-sm overflow-hidden">
                    <div className="px-gutter-md py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60">
                      <div>
                        <div className="font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface">
                          Requête cURL équivalente (en direct)
                        </div>
                        <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Se met à jour automatiquement selon votre prompt et le fournisseur
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyCurl}
                        className="shrink-0 inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          {copiedCurl ? 'check' : 'content_copy'}
                        </span>
                        <span>{copiedCurl ? 'Copié' : 'Copier cURL'}</span>
                      </button>
                    </div>
                    <pre className="p-gutter-md overflow-x-auto font-mono text-[12px] leading-relaxed text-light-on-surface dark:text-dark-on-surface bg-light-surface dark:bg-dark-surface">
                      <code>{curlCommand}</code>
                    </pre>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ===================== ONGLET 2 : PYTHON & LOCAL ===================== */}
          {activeTab === 'python' && (
            <div className="space-y-gutter-md">
              <div className="p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex flex-wrap items-center justify-between gap-gutter-sm">
                <div>
                  <span className="block font-mono text-[10px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {model.openWeights ? 'Empreinte matérielle estimée' : 'Mode d’accès'}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                    {inferenceVram}
                  </span>
                </div>
                {model.openWeights && (model.huggingFaceUrl || ollamaUrl) && (
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    {model.huggingFaceUrl && (
                      <a
                        href={model.huggingFaceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-1 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                      >
                        <span>Ouvrir sur Hugging Face</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {ollamaUrl && (
                      <a
                        href={ollamaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-1 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                      >
                        <span>Ouvrir sur Ollama</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {importBlocks.map((block, idx) => (
                <CopyableCodeCard key={idx} block={block} />
              ))}
            </div>
          )}

          {/* ===================== ONGLET 3 : FINE-TUNING ===================== */}
          {activeTab === 'finetune' && (
            <div className="space-y-gutter-md">
              <div className="p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest space-y-gutter-xs">
                <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface">
                    {fineTuneGuide.methodLabel}
                  </span>
                  <span
                    className={`font-mono text-[11px] px-2 py-0.5 rounded-full border ${
                      fineTuneGuide.supported
                        ? 'border-light-secondary/40 dark:border-dark-secondary/40 text-light-secondary dark:text-dark-secondary'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {fineTuneGuide.vramEstimate}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {fineTuneGuide.summary}
                </p>
              </div>

              {fineTuneGuide.blocks.map((block, idx) => (
                <CopyableCodeCard key={idx} block={block} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
