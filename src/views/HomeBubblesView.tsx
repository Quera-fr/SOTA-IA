import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LABS } from '../data/labs';
import { CATEGORY_LABELS, getAllCategories, getModelsByLab } from '../data/models';
import { LabLogo } from '../components/LabLogo';
import type { Lab, LabLimit, ModelCategory, Route } from '../types';

interface HomeBubblesViewProps {
  labLimit: LabLimit;
  selectedCategory: 'all' | ModelCategory;
  onChangeLabLimit: (limit: LabLimit) => void;
  onChangeCategory: (category: 'all' | ModelCategory) => void;
  onNavigate: (route: Route) => void;
}

interface BubbleState {
  lab: Lab;
  size: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  frozen: boolean;
}

const REF_WIDTH = 1180;
const REF_HEIGHT = 640;
const LIMIT_OPTIONS: LabLimit[] = [10, 15, 20, 30];

function getScaleForVisibleCount(count: number): number {
  if (count <= 10) return 1;
  if (count <= 15) return 0.85;
  if (count <= 20) return 0.76;
  return 0.66;
}

export const HomeBubblesView: React.FC<HomeBubblesViewProps> = ({
  labLimit,
  selectedCategory,
  onChangeLabLimit,
  onChangeCategory,
  onNavigate,
}) => {
  const allCategories = useMemo(() => getAllCategories(), []);

  const matchingLabs = useMemo(() => {
    if (selectedCategory === 'all') return LABS;
    return LABS.filter((lab) =>
      getModelsByLab(lab.id).some((m) => m.category === selectedCategory),
    );
  }, [selectedCategory]);

  const visibleLabs = useMemo(
    () => matchingLabs.slice(0, labLimit),
    [matchingLabs, labLimit],
  );

  const [viewportFactor, setViewportFactor] = useState<number>(1);
  const countScale = getScaleForVisibleCount(visibleLabs.length);
  const sizeScale = countScale * viewportFactor;

  const layerRef = useRef<HTMLDivElement | null>(null);
  const bubbleElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const stateRef = useRef<BubbleState[]>([]);

  const [prefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [hoveredLab, setHoveredLab] = useState<Lab | null>(null);

  useEffect(() => {
    if (hoveredLab && !visibleLabs.some((l) => l.id === hoveredLab.id)) {
      setHoveredLab(null);
    }
  }, [visibleLabs, hoveredLab]);

  // Adapte finement l'échelle si la hauteur d'écran est compacte (ex. laptop 13")
  useEffect(() => {
    const updateFactor = () => {
      const rect = layerRef.current?.getBoundingClientRect();
      if (!rect || rect.height <= 0) return;
      const heightRatio = Math.min(1, Math.max(0.74, rect.height / 620));
      setViewportFactor((prev) => (Math.abs(prev - heightRatio) > 0.03 ? heightRatio : prev));
    };
    updateFactor();
    window.addEventListener('resize', updateFactor);
    return () => window.removeEventListener('resize', updateFactor);
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const pad = 16;
    const prevMap = new Map(stateRef.current.map((s) => [s.lab.id, s]));

    const buildStates = () => {
      const rect = layer.getBoundingClientRect();
      const maxW = Math.max(rect.width || REF_WIDTH, 320);
      const maxH = Math.max(rect.height || REF_HEIGHT, 420);
      const scaleX = maxW / REF_WIDTH;
      const scaleY = maxH / REF_HEIGHT;

      const nextStates: BubbleState[] = visibleLabs.map((lab) => {
        const size = Math.max(60, Math.round(lab.bubbleSize * sizeScale));
        const prev = prevMap.get(lab.id);
        const rawX = prev ? prev.x : lab.initialX * scaleX;
        const rawY = prev ? prev.y : lab.initialY * scaleY;
        const x = Math.min(Math.max(rawX, pad), Math.max(pad, maxW - pad - size));
        const y = Math.min(Math.max(rawY, pad), Math.max(pad, maxH - pad - size));
        return {
          lab,
          size,
          x,
          y,
          vx: prev ? prev.vx : lab.vx,
          vy: prev ? prev.vy : lab.vy,
          frozen: false,
        };
      });

      const gap = visibleLabs.length >= 25 ? 7 : visibleLabs.length >= 16 ? 10 : 14;
      for (let iter = 0; iter < 24; iter++) {
        for (let i = 0; i < nextStates.length; i++) {
          const a = nextStates[i];
          for (let j = i + 1; j < nextStates.length; j++) {
            const b = nextStates[j];
            const dx = b.x + b.size / 2 - (a.x + a.size / 2);
            const dy = b.y + b.size / 2 - (a.y + a.size / 2);
            const dist = Math.hypot(dx, dy) || 1;
            const minDist = (a.size + b.size) / 2 + gap;
            if (dist < minDist) {
              const push = (minDist - dist) * 0.25;
              const nx = dx / dist;
              const ny = dy / dist;
              a.x = Math.min(Math.max(a.x - nx * push, pad), Math.max(pad, maxW - pad - a.size));
              a.y = Math.min(Math.max(a.y - ny * push, pad), Math.max(pad, maxH - pad - a.size));
              b.x = Math.min(Math.max(b.x + nx * push, pad), Math.max(pad, maxW - pad - b.size));
              b.y = Math.min(Math.max(b.y + ny * push, pad), Math.max(pad, maxH - pad - b.size));
            }
          }
        }
      }

      stateRef.current = nextStates;

      for (const b of stateRef.current) {
        const el = bubbleElsRef.current[b.lab.id];
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
        }
      }
    };

    buildStates();

    const handleResize = () => {
      const rect = layer.getBoundingClientRect();
      const maxW = Math.max(rect.width || REF_WIDTH, 320);
      const maxH = Math.max(rect.height || REF_HEIGHT, 420);
      for (const b of stateRef.current) {
        b.x = Math.min(Math.max(b.x, pad), Math.max(pad, maxW - pad - b.size));
        b.y = Math.min(Math.max(b.y, pad), Math.max(pad, maxH - pad - b.size));
        const el = bubbleElsRef.current[b.lab.id];
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
        }
      }
    };

    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const minGap = visibleLabs.length >= 25 ? 7 : visibleLabs.length >= 16 ? 11 : 14;

    const tick = () => {
      if (!prefersReducedMotion) {
        const rect = layer.getBoundingClientRect();
        const maxW = Math.max(rect.width || REF_WIDTH, 320);
        const maxH = Math.max(rect.height || REF_HEIGHT, 420);
        const items = stateRef.current;

        for (let i = 0; i < items.length; i++) {
          const b = items[i];
          if (b.frozen) continue;

          b.x += b.vx;
          b.y += b.vy;

          if (b.x <= pad) {
            b.x = pad;
            b.vx = Math.abs(b.vx);
          }
          if (b.x + b.size >= maxW - pad) {
            b.x = Math.max(pad, maxW - pad - b.size);
            b.vx = -Math.abs(b.vx);
          }
          if (b.y <= pad) {
            b.y = pad;
            b.vy = Math.abs(b.vy);
          }
          if (b.y + b.size >= maxH - pad) {
            b.y = Math.max(pad, maxH - pad - b.size);
            b.vy = -Math.abs(b.vy);
          }

          for (let j = i + 1; j < items.length; j++) {
            const o = items[j];
            const cx1 = b.x + b.size / 2;
            const cy1 = b.y + b.size / 2;
            const cx2 = o.x + o.size / 2;
            const cy2 = o.y + o.size / 2;
            const dx = cx2 - cx1;
            const dy = cy2 - cy1;
            const dist = Math.hypot(dx, dy) || 1;
            const minDist = (b.size + o.size) / 2 + minGap;
            if (dist < minDist) {
              const overlap = (minDist - dist) * 0.03;
              const nx = dx / dist;
              const ny = dy / dist;
              if (!b.frozen) {
                b.x -= nx * overlap;
                b.y -= ny * overlap;
              }
              if (!o.frozen) {
                o.x += nx * overlap;
                o.y += ny * overlap;
              }
            }
          }

          const el = bubbleElsRef.current[b.lab.id];
          if (el) {
            el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [visibleLabs, sizeScale, prefersReducedMotion]);

  const setLabFrozen = (labId: string, isFrozen: boolean) => {
    const item = stateRef.current.find((b) => b.lab.id === labId);
    if (item) {
      item.frozen = isFrozen;
    }
    if (isFrozen) {
      const lab = visibleLabs.find((l) => l.id === labId) ?? null;
      setHoveredLab(lab);
    } else {
      setHoveredLab((current) => (current?.id === labId ? null : current));
    }
  };

  const getIconSizeClass = (px: number) => {
    if (px >= 145) return 'w-10 h-10';
    if (px >= 120) return 'w-8 h-8';
    if (px >= 96) return 'w-7 h-7';
    if (px >= 76) return 'w-6 h-6';
    return 'w-5 h-5';
  };

  const getLabMatchingModelCount = (labId: string) => {
    const list = getModelsByLab(labId);
    if (selectedCategory === 'all') return list.length;
    return list.filter((m) => m.category === selectedCategory).length;
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col animate-surface-enter">
      {/* En-tête compact sur une ligne — Index Complet en haut à droite, filtres sous le texte */}
      <section className="px-gutter-lg md:px-gutter-xl pt-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant shrink-0">
        {/* Bouton Index Complet maintenu en haut à droite (même hauteur que sur 03 / Fiche modèle) */}
        <div className="mb-gutter-sm flex items-center justify-end">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'index' })}
            className="inline-flex items-center gap-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-tertiary dark:hover:bg-dark-tertiary whitespace-nowrap"
          >
            <span>Index Complet</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div>
          <h1 className="font-display text-display-lg-mobile md:text-[38px] md:leading-[44px] lg:text-display-lg text-light-on-surface dark:text-dark-on-surface md:whitespace-nowrap mb-gutter-xs">
            L&apos;écosystème IA par popularité
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            La taille de chaque bulle reflète l&apos;adoption actuelle du laboratoire. Survolez pour figer, cliquez pour explorer l&apos;ensemble de ses modèles sortis.
          </p>
        </div>

        {/* Boutons Labos (10/15/20/30) et filtre Catégorie placés sous le texte */}
        <div className="mt-gutter-md flex flex-wrap items-center gap-gutter-sm md:gap-gutter-md">
          {/* 1. Nombre de bulles */}
          <div
            role="group"
            aria-label="Nombre d'entreprises affichées"
            className="inline-flex items-center border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-full p-0.5"
          >
            <span className="pl-gutter-sm pr-1.5 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hidden sm:inline">
              Labos
            </span>
            {LIMIT_OPTIONS.map((count) => {
              const active = labLimit === count;
              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeLabLimit(count)}
                  className={`px-2.5 py-1 rounded-full font-mono text-mono-sm tabular-nums transition-colors duration-state-change ease-state-change ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>

          {/* 2. Filtre Catégorie */}
          <div
            className={`relative inline-flex items-center gap-1.5 border rounded-full px-gutter-md py-1 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest cursor-pointer hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change ${
              selectedCategory !== 'all'
                ? 'border-light-secondary dark:border-dark-secondary'
                : 'border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0 pointer-events-none">
              Catégorie
            </span>
            <span className="inline-flex items-center gap-0.5 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface pointer-events-none">
              <span>{selectedCategory === 'all' ? 'Toutes' : CATEGORY_LABELS[selectedCategory]}</span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                expand_more
              </span>
            </span>
            <select
              id="home-category-filter"
              aria-label="Filtrer par catégorie"
              value={selectedCategory}
              onChange={(e) => onChangeCategory(e.target.value as 'all' | ModelCategory)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              <option value="all">Toutes</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Champ cinétique ouvert — occupe exactement le reste du viewport sans scroll */}
      <section
        id="bubble-arena"
        aria-label="Entreprises d'IA populaires"
        className="relative flex-1 min-h-[480px] md:min-h-0 overflow-hidden bg-light-surface dark:bg-dark-surface"
      >
        {/* Lignes de repère architecturales subtiles 1px */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-2 md:grid-cols-4"
        >
          <div className="border-r border-light-outline-variant dark:border-dark-outline-variant opacity-40" />
          <div className="hidden md:block border-r border-light-outline-variant dark:border-dark-outline-variant opacity-40" />
          <div className="hidden md:block border-r border-light-outline-variant dark:border-dark-outline-variant opacity-40" />
          <div />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-rows-2">
          <div className="border-b border-light-outline-variant dark:border-dark-outline-variant opacity-40" />
          <div />
        </div>

        {/* Repère de filtre actif en haut à gauche si une catégorie est filtrée */}
        {selectedCategory !== 'all' && (
          <div className="absolute top-gutter-md left-gutter-lg z-30 inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span>
              {CATEGORY_LABELS[selectedCategory]} · {visibleLabs.length} laboratoire
              {visibleLabs.length > 1 ? 's' : ''}
            </span>
            <button
              type="button"
              onClick={() => onChangeCategory('all')}
              className="ml-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
              aria-label="Réinitialiser le filtre catégorie"
            >
              ×
            </button>
          </div>
        )}

        {/* Repère discret au survol en bas à droite de l'arène */}
        {hoveredLab && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute bottom-gutter-md right-gutter-lg z-30 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
          >
            {hoveredLab.name} ·{' '}
            {selectedCategory === 'all'
              ? `${hoveredLab.categoriesSummary} · ${getLabMatchingModelCount(hoveredLab.id)} modèles`
              : `${getLabMatchingModelCount(hoveredLab.id)} modèle${
                  getLabMatchingModelCount(hoveredLab.id) > 1 ? 's' : ''
                } ${CATEGORY_LABELS[selectedCategory]}`}
          </div>
        )}

        {/* Conteneur des bulles positionnées */}
        <div ref={layerRef} id="bubbles-layer" className="absolute inset-0 w-full h-full">
          {visibleLabs.map((lab) => {
            const px = Math.max(60, Math.round(lab.bubbleSize * sizeScale));
            const matchingCount = getLabMatchingModelCount(lab.id);
            const isHovered = hoveredLab?.id === lab.id;
            const compactLabel = px < 82;

            return (
              <button
                key={lab.id}
                ref={(el) => {
                  bubbleElsRef.current[lab.id] = el;
                }}
                type="button"
                onClick={() =>
                  onNavigate({
                    view: 'lab',
                    labId: lab.id,
                    initialCategory: selectedCategory === 'all' ? undefined : selectedCategory,
                  })
                }
                onMouseEnter={() => setLabFrozen(lab.id, true)}
                onMouseLeave={() => setLabFrozen(lab.id, false)}
                onFocus={() => setLabFrozen(lab.id, true)}
                onBlur={() => setLabFrozen(lab.id, false)}
                style={{ width: `${px}px`, height: `${px}px` }}
                aria-label={`${lab.name} — Popularité ${lab.popularity}/100 — ${matchingCount} modèles`}
                className={`bubble-node absolute top-0 left-0 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border flex flex-col items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer select-none focus-visible:outline-none ${
                  isHovered
                    ? 'is-frozen z-20 border-light-primary dark:border-dark-primary'
                    : 'z-10 border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary focus-visible:border-light-primary dark:focus-visible:border-dark-primary'
                }`}
              >
                <div className="bubble-main flex flex-col items-center justify-center pointer-events-none px-2 text-center">
                  <div className="text-light-on-surface dark:text-dark-on-surface flex items-center justify-center leading-none">
                    <LabLogo labId={lab.id} className={getIconSizeClass(px)} />
                  </div>
                  <span
                    className={`font-label text-light-on-surface dark:text-dark-on-surface mt-1.5 leading-tight ${
                      compactLabel ? 'text-[10px]' : 'text-label-sm'
                    }`}
                  >
                    {lab.name}
                  </span>
                </div>
                <span
                  className={`bubble-meta pointer-events-none absolute left-0 right-0 text-center font-mono text-light-secondary dark:text-dark-secondary tabular-nums ${
                    compactLabel ? 'bottom-1.5 text-[9px]' : 'bottom-3 text-mono-sm'
                  }`}
                >
                  {selectedCategory === 'all'
                    ? `${lab.popularity}/100`
                    : `${matchingCount} ${selectedCategory}`}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
