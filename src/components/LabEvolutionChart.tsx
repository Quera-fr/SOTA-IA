import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_LABELS, isSubduedModel } from '../data/models';
import { formatReleaseDate, LifecycleBadge } from './ModelSourceLink';
import type { AIModel, Lab, Route } from '../types';

interface LabEvolutionChartProps {
  lab: Lab;
  models: AIModel[];
  onNavigate: (route: Route) => void;
}

type ChartMetric = 'composite' | 'mmluPro' | 'humanEval' | 'gpqaDiamond' | 'mmmu';

interface MetricMeta {
  id: ChartMetric;
  label: string;
  shortLabel: string;
  description: string;
}

const METRICS: MetricMeta[] = [
  {
    id: 'composite',
    label: 'Score global',
    shortLabel: 'Moyenne',
    description: 'Moyenne des benchmarks disponibles (MMLU-Pro, HumanEval, GPQA, MMMU)',
  },
  {
    id: 'mmluPro',
    label: 'MMLU-Pro',
    shortLabel: 'MMLU-Pro',
    description: 'Raisonnement multidisciplinaire avancé',
  },
  {
    id: 'humanEval',
    label: 'HumanEval',
    shortLabel: 'HumanEval',
    description: 'Génération et résolution de code',
  },
  {
    id: 'gpqaDiamond',
    label: 'GPQA Diamond',
    shortLabel: 'GPQA',
    description: 'Questions scientifiques niveau doctorat',
  },
  {
    id: 'mmmu',
    label: 'MMMU',
    shortLabel: 'MMMU',
    description: 'Compréhension multimodale (vision + texte)',
  },
];

const MONTHS_SHORT = [
  'Jan',
  'Fév',
  'Mar',
  'Avr',
  'Mai',
  'Juin',
  'Juil',
  'Août',
  'Sep',
  'Oct',
  'Nov',
  'Déc',
];

function parseYearMonth(dateStr: string): number {
  const [y, m] = dateStr.split('-').map(Number);
  return (y || 2024) * 12 + ((m || 1) - 1);
}

function formatYearMonthTick(ym: number, showMonth: boolean): string {
  const year = Math.floor(ym / 12);
  const month = ((ym % 12) + 12) % 12;
  if (!showMonth) return String(year);
  return `${MONTHS_SHORT[month]} ${String(year).slice(2)}`;
}

function getModelScore(model: AIModel, metric: ChartMetric): number | null {
  if (metric === 'composite') {
    const vals = [
      model.benchmarks.mmluPro,
      model.benchmarks.humanEval,
      model.benchmarks.gpqaDiamond,
      model.benchmarks.mmmu,
    ].filter((v): v is number => v !== null);
    if (vals.length === 0) return null;
    const avg = vals.reduce((acc, v) => acc + v, 0) / vals.length;
    return Math.round(avg * 10) / 10;
  }
  return model.benchmarks[metric];
}

interface PlottedPoint {
  model: AIModel;
  ym: number;
  score: number | null;
  x: number;
  y: number;
  isFrontier: boolean;
  isUnscoredLane: boolean;
}

interface LabelPlacement {
  modelId: string;
  x: number;
  y: number;
  anchor: 'start' | 'end';
  text: string;
}

export const LabEvolutionChart: React.FC<LabEvolutionChartProps> = ({
  lab,
  models,
  onNavigate,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 1040, height: 600 });
  const [metric, setMetric] = useState<ChartMetric>('composite');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Mesure uniquement les dimensions internes fixes (jamais recalculées au scroll)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const nextW = Math.round(el.clientWidth);
      const nextH = Math.round(el.clientHeight);
      if (nextW > 0 && nextH > 0) {
        setSize((prev) =>
          prev.width === nextW && prev.height === nextH
            ? prev
            : { width: nextW, height: nextH },
        );
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Métriques réellement renseignées pour ce laboratoire
  const availableMetrics = useMemo(() => {
    return METRICS.filter((m) => models.some((model) => getModelScore(model, m.id) !== null));
  }, [models]);

  // Réinitialise la métrique choisie si le labo change ou si elle n'est pas disponible
  useEffect(() => {
    setHoveredId(null);
    if (availableMetrics.length > 0) {
      setMetric((prev) =>
        availableMetrics.some((m) => m.id === prev) ? prev : availableMetrics[0].id,
      );
    } else {
      setMetric('composite');
    }
  }, [lab.id, availableMetrics]);

  const activeMetricMeta =
    METRICS.find((m) => m.id === metric) ?? METRICS[0];

  const hasAnyBenchmark = availableMetrics.length > 0;

  // Données triées chronologiquement
  const sortedModels = useMemo(() => {
    return [...models].sort((a, b) => {
      const d = a.releaseDate.localeCompare(b.releaseDate);
      if (d !== 0) return d;
      const sa = getModelScore(a, metric) ?? -1;
      const sb = getModelScore(b, metric) ?? -1;
      return sb - sa;
    });
  }, [models, metric]);

  const scoredModels = useMemo(
    () => sortedModels.filter((m) => getModelScore(m, metric) !== null),
    [sortedModels, metric],
  );

  const unscoredModels = useMemo(
    () => sortedModels.filter((m) => getModelScore(m, metric) === null),
    [sortedModels, metric],
  );

  // Statistiques clés pour le bandeau du graphique
  const stats = useMemo(() => {
    if (scoredModels.length === 0) {
      const firstDate = sortedModels[0]?.releaseDate;
      const lastDate = sortedModels[sortedModels.length - 1]?.releaseDate;
      return {
        bestModel: null as AIModel | null,
        bestScore: null as number | null,
        progression: null as number | null,
        firstDate,
        lastDate,
      };
    }

    let bestModel = scoredModels[0];
    let bestScore = getModelScore(bestModel, metric) as number;
    for (const m of scoredModels) {
      const s = getModelScore(m, metric) as number;
      if (s > bestScore || (s === bestScore && m.releaseDate > bestModel.releaseDate)) {
        bestScore = s;
        bestModel = m;
      }
    }

    // Compare le meilleur modèle de la première date au meilleur score global
    const firstYm = scoredModels[0].releaseDate;
    const firstWaveScores = scoredModels
      .filter((m) => m.releaseDate === firstYm)
      .map((m) => getModelScore(m, metric) as number);
    const firstPeak = Math.max(...firstWaveScores);
    const progression =
      scoredModels.length >= 2 && bestModel.releaseDate !== firstYm
        ? Math.round((bestScore - firstPeak) * 10) / 10
        : null;

    return {
      bestModel,
      bestScore,
      progression,
      firstDate: sortedModels[0]?.releaseDate,
      lastDate: sortedModels[sortedModels.length - 1]?.releaseDate,
    };
  }, [scoredModels, sortedModels, metric]);

  // Géométrie du graphique
  const layout = useMemo(() => {
    const w = Math.max(size.width, 320);
    const h = Math.max(size.height, 360);
    const isNarrow = w < 640;
    const showUnscoredLane = hasAnyBenchmark && unscoredModels.length > 0;
    const unscoredLaneH = showUnscoredLane ? 66 : 0;

    const padLeft = hasAnyBenchmark ? (isNarrow ? 46 : 62) : isNarrow ? 76 : 128;
    const padRight = isNarrow ? 24 : 38;
    const padTop = 28;
    const padBottom = 46 + unscoredLaneH;

    const plotW = Math.max(120, w - padLeft - padRight);
    const plotH = Math.max(180, h - padTop - padBottom);

    // Domaine X (mois)
    const allYms = sortedModels.map((m) => parseYearMonth(m.releaseDate));
    const rawMinYm = allYms.length > 0 ? Math.min(...allYms) : parseYearMonth('2024-01');
    const rawMaxYm = allYms.length > 0 ? Math.max(...allYms) : parseYearMonth('2026-12');
    const rawSpan = rawMaxYm - rawMinYm;

    let minYm: number;
    let maxYm: number;
    if (rawSpan < 6) {
      const center = (rawMinYm + rawMaxYm) / 2;
      minYm = Math.floor(center - 4);
      maxYm = Math.ceil(center + 4);
    } else {
      const xPad = Math.max(1.5, rawSpan * 0.075);
      minYm = rawMinYm - xPad;
      maxYm = rawMaxYm + xPad;
    }

    const xOfYm = (ym: number) =>
      padLeft + ((ym - minYm) / Math.max(1, maxYm - minYm)) * plotW;

    // Graduations X intelligentes
    const span = maxYm - minYm;
    const stepMonths = span > 44 ? 12 : span > 20 ? 6 : span > 10 ? 3 : 2;
    const firstTick = Math.ceil(minYm / stepMonths) * stepMonths;
    const xTicks: { ym: number; x: number; label: string }[] = [];
    for (let ym = firstTick; ym <= maxYm; ym += stepMonths) {
      const x = xOfYm(ym);
      if (x >= padLeft - 4 && x <= padLeft + plotW + 4) {
        xTicks.push({
          ym,
          x,
          label: formatYearMonthTick(ym, stepMonths < 12),
        });
      }
    }

    // Domaine Y (score %)
    let yMin = 0;
    let yMax = 100;
    let yTicks: number[] = [];

    if (hasAnyBenchmark && scoredModels.length > 0) {
      const vals = scoredModels.map((m) => getModelScore(m, metric) as number);
      const minVal = Math.min(...vals);
      const maxVal = Math.max(...vals);
      yMin = Math.max(0, Math.floor((minVal - 6) / 10) * 10);
      yMax = Math.min(100, Math.ceil((maxVal + 4) / 5) * 5);
      if (yMax - yMin < 20) {
        yMin = Math.max(0, yMax - 20);
      }
      const yStep = yMax - yMin <= 30 ? 5 : 10;
      for (let v = yMin; v <= yMax; v += yStep) {
        yTicks.push(v);
      }
      if (yTicks[yTicks.length - 1] !== yMax) {
        yTicks.push(yMax);
      }
    }

    const yOfScore = (score: number) =>
      padTop + ((yMax - score) / Math.max(1, yMax - yMin)) * plotH;

    // Points principaux
    const points: PlottedPoint[] = [];

    if (hasAnyBenchmark) {
      // Identifier les sommets chronologiques (frontière SOTA / records successifs)
      const byMonthMax = new Map<number, { model: AIModel; score: number }>();
      for (const m of scoredModels) {
        const ym = parseYearMonth(m.releaseDate);
        const s = getModelScore(m, metric) as number;
        const current = byMonthMax.get(ym);
        if (!current || s > current.score) {
          byMonthMax.set(ym, { model: m, score: s });
        }
      }
      const chronologicalPeaks = [...byMonthMax.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([, v]) => v);

      const frontierIds = new Set<string>();
      let runningMax = -Infinity;
      for (const peak of chronologicalPeaks) {
        if (peak.score >= runningMax - 0.1) {
          frontierIds.add(peak.model.id);
          runningMax = Math.max(runningMax, peak.score);
        }
      }

      for (const m of scoredModels) {
        const ym = parseYearMonth(m.releaseDate);
        const s = getModelScore(m, metric) as number;
        points.push({
          model: m,
          ym,
          score: s,
          x: xOfYm(ym),
          y: yOfScore(s),
          isFrontier: frontierIds.has(m.id),
          isUnscoredLane: false,
        });
      }

      // Légère séparation horizontale si deux modèles du même mois ont des scores quasi identiques
      for (let iter = 0; iter < 8; iter++) {
        for (let i = 0; i < points.length; i++) {
          for (let j = i + 1; j < points.length; j++) {
            const a = points[i];
            const b = points[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 16) {
              const push = (16 - dist) * 0.35;
              const dir = dx === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dx);
              a.x = Math.max(padLeft + 8, Math.min(padLeft + plotW - 8, a.x - dir * push));
              b.x = Math.max(padLeft + 8, Math.min(padLeft + plotW - 8, b.x + dir * push));
            }
          }
        }
      }

      // Modèles sans benchmark texte (ex. Sora, Veo, Whisper, Imagen) dans la bande dédiée
      if (showUnscoredLane) {
        const laneCenterY = padTop + plotH + 34;
        const lanePts: PlottedPoint[] = unscoredModels.map((m) => {
          const ym = parseYearMonth(m.releaseDate);
          return {
            model: m,
            ym,
            score: null,
            x: xOfYm(ym),
            y: laneCenterY,
            isFrontier: false,
            isUnscoredLane: true,
          };
        });
        for (let iter = 0; iter < 8; iter++) {
          for (let i = 0; i < lanePts.length; i++) {
            for (let j = i + 1; j < lanePts.length; j++) {
              const dx = lanePts[j].x - lanePts[i].x;
              if (Math.abs(dx) < 18) {
                const push = (18 - Math.abs(dx)) * 0.4;
                const dir = dx === 0 ? 1 : Math.sign(dx);
                lanePts[i].x = Math.max(
                  padLeft + 8,
                  Math.min(padLeft + plotW - 8, lanePts[i].x - dir * push),
                );
                lanePts[j].x = Math.max(
                  padLeft + 8,
                  Math.min(padLeft + plotW - 8, lanePts[j].x + dir * push),
                );
              }
            }
          }
        }
        points.push(...lanePts);
      }
    } else {
      // Mode Frise chronologique plein cadre pour les laboratoires créatifs / audio / vidéo
      const lanes: Array<{ key: AIModel['lifecycle']; label: string; y: number }> = [
        { key: 'sota', label: "État de l'art", y: padTop + plotH * 0.22 },
        { key: 'legacy', label: 'Ancienne gén.', y: padTop + plotH * 0.54 },
        { key: 'deprecated', label: 'Hors service', y: padTop + plotH * 0.84 },
      ];

      const laneByKey = Object.fromEntries(lanes.map((l) => [l.key, l]));

      for (const m of sortedModels) {
        const ym = parseYearMonth(m.releaseDate);
        const lane = laneByKey[m.lifecycle];
        points.push({
          model: m,
          ym,
          score: null,
          x: xOfYm(ym),
          y: lane.y,
          isFrontier: m.lifecycle === 'sota',
          isUnscoredLane: false,
        });
      }

      // Décalage subtil si plusieurs sorties dans le même mois et même statut
      for (let iter = 0; iter < 10; iter++) {
        for (let i = 0; i < points.length; i++) {
          for (let j = i + 1; j < points.length; j++) {
            const a = points[i];
            const b = points[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 28) {
              const pushX = (28 - dist) * 0.3;
              const dir = dx === 0 ? 1 : Math.sign(dx);
              a.x = Math.max(padLeft + 14, Math.min(padLeft + plotW - 14, a.x - dir * pushX));
              b.x = Math.max(padLeft + 14, Math.min(padLeft + plotW - 14, b.x + dir * pushX));
              if (Math.abs(dy) < 12) {
                a.y -= 4;
                b.y += 4;
              }
            }
          }
        }
      }
    }

    // Courbes (frontière SOTA + trajectoire chronologique)
    const scoredPts = points.filter((p) => !p.isUnscoredLane);
    const frontierPts = scoredPts
      .filter((p) => p.isFrontier)
      .sort((a, b) => a.ym - b.ym || a.x - b.x);

    const buildSmoothPath = (pts: PlottedPoint[]) => {
      if (pts.length === 0) return '';
      if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = (p0.x + p1.x) / 2;
        d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      return d;
    };

    const frontierPath = hasAnyBenchmark ? buildSmoothPath(frontierPts) : '';
    const frontierAreaPath =
      hasAnyBenchmark && frontierPts.length >= 2
        ? `${frontierPath} L ${frontierPts[frontierPts.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${frontierPts[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
        : '';

    // Courbe fine chronologique sur le meilleur modèle de chaque date (ou toutes les sorties en mode frise)
    const releaseSpinePts = hasAnyBenchmark
      ? (() => {
          const bestPerMonth = new Map<number, PlottedPoint>();
          for (const p of scoredPts) {
            const cur = bestPerMonth.get(p.ym);
            if (!cur || (p.score ?? -1) > (cur.score ?? -1)) {
              bestPerMonth.set(p.ym, p);
            }
          }
          return [...bestPerMonth.values()].sort((a, b) => a.ym - b.ym || a.x - b.x);
        })()
      : [...points].sort((a, b) => a.ym - b.ym || a.x - b.x);

    const spinePath =
      releaseSpinePts.length >= 2
        ? releaseSpinePts
            .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
            .join(' ')
        : '';

    // Placement anti-collision des étiquettes directes de modèles
    const placedBoxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const labels: LabelPlacement[] = [];

    const prioritized = [...points].sort((a, b) => {
      if (a.isFrontier !== b.isFrontier) return a.isFrontier ? -1 : 1;
      if ((a.model.lifecycle === 'sota') !== (b.model.lifecycle === 'sota')) {
        return a.model.lifecycle === 'sota' ? -1 : 1;
      }
      return (b.score ?? -1) - (a.score ?? -1);
    });

    for (const p of prioritized) {
      const text = p.model.name;
      const estW = Math.min(148, text.length * 6.3 + 8);
      const estH = 15;
      const candidates: Array<{ x: number; y: number; anchor: 'start' | 'end' }> = p.isUnscoredLane
        ? [
            { x: p.x + 8, y: p.y - 10, anchor: 'start' },
            { x: p.x - 8, y: p.y - 10, anchor: 'end' },
            { x: p.x + 8, y: p.y + 16, anchor: 'start' },
          ]
        : [
            { x: p.x + 10, y: p.y - 9, anchor: 'start' },
            { x: p.x - 10, y: p.y - 9, anchor: 'end' },
            { x: p.x + 10, y: p.y + 15, anchor: 'start' },
            { x: p.x - 10, y: p.y + 15, anchor: 'end' },
          ];

      for (const c of candidates) {
        const x1 = c.anchor === 'start' ? c.x : c.x - estW;
        const x2 = c.anchor === 'start' ? c.x + estW : c.x;
        const y1 = c.y - estH + 3;
        const y2 = c.y + 3;

        if (x1 < padLeft || x2 > w - 8 || y1 < 8 || y2 > h - 30) continue;

        const collidesLabel = placedBoxes.some(
          (b) => !(x2 + 4 < b.x1 || x1 - 4 > b.x2 || y2 + 2 < b.y1 || y1 - 2 > b.y2),
        );
        const collidesDot = points.some(
          (other) =>
            other.model.id !== p.model.id &&
            other.x >= x1 - 6 &&
            other.x <= x2 + 6 &&
            other.y >= y1 - 6 &&
            other.y <= y2 + 6,
        );
        if (!collidesLabel && !collidesDot) {
          placedBoxes.push({ x1, y1, x2, y2 });
          labels.push({
            modelId: p.model.id,
            x: c.x,
            y: c.y,
            anchor: c.anchor,
            text,
          });
          break;
        }
      }
    }

    return {
      w,
      h,
      padLeft,
      padRight,
      padTop,
      padBottom,
      plotW,
      plotH,
      showUnscoredLane,
      unscoredLaneY: padTop + plotH + 34,
      xTicks,
      yTicks,
      yOfScore,
      points,
      frontierPath,
      frontierAreaPath,
      spinePath,
      labels,
    };
  }, [size, hasAnyBenchmark, sortedModels, scoredModels, unscoredModels, metric]);

  const activePoint = useMemo(
    () => layout.points.find((p) => p.model.id === hoveredId) ?? null,
    [layout.points, hoveredId],
  );

  // Position du tooltip flottant (s'adapte pour ne jamais sortir du cadre)
  const tooltipStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!activePoint) return undefined;
    const tooltipW = 288;
    const tooltipH = 215;
    const preferLeft = activePoint.x > layout.w - tooltipW - 28;
    const left = preferLeft
      ? Math.max(12, activePoint.x - tooltipW - 16)
      : Math.min(layout.w - tooltipW - 12, activePoint.x + 16);
    const preferBelow = activePoint.y < tooltipH + 16;
    const top = preferBelow
      ? Math.min(layout.h - tooltipH - 12, activePoint.y + 16)
      : Math.max(12, activePoint.y - tooltipH - 12);
    return { left: `${Math.round(left)}px`, top: `${Math.round(top)}px`, width: `${tooltipW}px` };
  }, [activePoint, layout.w, layout.h]);

  const lifecycleLanes = [
    { key: 'sota', label: "État de l'art", y: layout.padTop + layout.plotH * 0.22 },
    { key: 'legacy', label: 'Ancienne gén.', y: layout.padTop + layout.plotH * 0.54 },
    { key: 'deprecated', label: 'Hors service', y: layout.padTop + layout.plotH * 0.84 },
  ];

  return (
    <section
      id="lab-evolution-chart"
      aria-label={`Évolution des modèles ${lab.name}`}
      className="flex flex-col border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-lg"
    >
      {/* En-tête de la frame graphique */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant shrink-0">
        <div>
          <div className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary uppercase tracking-wider mb-1">
            Évolution chronologique · {lab.name}
          </div>
          <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {hasAnyBenchmark
              ? 'Trajectoire des publications & scores'
              : 'Chronologie des publications de modèles'}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            {hasAnyBenchmark
              ? `${activeMetricMeta.description}. Survolez un point pour inspecter le modèle, cliquez pour ouvrir sa fiche.`
              : `Modèles spécialisés (Audio / Image / Vidéo) sans benchmark texte standardisé. Survolez un point pour inspecter le modèle, cliquez pour ouvrir sa fiche.`}
          </p>
        </div>

        {/* Sélecteur de métrique + indicateurs clés */}
        <div className="flex flex-col sm:items-end gap-gutter-sm shrink-0">
          {availableMetrics.length > 0 && (
            <div
              role="group"
              aria-label="Choisir le benchmark affiché"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-0.5"
            >
              {availableMetrics.map((m) => {
                const active = metric === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMetric(m.id)}
                    className={`px-3 py-1 rounded-full font-mono text-[11px] transition-colors duration-state-change ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* KPIs synthétiques */}
          <div className="flex flex-wrap items-center gap-gutter-md font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            <span>
              Période :{' '}
              <strong className="text-light-on-surface dark:text-dark-on-surface font-normal">
                {stats.firstDate ? formatReleaseDate(stats.firstDate) : '—'} →{' '}
                {stats.lastDate ? formatReleaseDate(stats.lastDate) : '—'}
              </strong>
            </span>
            {stats.bestModel && stats.bestScore !== null && (
              <span>
                Record ({activeMetricMeta.shortLabel}) :{' '}
                <strong className="text-light-secondary dark:text-dark-secondary font-medium">
                  {stats.bestScore.toFixed(1)}%
                </strong>{' '}
                ({stats.bestModel.name})
              </span>
            )}
            {stats.progression !== null && stats.progression > 0 && (
              <span className="inline-flex items-center rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container px-2 py-0.5 text-[11px]">
                +{stats.progression.toFixed(1)} pts
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Zone graphique à hauteur fixe identique à la frame des bulles de la Home */}
      <div
        ref={containerRef}
        className="relative h-[340px] sm:h-[460px] md:h-[600px] my-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest overflow-hidden"
      >
        <svg
          width={layout.w}
          height={layout.h}
          viewBox={`0 0 ${layout.w} ${layout.h}`}
          className="absolute inset-0 block w-full h-full select-none"
          role="img"
          aria-label={`Graphique d'évolution des modèles ${lab.name}`}
        >
          <defs>
            <linearGradient id={`frontier-fill-${lab.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00C875" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#00C875" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Grille verticale (dates) */}
          {layout.xTicks.map((tick) => (
            <g key={tick.ym}>
              <line
                x1={tick.x}
                y1={layout.padTop}
                x2={tick.x}
                y2={layout.h - 32}
                className="stroke-light-outline-variant/45 dark:stroke-dark-outline-variant/45"
                strokeWidth="1"
              />
              <text
                x={tick.x}
                y={layout.h - 12}
                textAnchor="middle"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[11px]"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Grille horizontale : Scores (%) ou Voies de statut */}
          {hasAnyBenchmark
            ? layout.yTicks.map((val) => {
                const y = layout.yOfScore(val);
                return (
                  <g key={val}>
                    <line
                      x1={layout.padLeft}
                      y1={y}
                      x2={layout.w - layout.padRight}
                      y2={y}
                      className="stroke-light-outline-variant/55 dark:stroke-dark-outline-variant/55"
                      strokeDasharray={val === layout.yTicks[0] ? undefined : '2 4'}
                      strokeWidth="1"
                    />
                    <text
                      x={layout.padLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[11px]"
                    >
                      {val}%
                    </text>
                  </g>
                );
              })
            : lifecycleLanes.map((lane) => (
                <g key={lane.key}>
                  <line
                    x1={layout.padLeft}
                    y1={lane.y}
                    x2={layout.w - layout.padRight}
                    y2={lane.y}
                    className="stroke-light-outline-variant/60 dark:stroke-dark-outline-variant/60"
                    strokeDasharray="3 4"
                    strokeWidth="1"
                  />
                  <text
                    x={layout.padLeft - 12}
                    y={lane.y + 4}
                    textAnchor="end"
                    className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[11px]"
                  >
                    {lane.label}
                  </text>
                </g>
              ))}

          {/* Bande dédiée aux modèles sans benchmark texte (ex. Sora, Veo, Imagen, Whisper) */}
          {layout.showUnscoredLane && (
            <g>
              <line
                x1={layout.padLeft}
                y1={layout.padTop + layout.plotH + 10}
                x2={layout.w - layout.padRight}
                y2={layout.padTop + layout.plotH + 10}
                className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                strokeWidth="1"
              />
              <line
                x1={layout.padLeft}
                y1={layout.unscoredLaneY}
                x2={layout.w - layout.padRight}
                y2={layout.unscoredLaneY}
                className="stroke-light-outline-variant/45 dark:stroke-dark-outline-variant/45"
                strokeDasharray="2 4"
                strokeWidth="1"
              />
              <text
                x={layout.padLeft + 4}
                y={layout.padTop + layout.plotH + 23}
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] uppercase"
              >
                Média / Audio / Spécialisés (hors benchmark texte)
              </text>
            </g>
          )}

          {/* Aire et courbe de progression frontière SOTA */}
          {layout.frontierAreaPath && (
            <path d={layout.frontierAreaPath} fill={`url(#frontier-fill-${lab.id})`} />
          )}

          {layout.spinePath && (
            <path
              d={layout.spinePath}
              fill="none"
              className="stroke-light-outline/55 dark:stroke-dark-outline/55"
              strokeWidth="1.25"
              strokeDasharray="4 4"
            />
          )}

          {layout.frontierPath && (
            <path
              d={layout.frontierPath}
              fill="none"
              className="stroke-light-secondary dark:stroke-dark-secondary"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Réticules de visée au survol */}
          {activePoint && (
            <g className="pointer-events-none">
              <line
                x1={activePoint.x}
                y1={layout.padTop}
                x2={activePoint.x}
                y2={layout.h - 32}
                className="stroke-light-primary/40 dark:stroke-dark-primary/40"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              {!activePoint.isUnscoredLane && (
                <line
                  x1={layout.padLeft}
                  y1={activePoint.y}
                  x2={layout.w - layout.padRight}
                  y2={activePoint.y}
                  className="stroke-light-primary/40 dark:stroke-dark-primary/40"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}
            </g>
          )}

          {/* Étiquettes directes sans chevauchement */}
          {layout.labels.map((lbl) => {
            const pt = layout.points.find((p) => p.model.id === lbl.modelId);
            const isHovered = hoveredId === lbl.modelId;
            const subdued = pt ? isSubduedModel(pt.model) : false;
            return (
              <text
                key={lbl.modelId}
                x={lbl.x}
                y={lbl.y}
                textAnchor={lbl.anchor}
                className={`pointer-events-none font-mono text-[10.5px] transition-opacity duration-150 ${
                  isHovered
                    ? 'fill-light-on-surface dark:fill-dark-on-surface font-semibold'
                    : subdued
                      ? 'fill-light-outline dark:fill-dark-outline'
                      : 'fill-light-on-surface-variant dark:fill-dark-on-surface-variant'
                }`}
              >
                {lbl.text}
              </text>
            );
          })}

          {/* Points interactifs de chaque modèle */}
          {layout.points.map((pt) => {
            const { model } = pt;
            const isHovered = hoveredId === model.id;
            const isSota = model.lifecycle === 'sota';
            const isDeprecated = model.lifecycle === 'deprecated';
            const baseR = isSota ? 6.5 : 5.5;
            const r = isHovered ? baseR + 2.5 : baseR;

            return (
              <g
                key={model.id}
                role="button"
                tabIndex={0}
                aria-label={`${model.name} (${formatReleaseDate(model.releaseDate)})${
                  pt.score !== null ? ` — ${activeMetricMeta.label} ${pt.score.toFixed(1)}%` : ''
                } — Cliquer pour ouvrir la fiche`}
                onMouseEnter={() => setHoveredId(model.id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === model.id ? null : cur))}
                onFocus={() => setHoveredId(model.id)}
                onBlur={() => setHoveredId((cur) => (cur === model.id ? null : cur))}
                onClick={() => onNavigate({ view: 'model', modelId: model.id })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate({ view: 'model', modelId: model.id });
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                {/* Zone de capture élargie pour faciliter le survol et le clic */}
                <circle cx={pt.x} cy={pt.y} r="16" fill="transparent" />

                {/* Halo au survol ou au focus */}
                {isHovered && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={r + 6}
                    className={
                      isSota
                        ? 'fill-accent/20 stroke-light-secondary dark:stroke-dark-secondary'
                        : 'fill-light-primary/10 dark:fill-dark-primary/15 stroke-light-primary dark:stroke-dark-primary'
                    }
                    strokeWidth="1.25"
                  />
                )}

                {pt.isUnscoredLane ? (
                  /* Losange pour les modèles média / hors benchmark texte */
                  <rect
                    x={pt.x - (isHovered ? 6 : 5)}
                    y={pt.y - (isHovered ? 6 : 5)}
                    width={isHovered ? 12 : 10}
                    height={isHovered ? 12 : 10}
                    transform={`rotate(45 ${pt.x} ${pt.y})`}
                    className={
                      isSota
                        ? 'fill-light-secondary dark:fill-dark-secondary stroke-light-surface-container-lowest dark:stroke-dark-surface-container-lowest'
                        : isDeprecated
                          ? 'fill-light-surface-container-lowest dark:fill-dark-surface-container-lowest stroke-light-outline dark:stroke-dark-outline'
                          : 'fill-light-outline dark:fill-dark-outline stroke-light-surface-container-lowest dark:stroke-dark-surface-container-lowest'
                    }
                    strokeWidth="1.75"
                  />
                ) : (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={r}
                    className={
                      isSota
                        ? 'fill-light-secondary dark:fill-dark-secondary stroke-light-surface-container-lowest dark:stroke-dark-surface-container-lowest'
                        : isDeprecated
                          ? 'fill-light-surface-container-lowest dark:fill-dark-surface-container-lowest stroke-light-outline dark:stroke-dark-outline'
                          : 'fill-light-outline dark:fill-dark-outline stroke-light-surface-container-lowest dark:stroke-dark-surface-container-lowest'
                    }
                    strokeWidth={isDeprecated ? 2 : 1.75}
                    strokeDasharray={isDeprecated ? '2.5 1.5' : undefined}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Infobulle riche au survol d'un modèle */}
        {activePoint && tooltipStyle && (
          <div
            role="tooltip"
            style={tooltipStyle}
            className="pointer-events-none absolute z-30 border border-light-primary dark:border-dark-primary bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-sm p-gutter-md shadow-[0_12px_32px_-12px_rgba(0,0,0,0.25)] dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface leading-snug">
                {activePoint.model.name}
              </div>
              <LifecycleBadge model={activePoint.model} />
            </div>

            <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-sm">
              {CATEGORY_LABELS[activePoint.model.category]} ·{' '}
              {formatReleaseDate(activePoint.model.releaseDate)}
              {activePoint.model.parametersDisplay
                ? ` · ${activePoint.model.parametersDisplay}`
                : ''}
            </div>

            {activePoint.score !== null ? (
              <div className="mb-gutter-sm pb-gutter-sm border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                    {activeMetricMeta.label}
                  </span>
                  <span className="font-mono text-mono-lg text-light-secondary dark:text-dark-secondary tabular-nums">
                    {activePoint.score.toFixed(1)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {activePoint.model.benchmarks.mmluPro !== null && (
                    <span>MMLU-Pro : {activePoint.model.benchmarks.mmluPro.toFixed(1)}%</span>
                  )}
                  {activePoint.model.benchmarks.humanEval !== null && (
                    <span>HumanEval : {activePoint.model.benchmarks.humanEval.toFixed(1)}%</span>
                  )}
                  {activePoint.model.benchmarks.gpqaDiamond !== null && (
                    <span>GPQA : {activePoint.model.benchmarks.gpqaDiamond.toFixed(1)}%</span>
                  )}
                  {activePoint.model.benchmarks.mmmu !== null && (
                    <span>MMMU : {activePoint.model.benchmarks.mmmu.toFixed(1)}%</span>
                  )}
                </div>
              </div>
            ) : (
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2 mb-gutter-sm pb-gutter-sm border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                {activePoint.model.description}
              </p>
            )}

            <div className="flex items-center justify-between font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              <span>
                {activePoint.model.contextDisplay} · {activePoint.model.priceTableDisplay}
              </span>
            </div>

            <div className="mt-2 font-label text-[11px] text-light-secondary dark:text-dark-secondary">
              Cliquer pour ouvrir la fiche →
            </div>
          </div>
        )}
      </div>

      {/* Légende de pied de frame */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full bg-light-secondary dark:bg-dark-secondary" />
            État de l&apos;art (SOTA)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-light-outline dark:bg-dark-outline" />
            Ancienne génération
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full border-2 border-dashed border-light-outline dark:border-dark-outline" />
            Hors service / déprécié
          </span>
          {hasAnyBenchmark && (
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-5 h-0.5 bg-light-secondary dark:bg-dark-secondary" />
              Courbe de progression SOTA
            </span>
          )}
          {layout.showUnscoredLane && (
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rotate-45 bg-light-secondary dark:bg-dark-secondary" />
              Média / Audio (hors benchmark texte)
            </span>
          )}
        </div>
        <div className="tabular-nums">
          {models.length} modèle{models.length > 1 ? 's' : ''} publiés
        </div>
      </div>
    </section>
  );
};
