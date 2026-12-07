# NetPulse — Implementation & Design Plan (for review)

## Product and implementation approach

Build a client-side, account-free single-page web app using React, TypeScript, and Vite. No server or database is needed: browser-permitted measurements call public test endpoints directly, settings and completed measurements persist locally in IndexedDB, and charts/CSV are derived only from saved data. Direct browser requests are best-effort estimates affected by endpoint availability, CORS, browser scheduling, caching, and the user's connection. In particular, request round-trip timing is HTTP response timing—not ICMP ping—and browser errors cannot prove packet loss. Unsupported checks will be shown as unavailable, not simulated.

The speed test will use actual timed transfers against a public speed-test endpoint (Cloudflare Speed Test), with abortable requests, cache-busting, bounded timeouts, and the selected test profile. It will report measured transfer rates and HTTP response timing, explain these are browser estimates, and save only a fully completed result. If the endpoint is inaccessible or requests fail, the test will report failure without saving a fabricated result. Stability and diagnostics will use repeated small cross-origin HTTP requests, explicitly label their method, count successful/failed HTTP requests (not packet loss), and clean up timers/controllers on stop or navigation.

## Scope and behavior

Implement Dashboard, Speed Test, Stability Monitor, Network Analysis, History & Analytics, Troubleshooting, and Settings as working client-side views with responsive navigation. Empty states will be used until genuine measurements exist. History will include IndexedDB persistence, date filtering, sorting, interactive charts and CSV export; clear-history will require confirmation. Diagnostics will include connectivity retry, repeated HTTP timing analysis, browser-exposed connection information, user-entered hostname checks that describe CORS limitations, and sequential full diagnostics with evidence-based status and practical recommendations. Settings will affect monitoring interval, speed-test data profile, and measurement preferences; unsupported theme toggles will not be decorative.

## Project structure

- `src/app/` — app shell, navigation, view routing/state, notifications, and shared layout.
- `src/components/` — reusable cards, dialogs, status indicators, charts, and accessible controls.
- `src/features/` — dashboard, speed test, stability, analysis, history, troubleshooting, and settings UI.
- `src/lib/` — measurement clients, endpoint/timeouts, calculations, IndexedDB repository, CSV export, and diagnostics.
- `src/types/` — measurement, history, browser-network, and settings types.
- `public/manus-routes.json` — route declaration for the single-page app.
- `README.md` — local setup, measurement methodology/limitations, storage, and deployment guidance.

## Dependencies and delivery

Use Vite + React + TypeScript, Tailwind CSS, Recharts, and Lucide icons, with small supporting dependencies only when they improve a real requirement (for example, IndexedDB access and accessible toast/dialog primitives). Keep the published product static and Vercel-compatible. Configure port 3000, TypeScript diagnostics, and a reproducible production build after plan approval; validate with diagnostics, build, route-manifest HTTP response, and source-level review. No publishing is requested.

## Design — Obsidian Amber

Other sampled directions considered: **A. Obsidian Amber** (0.04); **B. Swiss Utility Console** (0.03); **C. Soft Graphite Studio** (0.02). Choose Obsidian Amber to honor the supplied design brief.

- **Design movement:** Premium developer-tool console, with restrained industrial instrumentation cues.
- **Core principles:** Measurement-first; high legibility; quiet confidence; progressive disclosure.
- **Color philosophy:** Near-black charcoal and graphite establish focus and trust; a warm amber accent signals active measurement and actionable attention; muted cool greys separate supporting data without competing with results.
- **Layout paradigm:** Persistent compact rail on wide screens, a flexible work surface with editorial alignment, and a mobile bottom/compact navigation treatment; dashboards use asymmetric content groupings rather than a uniform wall of equal cards.
- **Signature elements:** A precise amber pulse/ring for active tests; fine instrument-like rules and separators; restrained waveform/trace motifs only where data exists.
- **Interaction philosophy:** Clear states and immediate feedback; actions are interruptible where practical; no animation implies a measurement that has not arrived.
- **Animation:** Short opacity/position transitions for view changes and toasts; low-amplitude pulse while a real request is pending; chart animation restrained and reduced-motion aware; no perpetual decorative motion.
- **Typography system:** Inter or a system sans for UI and labels; a tabular-numeric treatment for measurements; strong concise headings and compact, readable supporting text.
- **Brand essence:** A trustworthy browser-based connection instrument for people who want to understand performance without pretending the browser has network-level access. Personality: precise, calm, practical.
- **Brand voice:** Headlines are short and observational; CTAs name the action. Examples: “Your connection, measured.” “Run a fresh test.”
- **Wordmark & logo:** A custom compact pulse mark formed from three vertical signal bars crossing a fine baseline, paired with a tightly tracked NetPulse wordmark.
- **Signature brand color:** Warm instrument amber, used sparingly for live state, primary actions, and key measured series.
