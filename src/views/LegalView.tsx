import React from 'react';
import type { Route } from '../types';

interface LegalViewProps {
  onNavigate: (route: Route) => void;
}

export const LegalView: React.FC<LegalViewProps> = ({ onNavigate }) => {
  return (
    <div className="flex-1 flex flex-col animate-surface-enter">
      {/* En-tête */}
      <section className="px-4 sm:px-gutter-lg md:px-gutter-xl pt-gutter-lg pb-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="mb-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-lg transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Retour aux bulles</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'glossary' })}
            className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-label text-label-sm uppercase transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary"
          >
            <span>Consulter le Glossaire</span>
          </button>
        </div>

        <div className="max-w-3xl">
          <div className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary uppercase mb-gutter-xs">
            Conformité LCEN &amp; RGPD · sota-ia.quera.fr
          </div>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
            Mentions légales &amp; Confidentialité
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Conformément aux dispositions de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l&apos;économie numérique (LCEN) et au Règlement général sur la protection des données (RGPD — UE 2016/679), retrouvez ci-dessous l&apos;ensemble des informations légales relatives à l&apos;application <strong>Index IA</strong>.
          </p>
        </div>
      </section>

      {/* Corps éditorial */}
      <div className="px-4 sm:px-gutter-lg md:px-gutter-xl py-gutter-xl max-w-4xl space-y-gutter-xl">
        {/* 01 · Éditeur */}
        <section className="space-y-gutter-md">
          <h2 className="font-display text-[22px] md:text-[26px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            01 · Éditeur du site
          </h2>
          <p className="font-body text-body-md leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            L&apos;application web <strong>Index IA</strong> (accessible à l&apos;adresse{' '}
            <a
              href="https://sota-ia.quera.fr"
              className="underline underline-offset-4 text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary"
            >
              https://sota-ia.quera.fr
            </a>
            ) est éditée par l&apos;entreprise individuelle <strong>KEVIN DURANTY</strong>, exerçant sous l&apos;enseigne déclarée{' '}
            <a
              href="https://quera.fr"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontFamily: '"Josefin Sans", sans-serif' }}
              className="text-[16px] font-medium text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:text-light-secondary dark:hover:text-dark-secondary"
            >
              Quera
            </a>
            .
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest divide-y sm:divide-y-0">
            {[
              { label: 'Raison sociale & Enseigne', value: 'KEVIN DURANTY — Enseigne QUERA' },
              { label: 'Forme juridique', value: 'Entrepreneur individuel (Micro-entreprise)' },
              { label: 'SIREN / SIRET', value: 'SIREN 842 846 719 · SIRET 842 846 719 00016' },
              { label: 'Code NAF / APE', value: '62.01Z (NAF 2025 : 62.10Y — Programmation informatique)' },
              {
                label: 'Organisme de formation (NDA)',
                value: '11 75 66687 75 (DRIEETS Île-de-France — ne vaut pas agrément de l’État)',
              },
              { label: 'Directeur de la publication', value: 'Kévin Duranty' },
              { label: 'Adresse du siège', value: 'Bât. K, 16 rue Ernestine, 75018 Paris, France' },
              {
                label: 'Contact',
                value: 'kevin.duranty@quera.fr · +33 6 99 35 42 80',
              },
            ].map((row, idx) => (
              <div
                key={row.label}
                className={`p-gutter-md ${
                  idx % 2 === 0
                    ? 'sm:border-r border-light-outline-variant dark:border-dark-outline-variant'
                    : ''
                } ${
                  idx < 6
                    ? 'sm:border-b border-light-outline-variant dark:border-dark-outline-variant'
                    : ''
                }`}
              >
                <dt className="font-mono text-[11px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                  {row.label}
                </dt>
                <dd className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="pt-gutter-md border-b border-dashed border-light-outline/70 dark:border-dark-outline/70" />
        </section>

        {/* 02 · Hébergement & Domaine */}
        <section className="space-y-gutter-md">
          <h2 className="font-display text-[22px] md:text-[26px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            02 · Hébergement &amp; Nom de domaine
          </h2>
          <div className="space-y-gutter-sm font-body text-body-md leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <p>
              <strong className="text-light-on-surface dark:text-dark-on-surface">
                Hébergeur applicatif :
              </strong>{' '}
              <strong>Heroku</strong> (Salesforce, Inc.), 415 Mission Street, Suite 300, San Francisco, CA 94105, États-Unis — infrastructure déployée en <strong>région Europe (Irlande, AWS EU)</strong> avec chiffrement TLS/HTTPS intégral. Site :{' '}
              <a
                href="https://www.heroku.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-light-secondary dark:hover:text-dark-secondary"
              >
                https://www.heroku.com
              </a>
              .
            </p>
            <p>
              <strong className="text-light-on-surface dark:text-dark-on-surface">
                Gestion du nom de domaine et DNS :
              </strong>{' '}
              <strong>IONOS SE</strong>, Elgendorfer Str. 57, 56410 Montabaur, Allemagne. Site :{' '}
              <a
                href="https://www.ionos.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-light-secondary dark:hover:text-dark-secondary"
              >
                https://www.ionos.fr
              </a>
              .
            </p>
          </div>
          <div className="pt-gutter-md border-b border-dashed border-light-outline/70 dark:border-dark-outline/70" />
        </section>

        {/* 03 · Propriété intellectuelle */}
        <section className="space-y-gutter-md">
          <h2 className="font-display text-[22px] md:text-[26px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            03 · Propriété intellectuelle &amp; Marques tierces
          </h2>
          <div className="space-y-gutter-sm font-body text-body-md leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <p>
              La marque <strong>Quera</strong> ainsi que son logo sont déposés à l&apos;<strong>INPI</strong> et administrés par Kévin Duranty. L&apos;architecture logicielle, le design, les textes éditoriaux, le glossaire et la mise en forme d&apos;<strong>Index IA</strong> sont protégés par le Code de la propriété intellectuelle. Toute reproduction ou réutilisation commerciale sans autorisation préalable écrite est interdite.
            </p>
            <p>
              Les noms, marques, logos vectoriels et dénominations commerciales des laboratoires, modèles et agents référencés sur le site (OpenAI, Anthropic, Google DeepMind, Meta, Mistral AI, DeepSeek, Qwen, Ultralytics, Hugging Face, Ollama, Cursor, etc.) demeurent la propriété exclusive de leurs titulaires respectifs. Ils sont présentés exclusivement à titre d&apos;identification informative et comparative, sans affiliation ni partenariat commercial implicite.
            </p>
          </div>
          <div className="pt-gutter-md border-b border-dashed border-light-outline/70 dark:border-dark-outline/70" />
        </section>

        {/* 04 · Données personnelles, Cookies & Clés API (RGPD) */}
        <section className="space-y-gutter-md">
          <h2 className="font-display text-[22px] md:text-[26px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            04 · Données personnelles, Cookies &amp; Clés API (RGPD)
          </h2>
          <div className="space-y-gutter-sm font-body text-body-md leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <p>
              <strong className="text-light-on-surface dark:text-dark-on-surface">
                Absence de cookies publicitaires ou de suivi :
              </strong>{' '}
              Index IA ne dépose aucun cookie publicitaire, analytique ou de profilage tiers. En application des lignes directrices de la CNIL, aucun bandeau de recueil de consentement aux cookies n&apos;est donc nécessaire.
            </p>
            <p>
              <strong className="text-light-on-surface dark:text-dark-on-surface">
                Stockage local strictement fonctionnel :
              </strong>{' '}
              l&apos;application utilise uniquement le stockage local de votre navigateur (<code className="font-mono text-[12px]">localStorage</code>) pour mémoriser vos préférences d&apos;affichage (thème clair/sombre et nombre de bulles). Aucune donnée n&apos;est transmise à des tiers pour ce fonctionnement.
            </p>
            <p>
              <strong className="text-light-on-surface dark:text-dark-on-surface">
                Module « Tester &amp; Code » et clés API (BYOK) :
              </strong>{' '}
              si vous saisissez une clé API personnelle (mode BYOK), celle-ci est conservée uniquement dans la mémoire de session de votre navigateur (<code className="font-mono text-[12px]">sessionStorage</code>, supprimée à la fermeture de l&apos;onglet) et relayée de manière chiffrée (HTTPS) via le proxy technique <code className="font-mono text-[12px]">/api/test-model</code> exclusivement vers le fournisseur d&apos;IA que vous avez sélectionné. Index IA ne stocke, n&apos;enregistre et ne journalise jamais vos clés API ni le contenu de vos prompts. En cas d&apos;utilisation d&apos;une clé par défaut côté serveur, votre adresse IP est uniquement vérifiée en mémoire vive temporaire (fenêtre glissante de 10 minutes) afin de prévenir les abus techniques (limitation de débit).
            </p>
            <p>
              <strong className="text-light-on-surface dark:text-dark-on-surface">
                Polices typographiques :
              </strong>{' '}
              les polices d&apos;affichage (<em>Sora</em>, <em>Spline Sans Mono</em>, <em>Josefin Sans</em>, <em>Material Symbols</em>) sont chargées depuis Google Fonts, ce qui implique techniquement la transmission de votre adresse IP au serveur de polices lors de l&apos;affichage des pages.
            </p>
            <p>
              <strong className="text-light-on-surface dark:text-dark-on-surface">
                Vos droits :
              </strong>{' '}
              conformément au RGPD et à la loi Informatique et Libertés, vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;opposition et d&apos;effacement concernant toute donnée vous concernant, en écrivant à{' '}
              <a
                href="mailto:kevin.duranty@quera.fr"
                className="underline underline-offset-4 text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary"
              >
                kevin.duranty@quera.fr
              </a>
              . Vous pouvez également introduire une réclamation auprès de la{' '}
              <a
                href="https://www.cnil.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary"
              >
                CNIL (cnil.fr)
              </a>
              .
            </p>
          </div>
          <div className="pt-gutter-md border-b border-dashed border-light-outline/70 dark:border-dark-outline/70" />
        </section>

        {/* 05 · Nature des données & Responsabilité */}
        <section className="space-y-gutter-md">
          <h2 className="font-display text-[22px] md:text-[26px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            05 · Exactitude des informations &amp; Responsabilité
          </h2>
          <p className="font-body text-body-md leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Les caractéristiques techniques, tarifs API, licences, fenêtres de contexte, scores de benchmarks et capacités des modèles ou agents IA évoluent très rapidement. Les données présentées sur Index IA sont fournies à titre <strong>informatif et comparatif</strong>. Malgré une vérification régulière auprès des documentations officielles et de Hugging Face, Quera ne garantit pas l&apos;exhaustivité ni l&apos;absence d&apos;évolution tarifaire récente et invite les utilisateurs à consulter les pages officielles liées sur chaque fiche avant toute décision technique ou contractuelle.
          </p>
          <div className="pt-gutter-md border-b border-dashed border-light-outline/70 dark:border-dark-outline/70" />
        </section>

        {/* 06 · Droit applicable & Signalement */}
        <section className="space-y-gutter-sm">
          <h2 className="font-display text-[22px] md:text-[26px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            06 · Droit applicable &amp; Contact
          </h2>
          <p className="font-body text-body-md leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Les présentes mentions légales sont soumises au <strong>droit français</strong>. Pour toute question, demande de rectification d&apos;une fiche modèle/agent ou exercice de vos droits, contactez{' '}
            <a
              href="mailto:kevin.duranty@quera.fr"
              className="underline underline-offset-4 text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary"
            >
              kevin.duranty@quera.fr
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
};
