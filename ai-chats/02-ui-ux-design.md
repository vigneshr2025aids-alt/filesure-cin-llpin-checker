# 02 — UI/UX Design & Accessibility

> **Document Type:** Project documentation and AI-assisted session summary (not a verbatim conversation export).

## Design Direction

The interface adopts a clean legal-tech SaaS aesthetic combining **glassmorphism** (frosted-glass input panel and summary bar), restrained shadows, and a **Yellow & Iris** brand palette.

## Color Tokens (`css/themes.css`)

- **Light Theme:** Primary Iris (`#6554D9`), Deep Iris (`#4938B5`), Yellow Accent (`#F5C842`), Background (`#F7F7FC`), Surface (`#FFFFFF`), Primary Text (`#242338`), Secondary Text (`#74728A`), Border (`#E6E4EF`), Success (`#168451`), Error (`#C43F4A`), Warning (`#B7791F`).
- **Dark Theme:** Background (`#151525`), Surface (`#202037`), Elevated Surface (`#292940`), Primary Iris (`#8171F4`), Yellow Accent (`#F5C842`), Primary Text (`#F5F4FC`), Secondary Text (`#B6B4C9`).

Theme preferences are persisted in `localStorage` (`filesure-theme`) with `prefers-color-scheme` detection on first visit.

## Typography & Layout

- **Typeface:** `Inter` with system-font fallbacks (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`).
- **Tabular Numerals:** Applied to line/character counters, summary statistics, and line numbers.
- **Page Flow:** Sticky Header → Compact Hero → Smart Input Panel → Summary Statistics → Filter/Search/Sort Controls → Results Table & Interactive CIN Breakdown Panel → Privacy Disclaimer & Footer.

## Responsive & Accessible Design

- **Mobile (`<= 640px`):** Stacked input controls and a card-like table layout to prevent horizontal page scrolling at `360px`.
- **Keyboard & Screen Readers:** Skip link, semantic landmarks, `aria-live="polite"` toast notifications, `role="tablist"` filters, and keyboard-navigable CIN segment buttons.
- **Motion:** Respects `prefers-reduced-motion: reduce`.
