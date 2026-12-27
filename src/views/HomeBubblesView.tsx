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
  baseSpeed: number;
  frozen: boolean;
  grabbed: boolean;
}

interface DragState {
  labId: string;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  offsetX: number;
  offsetY: number;
  lastX: number;
  lastY: number;
  lastTime: number;
  vx: number;
  vy: number;
  moved: boolean;
}

const REF_WIDTH = 1180;
const REF_HEIGHT = 640;
const LIMIT_OPTIONS: LabLimit[] = [10, 15, 20, 30];
const BUBBLE_SIZE_BOOST = 1.1;
const DRAG_THRESHOLD_PX = 6;
const MAX_THROW_SPEED = 24;
const ARENA_PAD = 14;

function getScaleForVisibleCount(count: number): number {
  if (count <= 10) return 1;
  if (count <= 15) return 0.85;
  if (count <= 20) return 0.76;
  return 0.66;
}

function getBaseBubblePx(lab: Lab, sizeScale: number): number {
  return Math.max(60, Math.round(lab.bubbleSize * sizeScale));
}

function getBoostedBubblePx(lab: Lab, sizeScale: number): number {
  return Math.round(getBaseBubblePx(lab, sizeScale) * BUBBLE_SIZE_BOOST);
}

/** Taille de logo volontairement basée sur basePx (non majoré) pour ne pas agrandir les logos */
function getIconSizeClass(basePx: number): string {
  if (basePx >= 145) return 'w-10 h-10';
  if (basePx >= 120) return 'w-8 h-8';
  if (basePx >= 96) return 'w-7 h-7';
  if (basePx >= 76) return 'w-6 h-6';
  return 'w-5 h-5';
}

/** Ajuste la taille typographique du nom pour éviter le passage sur 2 lignes dans les petites bulles */
function getLabelClass(px: number, nameLength: number): string {
  if (px < 78) {
    return nameLength >= 14
      ? 'text-[7.5px] tracking-[-0.04em]'
      : nameLength >= 10
        ? 'text-[8px] tracking-[-0.035em]'
        : 'text-[9px] tracking-[-0.02em]';
  }
  if (px < 94) {
    return nameLength >= 14
      ? 'text-[8.5px] tracking-[-0.03em]'
      : nameLength >= 11
        ? 'text-[9px] tracking-[-0.02em]'
        : 'text-[10.5px]';
  }
  if (px < 118) {
    return nameLength >= 14
      ? 'text-[9.5px] tracking-[-0.02em]'
      : 'text-[10.5px] tracking-[-0.01em]';
  }
  if (px < 142 && nameLength >= 14) {
    return 'text-[10.5px] tracking-[-0.02em]';
  }
  return 'text-label-sm';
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
  const dragRef = useRef<DragState | null>(null);
  const suppressClickLabRef = useRef<string | null>(null);

  const [prefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [hoveredLab, setHoveredLab] = useState<Lab | null>(null);
  const [grabbedLabId, setGrabbedLabId] = useState<string | null>(null);

  useEffect(() => {
    if (hoveredLab && !visibleLabs.some((l) => l.id === hoveredLab.id)) {
      setHoveredLab(null);
    }
    if (grabbedLabId && !visibleLabs.some((l) => l.id === grabbedLabId)) {
      dragRef.current = null;
      setGrabbedLabId(null);
    }
  }, [visibleLabs, hoveredLab, grabbedLabId]);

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

    const pad = ARENA_PAD;
    const prevMap = new Map(stateRef.current.map((s) => [s.lab.id, s]));

    const buildStates = () => {
      const rect = layer.getBoundingClientRect();
      const maxW = Math.max(rect.width || REF_WIDTH, 320);
      const maxH = Math.max(rect.height || REF_HEIGHT, 420);
      const scaleX = maxW / REF_WIDTH;
      const scaleY = maxH / REF_HEIGHT;

      const nextStates: BubbleState[] = visibleLabs.map((lab) => {
        const size = getBoostedBubblePx(lab, sizeScale);
        const prev = prevMap.get(lab.id);
        const rawX = prev ? prev.x : lab.initialX * scaleX;
        const rawY = prev ? prev.y : lab.initialY * scaleY;
        const x = Math.min(Math.max(rawX, pad), Math.max(pad, maxW - pad - size));
        const y = Math.min(Math.max(rawY, pad), Math.max(pad, maxH - pad - size));
        const baseSpeed = Math.max(0.24, Math.hypot(lab.vx, lab.vy));
        return {
          lab,
          size,
          x,
          y,
          vx: prev ? prev.vx : lab.vx,
          vy: prev ? prev.vy : lab.vy,
          baseSpeed,
          frozen: false,
          grabbed: false,
        };
      });

      const gap = visibleLabs.length >= 25 ? 6 : visibleLabs.length >= 16 ? 9 : 13;
      for (let iter = 0; iter < 30; iter++) {
        for (let i = 0; i < nextStates.length; i++) {
          const a = nextStates[i];
          for (let j = i + 1; j < nextStates.length; j++) {
            const b = nextStates[j];
            const dx = b.x + b.size / 2 - (a.x + a.size / 2);
            const dy = b.y + b.size / 2 - (a.y + a.size / 2);
            const dist = Math.hypot(dx, dy) || 1;
            const minDist = (a.size + b.size) / 2 + gap;
            if (dist < minDist) {
              const push = (minDist - dist) * 0.28;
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
    const softMargin = visibleLabs.length >= 25 ? 10 : visibleLabs.length >= 16 ? 14 : 20;
    const grabRepelMargin = visibleLabs.length >= 25 ? 18 : 26;

    const tick = () => {
      const rect = layer.getBoundingClientRect();
      const maxW = Math.max(rect.width || REF_WIDTH, 320);
      const maxH = Math.max(rect.height || REF_HEIGHT, 420);
      const items = stateRef.current;
      const activeDrag = dragRef.current;

      // Si l'utilisateur tient la bulle immobile avant de relâcher, amortir la vitesse de lancer
      if (activeDrag && performance.now() - activeDrag.lastTime > 45) {
        activeDrag.vx *= 0.8;
        activeDrag.vy *= 0.8;
      }

      // 1. Intégration du mouvement, amortissement fluide et rebonds sur les bords
      for (let i = 0; i < items.length; i++) {
        const b = items[i];
        if (b.grabbed) continue;

        const speed = Math.hypot(b.vx, b.vy);
        const isEnergetic = speed > b.baseSpeed * 1.15;

        if (prefersReducedMotion && !isEnergetic) {
          b.vx *= 0.85;
          b.vy *= 0.85;
          continue;
        }

        if (b.frozen && !isEnergetic) continue;

        b.x += b.vx;
        b.y += b.vy;

        // Amortissement doux après un lancer ou une poussée jusqu'à retrouver la dérive naturelle
        if (speed > b.baseSpeed * 1.05) {
          const dampedSpeed = Math.max(b.baseSpeed, speed * 0.982);
          const ratio = dampedSpeed / speed;
          b.vx *= ratio;
          b.vy *= ratio;
        } else if (!prefersReducedMotion && speed < b.baseSpeed * 0.65) {
          if (speed < 0.02) {
            const angle = (i * 1.7 + performance.now() * 0.001) % (Math.PI * 2);
            b.vx = Math.cos(angle) * b.baseSpeed * 0.7;
            b.vy = Math.sin(angle) * b.baseSpeed * 0.7;
          } else {
            const boost = Math.min(1.03, (b.baseSpeed * 0.85) / speed);
            b.vx *= boost;
            b.vy *= boost;
          }
        }

        const wallRestitution = speed > b.baseSpeed * 1.4 ? 0.78 : 1;

        if (b.x <= pad) {
          b.x = pad;
          b.vx = Math.abs(b.vx) * wallRestitution;
        } else if (b.x + b.size >= maxW - pad) {
          b.x = Math.max(pad, maxW - pad - b.size);
          b.vx = -Math.abs(b.vx) * wallRestitution;
        }

        if (b.y <= pad) {
          b.y = pad;
          b.vy = Math.abs(b.vy) * wallRestitution;
        } else if (b.y + b.size >= maxH - pad) {
          b.y = Math.max(pad, maxH - pad - b.size);
          b.vy = -Math.abs(b.vy) * wallRestitution;
        }
      }

      // 2. Effet répulsif doux et collisions élastiques entre bulles (notamment lors d'un grab)
      for (let i = 0; i < items.length; i++) {
        const a = items[i];
        for (let j = i + 1; j < items.length; j++) {
          const b = items[j];
          const cx1 = a.x + a.size / 2;
          const cy1 = a.y + a.size / 2;
          const cx2 = b.x + b.size / 2;
          const cy2 = b.y + b.size / 2;
          let dx = cx2 - cx1;
          let dy = cy2 - cy1;
          let dist = Math.hypot(dx, dy);
          if (dist < 0.01) {
            dx = 0.5;
            dy = 0.5;
            dist = Math.hypot(dx, dy);
          }

          const nx = dx / dist;
          const ny = dy / dist;
          const touchDist = (a.size + b.size) / 2;
          const involvesGrab = a.grabbed || b.grabbed;
          const margin = involvesGrab ? grabRepelMargin : softMargin;
          const repelDist = touchDist + margin;

          if (dist >= repelDist) continue;

          const proximity = (repelDist - dist) / margin; // 0..>1

          if (involvesGrab) {
            // La bulle tenue suit le curseur et repousse délicatement celles qu'elle rencontre
            const dragged = a.grabbed ? a : b;
            const other = a.grabbed ? b : a;
            const dirX = a.grabbed ? nx : -nx;
            const dirY = a.grabbed ? ny : -ny;

            const approachSpeed = Math.max(0, dragged.vx * dirX + dragged.vy * dirY);
            const softImpulse = Math.min(7.5, 0.38 * proximity + approachSpeed * 0.24);
            other.vx += dirX * softImpulse;
            other.vy += dirY * softImpulse;

            // Légère séparation directe si contact proche pour que l'autre bulle s'écarte avec fluidité
            if (dist < touchDist + 6) {
              const sep = (touchDist + 6 - dist) * 0.42;
              other.x = Math.min(
                Math.max(other.x + dirX * sep, pad),
                Math.max(pad, maxW - pad - other.size),
              );
              other.y = Math.min(
                Math.max(other.y + dirY * sep, pad),
                Math.max(pad, maxH - pad - other.size),
              );
            }

            // Plafonne la vitesse de la bulle repoussée pour garder un ressenti doux et élégant
            const oSpeed = Math.hypot(other.vx, other.vy);
            if (oSpeed > 14) {
              other.vx = (other.vx / oSpeed) * 14;
              other.vy = (other.vy / oSpeed) * 14;
            }
            continue;
          }

          // Cas libre : léger champ répulsif doux + rebond élastique pondéré par la taille
          const invMassA = 1 / (a.size * a.size);
          const invMassB = 1 / (b.size * b.size);
          const invMassSum = invMassA + invMassB;
          const shareA = invMassA / invMassSum;
          const shareB = invMassB / invMassSum;

          // Répulsion douce dans la zone tampon
          const softForce = 0.085 * Math.min(1.6, proximity);
          if (!a.frozen) {
            a.vx -= nx * softForce * shareA * 2;
            a.vy -= ny * softForce * shareA * 2;
          }
          if (!b.frozen) {
            b.vx += nx * softForce * shareB * 2;
            b.vy += ny * softForce * shareB * 2;
          }

          // Contact effectif : séparation + rebond élastique
          if (dist < touchDist + 2) {
            const overlap = touchDist + 2 - dist;
            if (!a.frozen) {
              a.x = Math.min(
                Math.max(a.x - nx * overlap * shareA, pad),
                Math.max(pad, maxW - pad - a.size),
              );
              a.y = Math.min(
                Math.max(a.y - ny * overlap * shareA, pad),
                Math.max(pad, maxH - pad - a.size),
              );
            }
            if (!b.frozen) {
              b.x = Math.min(
                Math.max(b.x + nx * overlap * shareB, pad),
                Math.max(pad, maxW - pad - b.size),
              );
              b.y = Math.min(
                Math.max(b.y + ny * overlap * shareB, pad),
                Math.max(pad, maxH - pad - b.size),
              );
            }

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            if (velAlongNormal < 0) {
              const restitution = 0.8;
              const impulse = (-(1 + restitution) * velAlongNormal) / invMassSum;
              if (!a.frozen) {
                a.vx -= impulse * invMassA * nx;
                a.vy -= impulse * invMassA * ny;
              }
              if (!b.frozen) {
                b.vx += impulse * invMassB * nx;
                b.vy += impulse * invMassB * ny;
              }
            }
          }
        }
      }

      // 3. Application des transforms DOM
      for (let i = 0; i < items.length; i++) {
        const b = items[i];
        const el = bubbleElsRef.current[b.lab.id];
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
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
    if (item && !item.grabbed) {
      item.frozen = isFrozen;
    }
    if (isFrozen) {
      const lab = visibleLabs.find((l) => l.id === labId) ?? null;
      setHoveredLab(lab);
    } else if (grabbedLabId !== labId) {
      setHoveredLab((current) => (current?.id === labId ? null : current));
    }
  };

  const handlePointerDown = (lab: Lab, e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const layer = layerRef.current;
    const item = stateRef.current.find((b) => b.lab.id === lab.id);
    if (!layer || !item) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pour les événements synthétiques sans pointeur actif
    }
    const layerRect = layer.getBoundingClientRect();

    item.grabbed = true;
    item.frozen = false;
    item.vx = 0;
    item.vy = 0;

    dragRef.current = {
      labId: lab.id,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      offsetX: e.clientX - layerRect.left - item.x,
      offsetY: e.clientY - layerRect.top - item.y,
      lastX: item.x,
      lastY: item.y,
      lastTime: performance.now(),
      vx: 0,
      vy: 0,
      moved: false,
    };

    setGrabbedLabId(lab.id);
    setHoveredLab(lab);
  };

  const handlePointerMove = (lab: Lab, e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.labId !== lab.id || drag.pointerId !== e.pointerId) return;
    const layer = layerRef.current;
    const item = stateRef.current.find((b) => b.lab.id === lab.id);
    if (!layer || !item) return;

    const travel = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
    if (travel > DRAG_THRESHOLD_PX) {
      drag.moved = true;
    }

    const layerRect = layer.getBoundingClientRect();
    const pad = ARENA_PAD;
    const nextX = Math.min(
      Math.max(e.clientX - layerRect.left - drag.offsetX, pad),
      Math.max(pad, layerRect.width - pad - item.size),
    );
    const nextY = Math.min(
      Math.max(e.clientY - layerRect.top - drag.offsetY, pad),
      Math.max(pad, layerRect.height - pad - item.size),
    );

    const now = performance.now();
    const dt = Math.max(4, now - drag.lastTime);
    const instVx = ((nextX - drag.lastX) / dt) * 16.67;
    const instVy = ((nextY - drag.lastY) / dt) * 16.67;

    drag.vx = drag.vx * 0.42 + instVx * 0.58;
    drag.vy = drag.vy * 0.42 + instVy * 0.58;
    drag.lastX = nextX;
    drag.lastY = nextY;
    drag.lastTime = now;

    item.x = nextX;
    item.y = nextY;
    item.vx = drag.vx;
    item.vy = drag.vy;

    const el = bubbleElsRef.current[lab.id];
    if (el) {
      el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0)`;
    }
  };

  const finishDrag = (lab: Lab, e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.labId !== lab.id || drag.pointerId !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore pour les événements synthétiques
    }

    const item = stateRef.current.find((b) => b.lab.id === lab.id);
    if (item) {
      item.grabbed = false;
      if (drag.moved) {
        const rawSpeed = Math.hypot(drag.vx, drag.vy);
        if (rawSpeed > MAX_THROW_SPEED) {
          const factor = MAX_THROW_SPEED / rawSpeed;
          item.vx = drag.vx * factor;
          item.vy = drag.vy * factor;
        } else if (rawSpeed > 0.35) {
          item.vx = drag.vx;
          item.vy = drag.vy;
        } else {
          // Déposée calmement : reprend doucement sa dérive naturelle
          item.vx = item.lab.vx;
          item.vy = item.lab.vy;
        }
        suppressClickLabRef.current = lab.id;
        window.setTimeout(() => {
          if (suppressClickLabRef.current === lab.id) {
            suppressClickLabRef.current = null;
          }
        }, 120);
      } else {
        item.vx = item.lab.vx;
        item.vy = item.lab.vy;
      }
    }

    dragRef.current = null;
    setGrabbedLabId(null);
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
            La taille de chaque bulle reflète l&apos;adoption du laboratoire. Attrapez et lancez les bulles librement, ou cliquez pour explorer ses modèles.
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
            const basePx = getBaseBubblePx(lab, sizeScale);
            const px = Math.round(basePx * BUBBLE_SIZE_BOOST);
            const matchingCount = getLabMatchingModelCount(lab.id);
            const isHovered = hoveredLab?.id === lab.id;
            const isGrabbed = grabbedLabId === lab.id;
            const compactMeta = px < 92;

            return (
              <button
                key={lab.id}
                ref={(el) => {
                  bubbleElsRef.current[lab.id] = el;
                }}
                type="button"
                onPointerDown={(e) => handlePointerDown(lab, e)}
                onPointerMove={(e) => handlePointerMove(lab, e)}
                onPointerUp={(e) => finishDrag(lab, e)}
                onPointerCancel={(e) => finishDrag(lab, e)}
                onClick={(e) => {
                  if (suppressClickLabRef.current === lab.id) {
                    e.preventDefault();
                    suppressClickLabRef.current = null;
                    return;
                  }
                  onNavigate({
                    view: 'lab',
                    labId: lab.id,
                    initialCategory: selectedCategory === 'all' ? undefined : selectedCategory,
                  });
                }}
                onMouseEnter={() => setLabFrozen(lab.id, true)}
                onMouseLeave={() => setLabFrozen(lab.id, false)}
                onFocus={() => setLabFrozen(lab.id, true)}
                onBlur={() => setLabFrozen(lab.id, false)}
                style={{ width: `${px}px`, height: `${px}px` }}
                aria-label={`${lab.name} — Popularité ${lab.popularity}/100 — ${matchingCount} modèles`}
                className={`bubble-node absolute top-0 left-0 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border flex flex-col items-center justify-center text-light-on-surface dark:text-dark-on-surface select-none focus-visible:outline-none ${
                  isGrabbed
                    ? 'is-grabbed z-30 cursor-grabbing border-light-secondary dark:border-dark-secondary shadow-[0_12px_28px_-8px_rgba(0,0,0,0.18)] dark:shadow-[0_12px_28px_-8px_rgba(0,0,0,0.55)]'
                    : isHovered
                      ? 'is-frozen z-20 cursor-grab border-light-primary dark:border-dark-primary'
                      : 'z-10 cursor-grab border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary focus-visible:border-light-primary dark:focus-visible:border-dark-primary'
                }`}
              >
                <div className="bubble-main flex flex-col items-center justify-center pointer-events-none px-1 text-center max-w-[96%]">
                  <div className="text-light-on-surface dark:text-dark-on-surface flex items-center justify-center leading-none">
                    <LabLogo labId={lab.id} className={getIconSizeClass(basePx)} />
                  </div>
                  <span
                    className={`font-label text-light-on-surface dark:text-dark-on-surface mt-1.5 leading-tight whitespace-nowrap max-w-full overflow-hidden text-ellipsis ${getLabelClass(
                      px,
                      lab.name.length,
                    )}`}
                  >
                    {lab.name}
                  </span>
                </div>
                <span
                  className={`bubble-meta pointer-events-none absolute left-0 right-0 text-center font-mono text-light-secondary dark:text-dark-secondary tabular-nums ${
                    compactMeta ? 'bottom-1.5 text-[9px]' : 'bottom-3 text-mono-sm'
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
