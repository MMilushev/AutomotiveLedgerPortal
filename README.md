# Engine Bay — Offline Service Portal

A fully offline, cross-platform web app for vehicle specifications, service procedures, verified torque values, and a personal maintenance ledger across multiple cars. One codebase runs on phone and PC.

> Installed as a PWA on your phone or desktop, it works with no signal, no network, and no subscription. Your data lives on your device.

## What's in it

- **Library** — engines and vehicles, cross-linked (one engine can be used in many cars, one car has many engine options).
- **Engine sheet** — specs, step-by-step procedures, a torque table in Nm / kg·m / ft-lb, maintenance schedule, troubleshooting.
- **Verified torque values** — every spec carries a source field. Values that still need an FSM citation show an **unverified** pill and a warning tooltip.
- **My Garage** — add your cars, track mileage, log service entries with parts/cost/notes.
- **Next due** — computed from the engine's maintenance schedule against your current mileage.
- **Export / import** — your profile and ledger as a JSON file you can drop into any synced folder (Google Drive, OneDrive) to move between devices.
- **Check for updates** button — pulls the latest version from GitHub Pages when you're online.

## Try it locally

There are two ways to run this.

### 1. As a PWA (recommended — full offline + updates)

Serve the folder over HTTP and open it in a browser. Any static server works:

```bash
# Python 3
python -m http.server 8000
# Node
npx serve .
```

Then open <http://localhost:8000>. The service worker will install on first visit and the app will work offline thereafter.

### 2. As a plain HTML file (fallback)

Double-click `index.html`. It opens directly over `file://` and the library works, but the service worker is disabled (browser restriction on `file://`), so you won't get automatic caching or update notifications. The ledger still works via localStorage.

The original single-file version, `Micra Engine.html`, is kept in the repo as an untouched backup.

## Data model

All reference data is in `/data` as plain JavaScript files that register themselves with the runtime. No fetch() is needed, so everything loads identically over `http://`, `https://`, and `file://`.

```
/data
  /engines
    cr14de.js        Nissan 1.4 DOHC 16V (full torque table, verified)
    cr12de.js        Nissan 1.2 DOHC 16V (partial, some values pending FSM)
  /vehicles
    micra-k12.js     Micra K12 — body styles, fluids, service points, issues
```

Each engine file calls `registerEngine({ id, name, specs, procedures, torque_specs, ... })`. Each vehicle file calls `registerVehicle({ id, name, engine_options: ['cr14de', 'cr12de'], ... })`.

### Adding an engine

1. Copy an existing file in `/data/engines/` as a template.
2. Fill in the fields — at minimum `id`, `name`, `manufacturer`, `specs`, and one of `procedures` or `torque_specs`.
3. Tag each torque spec with `verified: true` + a `source.ref` **or** `verified: false` (shows the unverified pill).
4. Reference the engine id from the matching vehicle's `engine_options` array.
5. Add a `<script src="data/engines/YOURID.js"></script>` line to `index.html` **and** to the `PRECACHE_URLS` list in `sw.js`.

### Adding a vehicle

Same as above but in `/data/vehicles/`. Set `engine_options` to the engine ids that are factory-fitted for that generation.

## User data (Garage / Ledger)

Stored locally via IndexedDB (falls back to localStorage where IDB is unavailable). See `src/js/db.js`.

- `profile` — a single row keyed `me` with your display name.
- `vehicles[]` — cars you own, each referencing a library vehicle + engine.
- `ledger[]` — service entries linked to a vehicle.

Use **Profile → Export my data** to get a timestamped JSON dump. Drop that into a gdrive folder and import on another device to sync.

## Deploying to GitHub Pages

1. Push this folder to a GitHub repo.
2. In the repo settings → **Pages**, set the source to the main branch, root folder.
3. First visit loads everything; after that the app is fully offline.
4. Push new commits → bump `CACHE_VERSION` in `sw.js` → users hit "Check for updates" or get the banner automatically on next visit.

```js
// sw.js
const CACHE_VERSION = 'eb-v0.1.0';  //  <-- bump this on every release
```

### Updating

When you push a new version:

1. Bump `CACHE_VERSION` in `sw.js`.
2. Bump `APP_VERSION` in `src/js/updater.js` (for the displayed label).
3. Commit and push.

Users on the hosted PWA will see the "Update ready — reload to update" banner the next time they open the app with a connection. There is also a manual **Check for updates** button in the side nav and in Profile.

## Project layout

```
.
├── index.html                  PWA entry
├── manifest.webmanifest        PWA manifest
├── sw.js                       Service worker — cache list + update logic
├── icons/icon.svg              App icon
├── src/
│   ├── css/styles.css          All styles, responsive shell
│   └── js/
│       ├── registry.js         registerEngine / registerVehicle globals
│       ├── ui.js               html`` template, toasts, torque renderers
│       ├── db.js               IndexedDB / localStorage layer
│       ├── router.js           Hash router
│       ├── updater.js          Service worker update flow
│       ├── app.js              Boot + route definitions
│       └── views/              One file per page
├── data/
│   ├── engines/*.js            Engine data files
│   └── vehicles/*.js           Vehicle data files
└── Micra Engine.html           Original single-file version (unchanged, kept as backup)
```

## Principles

1. **Offline first.** No network calls at runtime. Everything that ships must work with the radio off.
2. **Cross-platform by default.** Same HTML/CSS/JS runs on iOS Safari, Android Chrome, Edge, Firefox. No native code, no duplicated views.
3. **Verified data or visible warning.** If a torque spec can't be traced, the UI says so.
4. **Public data only.** Values that appear here come from manufacturer-published sources (FSMs, TSBs) or widely-attested community references. Citations in the engine page's "Sources" tab.
5. **Your data is yours.** It never leaves your device unless you export it.

## Roadmap

- More engines: HR16DE, K9K, 1NZ-FE, EA111/EA888, BMW M54/N20…
- Whole-car visual navigation (SVG hotspots → "how to reach this part").
- Receipt photo attachments on ledger entries.
- Optional File System Access API sync to a chosen folder (Chrome/Edge desktop).

## License

To be chosen. Reference data is either public fact (torque values) or paraphrased/cited; the code is yours to use as you see fit.
