# NammaSetu: Project Context

> Read this file first in every development session. Update it at the end of every session.
> Tagline: **NammaSetu – Connecting Citizens. Creating Change.**

## Stage 3 depth effects

The landing photograph and example report move in opposite directions on hover. Role cards tilt until a control receives focus. The report timeline animates completed connectors and checkpoints, and the demo dissolves between photos with a separate panel entrance. The dashboard welcome panel stays unchanged. CSS handles perspective without WebGL. The optional pointer module loads on a compatible pointer entering a surface. Reduced motion disables movement.

Run `npm run build` and `node tests/depth-browser.mjs` for desktop, simulated touch and reduced-motion Chrome checks with WebGL disabled.

## Stage 2 workflow update · 12 December 2026

This section supersedes earlier implementation notes on storage, analysis and closure. The nine-chapter presentation remains a scripted example. Real reports use Gemini for photo classification, followed by location matching, duplicate detection, priority scoring, severity bands and department routing in TypeScript. Priority uses category, wording, sensitive locations and matching reports. The example score of 88 is illustrative. Unknown typed locations keep their address without inheriting home coordinates.

The administrator approves or changes the department before assignment. The worker sees priority, starts work and submits proof. Gemini checks the available original and completion images. A successful check leaves the issue awaiting verification. Only an administrator can approve it in the app. Returning a repair requires instructions for the worker. Approval resolves the report and triggers the in-app notification.

### Shared demo

Use Node 24 and run `npm run dev`. Keep `GEMINI_API_KEY` in the server environment or the ignored `.env.local` file. In Get Started, select **Start a new shared demo** and copy the link into independent browser profiles. Use one role per profile. The link must use an origin reachable by every participant. Use HTTPS on remote devices for camera, GPS and clipboard access. Vite dev and preview include the API routes. Standalone hosting requires the frontend and `/api` on the same origin with `npm run start:api` behind the proxy.

Local data remains separate. A shared room starts with sample records. Reports, assignments, notifications and photographs persist in SQLite at `~/.nammasetu/demo.sqlite` or the server process's `NAMMASETU_DB` path outside the web root. Clients poll every 1.5 seconds. On a conflicting save the first write wins and the other client must reload and retry. Leaving a room does not erase the server copy. Anyone holding the link has access to every demo role. Use fictional data only. Public deployment would require identity checks, server-side role enforcement, quotas and a retention policy.

### Verification

- `npm run test:ai` covers service logic, provider errors, review, room isolation and version conflicts.
- `node tests/shared-browser.mjs` uses installed Chrome, a virtual camera, an in-memory database and mocked AI. Add `--live` and supply the server key to use quota with the two bundled demo images.
- `npm run test:junit` checks responsive routes, the scripted walkthrough and local workflows. Set `CHROMIUM_PATH` when using installed Chrome.

## 1. Project overview

NammaSetu is a citizen-powered civic infrastructure management platform (frontend-first college prototype).
It connects citizens with the municipal authorities and workforce who maintain public infrastructure.

Target flow (not all built yet):
1. A citizen photographs a problem (e.g. a pothole in Bengaluru) and submits a report.
2. An AI system analyses it: estimates severity, generates a priority token, recommends a department.
3. An administrator reviews the report and assigns a worker.
4. The worker receives the task, repairs the issue and uploads a completion photo.
5. The citizen is notified when it is resolved.

Infrastructure types to support over time: roads/potholes, footpaths, drainage, streetlights, garbage, parks, lakes, others.

### Three roles
- **Citizen**: mobile-first. Report problems, upload photos, track reports, view nearby issues, receive notifications, join community initiatives.
- **Worker**: extremely simple, mobile-first, for users with limited digital literacy. Large buttons, clear icons, readable text, minimal typing. View tasks, understand the problem, find location, start work, upload completion photo, mark complete.
- **Administrator**: professional management UI. View all issues, review AI recommendations, manage departments and workers, assign tasks, track resolution, view analytics.

## 2. Technology stack

| Concern | Choice |
|---|---|
| Framework | React 19 + TypeScript (strict) |
| Build tool | Vite |
| Styling | Tailwind CSS v3 (tokens in `tailwind.config.js`) |
| Routing | React Router v7 (`react-router-dom`, declarative `<Routes>`) |
| Icons | Lucide React |
| Fonts | Inter Variable (`@fontsource-variable/inter`) and Noto Sans Kannada Variable (`@fontsource-variable/noto-sans-kannada`), both bundled so they work offline |
| Charts (later) | Recharts (installed, not yet used) |
| Maps (later) | Leaflet + OpenStreetMap (installed, not yet used; import `leaflet/dist/leaflet.css` when first used) |
| Persistence | `localStorage` only, through `services/` |
| i18n | Home-grown, typed (`data/translations.ts` + `hooks/useLanguage.tsx`). No library |

**Photo API:** Node.js proxies photo classification to Gemini. Other server infrastructure remains out of scope, including a database server, auth server, cloud infrastructure, real authentication.

## 3. How to run

```bash
npm ci
npm run dev        # development server (http://localhost:5173)
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm run typecheck  # TypeScript only
```

JUnit regression suite: run `npm run test:junit` after installing dependencies and Chromium. JUnit Jupiter runs the named and parameterized cases. Playwright checks the React app in Chromium, and tsx exercises the TypeScript domain rules directly. Setup and output paths are documented in `tests/junit/README.md`.

Style guide: run the app and open **`/design-system`** (linked from the footer of the landing page).

User flow: `/` (landing) → Get Started → `/get-started` (pick a role) → dashboard → Switch role → `/`.

### Connect the photo classifier

Use Node 24 and a free-tier project in [Google AI Studio](https://aistudio.google.com/apikey). Copy `.env.example` to `.env.local`, set `GEMINI_API_KEY` there and restart `npm run dev`. Vite mounts the same server handler in development and preview. The key stays on the server.

Submit a citizen report and choose **Analyze photo** on the AI photo workflow page. You can return through **My Reports → Open report → View photo workflow**. Only the prepared photo is posted to `/api/classify`. The server sends it to `gemini-3.1-flash-lite` and validates the category and observation. Check current [free-tier terms and quotas](https://ai.google.dev/gemini-api/docs/pricing).

The model can return an issue category, an unclear photo, or no visible issue. For a detected issue, local rules find unresolved reports of that type within 200 m and calculate a priority, token and department suggestion. Ambiguous and unrelated images are saved for officer review without automatic triage. Results persist on the report for repeat visits. The original category remains the citizen's selection. Historical and sample records keep their original labels.

Run `npm run test:ai` for classifier and orchestration tests and `npm run test:junit` for the existing browser and domain suite. Automated tests use fixture model responses. With a configured key, run `npm run check:photo-api` to send the bundled pothole photo to Gemini through the same classifier used by the app.

For hosting, serve `dist/` with SPA fallback and reverse-proxy the exact `/api/classify` path to `npm run start:api` (defaults to 127.0.0.1:3001, configurable via HOST and PORT). Use a server-side environment secret. A static frontend alone cannot serve the classification endpoint. For an internet-facing deployment, enforce access and quota limits at the proxy; the current role selector is a demo identity.

## 4. Folder structure

```
nammasetu/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js        # ALL design tokens (colour, type, radius, shadow, control sizes)
├── postcss.config.js
├── tsconfig.json
├── public/favicon.svg
├── PROJECT_CONTEXT.md        # this file
└── src/
    ├── main.tsx              # entry: BrowserRouter > LanguageProvider > SessionProvider > AppRoutes
    ├── index.css             # Tailwind layers, body type, focus ring, native <dialog> reset, reduced motion
    ├── types/index.ts        # shared interfaces and union types (incl. Language)
    ├── data/
    │   ├── seed.ts           # fictional demo data
    │   ├── localities.ts     # locality centres (lat/lng, ward) and NEARBY_RADIUS_KM
    │   ├── reportCategories.ts # ordered list of categories offered in the report form
    │   ├── translations.ts   # en + kn dictionaries, TranslationKey type, languageNames
    │   └── navigation.ts     # per-role nav items (label key, Lucide icon, optional route)
    ├── services/
    │   ├── storage.ts        # safe localStorage wrapper (key prefix "nammasetu:")
    │   ├── dataService.ts    # central data access: collections, session, reset
    │   ├── analysisService.ts # local priority, duplicate and department rules
    │   ├── photoStore.ts     # IndexedDB store for report photos (put/get/remove/clear, requestPersistence)
    │   ├── photoMigration.ts # one-off: moves legacy data-URL photos from localStorage into IndexedDB (run from main.tsx)
    │   ├── notificationService.ts # citizen notifications: start() listens to dataService.onChange, publish(event), mark read
    │   ├── demoActions.ts    # PROTOTYPE ONLY: advance one of the citizen's reports a stage (stands in for admin/worker screens)
    │   ├── timeline.ts       # buildTimeline(): full progress timeline of a report, derived from shared data
    │   └── reportService.ts  # report draft type, per-step validation, simulated GPS, ID generation, submitReport()
    ├── hooks/
    │   ├── useObjectUrl.ts   # Blob → temporary <img> URL, revoked on change/unmount
    │   ├── useDataVersion.ts # counter that changes when shared data is written (this tab or another): add to useMemo deps to re-read
    │   ├── useNotifications.ts # signed-in user's notifications (live), unread count, markRead, markAllRead
    │   ├── useMyReports.ts   # useMyReports() / useMyReport(id): the citizen's reports + assignment, worker, department, timeline
    │   ├── useIssuePhoto.ts  # resolves an issue's photo (photoId in IndexedDB, or photoUrl) → none/loading/ready/missing
    │   ├── useSession.tsx    # SessionProvider + useSession (prototype role selection)
    │   ├── useLanguage.tsx   # LanguageProvider + useLanguage ({ language, setLanguage, t })
    │   └── useCitizenData.ts # citizen screens' data: locality, my reports + counts, nearby issues, notifications, initiatives
    ├── utils/
    │   ├── image.ts          # photo rules + processing: validateImageFile(), processImage() → ReportPhoto (JPEG blob, max 1280px), formatBytes, blob/data-URL helpers
    │   ├── index.ts          # cn(), formatDate(), formatRelative(), formatEventDate(), distanceKm(), formatDistance(), initials(), role/status/priority/category maps
    │   └── icons.ts          # categoryIcon (issue category → Lucide) and initiativeIcon
    ├── routes/
    │   ├── AppRoutes.tsx     # all route definitions
    │   └── RoleGuard.tsx     # redirects to "/" unless session role matches
    ├── layouts/              # thin route layouts, one per role
    │   ├── CitizenLayout.tsx # MobileShell (md)
    │   ├── WorkerLayout.tsx  # MobileShell (lg)
    │   └── AdminLayout.tsx   # desktop sidebar + mobile drawer
    ├── pages/
    │   ├── Landing.tsx       # marketing landing page
    │   ├── RoleSelection.tsx # /get-started role chooser
    │   ├── CitizenDashboard.tsx        # /citizen (Home)
    │   ├── CitizenExplore.tsx          # /citizen/explore
    │   ├── CitizenNotifications.tsx    # /citizen/notifications (notification centre)
    │   ├── CitizenMyReports.tsx        # /citizen/my-reports (list + status filters)
    │   ├── CitizenReportDetail.tsx     # /citizen/my-reports/:id (own report: photo, status, timeline, details, AI analysis)
    │   ├── CitizenReportAnalysis.tsx   # /citizen/my-reports/:id/analysis (post-submit analysis screen)
    │   ├── CitizenCommunity.tsx        # /citizen/community
    │   ├── CitizenProfile.tsx          # /citizen/profile
    │   ├── CitizenReport.tsx           # /citizen/report (5-step reporting form)
    │   ├── WorkerDashboard.tsx
    │   ├── AdminDashboard.tsx
    │   └── DesignSystem.tsx  # living style guide
    └── components/
        ├── ui/               # design-system primitives (see section 7)
        │   ├── Button.tsx  IconButton.tsx  Spinner.tsx  ProgressBar.tsx  CopyButton.tsx
        │   ├── FormField.tsx  Input.tsx  Textarea.tsx  Select.tsx
        │   ├── Badge.tsx  Card.tsx  InfoCard.tsx  StatCard.tsx
        │   ├── EmptyState.tsx  LoadingState.tsx
        │   ├── Dialog.tsx  ConfirmDialog.tsx  NotificationItem.tsx
        ├── layout/           # shell building blocks
        │   ├── Logo.tsx  TopBar.tsx  PageHeading.tsx  SectionHeading.tsx  LanguageSwitcher.tsx
        │   ├── NavItem.tsx  BottomNav.tsx  SideNav.tsx  MobileShell.tsx
        ├── citizen/          # citizen-only domain components
        │   ├── ReportStats.tsx  NearbyIssueCard.tsx  InitiativeCard.tsx
        │   ├── MyReportCard.tsx  ProgressTimeline.tsx  DemoControls.tsx
        │   ├── report/       # report form parts
        │   │   ├── StepProgress.tsx  CategoryPicker.tsx  PhotoPicker.tsx
        │   │   └── ReviewSummary.tsx
        │   └── analysis/     # post-submit analysis
        │       ├── AnalysisStages.tsx
        │       └── AnalysisResultCard.tsx
        ├── IssueCard.tsx     # domain component (uses ui/)
        ├── IssuePhoto.tsx    # shows an issue's photo (IndexedDB or data URL), with loading and "not available" states
        └── RoleCard.tsx      # domain component (role selection page)
```

Rule of thumb: `components/ui` knows nothing about civic issues except via typed props (`NotificationItem` and `Badge` take domain types for convenience). Domain components (`IssueCard`, `RoleCard`) compose `ui` pieces.

## 5. Design system

**Principles:** modern, minimal, practical, trustworthy civic-tech. Clean cards, consistent spacing, subtle borders, clear hierarchy, simple icons, minimal animation.
**Avoid:** heavy gradients, decorative UI, unnecessary animation, tiny text, complicated navigation.
**Single source of truth:** `tailwind.config.js`. Never hardcode hex colours, pixel font sizes or ad-hoc radii in components; use the tokens below. Everything is visible at `/design-system`.

### Colour
| Token | Hex | Use |
|---|---|---|
| `forest-600` (scale 50..800) | `#245844` | Primary: buttons, active nav, focus, brand |
| `paper` | `#F7F8F4` | Page background (warm white) |
| `surface` | `#EEF1EB` | Light grey secondary surfaces |
| `line` | `#DDE4DD` | Borders |
| `ink` / `ink-soft` / `ink-faint` | `#1C2420` / `#55605A` / `#8A938D` | Text. `ink-faint` only for disabled/placeholder |
| `pending` / `pending-bg` / `pending-text` | `#E8832A` / `#FDF0E1` / `#97480A` | Pending, in progress |
| `critical` / `critical-bg` / `critical-text` | `#C8382F` / `#FBE8E6` / `#9B2820` | Critical issues, errors, destructive actions |
| `done` / `done-bg` / `done-text` | `#2E7D4F` / `#E3F1E7` / `#17562F` | Completed, resolved |

Use `*-text` for small text on `*-bg` (contrast), and the base colour for large numbers and fills. Meaning-to-colour mapping lives in `utils` (`statusMeta`, `assignmentMeta`, `severityMeta`, `priorityMeta`) as a `Tone`: `pending | critical | done | neutral`. Never choose a status colour inline.

### Typography (Inter; Noto Sans Kannada is the per-character fallback)
| Class | Size | Use |
|---|---|---|
| `text-display` | 40px, 700 | Landing hero only |
| `text-title` | 28px, 700 | Page `h1` (via `PageHeading`) |
| `text-headline` | 20px, 600 | Section `h2`, dialog titles, empty-state titles |
| `text-body-lg` | 18px | Worker UI body, lead text, large controls |
| `text-body` | 16px | Default |
| `text-caption` | 14px | Meta text, badges, tab labels. **Nothing is smaller** |

### Spacing, radius, shadow
- Spacing: Tailwind 4px scale. Page gutter `px-4`; card padding `p-4` (`sm:p-5`); stacked items `gap-3`; sections `mb-6`/`mb-8`; label to control `gap-1.5`.
- Radius: `rounded-control` 10px (buttons, inputs, nav items) · `rounded-card` 16px (cards) · `rounded-dialog` 16px (dialogs, drawer) · `rounded-full` (badges, avatars).
- Shadow: `shadow-card` (resting cards and controls) · `shadow-raised` (dropdowns, popovers) · `shadow-dialog` (modals).

### Control sizes (spacing tokens, usable as `min-h-*`, `h-*`, `w-*`)
| Token | Size | Use |
|---|---|---|
| `control-sm` | 40px | Compact buttons, header controls |
| `control` | 44px | Default buttons and form controls (minimum touch target) |
| `control-lg` | 56px | Worker UI and primary mobile actions |
| `header` | 64px | Top bar |
| `nav` / `nav-lg` | 72px / 84px | Bottom tab bar (citizen / worker) |

### Form style
All controls go through `FormField`: label above (`text-caption` semibold; `text-body` for `size="lg"`), control, then hint **or** error below. Controls are white with a `line` border and `shadow-card`; hover darkens the border; focus shows a forest ring; invalid shows a critical border and message with an icon. Required fields show a red `*` (aria-hidden) plus the native `required` attribute. Errors use `role="alert"`. Hints and errors are linked with `aria-describedby`. Never render a bare `<input>`.

### Accessibility baseline
Global `:focus-visible` outline; `prefers-reduced-motion` respected; decorative icons `aria-hidden`; icon-only buttons require a `label`; disabled nav items are announced with "Soon"; dialogs use native `<dialog>` (focus trap, Esc, backdrop); `<html lang>` follows the selected language.

### Worker UI rules
Large touch targets (`size="lg"`, `control-lg`), icon plus text labels, minimal typing (prefer taps, camera, pickers), one primary action per screen, `text-body-lg` base, taller tab bar.

## 6. Routes

| Path | Page | Layout | Guard |
|---|---|---|---|
| `/` | `Landing` (marketing page) | none | public |
| `/demo` | `ProductDemo` (interactive product walkthrough) | presentation | public |
| `/get-started` | `RoleSelection` | none | public |
| `/design-system` | `DesignSystem` | none | public |
| `/citizen` | `CitizenDashboard` (Home) | `CitizenLayout` | role = citizen |
| `/citizen/explore` | `CitizenExplore` | `CitizenLayout` | role = citizen |
| `/citizen/my-reports` | `CitizenMyReports` (`?filter=pending\|assigned\|in_progress\|awaiting_verification\|resolved`; `?filter=active` = everything not resolved, used by the Home counts) | `CitizenLayout` | role = citizen |
| `/citizen/my-reports/:id` | `CitizenReportDetail` (own reports only, otherwise "Report not found") | `CitizenLayout` | role = citizen |
| `/citizen/my-reports/:id/analysis` | `CitizenReportAnalysis` (opened by the form after submit) | `CitizenLayout` | role = citizen |
| `/citizen/reports`, `/citizen/reports/:id`, `.../analysis` | Redirect to the matching `/citizen/my-reports...` address (old links keep working; query and state are kept) | `CitizenLayout` | role = citizen |
| `/citizen/community` | `CitizenCommunity` | `CitizenLayout` | role = citizen |
| `/citizen/profile` | `CitizenProfile` | `CitizenLayout` | role = citizen |
| `/citizen/report` | `CitizenReport` (five-step form; the target of every Report an Issue button) | `CitizenLayout` | role = citizen |
| `/worker` | `WorkerDashboard` | `WorkerLayout` | role = worker |
| `/admin` | `AdminDashboard` | `AdminLayout` | role = admin |
| `*` | redirect to `/` | | |

**Role selection:** every "Get Started" button on `/` links to `/get-started` (`RoleSelection`), which shows three `RoleCard`s (Citizen, Field Worker, Administrator). Choosing one calls `useSession().enterAs(role)`, which picks the first seeded user with that role (demo identities: Ananya Rao, Manjunath K, Suresh Gowda), stores its id under `nammasetu:sessionUserId`, then navigates to the role home (`roleHome` in utils). "Switch role" in `TopBar` clears the session and returns to `/`. Prototype only, not authentication.

**Navigation rule:** never link to a route that does not exist. Nav items are defined in `data/navigation.ts`; an item without `to` renders disabled with a "Soon" label. When you build a route: add it to `AppRoutes.tsx`, add `to` to its nav item, and link it from the UI in the same change.

## 7. Components

### Design-system components (`components/ui`)
| # | Component | File | Notes |
|---|---|---|---|
| 1, 2 | **Primary / Secondary button** | `Button.tsx` | `<Button variant="primary" \| "secondary" \| "ghost" \| "danger" size="sm" \| "md" \| "lg" fullWidth loading icon />`. `ButtonLink` renders a router `Link` styled the same (accepts router `state`). `buttonClass()` is exported for other elements |
| 3 | **Icon button** | `IconButton.tsx` | `icon` (Lucide component), required `label` (aria-label and tooltip), `variant` ghost/secondary/primary, `size` sm/md/lg |
| 4 | **Input field** | `Input.tsx` | `label`, `hint`, `error`, `size` md/lg, all native input props |
| 5 | **Textarea** | `Textarea.tsx` | Same API as Input, `rows` default 4 |
| 6 | **Select dropdown** | `Select.tsx` | Native select. `options: {value,label}[]`, optional `placeholder` |
| – | Form plumbing | `FormField.tsx` | `FormField`, `controlClass`, `controlHeight`, `describedBy`. Build any new control on these |
| 7 | **Status badge** | `Badge.tsx` | `<StatusBadge status />` (IssueStatus). Also `Badge` (generic, `tone`) |
| 8 | **Priority badge** | `Badge.tsx` | `<PriorityBadge priority />` shows "P1 Critical" .. "P4 Low" (takes `Severity`; mapping in `priorityMeta`). Critical also shows an icon. `SeverityBadge` is kept for compatibility, prefer `PriorityBadge` |
| 9 | **Information card** | `InfoCard.tsx` | `title`, `description`, `icon`, `tone`, `children`, `action`. `Card.tsx` is the bare surface |
| 10 | **Statistics card** | `StatCard.tsx` | `label`, `value`, `tone`, `icon` (Lucide component), `hint`. (Renamed from `StatTile`) |
| 13 | **Empty state** | `EmptyState.tsx` | `icon` (Lucide component), `title`, `message`, optional `action` |
| 14 | **Loading state** | `LoadingState.tsx` | `message?`, `fullPage?`. `Spinner.tsx` is the bare indicator. `ProgressBar.tsx` (`value` 0 to 100, `label`) is a determinate bar. `CopyButton.tsx` (`value`, `label?`, `copiedLabel?`, `size?`) copies text and shows "Copied". Both are shown in `/design-system` |
| 15 | **Confirmation dialog** | `ConfirmDialog.tsx` | `open`, `title`, `message`, `confirmLabel`, `cancelLabel`, `tone` default/danger, `loading`, `onConfirm`, `onCancel`. Built on `Dialog.tsx` (native `<dialog>`, `placement` center/left) |
| 16 | **Notification item** | `NotificationItem.tsx` | `notification` (Notification), optional `onSelect`. Unread dot, relative time, related Report ID, chevron when tappable, icon and colour by `notification.event` (falls back to `type` for community) |

### Layout components (`components/layout`)
| # | Component | Notes |
|---|---|---|
| 11 | **Page heading** | `PageHeading.tsx` (`title`, `subtitle`, `action`). Renamed from `PageHeader` |
| 12 | **Navigation item** | `NavItem.tsx`: `variant` sidebar/tab, `size` md/lg, `to` optional (omit = disabled "Soon"), uses `NavLink` active state. md tabs (citizen, 5 items) align icons at the top, use a narrower icon pill and let labels wrap to two lines ("My Reports"); lg tabs (worker) are unchanged |
| – | `BottomNav` | Fixed tab bar from `navigation[role]` (citizen, worker) |
| – | `SideNav` | Vertical list from `navigation[role]` (admin sidebar and drawer) |
| – | `TopBar` | Logo, `LanguageSwitcher`, role label (md+), Switch role (button from sm, icon button below); `leading` slot, `widthClass` prop |
| – | `LanguageSwitcher` | Segmented English / ಕನ್ನಡ toggle, `compact` shortens to "EN" |
| – | `MobileShell` | Top bar + single column + bottom nav; `role`, `size` md/lg, `widthClass` |
| – | `SectionHeading` | `title`, optional `badge`, optional `linkTo` + `linkLabel` ("See all"). Section `h2` with a 44px link on the right |
| – | `Logo` | Bridge glyph + wordmark |

### Domain components
`IssuePhoto` (`issue`, `variant` card/hero, `placeholder`), `citizen/MyReportCard` (list card: photo or "no photo" box, category, ID, status and priority badges, address, submission date; the whole card is a link to the detail page), `citizen/ProgressTimeline` (`steps` from `buildTimeline`: done / current / upcoming, dates and notes), `IssueCard` (shows the photo through `IssuePhoto` when the issue has one, the Report ID, and with `showAI` the AI department suggestion, token and summary; uses `StatusBadge` and `PriorityBadge`), `citizen/ReportStats` (Submitted / Active / Resolved counts in one card; each opens My Reports with the matching filter), `citizen/NearbyIssueCard` (category icon, address, distance, status and priority badges), `citizen/InitiativeCard` (community event with a Join / "You are joining" toggle saved via `dataService.initiatives`), `RoleCard` (role chooser card: `icon` Lucide component, `title`, `description`, `identityName`, `identityDetail?`, `actionLabel`, `onSelect`; shows initials avatar for the demo identity and a `size="lg"` primary button).

### Application shells
| Role | Layout | Behaviour |
|---|---|---|
| Citizen | `CitizenLayout` → `MobileShell` (md, `max-w-2xl`) | Sticky top bar and 72px bottom tab bar on mobile, side navigation and wider content from `md` |
| Worker | `WorkerLayout` → `MobileShell` (lg, `max-w-xl`) | As citizen with `text-body-lg`, 84px tab bar, larger icons and labels |
| Admin | `AdminLayout` | `lg+`: persistent 240px sidebar. Below `lg`: menu `IconButton` in top bar opens a left `Dialog` drawer with the same `SideNav`; closes on Esc, backdrop click or choosing an item |

Main content in `MobileShell` is padded to clear the fixed tab bar and the device safe area.

## 8. Language switching (English / Kannada)

- `LanguageProvider` (in `main.tsx`) holds the language, persists it under `nammasetu:language`, and sets `<html lang>`.
- `const { t, language, setLanguage } = useLanguage();` then `t('nav.home')`.
- `data/translations.ts`: `en` is the source of truth; `TranslationKey` is derived from it and TypeScript forces `kn` to define every key. Missing values fall back to English.
- Stable navigation and common actions use `t(key)`. Public pages, shared components and role workflows also use `translate(text, values?)`, with Kannada UI copy in `data/interfaceKannada.ts`. Named values let full phrases be reordered without changing stored data.
- Status and priority badges, issue categories, filtering, report form controls, validation feedback, analysis stages and civic-event notifications have Kannada presentation. Use locale-aware date helpers where supported. Stored names, addresses, user text, historical notes, sample records and some generated summaries or specialist messages can still appear in their original language. The component catalogue includes English samples.
- Kannada strings were written without native review; have a Kannada speaker check them before any public release.
- To add a language: extend `Language` in `types`, add a dictionary and a `languageNames` entry in `translations.ts`, and add a font if the script needs one.

## 9. Data models (`src/types/index.ts`)

- `Role`: `'citizen' | 'worker' | 'admin'`; `Language`: `'en' | 'kn'`
- `IssueCategory`: pothole, road_crack, footpath, manhole, waterlogging, garbage, fallen_tree, streetlight, other (the nine report-form options) plus drainage, park, lake (seed data only, not offered in the form). Labels in `categoryLabel`: footpath → "Broken footpath", garbage → "Garbage accumulation", streetlight → "Broken streetlight"
- `IssueStatus` (in life-cycle order): reported, under_review, assigned, in_progress, awaiting_verification (worker finished, waiting to be checked), resolved. Citizen filter "Pending" = reported + under_review. Labels in `statusMeta`, citizen sentences in `statusDescription`
- `StatusEvent`: `status, at, note?`. `CivicIssue.statusHistory?: StatusEvent[]`: **whoever changes `status` (admin or worker code) must also set `updatedAt` and append an event**
- `Severity`: low, medium, high, critical (shown to users as priority P4..P1)
- `AssignmentStatus`: assigned, in_progress, completed
- `User`: `id, name, role, phone?, area? (locality name, key into data/localities.ts), ward?`
- `Initiative`: `id, title, description, category (cleanup|greening|safety|lake|awareness), locality, venue, date (ISO with +05:30), organiser, participants (excludes the demo citizen), joinedUserIds[]`
- `Department`: `id, name, description, categories[]`
- `Worker`: `id, userId, name, phone, departmentId, availability (available|busy|offline)`
- `IssueLocation`: `lat, lng, address, ward`, plus optional `locality, landmark, source ('gps' | 'manual')` set on citizen reports (`address` = "landmark, locality")
- `AIAnalysis`: `severity, priorityToken, recommendedDepartmentId, summary` (all issues), plus optional fields written only by the simulated analysis: `simulated: true, analyzedAt, detectedCategory, damageType, confidence (0-100), priorityScore (0-100), duplicateIssueIds`. Seed issues have the first four only (static sample data), so UI must treat the rest as optional
- `CivicIssue`: `id, title, description, category, status, location, reportedBy (User.id), photoId? (key of the photo in IndexedDB, equal to the issue id for citizen reports), photoUrl? (fallback only: data URL used if IndexedDB was unavailable at submit, or by older reports not yet migrated), ai?, departmentId? (admin-confirmed), createdAt, updatedAt`
- `WorkAssignment`: `id, issueId, workerId (Worker.id), assignedBy (User.id), status, assignedAt, startedAt?, completedAt?, completionPhotoUrl?, notes?`
- `Notification`: `id, userId, type (issue_update|assignment|resolution|community), title, message, issueId?, read, createdAt`

`Worker.id` (e.g. `w-1`) is distinct from `Worker.userId` (e.g. `u-worker-1`). Assignments reference `Worker.id`.

### Data service (`src/services/dataService.ts`)
All data access goes through `dataService`; pages never touch `localStorage` directly.
- Collections `users, departments, workers, issues, assignments, notifications, initiatives`, each with `getAll, getById, add, update(id, patch), remove`. `dataService.onChange(listener)` receives a `DataChange` (`collection, op, prev?, next?`) after every successful add/update/remove in this tab (not for seeding or reset); listener errors are swallowed. This is how services react to data, e.g. notifications.
- `getDemoUser(role)`, `getSessionUserId / setSessionUserId / clearSession`, `resetDemoData()`. `add()` throws `Error('STORAGE_FAILED')` when localStorage cannot save (`storage.set` now returns a boolean); `update`/`remove` still fail silently.
- Photos are **not** kept in localStorage: only `photoId` is. The image lives in IndexedDB via `photoStore`; reseeding (`SEED_VERSION` bump or `resetDemoData`) also clears the photo store.
- Seeds on first read. **Bump `SEED_VERSION`** whenever seed data or its shape changes.
- Every successful write fires a `nammasetu:data-changed` event on `window` (`storage.ts`); other tabs get the browser's `storage` event. `useDataVersion()` listens to both, so mounted screens (My Reports and the detail page use it) re-read and show admin/worker updates without a reload.
- Reads are synchronous today; make them async if a backend is ever added.

### Seed data (`src/data/seed.ts`, all fictional)
4 citizens (demo identity Ananya Rao in Indiranagar, Ward 80; Rohit Menon, Fatima Sheikh, Deepa Nair), 3 worker users, 1 admin (Suresh Gowda), 4 departments, 3 workers, 11 issues with AI analysis (i-104 was reopened and resolved again) (6 are Ananya's, one per citizen filter: i-101 assigned, i-102 reported, i-103 in progress, i-104 resolved, i-105 under review, i-111 awaiting verification; the rest belong to neighbours; Ananya's issues have a `statusHistory`; none of the seed issues has a photo; the rest belong to neighbours, one is in Whitefield so it falls outside the 3 km nearby radius), 3 assignments (a-3 is completed, for i-111), 20 notifications (19 for Ananya, 6 unread, covering all eight events; n-3 is for a worker), 4 community initiatives. `SEED_VERSION` is 5 (bumped in session 9 for the notification events and the i-104 story; session 8 bumped to 4 for the new status, `statusHistory`, i-111 and a-3; a bump reseeds and wipes locally stored reports and photos, so only bump when really needed).

## 10. Current implementation status

**Session 1: foundation (done)**
- Vite + React + TypeScript + Tailwind project, four routes, role selection, role guards, shared types, central data service with seeded localStorage, placeholder dashboards.

**Session 2: design system (done)**
- Tokens for colour, type scale, radius, shadow and control sizes in `tailwind.config.js`.
- All 16 requested components, plus `FormField`, `Dialog`, `Spinner`, `ButtonLink`.
- Application shells for citizen, worker (mobile, bottom tabs) and admin (desktop sidebar, mobile drawer).
- English / Kannada switching for navigation and common buttons, persisted.
- `/design-system` living style guide.
- Existing pages migrated to the shared components (no behaviour change). Renames: `StatTile` → `StatCard`, `PageHeader` → `PageHeading`; `EmptyState` and `StatCard` moved to `components/ui`; `EmptyState`/`StatCard` now take a Lucide component (`icon={Inbox}`), not an element.
- Browser-tested at 390px and 1280px: shells, drawer, dialogs, focus, form errors, language persistence, no horizontal overflow.

**Session 3: landing page and role selection (done)**
- `Landing` (`/`): header (logo, compact language switch, Get Started from `sm`), hero with tagline "Connecting Citizens. Creating Change.", short platform explanation, prominent Get Started button and a static example-report card; "How NammaSetu works" (Report a problem / We coordinate the response / Your community gets better); stats section (fictional demo numbers via `StatCard`, labelled as fictional); community impact section (transparency, dignified work, shared ownership) with a second Get Started; footer (logo, tagline, links to Get Started, How it works, `/design-system`, prototype disclaimer).
- `RoleSelection` (`/get-started`): three `RoleCard`s with icon, explanation, fictional demo identity and a prominent select button. Selecting enters the demo session and navigates to `/citizen`, `/worker` or `/admin`. Back link to home.
- `RoleCard` redesigned from a list row to a vertical card (props changed, see section 7); it is only used by `RoleSelection`.
- New translation keys `landing.*` and `roles.*` (English and Kannada; Kannada unreviewed).
- Browser-tested at 390px and 1280px: no horizontal overflow on landing or role selection in English and Kannada; all three role flows reach their dashboards.
- Landing copy and stats are hard-coded in `Landing.tsx` (arrays at the top of the file). Replace the stats with computed values from `dataService` if desired later.

**Session 4: citizen home dashboard (done)**
- `/citizen` (mobile-first, single column): welcome ("Namaste, Ananya"), profile card (initials avatar, name, "You are in Indiranagar, Ward 80, Bengaluru", opens Profile), full-width 72px **Report an Issue** button (links to `/citizen/report`), "My Reports" with Submitted / Active / Resolved counts plus an "Open My Reports" button, "Problems near you" (3 closest, See all → Explore), "Recent updates" (3 newest notifications, unread badge), "Community initiatives" (2 soonest, See all → Community).
- Bottom navigation (citizen): Home, Explore, My Reports, Community, Profile, all with routes (`data/navigation.ts`). New translation keys `nav.explore`, `nav.myReports`, `nav.community`, `nav.profile`, `citizen.reportIssue` (English and Kannada; Kannada unreviewed). Old keys `nav.report` and `nav.nearby` are unused by the citizen nav now but kept (the design system page still uses `nav.report`).
- Destination pages are intentionally small: Explore (nearby issues with a type filter), My Reports (rebuilt in session 8, see below), Community (all initiatives, Join toggle), Profile (read-only demo details), Report (built in session 5).
- Definitions: *Submitted* = all of the citizen's reports; *Resolved* = status `resolved`; *Active* = every other status. *Nearby* = open issues by other citizens within `NEARBY_RADIUS_KM` (3 km) of the locality centre, closest first. Locality comes from `user.area` through `data/localities.ts`; there is no GPS.
- Bumped `SEED_VERSION` to 2, so existing localStorage demo data is reseeded on first load.
- Verified: `npm run build` passes; every citizen route server-renders with seeded data and every link on them points to an existing route. **Not tested in a real browser** (no browser was available in the build sandbox): please check 390px width visually, especially the five-tab bar with Kannada labels and the stats card.
- All dashboard copy except the nav labels and the Report an Issue button is hard-coded English.

**Session 5: citizen issue reporting (done)**
- `/citizen/report` is now a five-step form (`pages/CitizenReport.tsx`), replacing the placeholder. All state is in-page; nothing is saved until the final submit. Fields are large (`size="lg"`), buttons are full-width 56px on phones, focus moves to the step heading on each step, and errors appear inline with `role="alert"`.
  1. **Category**: nine tiles (radio group, 2 columns on phones): Pothole, Road crack, Broken footpath, Open manhole, Waterlogging, Garbage accumulation, Fallen tree, Broken streetlight, Other. Required.
  2. **Photo** (reworked in session 6, see below). Required.
  3. **Location**: "Use my current location" (**simulated GPS**: 1.2 s delay, a point within about 200 m of the citizen's locality centre, labelled "simulated" in the UI), Locality (required, 2 to 60 chars, suggestions from `data/localities.ts`) and Landmark (required, 3 to 100 chars). Typing a different locality after using GPS discards the GPS point.
  4. **Description**: optional, max 200 characters with a live counter.
  5. **Review and submit**: summary with an Edit shortcut per section (after editing, the button returns straight to the review). Submit is blocked while saving.
- **Saved report** = a `CivicIssue` added with `dataService.issues.add`: `id` (e.g. `NS-20261121-K7M2`: date + 4 characters from an alphabet without 0/O/1/I, checked against existing IDs), `category`, `photoId`, `location`, `description` ('' if none), `createdAt` (submission date, also `updatedAt`), `status: 'reported'`, `reportedBy` (session user id), and a generated `title` ("Pothole near <landmark>"). No `ai` field: **no AI analysis yet**.
- Location mapping: GPS point if used, else the centre of a known locality (case-insensitive match), else the citizen's own locality centre as a placeholder (so unknown localities get approximate coordinates). `ward` comes from the known locality or the user.
- Validation lives in `services/reportService.ts` (`validateStep`, re-run for all steps in `submitReport`). If saving fails (storage full) the user sees a clear message and can retry; the data is not lost.
- After a successful submit the form navigates (replace) to `/citizen/my-reports/:id/analysis` (session 7; path renamed in session 8). The old in-form success screen was removed; the analysis page carries the "Report submitted" message and ID. New reports appear immediately in My Reports, Home counts and `IssueCard` (which shows the photo and Report ID).
- Other changes: four new `IssueCategory` values with icons and labels; `IssueLocation` gained optional fields; department category lists in seed updated (roads: road_crack; drainage: manhole, waterlogging; sanitation: fallen_tree); `SEED_VERSION` 3; `storage.set` returns boolean.
- Tested: `npm run build` passes; the service logic (validation, ID uniqueness over 500 IDs, saving, rejecting an empty draft) was exercised in Node with a localStorage shim. **Not tested in a real browser** (none available): please check the camera/gallery pickers, the form at 390px and the Kannada nav labels on a real device.
- Copy in the form is hard-coded English except the Next, Back and page title (`common.next`, `common.back`, `citizen.reportIssue`).

**Session 6: photo upload experience (done)**
- `components/citizen/report/PhotoPicker.tsx` (step 2) redesigned around a large 4:3 **camera viewfinder** frame with corner brackets. Empty state: big camera button inside the frame ("Photograph the pothole", derived from the chosen category), plus full-width "Take a photo" (camera on phones via `capture="environment"`) and "Upload from device" buttons. Desktop users can also drag and drop a photo onto the frame. A "Tips for a helpful photo" card shows one category-specific tip (`photoTips` in `data/reportCategories.ts`) plus general advice (stand back, daylight, photograph the real problem, not a selfie or screenshot).
- **Validation** (`utils/image.ts`, shown immediately, before any progress): allowed types JPG, PNG, WebP (HEIC gets its own explanation, other types are named in the message); max **10 MB**; empty files rejected; after decoding, the longest side must be at least **320 px**; unreadable/damaged files get a clear message. One file at a time. The file picker's `accept` is restricted to the three types (on iPhones this also makes Safari hand over HEIC photos as JPEG). Messages are in `ImageError`/`validateImageFile`, all plain English and say what to do next.
- **Upload progress is simulated**: the bar eases towards 90% while the photo is really being prepared (decode, scale to max 1280px, JPEG 0.8), the whole thing takes at least ~1.1 s, then goes to 100% and "Photo ready". A Cancel button discards the result. Nothing is sent anywhere.
- After adding: preview in the frame, "Photo added" badge, file name, pixel size and file size, a confirmation message, and **Replace** (opens the picker; the old photo stays if the new one fails validation) and **Remove** (asks for confirmation with `ConfirmDialog`). Errors appear in a red alert under the frame and are announced to screen readers.
- The draft photo is held in memory as a `ReportPhoto` (`blob, width, height, name`) so it survives moving between steps. `useObjectUrl` creates and revokes preview URLs. It is **not** kept across a page reload (the rest of the draft isn't either).
- **Persistence: IndexedDB.** localStorage (~5 MB, one string per collection) would fill after 20 to 30 reports with photos, so on submit `submitReport` (now **async**) writes the JPEG blob to IndexedDB (`services/photoStore.ts`, db `nammasetu-photos`, store `photos`, key = report id), asks the browser for persistent storage (best effort), and stores only `photoId` on the issue. If IndexedDB is unavailable (some private modes), it falls back to a compressed data URL in `photoUrl`. If saving the issue fails afterwards, the stored photo is removed again. Photos display through `useIssuePhoto` / `IssuePhoto` (loading skeleton; a "Photo not available on this device" box if the blob is missing, e.g. the browser cleared site data partly).
- **Migration**: `migrateLegacyPhotos()` runs once at startup (`main.tsx`) and moves photos saved as data URLs in session 5 into IndexedDB. No `SEED_VERSION` bump was needed (the new field is optional), so existing reports survive.
- Other: new `ui/ProgressBar` (added to `/design-system`); `reportService.validateStep` photo message is friendlier; `ReportDraft.photo` is now `ReportPhoto | null`.
- Tested: build and type-check pass. In Node with `fake-indexeddb`: photo saved to IndexedDB with only `photoId` on the issue (issue JSON stays ~6 KB), data-URL fallback path, legacy migration, and all file-type/size/empty-file messages. **Not tested in a real browser** (none available): camera capture, drag and drop, image decoding/scaling, the progress animation and the layout at 390px need a manual check on a real phone, ideally an iPhone (HEIC) and an Android device.

**Historical session 7: simulated analysis (superseded by the live photo workflow in section 3)**
- **Honesty rule:** there is **no AI model, no image processing and no network call**. Everything is a deterministic function of the report and the stored issues (`services/analysisService.ts`). Every analysis is marked `simulated: true` and the UI says so ("simulated analysis for the NammaSetu prototype, no AI model is connected").
- **Flow:** form submit saves the issue (status `reported`, no `ai`), then navigates to `/citizen/my-reports/:id/analysis` with `state: { fresh: true }`. `runAnalysis(id)` computes the analysis and **saves it on the issue record (`issue.ai`) as soon as the page opens**, so leaving mid-animation loses nothing. The page then replays it as seven stages (about 8 s, with a "Skip animation" button): Image received, Detecting the issue, Classifying the damage, Estimating severity, Checking duplicate reports, Calculating priority, Analysis complete. Each stage shows a spinner and pulse bar while running and a one-line result when done; a scan line sweeps over the photo; a polite live region announces each stage. When finished, focus moves to the heading and the `fresh` state is cleared, so a reload shows the result at once.
- **Result card** (`AnalysisResultCard`, also used on the detail page): detected category (plus damage type, and a note if it differs from the citizen's choice, which is never overwritten), severity badge, confidence % with bar and label, priority score /100 with bar and P1 to P4 badge, duplicate check result, suggested department, **issue token** with Copy, summary, disclaimer. Buttons: **Open my report**, Report another issue, Back to Home.
- **Rules** (all in `analysisService.ts`, easy to tune): priority score = base risk of the category (manhole 74, fallen tree 64, waterlogging 62, pothole 60, drainage 60, streetlight 42, footpath 40, road crack 38, garbage 30, other 28, ...) + 7 per urgent word in the description (max 2) − 10 for a "small/minor" word + 6 near a sensitive place word (school, hospital, junction, metro, bus stop, ...) + 4 per duplicate (max 2) + 0 to 5 hash jitter from the report id, clamped 5 to 99. **Severity comes from score bands**: 80+ critical, 60+ high, 38+ medium, else low, so score, severity and P-level always agree. Confidence is 80 to 93 (+2 with a description), lower when the category had to be guessed. Detection trusts the citizen's category except for "Other", where keywords in the description may suggest one (then confidence ~70 to 81; with no match ~55 to 64). Duplicates = other unresolved issues of the same detected category within **200 m**; they are listed in `duplicateIssueIds` and nothing is merged. Token = `NS-P<1-4>-<4 digits from the id hash>`, unique among stored tokens. Department = first department whose `categories` include the detected category. `runAnalysis` never overwrites an existing `ai` (seed issues keep theirs).
- **New pages:** the detail page, rewritten in session 8. Both routes only work for the signed-in citizen's own reports.
- **Other changes:** `ui/CopyButton` (added to `/design-system`); `ButtonLink` accepts `state`; `tailwind.config.js` gained a `scan` keyframe/animation (used only on the analysis photo; global reduced-motion CSS disables it); `ReportSuccess.tsx` deleted. No seed or `SEED_VERSION` change (new `AIAnalysis` fields are optional).
- **Tested:** build and type-check pass. In Node (with `fake-indexeddb`) twelve sample reports were submitted and analysed: results are deterministic (re-computing gives identical output), saved on the issue, tokens unique, seed analyses untouched, severity and scores plausible (plain pothole = high, deep pothole near a school = critical, small garbage pile = low, "Other" with "tree branch" = detected fallen tree). **Not tested in a real browser**: the stage animation timing, scan line, focus handling, and mobile layout should be checked by hand.

**Session 8: My Reports and report detail (done)**
- **Route rename:** My Reports is now `/citizen/my-reports` (list), `/citizen/my-reports/:id` (detail) and `/citizen/my-reports/:id/analysis`. The old `/citizen/reports...` addresses redirect, keeping `?filter=` and router state. Bottom nav, Home counts, Home button, the report form and the analysis page all use the new paths. `CitizenReports.tsx` was replaced by `CitizenMyReports.tsx`.
- **List** (`CitizenMyReports`): only the signed-in citizen's reports, newest submission first. Each `MyReportCard` shows the photograph (or a "No photo with this report" box, as for all seed issues), category, Issue ID, address, priority badge (P1 to P4, or "Priority pending" without analysis), status badge and submission date. **Filters** (horizontal scrolling chips with counts, `?filter=`): All, Pending (reported + under review), Assigned, In Progress, Awaiting Verification, Resolved (`data/reportFilters.ts`). Home's "Active" count opens `?filter=active` (all not resolved) with a "Show all" note. Empty states: no reports at all (Report an Issue button), and one per filter (with "Show all reports").
- **Detail page**: Original photograph (whole photo, `IssuePhoto variant="hero"`); Status card (current status with a plain sentence and last-updated time, priority badge + score, department, assigned worker); Progress timeline; Issue information (ID with Copy, category, description, location with ward and source, submitted date); AI analysis (the existing `AnalysisResultCard`, or a "Run analysis" button for reports without one). Department shows the admin-confirmed one (`issue.departmentId`); otherwise the AI suggestion, labelled "Suggested". Worker comes from the latest `WorkAssignment` for the issue; without one the page says "No worker assigned yet" (pending reports) or "No worker details recorded".
- **Timeline** (`services/timeline.ts`, `buildTimeline`): seven steps: Reported, AI analysis, Under review, Assigned, In progress, Awaiting verification, Resolved, each done / current / upcoming from `issue.status` (resolved = all done). Dates: `statusHistory` event first, then assignment timestamps (`assignedAt`, `startedAt`, `completedAt`), then `updatedAt` for the current step; the AI step uses `ai.analyzedAt`. Optional event `note`s are shown. Upcoming steps never show dates. Because it only reads shared data, **a future admin or worker flow only needs to update `status`/`updatedAt`, create or update the `WorkAssignment`, and append a `statusHistory` event** (history is optional; without it dates still come from the assignment).
- **Live updates:** `useMyReports()` / `useMyReport(id)` (`hooks/useMyReports.ts`) join issue, assignment, worker, department and timeline from `dataService` and depend on `useDataVersion()`, so changes made in another tab, or later by admin/worker screens, appear without a reload. Never call `useDataVersion` in a component that writes while rendering.
- **Data changes:** new status `awaiting_verification`; `StatusEvent` and `CivicIssue.statusHistory?`; new seed issue i-111 (streetlight, Ananya, awaiting verification, worker Imran Pasha), assignment a-3 and notification n-7; `statusHistory` on Ananya's issues; new citizen reports start with a "Report submitted" event; `SEED_VERSION` 4 (**existing locally saved reports and photos are reset on first load**). `formatDateTime` and `statusDescription` added to `utils`.
- **Tested:** build and type-check pass. In Node: filter counts for the seed (2 / 1 / 1 / 1 / 1 / 1 of 6), timelines for several statuses, and a simulated future update that changed only `status` and added an assignment (the timeline moved to "Assigned" with the worker and date, no history needed). **Not tested in a real browser**: chip scrolling on a phone, card tap targets, live refresh across two tabs and the detail layout at 390px need a manual check.

**Session 9: citizen notification centre (done)**
- **Events (8):** `NotificationEvent` = report_submitted, report_verified, department_assigned, worker_assigned, work_started, completion_photo_submitted, issue_resolved, issue_reopened. A `Notification` has `title`, `message` (the description), `createdAt` (timestamp), `issueId` (related report), `read`, plus new optional `event` (picks the icon) and `eventKey` (`event:issueId:time`, prevents duplicates). The coarse `type` field is kept for compatibility. Community notifications have no `issueId` or `event`.
- **Notification service** (`services/notificationService.ts`, started once in `main.tsx` with `notificationService.start()`): subscribes to `dataService.onChange` and converts real data changes into events with `eventsFromChange`, then `publish(event)` writes the notification to the shared `notifications` collection for the issue's owner (`reportedBy`). `publish` can also be called directly by any future source (backend, push, websocket). **Nothing external is used.** Rules, one source per event so nothing is sent twice: issue added with status `reported` → submitted; `status` reported → under_review → verified; → in_progress → work started; → awaiting_verification (or `completionPhotoId` newly set, never both) → completion photograph submitted; → resolved → resolved; leaving resolved → reopened (reason taken from the latest `statusHistory` note starting "Reopened:"); `departmentId` newly set → department assigned; assignment added or its `workerId` changed → worker assigned. Analysis, photo migration and other writes create no notifications. Titles and descriptions are templates in `describeEvent`.
- **Contract for the future admin and worker screens:** just update `issue.status` (+ `updatedAt`, `statusHistory`), `issue.departmentId`, `issue.completionPhotoId` and the `WorkAssignment` records through `dataService`. Do not create notifications by hand.
- **Navigation badge:** a bell in the header (`layout/NotificationBell`, citizens only, every citizen screen, mobile and desktop) with a red unread count (99+ cap), spoken as "Notifications, 3 unread", linking to the centre. It is in the top bar rather than the bottom tab bar because the tab bar already has five tabs (a sixth would crowd the labels). New translation key `nav.notifications` (English and Kannada).
- **Centre** (`CitizenNotifications`, `/citizen/notifications`): newest first; All / Unread (`?filter=unread`) chips with counts; "Mark all as read"; each item shows icon, bold title when unread, description, relative time, unread dot and the Report ID. **Tapping an item marks it read and opens `/citizen/my-reports/:issueId`** (community notifications open Community). Empty states: no notifications at all; "You are all caught up" for the unread filter. Home's "Recent updates" now uses the same hook, its items are tappable the same way, and it links to the centre.
- **Live:** `useNotifications()` depends on `useDataVersion()`, so the bell and the centre update immediately when a notification is created or read, also across tabs.
- **Mock data:** the seed has 19 notifications for Ananya covering all eight events across her six reports (6 unread). i-104 now has a reopened-then-resolved-again story (its timeline shows the reopen note). `SEED_VERSION` 5 (**locally saved reports and photos are reset on first load**).
- **Prototype demo panel** (`components/citizen/DemoControls`, collapsed at the bottom of the centre, `services/demoActions.ts`): because admin and worker screens do not exist, it advances one of the citizen's own reports by one stage per tap (verify, assign department, assign worker, start work, completion photo, resolve, reopen) by writing to the shared data layer like those screens will; notifications, My Reports and the timeline then update by themselves. It really changes the stored report. **Delete both files when real admin/worker flows exist.**
- **Tested:** build and type-check pass. In Node (fake IndexedDB): the seed covers all eight events; a newly submitted report went through submit, verified, department, worker, started, completion photo, resolved, reopened, re-assigned, producing exactly one correct notification per step; duplicates are skipped; `start()` twice does not double-send; direct `publish` works; the completion-photo field and status together give one event; analysis writes give none; mark read and mark all read work. **Not tested in a real browser**: bell badge placement on a 360px header, tap targets, live updates across two tabs.

**UI/UX refresh**
- The public landing page uses a split headline and illustration layout, a sample report over the street image, and simpler actions. Role selection keeps the existing fictional identities and session flow.
- Citizen home uses a forest-green welcome panel with a primary reporting action. Desktop separates personal reports and updates from local discovery and community content. Mobile keeps bottom navigation and stacks the sections. The report form has a focused content width, translated steps and upload feedback, and the existing camera, file picker, preview, review and submit behavior.
- The worker view uses a narrow, mobile-first layout with large task titles, status, address, the issue description and assignment notes. The existing data model and read-only workflow are preserved.
- The admin view has summary cards, an issue register with search and status/department filters, expandable report details, an assessment summary, a status distribution chart and read-only department and worker sections. Desktop and drawer navigation link directly to the relevant sections. Assessment uses existing simulated results. Assignment editing and field-work completion remain future workflows.
- Shared styling uses deeper forest and off-white tokens, white surfaces, clearer focus targets, more legible metadata and local Inter and Noto Sans Kannada fonts. Short entrance, drawer, button and progress transitions honor reduced motion. No animation library or external image service is used at runtime.
- Validation: the production build includes the TypeScript check. Headless Chromium verification covered public, citizen, worker and admin routes, including legacy report links, at 320, 390, 768, 1024 and 1440 pixels in English and Kannada. The end-to-end browser check submitted a report with a photo, opened the analysis and timeline, marked notifications as read, and exercised admin search, filtering and the mobile drawer. Physical device camera capture was not exercised.
- Asset inventory: `public/images/bengaluru-street.webp` is an original AI-generated illustrative streetscape inspired by Bengaluru, bundled locally and used only on the landing page. It does not depict evidence from a real report. No externally sourced photographs were used. The existing bridge logo and favicon are project assets, and submitted photos remain browser-local.

**Interactive product demonstration**
- Watch Demo on the landing page opens the public `/demo` route. The lazy-loaded walkthrough uses nine chapters: notice, capture, submit, analyse, coordinate, accept, repair, resolve and imagine. Play follows the shared timeline. The chapter selector and illustrated interface actions also work while paused. Explore NammaSetu opens the regular role picker.
- `src/components/demo/story.ts` pairs English and Kannada copy, scripts and chapter timings. The shared language switcher changes the presentation without resetting playback position. Captions default to on and audio to muted. Optional browser speech synthesis selects only a voice for the chosen language. If the browser cannot narrate, the text captions still work. Motion is restrained and respects reduced-motion preferences.
- Validation: Chromium exercised all nine scenes in autoplay and manual mode, interactive phase actions, pause and resume, restart, chapter selection, subtitle toggling, voice absence, simulated English and Kannada voices, and language switching without resetting the timeline. Four viewport widths (320, 390, 768 and 1440 pixels) in both languages passed 72 scene and image checks.
- The walkthrough uses the illustrative report `NMS-2026-0001`. The six AI agents, 88/100 score, department assignment, field repair, completion review and resolved notification are scripted. These actions never write to the actual report store, issue queue or session. The priority shown is a storyboard value, independent of the application’s simulated scoring rules.
- Asset inventory: reused `public/images/bengaluru-street.webp` and added these locally bundled AI-generated WebP stills. They illustrate the story and are not real incident evidence. No external stock photos or footage were incorporated.
  - `public/demo/capture.webp`: Bengaluru resident illustrating smartphone capture from the footpath.
  - `public/demo/pothole.webp` and `public/demo/completed.webp`: matched before and after illustrations of the road surface.
  - `public/demo/worker.webp`: road worker illustrating pothole repair.
  - `public/demo/{footpath,green-street,community,garden}.webp`: accessible footpath, tree-lined road, volunteer clean-up and planting, and maintained public garden.
- To add genuine footage, provide permission-cleared landscape MP4 clips (H.264, ideally 720p or 1080p, about 6–12 seconds each). Film the following clips with participant permission and no identifiable bystanders or number plates:
  1. `problem.mp4`: wide Bengaluru street, a pedestrian walking safely on the footpath, noticing a pothole, then a close-up of the damage.
  2. `capture.mp4`: a two-shot or sequence showing the person photographing that pothole from the footpath and a close-up of the phone camera. If an actual app screen is visible, use a demo account.
  3. `repair.mp4`: an authorised crew securing and filling the pothole, compacting the asphalt and capturing the completed repair.
  4. Optional `vision.mp4`: repaired road and footpath, green street, volunteer clean-up or planting, and a public-space wide shot.
  Add those files in `public/demo/`, then map each scene ID to its local video URL in `src/components/demo/DemoMedia.tsx` using the app base path. Keep the stills as posters and fallbacks. Supply original and completion stills of the same location and angle to replace the comparison images. Video audio is muted so narration and subtitles remain independent of the source footage.

**Not built yet**
- Citizens confirming that a fix is verified (the Awaiting Verification to Resolved step); editing or cancelling a report; real GPS (replace `simulateGps` in `reportService.ts` with `navigator.geolocation` and reverse geocoding); multiple photos; saving the whole draft (including the photo) across reloads, which would help phones that reload the page after the camera app closes; deleting an issue's photo when an issue is deleted (no delete feature yet, call `photoStore.remove(issue.photoId)` when one is added).
- Worker and admin notifications (only citizens get notifications; `n-3` is a static seed for a worker); worker/admin views of the analysis details (admin `IssueCard showAI` shows department, token and summary only); issue map (Leaflet); real push, email or SMS delivery (nothing external is used).
- Editing the citizen profile; choosing a different locality.
- Worker task detail, directions link, start/complete flow, completion photo.
- Admin issue review, department and worker management, assignment flow, analytics (Recharts).
- Native review of Kannada and further localization of demo data and specialized runtime messages.
- Automated tests.

**Known notes**
- Worker nav items other than Tasks are disabled placeholders until their routes exist. All five citizen nav items are live.
- The Join toggle on initiatives is stored per demo user in localStorage; the dashboard and Community page both read it on mount.
- Citizen photos live in IndexedDB (about 100 to 300 KB each after scaling), so localStorage only holds small issue records. Browsers may still evict site data under heavy storage pressure (hence `navigator.storage.persist()` and the "photo not available" state). Seed issues have no photos. Nearby/Explore cards do not show photos yet.
- Analysis is stored on the issue the moment the analysis page opens. If a real backend/model is added later, replace `analyzeIssue` and keep the `AIAnalysis` shape; the stage texts come from `buildStages`.
- Leaflet CSS must be imported where the map is first used.
- `formatRelative` output is English only.

## 11. Instructions for continuing development

1. Read this file fully. Run `npm install` and `npm run build` to confirm a clean baseline.
2. One scoped feature per session. Do not build outside the requested scope.
3. **Do not remove or break working code.** Extend it.
4. **Use the design system.** Compose from `components/ui` and `components/layout`; use tokens, never raw hex, pixel sizes or one-off radii. Need something new? Add it to `components/ui` following the existing API style (typed props, `className` passthrough where sensible, accessible by default) and add it to `/design-system`.
5. Forms: always `Input` / `Textarea` / `Select` (they wrap `FormField`). Confirmations: `ConfirmDialog`. Empty or loading screens: `EmptyState` / `LoadingState`. Page title: one `PageHeading` per page.
6. New user-visible navigation or button text: add a key to `en` and `kn` in `data/translations.ts` and use `t()`.
7. Keep code modular. Pages compose components; data goes through `dataService`; label and colour mappings go in `utils`.
8. Photos and other binary data go in IndexedDB (`photoStore`), never localStorage.
9. New data fields: update `types/index.ts`, `seed.ts`, bump `SEED_VERSION`.
10. New routes: `AppRoutes.tsx` + correct `RoleGuard` and layout + enable the nav item in `data/navigation.ts`. No dead links.
11. Respect the worker UI rules.
12. Changing an issue's status: also set `updatedAt` and append a `statusHistory` event, and keep the `WorkAssignment` timestamps in step, so the citizen timeline stays correct.
13. Citizen notifications are created by `notificationService` from data changes. Never insert notifications by hand for issue events; change the data and let the service react.
14. Before finishing: `npm run build` passes, every role flow (`/` → role → dashboard → Switch role) works at mobile and desktop widths, both languages render without overflow, and this file is updated.

### 2026-12-12 · Neighbourhood tracking
- Citizen home and Explore cards support Save and an expandable public progress timeline. The timeline omits internal notes, identities and AI analysis.
- Explore groups neighbours’ reports within 3 km into Open, Fixed and Saved. Category filters apply to all counts. Fixed and Saved sort by latest update. The initial demo has no resolved neighbour reports.
- Bookmarks live in the per-user savedNearby browser preference and clear with demo reset. No seed schema change or new alerts. Shared writes refresh citizen data.
- Production build passed. Chrome smoke tests passed at 360 and 1280 widths for role entry/exit, saving across reload, opening progress, Kannada layout and removing a bookmark.
