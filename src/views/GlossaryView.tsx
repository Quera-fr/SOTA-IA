import React, { useEffect, useMemo, useState } from 'react';
import {
  getGlossaryInitial,
  GLOSSARY_TERMS,
  type GlossaryTerm,
} from '../data/glossary';
import type { Route } from '../types';

interface GlossaryViewProps {
  onNavigate: (route: Route) => void;
}

interface LetterGroup {
  letter: string;
  terms: GlossaryTerm[];
}

export const GlossaryView: React.FC<GlossaryViewProps> = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string>(GLOSSARY_TERMS[0]?.id ?? '');
  const [mobileIndexOpen, setMobileIndexOpen] = useState(false);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q),
    );
  }, [query]);

  const allGroups = useMemo<LetterGroup[]>(() => {
    const map = new Map<string, GlossaryTerm[]>();
    for (const item of GLOSSARY_TERMS) {
      const letter = getGlossaryInitial(item.term);
      const list = map.get(letter);
      if (list) list.push(item);
      else map.set(letter, [item]);
    }
    return Array.from(map.entries()).map(([letter, terms]) => ({ letter, terms }));
  }, []);

  const filteredGroups = useMemo<LetterGroup[]>(() => {
    const map = new Map<string, GlossaryTerm[]>();
    for (const item of filteredTerms) {
      const letter = getGlossaryInitial(item.term);
      const list = map.get(letter);
      if (list) list.push(item);
      else map.set(letter, [item]);
    }
    return Array.from(map.entries()).map(([letter, terms]) => ({ letter, terms }));
  }, [filteredTerms]);

  // Suivi du terme actif pendant le scroll
  useEffect(() => {
    if (filteredTerms.length === 0) return;

    const elements = filteredTerms
      .map((t) => document.getElementById(`glossaire-${t.id}`))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const id = visible[0].target.id.replace(/^glossaire-/, '');
          setActiveId(id);
        }
      },
      { rootMargin: '-72px 0px -65% 0px', threshold: 0 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [filteredTerms]);

  // Accès direct via ancre #slug au chargement
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    const target = document.getElementById(`glossaire-${hash}`);
    if (target) {
      setActiveId(hash);
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, []);

  const scrollToTerm = (id: string) => {
    setMobileIndexOpen(false);
    if (query) {
      setQuery('');
      requestAnimationFrame(() => {
        const el = document.getElementById(`glossaire-${id}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      const el = document.getElementById(`glossaire-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setActiveId(id);
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `/glossaire#${id}`);
    }
  };

  const scrollToLetter = (letter: string) => {
    const group = allGroups.find((g) => g.letter === letter);
    if (group && group.terms[0]) {
      scrollToTerm(group.terms[0].id);
    }
  };

  return (
    <div className="flex-1 flex flex-col animate-surface-enter">
      {/* En-tête de la page Glossaire */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl pt-gutter-lg pb-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="mb-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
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
              onClick={() => onNavigate({ view: 'index' })}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-sm uppercase transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary"
            >
              <span>Index Modèles</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'agents-index' })}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-sm uppercase transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary"
            >
              <span>Index Agents</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="max-w-3xl">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
              Glossaire de l&apos;écosystème IA
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Tous les termes techniques, benchmarks, catégories de modèles, capacités d&apos;agents et critères de souveraineté utilisés sur Index IA, expliqués clairement par ordre alphabétique.
            </p>
          </div>
          <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
            {filteredTerms.length} / {GLOSSARY_TERMS.length} définitions
          </div>
        </div>

        {/* Barre alphabétique rapide */}
        <nav
          aria-label="Accès rapide par lettre"
          className="mt-gutter-lg pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center gap-1.5"
        >
          {allGroups.map((group) => (
            <button
              key={group.letter}
              type="button"
              onClick={() => scrollToLetter(group.letter)}
              className="w-8 h-8 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary hover:bg-light-primary dark:hover:bg-dark-primary hover:text-light-on-primary dark:hover:text-dark-on-primary transition-colors duration-state-change flex items-center justify-center"
            >
              {group.letter}
            </button>
          ))}
        </nav>
      </section>

      {/* Corps principal : barre latérale alphabétique + définitions */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-start">
        {/* Barre latérale alphabétique (sticky desktop) */}
        <aside
          aria-label="Sommaire alphabétique du glossaire"
          className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest lg:sticky lg:top-[53px] lg:max-h-[calc(100vh-53px)] flex flex-col"
        >
          {/* Champ de recherche rapide dans le glossaire */}
          <div className="p-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-xs shrink-0">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="glossary-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrer un terme..."
              aria-label="Filtrer un terme du glossaire"
              className="w-full bg-transparent font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
              >
                ×
              </button>
            )}
          </div>

          {/* Bouton dépliable sur mobile pour ne pas bloquer la lecture des définitions */}
          <button
            type="button"
            onClick={() => setMobileIndexOpen((o) => !o)}
            aria-expanded={mobileIndexOpen}
            className="lg:hidden px-gutter-md py-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
          >
            <span>Sommaire alphabétique ({GLOSSARY_TERMS.length} termes)</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {mobileIndexOpen ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {/* Liste complète A -> Z */}
          <div
            className={`${
              mobileIndexOpen ? 'block max-h-72' : 'hidden'
            } lg:block lg:max-h-none overflow-y-auto flex-1 px-gutter-md py-gutter-md`}
          >
            <div className="space-y-gutter-md">
              {allGroups.map((group) => (
                <div key={group.letter}>
                  <div className="px-gutter-xs pb-1 mb-1 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-sm text-light-secondary dark:text-dark-secondary font-medium">
                    {group.letter}
                  </div>
                  <ul className="space-y-0.5">
                    {group.terms.map((item) => {
                      const isActive = activeId === item.id;
                      const isMatched =
                        !query.trim() ||
                        filteredTerms.some((t) => t.id === item.id);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => scrollToTerm(item.id)}
                            className={`w-full text-left px-gutter-xs py-1 rounded text-body-sm transition-colors duration-state-change truncate ${
                              isActive
                                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-medium'
                                : isMatched
                                  ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                                  : 'text-light-on-surface-variant/40 dark:text-dark-on-surface-variant/40 hover:text-light-on-surface dark:hover:text-dark-on-surface'
                            }`}
                            title={item.term}
                          >
                            {item.term}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Colonne principale : définitions complètes séparées par un long trait ----- */}
        <section
          aria-label="Définitions du glossaire"
          className="lg:col-span-8 xl:col-span-9 px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl"
        >
          {filteredGroups.length === 0 ? (
            <div className="py-gutter-2xl text-center">
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-md">
                Aucun terme ne correspond à « {query} ».
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-xs font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary"
              >
                Afficher tout le glossaire
              </button>
            </div>
          ) : (
            <div className="space-y-gutter-xl">
              {filteredGroups.map((group) => (
                <div key={group.letter} className="space-y-gutter-lg">
                  {/* Repère alphabétique discret */}
                  <div className="flex items-center gap-gutter-md">
                    <span className="font-mono text-title-md font-medium text-light-secondary dark:text-dark-secondary">
                      {group.letter}
                    </span>
                    <span
                      className="flex-1 h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60"
                      aria-hidden="true"
                    />
                  </div>

                  {group.terms.map((item) => (
                    <article
                      key={item.id}
                      id={`glossaire-${item.id}`}
                      className="scroll-mt-20 pb-gutter-xl"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm mb-gutter-sm">
                        <h2 className="font-display text-[22px] md:text-[26px] leading-tight font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
                          {item.term}
                        </h2>
                        <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
                          {item.topic}
                        </span>
                      </div>

                      <p className="font-body text-body-lg leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-4xl text-pretty">
                        {item.definition}
                      </p>

                      {/* Long trait séparateur tireté ----- */}
                      <div
                        aria-hidden="true"
                        className="mt-gutter-xl w-full border-b border-dashed border-light-outline/70 dark:border-dark-outline/70"
                      />
                    </article>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
