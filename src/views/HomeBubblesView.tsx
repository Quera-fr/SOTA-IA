import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LABS } from '../data/labs';
import { CATEGORY_LABELS, getAllCategories, getModelsByLab } from '../data/models';
import { AGENT_CATEGORY_LABELS, AGENTS, getAllAgentCategories } from '../data/agents';
import { LabLogo } from '../components/LabLogo';
import { AgentLogo } from '../components/AgentLogo';
import type { AgentCategory, HomeMode, LabLimit, ModelCategory, Route } from '../types';

interface HomeBubblesViewProps {
  homeMode: HomeMode;
  labLimit: LabLimit;
  selectedCategory: 'all' | ModelCategory;
  selectedAgentCategory: 'all' | AgentCategory;
  onChangeHomeMode: (mode: HomeMode) => void;
  onChangeLabLimit: (limit: LabLimit) => void;
  onChangeCategory: (category: 'all' | ModelCategory) => void;
  onChangeAgentCategory: (category: 'all' | AgentCategory) => void;
  onNavigate: (route: Route) => void;
}

interface BubbleDescriptor {
  id: string;
  kind: 'lab' | 'agent';
  name: string;
  popularity: number;
  bubbleSize: number;
  initialX: number;
  initialY: number;
  vx: number;
  vy: number;
  metaText: string;
  hoverSummary: string;
  ariaLabel: string;
  openSource?: boolean;
}

interface BubbleState {
  item: BubbleDescriptor;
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
  itemId: string;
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

function getBaseBubblePx(bubbleSize: number, sizeScale: number): number {
  return Math.max(60, Math.round(bubbleSize * sizeScale));
}

function getBoostedBubblePx(bubbleSize: number, sizeScale: number): number {
  return Math.round(getBaseBubblePx(bubbleSize, sizeScale) * BUBBLE_SIZE_BOOST);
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
  homeMode,
  labLimit,
  selectedCategory,
  selectedAgentCategory,
  onChangeHomeMode,
  onChangeLabLimit,
  onChangeCategory,
  onChangeAgentCategory,
  onNavigate,
}) => {
  const allModelCategories = useMemo(() => getAllCategories(), []);
  const allAgentCategories = useMemo(() => getAllAgentCategories(), []);

  const visibleItems = useMemo<BubbleDescriptor[]>(() => {
    if (homeMode === 'models') {
      const matching =
        selectedCategory === 'all'
          ? LABS
          : LABS.filter((lab) =>
              getModelsByLab(lab.id).some((m) => m.category === selectedCategory),
            );
      const limited = labLimit === 30 ? matching : matching.slice(0, labLimit);
      return limited.map((lab) => {
        const list = getModelsByLab(lab.id);
        const matchingCount =
          selectedCategory === 'all'
            ? list.length
            : list.filter((m) => m.category === selectedCategory).length;
        return {
          id: `lab:${lab.id}`,
          kind: 'lab' as const,
          name: lab.name,
          popularity: lab.popularity,
          bubbleSize: lab.bubbleSize,
          initialX: lab.initialX,
          initialY: lab.initialY,
          vx: lab.vx,
          vy: lab.vy,
          metaText:
            selectedCategory === 'all'
              ? `${lab.popularity}/100`
              : `${matchingCount} ${selectedCategory}`,
          hoverSummary:
            selectedCategory === 'all'
              ? `${lab.countryFlag} ${lab.name} · ${lab.categoriesSummary} · ${matchingCount} modèles`
              : `${lab.countryFlag} ${lab.name} · ${matchingCount} modèle${
                  matchingCount > 1 ? 's' : ''
                } ${CATEGORY_LABELS[selectedCategory]}`,
          ariaLabel: `${lab.name} — Popularité ${lab.popularity}/100 — ${matchingCount} modèles`,
        };
      });
    }

    const matchingAgents =
      selectedAgentCategory === 'all'
        ? AGENTS
        : AGENTS.filter((a) => a.category === selectedAgentCategory);

    const limitedAgents =
      labLimit === 30 ? matchingAgents : matchingAgents.slice(0, labLimit);
    return limitedAgents.map((agent) => ({
      id: `agent:${agent.id}`,
      kind: 'agent' as const,
      name: agent.name,
      popularity: agent.popularity,
      bubbleSize: agent.bubbleSize,
      initialX: agent.initialX,
      initialY: agent.initialY,
      vx: agent.vx,
      vy: agent.vy,
      openSource: agent.sovereignty.openSource,
      metaText: agent.sovereignty.openSource ? 'Open Source' : `${agent.popularity}/100`,
      hoverSummary: `${agent.countryFlag} ${agent.name} · ${agent.category} · ${agent.pricingSummary}${
        agent.sovereignty.openSource ? ' · Open Source' : ''
      }`,
      ariaLabel: `${agent.name} (${agent.category}) — Popularité ${agent.popularity}/100 — ${agent.pricingSummary}`,
    }));
  }, [homeMode, labLimit, selectedCategory, selectedAgentCategory]);

  const [viewportFactor, setViewportFactor] = useState<number>(1);
  const countScale = getScaleForVisibleCount(visibleItems.length);
  const sizeScale = countScale * viewportFactor;

  const layerRef = useRef<HTMLDivElement | null>(null);
  const bubbleElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const stateRef = useRef<BubbleState[]>([]);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickIdRef = useRef<string | null>(null);

  const [prefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [hoveredItem, setHoveredItem] = useState<BubbleDescriptor | null>(null);
  const [grabbedId, setGrabbedId] = useState<string | null>(null);

  useEffect(() => {
    if (hoveredItem && !visibleItems.some((item) => item.id === hoveredItem.id)) {
      setHoveredItem(null);
    }
    if (grabbedId && !visibleItems.some((item) => item.id === grabbedId)) {
      dragRef.current = null;
      setGrabbedId(null);
    }
  }, [visibleItems, hoveredItem, grabbedId]);

  // Adapte finement l'échelle sur mobile (largeur étroite) et laptop compact (hauteur réduite)
  useEffect(() => {
    const updateFactor = () => {
      const rect = layerRef.current?.getBoundingClientRect();
      if (!rect || rect.height <= 0 || rect.width <= 0) return;
      const heightRatio = Math.min(1, Math.max(0.74, rect.height / 620));
      const widthRatio = Math.min(1, Math.max(0.56, rect.width / 700));
      const nextRatio = Math.min(heightRatio, widthRatio);
      setViewportFactor((prev) => (Math.abs(prev - nextRatio) > 0.03 ? nextRatio : prev));
    };
    updateFactor();
    window.addEventListener('resize', updateFactor);
    return () => window.removeEventListener('resize', updateFactor);
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const pad = ARENA_PAD;
    const prevMap = new Map(stateRef.current.map((s) => [s.item.id, s]));

    const buildStates = () => {
      const rect = layer.getBoundingClientRect();
      const maxW = Math.max(rect.width || REF_WIDTH, 320);
      const maxH = Math.max(rect.height || REF_HEIGHT, 420);
      const scaleX = maxW / REF_WIDTH;
      const scaleY = maxH / REF_HEIGHT;

      const nextStates: BubbleState[] = visibleItems.map((item) => {
        const size = getBoostedBubblePx(item.bubbleSize, sizeScale);
        const prev = prevMap.get(item.id);
        const rawX = prev ? prev.x : item.initialX * scaleX;
        const rawY = prev ? prev.y : item.initialY * scaleY;
        const x = Math.min(Math.max(rawX, pad), Math.max(pad, maxW - pad - size));
        const y = Math.min(Math.max(rawY, pad), Math.max(pad, maxH - pad - size));
        const baseSpeed = Math.max(0.24, Math.hypot(item.vx, item.vy));
        return {
          item,
          size,
          x,
          y,
          vx: prev ? prev.vx : item.vx,
          vy: prev ? prev.vy : item.vy,
          baseSpeed,
          frozen: false,
          grabbed: false,
        };
      });

      const gap = visibleItems.length >= 25 ? 6 : visibleItems.length >= 16 ? 9 : 13;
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
        const el = bubbleElsRef.current[b.item.id];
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
        const el = bubbleElsRef.current[b.item.id];
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
        }
      }
    };

    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const softMargin = visibleItems.length >= 25 ? 10 : visibleItems.length >= 16 ? 14 : 20;
    const grabRepelMargin = visibleItems.length >= 25 ? 18 : 26;

    const tick = () => {
      const rect = layer.getBoundingClientRect();
      const maxW = Math.max(rect.width || REF_WIDTH, 320);
      const maxH = Math.max(rect.height || REF_HEIGHT, 420);
      const items = stateRef.current;
      const activeDrag = dragRef.current;

      if (activeDrag && performance.now() - activeDrag.lastTime > 45) {
        activeDrag.vx *= 0.8;
        activeDrag.vy *= 0.8;
      }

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

          const proximity = (repelDist - dist) / margin;

          if (involvesGrab) {
            const dragged = a.grabbed ? a : b;
            const other = a.grabbed ? b : a;
            const dirX = a.grabbed ? nx : -nx;
            const dirY = a.grabbed ? ny : -ny;

            const approachSpeed = Math.max(0, dragged.vx * dirX + dragged.vy * dirY);
            const softImpulse = Math.min(7.5, 0.38 * proximity + approachSpeed * 0.24);
            other.vx += dirX * softImpulse;
            other.vy += dirY * softImpulse;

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

            const oSpeed = Math.hypot(other.vx, other.vy);
            if (oSpeed > 14) {
              other.vx = (other.vx / oSpeed) * 14;
              other.vy = (other.vy / oSpeed) * 14;
            }
            continue;
          }

          const invMassA = 1 / (a.size * a.size);
          const invMassB = 1 / (b.size * b.size);
          const invMassSum = invMassA + invMassB;
          const shareA = invMassA / invMassSum;
          const shareB = invMassB / invMassSum;

          const softForce = 0.085 * Math.min(1.6, proximity);
          if (!a.frozen) {
            a.vx -= nx * softForce * shareA * 2;
            a.vy -= ny * softForce * shareA * 2;
          }
          if (!b.frozen) {
            b.vx += nx * softForce * shareB * 2;
            b.vy += ny * softForce * shareB * 2;
          }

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

      for (let i = 0; i < items.length; i++) {
        const b = items[i];
        const el = bubbleElsRef.current[b.item.id];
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
  }, [visibleItems, sizeScale, prefersReducedMotion]);

  const setItemFrozen = (itemId: string, isFrozen: boolean) => {
    const state = stateRef.current.find((b) => b.item.id === itemId);
    if (state && !state.grabbed) {
      state.frozen = isFrozen;
    }
    if (isFrozen) {
      const found = visibleItems.find((i) => i.id === itemId) ?? null;
      setHoveredItem(found);
    } else if (grabbedId !== itemId) {
      setHoveredItem((current) => (current?.id === itemId ? null : current));
    }
  };

  const handlePointerDown = (item: BubbleDescriptor, e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const layer = layerRef.current;
    const state = stateRef.current.find((b) => b.item.id === item.id);
    if (!layer || !state) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pour les événements synthétiques sans pointeur actif
    }
    const layerRect = layer.getBoundingClientRect();

    state.grabbed = true;
    state.frozen = false;
    state.vx = 0;
    state.vy = 0;

    dragRef.current = {
      itemId: item.id,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      offsetX: e.clientX - layerRect.left - state.x,
      offsetY: e.clientY - layerRect.top - state.y,
      lastX: state.x,
      lastY: state.y,
      lastTime: performance.now(),
      vx: 0,
      vy: 0,
      moved: false,
    };

    setGrabbedId(item.id);
    setHoveredItem(item);
  };

  const handlePointerMove = (item: BubbleDescriptor, e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.itemId !== item.id || drag.pointerId !== e.pointerId) return;
    const layer = layerRef.current;
    const state = stateRef.current.find((b) => b.item.id === item.id);
    if (!layer || !state) return;

    const travel = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
    if (travel > DRAG_THRESHOLD_PX) {
      drag.moved = true;
    }

    const layerRect = layer.getBoundingClientRect();
    const pad = ARENA_PAD;
    const nextX = Math.min(
      Math.max(e.clientX - layerRect.left - drag.offsetX, pad),
      Math.max(pad, layerRect.width - pad - state.size),
    );
    const nextY = Math.min(
      Math.max(e.clientY - layerRect.top - drag.offsetY, pad),
      Math.max(pad, layerRect.height - pad - state.size),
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

    state.x = nextX;
    state.y = nextY;
    state.vx = drag.vx;
    state.vy = drag.vy;

    const el = bubbleElsRef.current[item.id];
    if (el) {
      el.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`;
    }
  };

  const finishDrag = (item: BubbleDescriptor, e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.itemId !== item.id || drag.pointerId !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore pour les événements synthétiques
    }

    const state = stateRef.current.find((b) => b.item.id === item.id);
    if (state) {
      state.grabbed = false;
      if (drag.moved) {
        const rawSpeed = Math.hypot(drag.vx, drag.vy);
        if (rawSpeed > MAX_THROW_SPEED) {
          const factor = MAX_THROW_SPEED / rawSpeed;
          state.vx = drag.vx * factor;
          state.vy = drag.vy * factor;
        } else if (rawSpeed > 0.35) {
          state.vx = drag.vx;
          state.vy = drag.vy;
        } else {
          state.vx = state.item.vx;
          state.vy = state.item.vy;
        }
        suppressClickIdRef.current = item.id;
        window.setTimeout(() => {
          if (suppressClickIdRef.current === item.id) {
            suppressClickIdRef.current = null;
          }
        }, 120);
      } else {
        state.vx = state.item.vx;
        state.vy = state.item.vy;
      }
    }

    dragRef.current = null;
    setGrabbedId(null);
  };

  const handleOpenItem = (item: BubbleDescriptor) => {
    if (item.kind === 'lab') {
      const labId = item.id.slice('lab:'.length);
      onNavigate({
        view: 'lab',
        labId,
        initialCategory: selectedCategory === 'all' ? undefined : selectedCategory,
      });
    } else {
      const agentId = item.id.slice('agent:'.length);
      onNavigate({ view: 'agent', agentId });
    }
  };

  const activeCategoryLabel =
    homeMode === 'models'
      ? selectedCategory === 'all'
        ? 'Toutes'
        : CATEGORY_LABELS[selectedCategory]
      : selectedAgentCategory === 'all'
        ? 'Toutes'
        : AGENT_CATEGORY_LABELS[selectedAgentCategory];

  const isCategoryFiltered =
    homeMode === 'models' ? selectedCategory !== 'all' : selectedAgentCategory !== 'all';

  return (
    <div className="flex-1 min-h-0 flex flex-col animate-surface-enter">
      {/* En-tête compact sur une ligne — Index Complet en haut à droite, filtres sous le texte */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl pt-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant shrink-0">
        {/* Bouton Index Complet maintenu en haut à droite (adapté au mode actif) */}
        <div className="mb-gutter-sm flex items-center justify-end">
          <button
            type="button"
            onClick={() =>
              onNavigate(homeMode === 'models' ? { view: 'index' } : { view: 'agents-index' })
            }
            className="inline-flex items-center gap-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-tertiary dark:hover:bg-dark-tertiary whitespace-nowrap"
          >
            <span>Index Complet</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div>
          <h1 className="font-display text-display-lg-mobile md:text-[38px] md:leading-[44px] lg:text-display-lg text-light-on-surface dark:text-dark-on-surface md:whitespace-nowrap mb-gutter-xs">
            {homeMode === 'models'
              ? "L'écosystème IA par popularité"
              : 'Les agents & IDE IA par popularité'}
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            {homeMode === 'models'
              ? "La taille de chaque bulle reflète l'adoption du laboratoire. Attrapez et lancez les bulles librement, ou cliquez pour explorer ses modèles."
              : "La taille de chaque bulle reflète l'adoption de l'outil (propriétaire & open source). Attrapez et lancez les bulles, ou cliquez pour ouvrir sa synthèse."}
          </p>
        </div>

        {/* Bascule Modèles / Agents + Quantité (10/15/20/30) + Catégorie sous le texte */}
        <div className="mt-gutter-md flex flex-wrap items-center gap-gutter-sm md:gap-gutter-md">
          {/* 0. Bascule Modèles / Agents */}
          <div
            role="group"
            aria-label="Basculer entre Modèles et Agents"
            className="inline-flex items-center border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-full p-0.5"
          >
            {(
              [
                { id: 'models', label: 'Modèles' },
                { id: 'agents', label: 'Agents' },
              ] as const
            ).map((opt) => {
              const active = homeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeHomeMode(opt.id)}
                  className={`px-3.5 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change ease-state-change ${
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

          {/* 1. Nombre de bulles (10 / 15 / 20 / 30) */}
          <div
            role="group"
            aria-label={
              homeMode === 'models'
                ? "Nombre d'entreprises affichées"
                : "Nombre d'agents affichés"
            }
            className="inline-flex items-center border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-full p-0.5"
          >
            <span className="pl-gutter-sm pr-1.5 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase hidden sm:inline">
              {homeMode === 'models' ? 'Labos' : 'Agents'}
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
                  {count === 30 ? '30+' : count}
                </button>
              );
            })}
          </div>

          {/* 2. Filtre Catégorie (adapté au mode actif) */}
          <div
            className={`relative inline-flex items-center gap-1.5 border rounded-full px-gutter-md py-1 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest cursor-pointer hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change ${
              isCategoryFiltered
                ? 'border-light-secondary dark:border-dark-secondary'
                : 'border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0 pointer-events-none">
              Catégorie
            </span>
            <span className="inline-flex items-center gap-0.5 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface pointer-events-none">
              <span>{activeCategoryLabel}</span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                expand_more
              </span>
            </span>
            {homeMode === 'models' ? (
              <select
                id="home-category-filter"
                aria-label="Filtrer par catégorie de modèle"
                value={selectedCategory}
                onChange={(e) => onChangeCategory(e.target.value as 'all' | ModelCategory)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              >
                <option value="all">Toutes</option>
                {allModelCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            ) : (
              <select
                id="home-category-filter"
                aria-label="Filtrer par catégorie d'agent"
                value={selectedAgentCategory}
                onChange={(e) => onChangeAgentCategory(e.target.value as 'all' | AgentCategory)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              >
                <option value="all">Toutes</option>
                {allAgentCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {AGENT_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </section>

      {/* Champ cinétique ouvert — occupe exactement le reste du viewport sans scroll sur desktop */}
      <section
        id="bubble-arena"
        aria-label={
          homeMode === 'models' ? "Entreprises d'IA populaires" : 'Agents & IDE IA populaires'
        }
        className="relative flex-1 min-h-[440px] sm:min-h-[480px] md:min-h-0 overflow-hidden bg-light-surface dark:bg-dark-surface"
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
        {isCategoryFiltered && (
          <div className="absolute top-gutter-md left-gutter-lg z-30 inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span>
              {activeCategoryLabel} · {visibleItems.length}{' '}
              {homeMode === 'models'
                ? `laboratoire${visibleItems.length > 1 ? 's' : ''}`
                : `agent${visibleItems.length > 1 ? 's' : ''}`}
            </span>
            <button
              type="button"
              onClick={() =>
                homeMode === 'models' ? onChangeCategory('all') : onChangeAgentCategory('all')
              }
              className="ml-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
              aria-label="Réinitialiser le filtre catégorie"
            >
              ×
            </button>
          </div>
        )}

        {/* Repère discret au survol en bas à droite de l'arène */}
        {hoveredItem && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute bottom-3 left-3 right-3 sm:left-auto sm:bottom-gutter-md sm:right-gutter-lg z-30 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 px-gutter-md py-gutter-xs font-mono text-[11px] sm:text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums truncate text-center sm:text-left"
          >
            {hoveredItem.hoverSummary}
          </div>
        )}

        {/* Conteneur des bulles positionnées */}
        <div ref={layerRef} id="bubbles-layer" className="absolute inset-0 w-full h-full">
          {visibleItems.map((item) => {
            const basePx = getBaseBubblePx(item.bubbleSize, sizeScale);
            const px = Math.round(basePx * BUBBLE_SIZE_BOOST);
            const isHovered = hoveredItem?.id === item.id;
            const isGrabbed = grabbedId === item.id;
            const isExpanded = isHovered || isGrabbed;
            const minHoverPx = item.name.length >= 14 ? 152 : item.name.length >= 10 ? 138 : 126;
            const shellPx = isExpanded
              ? Math.max(Math.round(px * 1.24), minHoverPx)
              : px;
            const rawId =
              item.kind === 'lab'
                ? item.id.slice('lab:'.length)
                : item.id.slice('agent:'.length);

            return (
              <button
                key={item.id}
                ref={(el) => {
                  bubbleElsRef.current[item.id] = el;
                }}
                type="button"
                onPointerDown={(e) => handlePointerDown(item, e)}
                onPointerMove={(e) => handlePointerMove(item, e)}
                onPointerUp={(e) => finishDrag(item, e)}
                onPointerCancel={(e) => finishDrag(item, e)}
                onClick={(e) => {
                  if (suppressClickIdRef.current === item.id) {
                    e.preventDefault();
                    suppressClickIdRef.current = null;
                    return;
                  }
                  handleOpenItem(item);
                }}
                onMouseEnter={() => setItemFrozen(item.id, true)}
                onMouseLeave={() => setItemFrozen(item.id, false)}
                onFocus={() => setItemFrozen(item.id, true)}
                onBlur={() => setItemFrozen(item.id, false)}
                style={{ width: `${px}px`, height: `${px}px` }}
                aria-label={item.ariaLabel}
                className={`bubble-node absolute top-0 left-0 rounded-full select-none focus-visible:outline-none ${
                  isGrabbed
                    ? 'is-grabbed z-40 cursor-grabbing'
                    : isHovered
                      ? 'is-frozen z-30 cursor-grab'
                      : 'z-10 cursor-grab'
                }`}
              >
                <span
                  style={{ width: `${shellPx}px`, height: `${shellPx}px` }}
                  className={`bubble-shell pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border flex flex-col items-center justify-center text-light-on-surface dark:text-dark-on-surface px-3 text-center ${
                    isGrabbed
                      ? 'border-light-secondary dark:border-dark-secondary shadow-[0_14px_32px_-8px_rgba(0,0,0,0.22)] dark:shadow-[0_14px_32px_-8px_rgba(0,0,0,0.6)]'
                      : isHovered
                        ? 'border-light-primary dark:border-dark-primary shadow-[0_10px_26px_-8px_rgba(0,0,0,0.14)] dark:shadow-[0_10px_26px_-8px_rgba(0,0,0,0.48)]'
                        : 'border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <span className="text-light-on-surface dark:text-dark-on-surface flex items-center justify-center leading-none shrink-0">
                    {item.kind === 'lab' ? (
                      <LabLogo labId={rawId} className={getIconSizeClass(basePx)} />
                    ) : (
                      <AgentLogo agentId={rawId} className={getIconSizeClass(basePx)} />
                    )}
                  </span>
                  <span
                    className={`font-label text-light-on-surface dark:text-dark-on-surface mt-1.5 leading-tight max-w-full ${
                      isExpanded
                        ? item.name.length >= 15
                          ? 'text-[10.5px] whitespace-normal break-words'
                          : 'text-label-sm whitespace-nowrap'
                        : `whitespace-nowrap overflow-hidden text-ellipsis ${getLabelClass(
                            px,
                            item.name.length,
                          )}`
                    }`}
                  >
                    {item.name}
                  </span>
                  <span className="bubble-meta max-w-full truncate font-mono text-[10px] text-light-secondary dark:text-dark-secondary tabular-nums leading-tight">
                    {item.metaText}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
