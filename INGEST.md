# Ingestion Contract

How to feed source material into Engine Bay so it becomes a browsable engine or
vehicle in the library. This document is the stable contract between "you have
source material" and "the app has that content".

The schema is deliberately minimal and forgiving: missing fields are OK, the
renderer gracefully hides empty sections. But the more you give, the richer the
result.

---

## 1. What to send

Send me any combination of the following for the engine/vehicle you want added.
The more sources, the more verifiable the result.

| Source type | Examples | Good for |
|---|---|---|
| **Factory Service Manual (FSM)** | PDF, scanned or with text layer | Torque specs, step-by-step procedures, spec tables, diagrams |
| **Haynes / Chilton manual** | PDF, printed scan | Procedures, tool lists, common issues, photos |
| **Manufacturer website pages** | URL or saved HTML | Basic specs, platform info, production years |
| **Wikipedia / Wikipedia-sourced** | URL | General overview, history, reliability notes |
| **Owner photos** | JPG / PNG | Real-world shots of drain plug, filter, jacking points — pure gold |
| **Forum threads** | URL or screenshot | Common issues, model-specific gotchas |
| **YouTube procedure videos** | URL (transcript will be read) | Plain-language step sequences, timing marks |
| **Spec sheets / brochures** | PDF, image | Displacement, power, fuel capacity, weights |

### Legal note, read once

- Owner photos you took → you keep the rights, set them to any license. Default "All rights reserved" on your own repo; switch to CC-BY if you want reuse.
- FSM diagrams → copyrighted by the manufacturer. Fine for personal offline use; risky on a public GitHub Pages site. When in doubt I will flag them and propose a re-drawn SVG.
- Wikipedia text → CC-BY-SA. Attribute in the `source` field.
- Wikipedia photos → check per-image licensing; most are CC-BY or CC-BY-SA.
- Haynes/Chilton → copyrighted. I will extract facts (torque values, sequence) but will not lift verbatim text or photos.

---

## 2. What I return

For each engine or vehicle ingested, I produce a self-contained drop-in:

```
data/engines/<engine-id>/
├── <engine-id>.js           ← registerEngine({ ... }) data file
├── images/                  ← engine/procedure/step photos (optional)
│   ├── overview.jpg
│   ├── drain-plug.jpg
│   ├── timing-marks.jpg
│   └── ...
└── SOURCES.md               ← provenance log: what came from where
```

or, for vehicles:

```
data/vehicles/<vehicle-id>/
├── <vehicle-id>.js          ← registerVehicle({ ... }) data file
├── images/
│   ├── exterior.jpg
│   ├── oil-drain-point.jpg
│   └── ...
└── SOURCES.md
```

Plus two repo-level tweaks per engine/vehicle added:

1. `<script src="data/engines/<engine-id>/<engine-id>.js"></script>` appended to `index.html`
2. Same path added to the `PRECACHE_URLS` array in `sw.js`
3. `CACHE_VERSION` in `sw.js` bumped (e.g. `eb-v0.1.1`)

---

## 3. ID / naming conventions

- **Engine ID**: lowercase manufacturer code, no spaces, no dashes between family letters. E.g. `cr14de`, `hr16de`, `k9k`, `m54b30`.
- **Vehicle ID**: `<make>-<model>-<chassis>` kebab-case. E.g. `micra-k12`, `golf-mk4`, `e46-sedan`.
- **Image files**: kebab-case, descriptive, no spaces. `timing-chain-marks.jpg`, not `IMG_0423.JPG`.
- **Image max size**: long edge ≤ 1600 px, JPEG quality 80 (~150–300 KB) for photos; SVG preferred for diagrams.
- **Procedure IDs**: kebab-case, stable across versions (`oil-change`, `timing-chain`, `spark-plugs`, `valve-clearance`).

---

## 4. Schema — the full shape

Everything is optional unless noted. `registerEngine(...)` and `registerVehicle(...)`
validate nothing; they just store the object in memory. The renderer hides any
section whose data is missing, so you can ingest partial data and fill in later.

### 4.1 Engine object

```js
registerEngine({
  id: 'cr14de',                             // REQUIRED — unique kebab-case
  name: 'CR14DE',                           // display name
  manufacturer: 'Nissan',
  displacement_cc: 1386,
  displacement_l: 1.4,
  configuration: 'Inline-4',
  valvetrain: 'DOHC 16V, VTC intake',
  fuel: 'Petrol',                           // Petrol / Diesel / Hybrid / EV
  years: '2002–2013',

  used_in: ['micra-k12'],                   // vehicle IDs — powers many-to-many

  hero_image: { ... },                      // see §4.4

  specs: {                                  // free-form key/value table
    displacement: '1,386 cc (1.4L)',
    bore_stroke: '73.0 × 82.8 mm',
    compression_ratio: '9.8:1',
    power: '88–98 PS @ 5,600–6,000 rpm',
    torque: '136–137 Nm @ 3,200 rpm',
    firing_order: '1-3-4-2',
    fuel_system: 'Multi-Point Injection',
    block_material: 'Aluminum alloy',
    production: '2002–2013'
    // ...any other label:value pair
  },

  overview_notes: [
    {
      kind: 'warning',                      // 'warning' | 'info'
      title: 'Electronic throttle + VTC:',
      text: 'Short-form note shown at top of overview tab.'
    }
  ],

  diagrams: [                               // optional image gallery for overview
    { src: '...', caption: 'Exploded valve-cover', credit: '...', license: '...' }
  ],

  quick_links: [                            // cross-links to procedures
    {
      icon: '🛢️',
      title: 'Routine Service',
      description: 'One-sentence teaser.',
      ref: 'oil-change',                    // matches a procedure.id
      difficulty: 'Easy',                   // Easy | Medium | Hard
      time: '30 min'
    }
  ],

  procedures: [                             // see §4.2
    { ... },
    { ... }
  ],

  torque_specs: [                           // see §4.3
    { ... }
  ],

  maintenance: [                            // optional schedule
    {
      icon: '🛢️',
      title: 'Engine oil & filter',
      interval_km: 10000,
      interval_months: 12,
      notes: 'Use 5W-30 API SN. Severe service: 5,000 km.'
    }
  ],

  troubleshooting: [
    {
      symptom: 'Cold-start rattle for 1–2 seconds',
      likely_cause: 'Timing chain tensioner bleed-down',
      diagnosis: 'Listen at front of engine during cold crank.',
      fix: 'Replace tensioner and guide (see Timing Chain procedure).',
      severity: 'medium'                    // low | medium | high
    }
  ],

  sources: [                                // full citations
    { ref: 'CR14DE FSM, EM section (2003)', url: null },
    { ref: 'Nissan Technical Bulletin 04-BL-002', url: null }
  ]
});
```

### 4.2 Procedure object

```js
{
  id: 'oil-change',                         // REQUIRED — used by quick_links.ref
  icon: '🛢️',
  title: 'Oil & filter change',
  description: 'One-line teaser.',
  hero_image: { ... },                      // §4.4
  tools: [                                  // array of strings
    '14mm socket (drain plug)',
    'Oil filter wrench',
    'Torque wrench',
    '3.5 L 5W-30 API SN'
  ],
  images: [ { ... }, { ... } ],             // optional procedure-level gallery
  steps: [
    {
      title: 'Step title',
      text: 'Step body. Can include {{torque_ref_key}} placeholders.',
      important: false,                     // render red "!" instead of number
      torque_refs: {
        torque_ref_key: {                   // key matches placeholder in text
          nm_min: 25, nm_max: 34,           // Newton-meters range
          angle_deg_min: null,              // for torque-to-angle (optional)
          angle_deg_max: null,
          step: 'step 1',                   // optional label, e.g. "step 1 + 90°"
          verified: true,                   // false → 'unverified' pill
          source: { ref: 'CR14DE FSM, EM-74' }
        }
      },
      images: [ { ... } ]                   // inline thumbnails, §4.4
    }
  ],
  warnings: [
    { title: 'Overfill warning:', text: '...' }
  ]
}
```

### 4.3 Torque spec object (stand-alone table)

```js
{
  fastener: 'Cylinder head bolts',          // required
  size: 'M10',
  thread: 'M10 × 1.25',
  grade: '10.9',
  nm_min: 30, nm_max: 30,                   // or single value: nm_min === nm_max
  step: 'Step 1',                           // multi-step torque-to-angle support
  angle_deg_min: null, angle_deg_max: null,
  verified: true,                           // false → shows 'unverified' pill
  source: { ref: 'CR14DE FSM, EM-200, Fig. EM-184' },
  notes: 'Use new bolts. Lubricate threads with engine oil.'
}
```

Multi-step torque-to-angle is expressed as multiple rows of the same fastener
with different `step` values:

```js
{ fastener: 'Cylinder head bolts', step: 'Step 1', nm_min: 30, nm_max: 30, ... },
{ fastener: 'Cylinder head bolts', step: 'Step 2', angle_deg_min: 90, angle_deg_max: 90, ... },
{ fastener: 'Cylinder head bolts', step: 'Step 3', angle_deg_min: 90, angle_deg_max: 90, ... }
```

### 4.4 Image object

```js
{
  src: 'data/engines/cr14de/images/drain-plug.jpg',
  alt: 'Drain plug at rear of oil pan, 14mm hex',
  caption: 'Drain plug location',          // shown under image + in lightbox
  credit: 'Owner photo',                    // free text — person, site, book
  license: 'CC-BY-4.0',                     // or 'All rights reserved', 'PD', etc.

  // OR — if we don't have a photo yet:
  placeholder: true,
  caption: 'Drain plug location · photo wanted'
}
```

A `placeholder: true` image renders a dashed "photo wanted" tile. It's a
useful to-do list: every placeholder is a thing to shoot on your next garage
visit. When you have the photo, replace `placeholder: true` with `src: '...'`.

### 4.5 Vehicle object

```js
registerVehicle({
  id: 'micra-k12',                          // REQUIRED — unique kebab-case
  name: 'Micra',
  generation: 'K12',
  manufacturer: 'Nissan',
  years: '2002–2010',
  body_styles: ['3-door hatchback', '5-door hatchback', 'convertible'],

  hero_image: { ... },                      // §4.4
  gallery: [ { ... }, { ... } ],            // optional extra shots

  engine_options: ['cr12de', 'cr14de'],     // engine IDs — powers M-to-M

  fluids: {                                 // free-form key/value
    'Engine oil (CR14DE)': '3.5 L of 5W-30 API SN',
    'Coolant': '~5.0 L Nissan Long Life'
  },

  service_points: [                         // "where stuff lives" on this body
    {
      icon: '🔧',
      title: 'Oil drain plug',
      location: 'Bottom of sump, rear-facing. 14mm hex.',
      notes: 'Always a new crush washer.',
      image: { ... }                        // single image, §4.4
    }
  ],

  common_issues: [
    {
      symptom: 'Rear hatch paint flaking',
      detail: 'Facelift cars (2007+) under the badge, especially in red.',
      fix: 'Strip, re-prime with etch primer, re-paint.'
    }
  ],

  notes: 'Free-form paragraph shown at bottom.'
});
```

---

## 5. How the flow works in practice

### One-off (what we'll do for HR16DE etc)

1. **You** drop source material into the chat (PDF, URL, photos, whatever).
2. **I** read it, extract structured data, write the `<engine-id>.js` file, place images under `data/engines/<engine-id>/images/`, write `SOURCES.md`.
3. **I** also edit `index.html` + `sw.js` to register the new file and bump the cache version.
4. **You** `git diff` to see everything. Edit anything you want different.
5. `git commit -am "Add <engine-id>"` and push. GitHub Pages redeploys, your phone gets the update banner.

### Later (in-app Phase 4)

The `#/ingest` admin page will let you drop a PDF into the browser. `pdf.js`
extracts text + embedded images; you review in a side-by-side panel and the
app exports the `.js` file + images as a ZIP you unpack into `data/`.

---

## 6. Verification rules

Every torque value has a `verified: true|false` flag.

- **`verified: true`** — the value came from a primary source (FSM, TSB, manufacturer doc). The `source.ref` field cites exactly where.
- **`verified: false`** — the value is approximated from a similar engine, a forum, a repair guide, or an educated guess. The UI shows an "unverified" pill and hides the value unless the user clicks "show anyway".

When I can't verify a spec from primary sources, I **do not invent one**. I leave it as `verified: false` with a reasonable estimate and flag it so you know to chase down the real number later.

---

## 7. Checklist for a new engine ingestion

Before I hand back a `.js` file, I will have:

- [ ] Set `id`, `name`, `manufacturer`, `displacement_l`, `fuel`, `years`
- [ ] Linked it to at least one vehicle via `used_in`
- [ ] Filled `specs` with at least displacement, bore/stroke, power, compression
- [ ] Added 2–5 core `procedures` (oil change, timing belt/chain, spark plugs, coolant, valves if applicable)
- [ ] Populated `torque_specs` with at least: drain plug, oil filter (if spec'd), spark plugs, head bolts, cam cap bolts, wheel nuts
- [ ] Filled `maintenance` with service intervals
- [ ] Added 2–5 common `troubleshooting` entries
- [ ] Cited every torque value in `source.ref`
- [ ] Marked every unverified value with `verified: false`
- [ ] Created `SOURCES.md` with a one-line entry per citation

That's the contract. Send me the first source whenever ready.
