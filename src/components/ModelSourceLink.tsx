import React from 'react';
import { HuggingFaceIcon } from './LabLogo';
import type { AIModel } from '../types';

interface ModelSourceLinkProps {
  model: AIModel;
  variant?: 'compact' | 'pill';
}

export const ModelSourceLink: React.FC<ModelSourceLinkProps> = ({
  model,
  variant = 'compact',
}) => {
  const isHF = Boolean(model.openWeights && model.huggingFaceUrl);
  const primaryHref = isHF ? model.huggingFaceUrl! : model.officialUrl;

  if (variant === 'pill') {
    return (
      <div className="flex flex-wrap items-center gap-gutter-sm">
        {isHF && (
          <a
            href={model.huggingFaceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary"
          >
            <HuggingFaceIcon className="w-4 h-4" />
            <span>Hugging Face</span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              ↗
            </span>
          </a>
        )}
        <a
          href={model.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            open_in_new
          </span>
          <span>Page officielle</span>
        </a>
      </div>
    );
  }

  return (
    <a
      href={primaryHref}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      title={isHF ? `Ouvrir ${model.name} sur Hugging Face` : `Ouvrir la page officielle de ${model.name}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant/80 dark:border-dark-outline-variant bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 px-2.5 py-0.5 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary hover:text-light-secondary dark:hover:text-dark-secondary transition-colors duration-state-change whitespace-nowrap"
    >
      {isHF ? (
        <>
          <HuggingFaceIcon className="w-3.5 h-3.5" />
          <span>HF ↗</span>
        </>
      ) : (
        <span>Officiel ↗</span>
      )}
    </a>
  );
};

export const LifecycleBadge: React.FC<{ model: AIModel }> = ({ model }) => {
  if (model.lifecycle === 'deprecated') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1 rounded-full bg-[#C6CCD1] dark:bg-[#23292C] px-gutter-sm py-0.5 font-label text-[11px] tracking-wider text-[#3A3F42] dark:text-[#9CA2A6] uppercase whitespace-nowrap"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#646B70] dark:bg-[#7A8185]" aria-hidden="true" />
        Hors service
      </span>
    );
  }

  if (model.lifecycle === 'legacy') {
    return (
      <span
        role="status"
        className="inline-flex items-center rounded-full bg-[#CFD5DA] dark:bg-[#262C30] px-gutter-sm py-0.5 font-label text-[11px] tracking-wider text-[#454A4E] dark:text-[#A4AAAE] uppercase whitespace-nowrap"
      >
        Hors SOTA
      </span>
    );
  }

  if (model.badge === 'Référence') {
    return (
      <span
        role="status"
        className="inline-flex items-center rounded-full bg-light-secondary-container dark:bg-dark-secondary-container px-gutter-sm py-0.5 font-label text-[11px] tracking-wider text-light-on-secondary-container dark:text-dark-on-secondary-container uppercase whitespace-nowrap"
      >
        Référence
      </span>
    );
  }

  if (model.openWeights) {
    return (
      <span className="inline-flex items-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-sm py-0.5 font-label text-[11px] tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase whitespace-nowrap">
        Open
      </span>
    );
  }

  if (model.badge === 'Preview') {
    return (
      <span className="inline-flex items-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-0.5 font-label text-[11px] tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase whitespace-nowrap">
        Preview
      </span>
    );
  }

  return null;
};

/**
 * Classes de surface et contraste pour les lignes tabulaires selon l'état du modèle :
 * - 'sota'       : fond clair pur et encre forte
 * - 'legacy'     : gris légèrement foncé (#E3E7EA / dark #1A1F22)
 * - 'deprecated' : gris légèrement plus soutenu (#D8DDE1 / dark #161A1D)
 */
export function getRowSurfaceClasses(lifecycle: AIModel['lifecycle'], selected = false): string {
  if (selected) {
    return 'bg-light-secondary-container/30 dark:bg-dark-secondary-container/30 hover:bg-light-secondary-container/45 dark:hover:bg-dark-secondary-container/45';
  }
  if (lifecycle === 'deprecated') {
    return 'bg-[#D8DDE1] hover:bg-[#CED4D9] dark:bg-[#171B1E] dark:hover:bg-[#1D2226] text-[#4C5256] dark:text-[#868C90]';
  }
  if (lifecycle === 'legacy') {
    return 'bg-[#E4E8EB] hover:bg-[#DBE0E4] dark:bg-[#1B2023] dark:hover:bg-[#22282C] text-[#4A5054] dark:text-[#969C9F]';
  }
  return 'bg-transparent hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface';
}

export function formatReleaseDate(isoMonth: string): string {
  const [year, month] = isoMonth.split('-');
  const months = [
    'Jan.',
    'Fév.',
    'Mars',
    'Avr.',
    'Mai',
    'Juin',
    'Juil.',
    'Août',
    'Sept.',
    'Oct.',
    'Nov.',
    'Déc.',
  ];
  const idx = Number(month) - 1;
  if (!year || idx < 0 || idx > 11) return isoMonth;
  return `${months[idx]} ${year}`;
}
