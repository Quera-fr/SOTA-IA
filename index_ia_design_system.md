---
name: "Index IA — Galerie Cinétique"
description: "Système de design ultra épuré à fond blanc rétroéclairé, filets d'un pixel et typographie géométrique tabulaire pour comparer les laboratoires et modèles d'IA."
---

## Overview

Index IA est une application web desktop conçue comme une galerie scientifique suisse : un espace ouvert, silencieux et ultra épuré où chaque donnée respire. La hiérarchie repose exclusivement sur les proportions, l'espace négatif, la précision typographique et des filets d'un pixel — jamais sur des cartes lourdes, des dégradés ou du bruit décoratif.

- **Mode par défaut** : Mode clair (`light`) haute luminosité sur fond albâtre rétroéclairé.
- **Public** : Développeurs, CTO, product builders et décideurs techniques comparant modèles, API, benchmarks et abonnements.
- **Style** : Minimalisme architectural et galerie cinétique — surfaces sans ombre portée, filets continus de 1px, bulles flottantes pures sur fond ouvert, et un unique accent émeraude chirurgical réservé aux repères actifs.

## Colors

La palette privilégie un contraste net entre un fond albâtre rétroéclairé (`#F7FAFC`), des surfaces blanches pures (`#FFFFFF`) et une encre graphite profonde (`#181C1E`). Le vert émeraude (`secondary`) sert uniquement à signaler la sélection active, le statut ou l'indicateur de nouveauté.

```yaml
colors:
  accent: "#00C875"
  success: "#006C47"
  warning: "#B45309"
  danger: "#BA1A1A"
  light:
    primary: "#111111"
    on-primary: "#FFFFFF"
    primary-container: "#1C1B1B"
    on-primary-container: "#E5E2E1"
    secondary: "#006C47"
    on-secondary: "#FFFFFF"
    secondary-container: "#BFFFDA"
    on-secondary-container: "#003823"
    tertiary: "#2D3133"
    on-tertiary: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    background: "#F7FAFC"
    on-background: "#181C1E"
    surface: "#F7FAFC"
    surface-dim: "#D7DADC"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F4F6"
    surface-container: "#EBEEF0"
    surface-container-high: "#E5E9EB"
    surface-container-highest: "#E0E3E5"
    on-surface: "#181C1E"
    on-surface-variant: "#444748"
    outline: "#747878"
    outline-variant: "#C4C7C7"
    inverse-surface: "#181C1E"
    inverse-on-surface: "#F7FAFC"
  dark:
    primary: "#E5E2E1"
    on-primary: "#181C1E"
    primary-container: "#2D3133"
    on-primary-container: "#F7FAFC"
    secondary: "#71DBA6"
    on-secondary: "#003823"
    secondary-container: "#005235"
    on-secondary-container: "#BFFFDA"
    tertiary: "#C3C7C9"
    on-tertiary: "#181C1E"
    error: "#FFB4AB"
    on-error: "#690005"
    background: "#101416"
    on-background: "#E0E3E5"
    surface: "#101416"
    surface-dim: "#101416"
    surface-bright: "#262B2C"
    surface-container-lowest: "#0B0F10"
    surface-container-low: "#181C1E"
    surface-container: "#1C2022"
    surface-container-high: "#262B2C"
    surface-container-highest: "#313537"
    on-surface: "#E0E3E5"
    on-surface-variant: "#C4C7C7"
    outline: "#8E9192"
    outline-variant: "#444748"
    inverse-surface: "#E0E3E5"
    inverse-on-surface: "#181C1E"
```

## Typography

**Sora** porte l'ensemble de l'architecture typographique — des grands titres fins à approche serrée jusqu'aux libellés de navigation en capitales espacées. **Spline Sans Mono** est réservée aux chiffres tabulaires, tarifs API, fenêtres de contexte et scores de benchmarks.

```yaml
typography:
  display-lg:
    fontFamily: "Sora"
    fontSize: 48px
    fontWeight: 300
    lineHeight: 54px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Sora"
    fontSize: 32px
    fontWeight: 300
    lineHeight: 38px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Sora"
    fontSize: 36px
    fontWeight: 300
    lineHeight: 44px
    letterSpacing: -0.75px
  headline-lg-mobile:
    fontFamily: "Sora"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Sora"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Sora"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Sora"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Sora"
    fontSize: 16px
    fontWeight: 300
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Sora"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Sora"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Sora"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.9px
  mono-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: -0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.4px
```

## Layout & Spacing

Grille desktop fluide jusqu'à `1440px` avec rails verticaux continus de 1px sur les bords du cadre et barre supérieure multi-cellules pleine largeur. Les vues de détail privilégient une asymétrie aérée avec contre-champs négatifs intentionnels. Échelle stricte sur base `8px` (demi-pas `4px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Aucune ombre portée lourde ni flou vitré. La profondeur est construite par :
- **Filets orthogonaux de 1px** (`outline-variant`) qui partitionnent l'en-tête, les rails verticaux et les rangées tabulaires.
- **Hiérarchie tonale plate** entre le fond rétroéclairé (`surface: #F7FAFC`) et les surfaces blanches (`surface-container-lowest: #FFFFFF`) des bulles ou panneaux actifs.
- **Bulles flottantes** : cercles blancs purs cerclés d'un filet fin `1px` qui s'affirme en encre primaire au survol.

## Shapes

Langage géométrique binaire : orthogonalité stricte (`0px` ou `4px`) pour la grille architecturale, les cellules d'en-tête et les tableaux ; circularité pure (`9999px`) pour les bulles flottantes, les pastilles de statut et les boutons pilules.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Le mouvement est calme, physique et réactif :
- **Bulles d'accueil** : dérive organique lente et continue en boucle douce ; au survol (`mouseenter`), la bulle s'immobilise instantanément (`transition` sur l'échelle et le filet en `150ms ease-out`) et révèle son label et son indice de popularité.
- **Navigation et onglets** : transitions de couleur et d'opacité rapides (`120ms ease-out`), jamais de transition sur la géométrie de mise en page.
- **Accessibilité** : respect strict de `prefers-reduced-motion` (arrêt de la dérive automatique si activé).

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  bubble-freeze:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Ton** : Factuel, concis, technique et sobre — aucune emphase marketing ni superlatif creux.
- **Casse** : Phrase normale (sentence case) pour les titres et descriptions ; capitales espacées (`uppercase tracking-widest`) uniquement pour les micro-repères d'index (`01 / LLM`, `PRIX API`, `CONTEXTE`).
- **Format des données** : Prix en USD par million de tokens (`$2.50 / 1M`), fenêtres de contexte abrégées (`200K`, `1M`, `2M`), scores de benchmarks sur 100 avec 1 décimale (`89.4%`).
- **Langue** : Français intégral pour l'interface, les catégories et les libellés d'actions (`Explorer les modèles`, `Comparer`, `Retour à l'index`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Do's and Don'ts

- **À faire** : Laisser au moins 30 % d'espace négatif sur chaque vue ; utiliser `tabular-nums` sur tous les chiffres ; garder les filets à `1px` en `outline-variant`.
- **À éviter** : Cartes imbriquées, ombres portées épaisses, dégradés violet/bleu, badges multicolores sur chaque ligne, murs de texte.
