import React, { useMemo } from 'react';
import type { Route } from '../types';

interface LayoutShellProps {
  sectionLabel: string;
  metaLeft: string;
  metaRight: string;
  rightActionLabel?: string;
  rightActionRoute?: Route;
  fitViewport?: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigate: (route: Route) => void;
  children: React.ReactNode;
}

export const LayoutShell: React.FC<LayoutShellProps> = ({
  sectionLabel,
  metaLeft,
  metaRight,
  rightActionLabel,
  rightActionRoute,
  fitViewport = false,
  darkMode,
  onToggleDarkMode,
  onNavigate,
  children,
}) => {
  const hasRightAction = Boolean(rightActionLabel && rightActionRoute);

  const todayFormatted = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  }, []);

  return (
    <div
      className={`${
        fitViewport ? 'min-h-screen md:h-screen md:overflow-hidden' : 'min-h-screen'
      } bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body flex flex-col transition-colors duration-state-change ease-state-change`}
    >
      {/* Barre supérieure multi-cellules 1px */}
      <header className="w-full border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest sticky top-0 z-30">
        <div className="mx-2 sm:mx-gutter-md md:mx-gutter-xl border-x border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-12 items-stretch">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="col-span-6 md:col-span-3 px-3 sm:px-gutter-md md:px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 sm:gap-gutter-sm text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change"
          >
            <span className="inline-flex items-center gap-gutter-sm min-w-0">
              <span
                role="status"
                aria-label="Index actif"
                className="inline-block w-2 h-2 rounded-full bg-accent shrink-0"
              />
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface tracking-widest uppercase truncate">
                Index IA
              </span>
            </span>
            <span className="h-5 flex items-center shrink-0" aria-hidden="true">
              <img
                src="/favicon.png"
                alt=""
                className="h-6 w-6 object-contain dark:invert opacity-90"
              />
            </span>
          </button>

          <div className="hidden md:flex md:col-span-4 px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant items-center">
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase truncate">
              {sectionLabel}
            </span>
          </div>

          <div
            className={`hidden md:flex ${
              hasRightAction ? 'md:col-span-3' : 'md:col-span-4'
            } px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant items-center justify-between gap-gutter-sm`}
          >
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
              {metaLeft}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums shrink-0">
              {metaRight}
            </span>
          </div>

          <div
            className={`col-span-6 ${
              hasRightAction ? 'md:col-span-2' : 'md:col-span-1'
            } flex items-stretch justify-end`}
          >
            {hasRightAction && rightActionRoute && (
              <button
                type="button"
                onClick={() => onNavigate(rightActionRoute)}
                className="flex-1 px-2.5 sm:px-gutter-md md:px-gutter-lg py-gutter-md flex items-center justify-end font-label text-label-sm text-light-on-surface dark:text-dark-on-surface uppercase hover:text-light-secondary dark:hover:text-dark-secondary transition-colors duration-state-change ease-state-change whitespace-nowrap"
              >
                {rightActionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
              aria-label={darkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
              className={`${
                hasRightAction
                  ? 'min-w-[44px] px-2.5 sm:px-gutter-sm md:px-gutter-md border-l border-light-outline-variant dark:border-dark-outline-variant'
                  : 'flex-1 px-gutter-md'
              } flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Rails verticaux continus */}
      <main
        className={`flex-1 ${
          fitViewport ? 'min-h-0 flex flex-col' : 'flex flex-col'
        } mx-2 sm:mx-gutter-md md:mx-gutter-xl border-x border-light-outline-variant dark:border-dark-outline-variant`}
      >
        {children}
      </main>

      {/* Pied de page minimaliste 1px */}
      <footer className="w-full border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
        <div className="mx-2 sm:mx-gutter-md md:mx-gutter-xl border-x border-light-outline-variant dark:border-dark-outline-variant px-3 sm:px-gutter-md md:px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Application proposée par{' '}
            <a
              href="https://quera.fr"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontFamily: '"Josefin Sans", sans-serif' }}
              className="text-[15px] font-medium tracking-wide text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary underline decoration-light-outline-variant dark:decoration-dark-outline-variant underline-offset-4 hover:decoration-light-secondary dark:hover:decoration-dark-secondary transition-colors duration-state-change"
            >
              Quera
            </a>
          </span>
          <div className="flex flex-wrap items-center gap-x-gutter-sm sm:gap-x-gutter-md gap-y-1">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'glossary' })}
              className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary underline decoration-light-outline-variant dark:decoration-dark-outline-variant underline-offset-4 hover:decoration-light-secondary dark:hover:decoration-dark-secondary transition-colors duration-state-change"
            >
              Glossaire
            </button>
            <span
              className="font-mono text-mono-sm text-light-outline-variant dark:text-dark-outline-variant select-none"
              aria-hidden="true"
            >
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'legal' })}
              className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary underline decoration-light-outline-variant dark:decoration-dark-outline-variant underline-offset-4 hover:decoration-light-secondary dark:hover:decoration-dark-secondary transition-colors duration-state-change"
            >
              Mentions légales
            </button>
            <span
              className="font-mono text-mono-sm text-light-outline-variant dark:text-dark-outline-variant select-none"
              aria-hidden="true"
            >
              ·
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Mise à jour · {todayFormatted}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
