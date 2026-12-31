## G8.2 — Pathway Bank Label Polish & Project-Aware Node Guidance (31 December 2026)

- **Pathway Bank UI cleanup (`js/app.js`, `js/evidence/pathway-bank.js`):** Removed `M1`–`M5` internal prefixes from visible filter chips, card badges, and `Inspect` modal headers so they display as `Urban`, `Regulatory`, `Estate`, `Building`, and `Empirical`. Indexed display labels in `pathwaySearchText()`. Removed the `"Current project: ... participant records."` text from `#pathwayContextNote` when a project is open (blank-state prompt preserved).
- **Project-aware Guidance panel (`js/ui/panels.js`, `js/reasoning/reading-suggestions.js`, `js/evidence/case-studies.js`, `js/reasoning/operational-design.js`, `js/reasoning/spatial-literacy.js`, `js/app.js`):** Added `buildGuidanceContext(item, state)` aggregating node text, linked phrase, cleaned project name, site name/location, meaningful active building name, site constraints/observations, and brief excerpt. Eliminated generic junk keywords (`Requiring`, `Itself`, `Move`, etc.) in `reading-suggestions.js`, added architectural/urban/regulatory/learning topic groups and domain-only fallback terms, and enriched search queries with project clues. Added bounded project-context bonus scoring to `case-studies.js`, urban/civic/adaptation rules and context fallback to `operational-design.js`, and linked-phrase/project fallback notes to `spatial-literacy.js` (also passed context into `showSpatialRead()`).
- **Cache-buster & exact 10 changed files:** Bumped cache-busters to `g8-2-guidance-and-bank-polish`. Exact 10 files changed: `CHANGELOG.md`, `index.html`, `js/app.js`, `js/evidence/case-studies.js`, `js/evidence/pathway-bank.js`, `js/reasoning/operational-design.js`, `js/reasoning/reading-suggestions.js`, `js/reasoning/spatial-literacy.js`, `js/ui/panels.js`, `README.md`. **G8.2 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.**

## G8.1 — Non-Pavilion Architectural Propositions & Pathway Bank Module Filter (31 December 2026)

- **Scale-aware Architectural Propositions (`js/reasoning/architectural-propositions.js`, `js/app.js`):** Added `detectProjectContext()` so `"sheltered walkway"` / `"canopy"` never misclassify estates or buildings as `'Pavilion'`. Added building-scale and estate-scale titles, form labels, secondary-move summaries, feature sets, missing `greenery` pattern support, SG-pattern tie-breaking for non-pavilion projects, and 7 expanded architectural/Singapore `briefChecks`. Added dedicated non-pavilion Focus massing axonometrics and schematic block plans, plus 5 non-pavilion Aggregate massing morphologies (`PRECINCT CLUSTER`, `COURTYARD BLOCK`, `RADIAL / FINGER BLOCKS`, `LINEAR SPINE / PODIUM`, `TERRACED PODIUM-TOWER`) across axonometric, plan, section, and elevation. Preserved original Pilot 01 pavilion mode verbatim for explicit pavilion briefs and retained `spec.fullPavilion` for backwards compatibility.
- **Pathway Bank module filter bar (`index.html`, `css/components.css`, `js/app.js`):** Added `#pathwayModuleBar` above `#pathwayGrid` with instant counts (`Matched to brief`, `All 68`, `Starter 6`, `M1 Urban 12`, `M2 Regulatory 14`, `M3 Estate 10`, `M4 Building 10`, `M5 Empirical 16`). Updated `renderPathwayBlank()` copy to remove the `"your pavilion"` assumption.
- **Status & exact 6 changed files:** Verified via Node v24.22.2 syntax checks (`arch-prop` + `app.js`), 4-project Focus/Aggregate behavioural tests (zero pavilion leaks, Pilot 01 preserved, `greenery` scored), strict XML validation (0 errors across 14 SVGs), and `data/pathways.json` counts (`68` total). Bumped cache-busters to `g8-1-non-pavilion-propositions`. Exact 6 changed files: `CHANGELOG.md`, `css/components.css`, `index.html`, `js/app.js`, `js/reasoning/architectural-propositions.js`, `README.md`. **G8.1 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.**

## G8 — Singapore M1–M5 Repository & Pilot 01 Integration (31 December 2026)

- **Pathway Bank upgraded (`data/pathways.json`, `js/evidence/pathway-bank.js`, `js/app.js`):** Preserved all 6 starter pathways verbatim and appended all 62 validated repository pathways from `repository/exports/pathways-export.json` (M1=12, M2=14, M3=10, M4=10, M5=16 → **68 total**). Upgraded `searchPathways()`, `findRelatedPathways()`, and `rankPathwaysForBrief()` with multi-token search, concept/tag/module/clause/input matching, and Singapore regulatory/estate cues. Updated `pathCard()`, `inspectPathway()`, `usePathway()`, and dynamic `Browse all N pathways` count.
- **Case studies upgraded (`data/case-studies.json`, `js/evidence/case-studies.js`):** Preserved all 13 existing precedents verbatim and added 6 verified Singapore estate/building precedents (Kampung Admiralty, Punggol Digital District, Jurong Lake District, Jurong Innovation District, Sungei Kadut Eco-District, Our Tampines Hub → **19 total**). Expanded `synonyms` with Singapore urban, estate, and regulatory terms.
- **References upgraded (`data/references.json`, `js/evidence/references.js`, `js/ui/framework-explorer.js`):** Preserved all 12 academic references verbatim and added 13 verified official Singapore statutory handbooks, codes, and agency guidelines with live HTTPS URLs (**25 total**).
- **Pilot 01 empirical evidence verified (`data/pilot-role-examples.json`, `data/pilot-transition-evidence.json`, `js/evidence/pilot-evidence.js`):** Reconciled against `Pilot_Experiment_01_Master_Coding.xlsx` (249 raw nodes in `12_Ontology_Nodes`, 243 raw edges in `13_Ontology_Edges`). Documented deduplication (`230` balanced role examples) and non-Adaptation direct wire signals (`181` edges across 10 pairs).
- **Architectural propositions upgraded (`js/reasoning/architectural-propositions.js`):** Preserved all 11 pavilion patterns untouched and added 6 Singapore estate/building/regulatory spatial patterns (`pops`, `skyrise`, `transit`, `bluegreen`, `universal`, `mixeduse`) across pattern matching, labels, affinities, feature definitions, `schemePlan`, secondary moves, `graphicFor`, and `buildingType()`.
- Bumped cache-busters to `g8-sg-repository` across `index.html`, `about.html`, `js/app.js`, `js/ui/panels.js`, `js/ui/framework-explorer.js`, and `js/evidence/*`. Exact 17 files changed: `about.html`, `CHANGELOG.md`, `data/case-studies.json`, `data/pathways.json`, `data/pilot-role-examples.json`, `data/pilot-transition-evidence.json`, `data/references.json`, `index.html`, `js/app.js`, `js/evidence/case-studies.js`, `js/evidence/pathway-bank.js`, `js/evidence/pilot-evidence.js`, `js/evidence/references.js`, `js/reasoning/architectural-propositions.js`, `js/ui/framework-explorer.js`, `js/ui/panels.js`, `README.md`. **G8 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.**

## G7.2 — Updated Tutorials & All-Device Tour Renewal (31 December 2026)

- **All-device tutorial renewal without touching projects (`js/ui/tutorials.js`):** Bumped tutorial completion keys to per-section `tracework:tutorial-seen:<section>:v4` and framework tour keys to `tracework:framework-tutorial:<id>:v3`. Added `pruneLegacyTutorialMarkers()` to remove only outdated tutorial marker keys on load while leaving IndexedDB (`tracework-storage`), `localStorage` project banks, active project pointers, and all saved traces untouched.
- **Updated all 7 tours & framework guide (`js/ui/tutorials.js`, `js/ui/trace-panel.js`):** Rewrote `welcome` (5 steps), `landing` (4 steps), `workspace` (11 steps), `pathways` (2 steps), `trace` (6 steps), `discussion` (3 steps), `about` (3 steps), and `openFrameworkTutorial()` to match all E1–G7.1 features with verbatim UI labels (`Site Analysis`, `Building Design`, `All workspaces`, `Site information`, `Focus map` / `Field map` / `Aggregate map`, `Original` / `Arrange` / `↺ Reflow`, cross-map `⇄` pills, `＋ Drawing stage`, `Drawing / Event Sequence`, `Drawing overlay viewer`, **Expanded storage (IndexedDB)**, per-map exports, and scoped JSON recovery). Added `data-trace-section` attributes (`drawings`, `workspaces`, `cross-map`) in `js/ui/trace-panel.js`.
- **View-aware triggers, visibility guards & popover polish (`js/ui/tutorials.js`, `js/app.js`, `css/components.css`):** Added `isVisibleTarget()`, centered scrim fallback when unanchored, `ArrowLeft`/`ArrowRight`/`Escape` keyboard navigation, `closeActiveTutorial()`, and guarded per-view auto-tours for `welcome`, `workspace`, and `trace` (plus modal checks). Improved popover typography, scroll clamping, and centered-caret suppression.
- Bumped cache-busters to `g7-2-tutorials-update` in `index.html` (`css/components.css`, `js/app.js`), `about.html` (`css/components.css`, `js/ui/tutorials.js`), and `js/app.js` (`js/ui/trace-panel.js`, `js/ui/tutorials.js`). Exact 8 files changed: `about.html`, `CHANGELOG.md`, `css/components.css`, `index.html`, `js/app.js`, `js/ui/trace-panel.js`, `js/ui/tutorials.js`, `README.md`. `js/core/storage.js`, `js/core/project-audit.js`, `js/graph/*`, `js/ui/workspace.js`, `js/ui/panels.js`, Workspace **`⇩ Export map`** (`#exportMapButton`), ontology, and frameworks untouched. G7.1 passed live browser testing (31 Dec 2026); G7.2 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.

## G7.1 — Expanded Browser Storage (IndexedDB) (31 December 2026)

- **IndexedDB persistence with safe automatic migration (`js/core/storage.js`):** Replaced the ~5 MB single-key `localStorage` project bank (`tracework.projects.v3`) with an IndexedDB database (`tracework-storage` v1, object store `projects` keyed by `projectId`) backed by an in-memory cache so existing synchronous `saveProject` / `loadProject` / `listProjects` calls remain intact. Added `initStorage()` (reads existing `localStorage` projects, merges by newest `updatedAt`, migrates into IndexedDB inside a single `readwrite` transaction, removes `tracework.projects.v3` / `tracework.project.v2` **only after `tx.oncomplete` succeeds**, keeps `tracework.activeProject.v3`, requests best-effort `navigator.storage.persist()`, and falls back cleanly to `localStorage` if IndexedDB is unavailable), `getStorageBackend()`, `onStorageError()`, `saveProjectAsync()`, `ensureProjectAsync()`, and `getStorageInfo()`.
- **Raised project budget, async import/combine & live storage readout (`js/app.js`, `index.html`, `css/components.css`):** Added `maxProjectStorageBytes()` (`40 MB` on IndexedDB vs `3.2 MB` on `localStorage` fallback), `formatStorageBytes()`, and `updateStorageReadout()` displaying **`Expanded storage (IndexedDB)`** (or **`Standard storage (~5 MB limit)`** fallback) plus used space, trace count, and browser quota inside **`My Trace`** (`#traceStorageStatus`) and homepage **`Your traces`** (`.project-local-note`). Awaited `ensureProjectAsync()` in **`Import saved JSON`** (**`Import copy`** / **`Import & open`**) and `saveProjectAsync()` in **`Combine projects`**, disabling action buttons during save. Refreshed the storage readout on boot, autosave, manual **`Save`**, import, combine, delete, and **`Reset local data`**.
- Bumped cache-busters to `g7-1-indexeddb-storage` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/core/storage.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/core/storage.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/project-audit.js`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, Workspace **`⇩ Export map`** (`#exportMapButton`), ontology, and frameworks untouched. G7 JSON export/import logic passed live browser testing (31 Dec 2026); G7.1 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.

## G7 — JSON Export (31 December 2026)

- **E/F/G project audit & Site-brief hotspot fix (`js/core/project-audit.js`):** Validated `h.siteBriefSource` hotspots against `project.siteBrief` / `project.siteBriefChunks` (eliminating false Site Brief warnings). Added structural error checks for duplicate building IDs and duplicate drawing stage IDs, warnings for unknown building refs, missing `overlayBaseId` targets, and missing drawing `linkedNodeId` / `canvasNodeId` targets, and expanded `stats` with `siteNodes`, `buildingNodes`, `buildings`, `crossMapEdges`, `drawingStages`, `drawingChanges`, `drawingOverlays`, `siteFieldsFilled`, and `hasSiteInfo`.
- **Recovery pills, normalisation & `Import & open` (`js/app.js`, `css/components.css`):** Cleaned dangling `linkedNodeId`, `canvasNodeId`, and `overlayBaseId` fields in `buildScopedJsonExport()`. Added `summarizeProjectRecovery()` and `normalizeRecoveredProject()` (normalising `buildings`, `drawingSequence`, overlay transforms, opacity, blend mode, and cross-map metadata on imported clones). Added colour-coded recovery pills to **`Export JSON data`**, E/F/G stat chips to **`Project check`**, and a structured recovery breakdown card + **`Import & open`** button + drawing-storage quota error note to **`Import saved JSON`**. Full-project `exportProject()` stays unchanged.
- Bumped cache-busters to `g7-json-export-recovery` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/core/project-audit.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/core/project-audit.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/core/storage.js`, and Workspace **`⇩ Export map`** (`#exportMapButton`) untouched. G7 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.

## G6 — Combined Map Export (31 December 2026)

- **Full / Combined map export (`js/graph/map-export.js`, `js/app.js`, `css/components.css`):** Added **`Full / Combined map (N)`** as the first scope option inside `openMapExport()` (**`Export reasoning map`**) so **SVG**, **PNG**, **PDF**, and **JSON** can all export the full project map (Site Analysis + all buildings + cross-map wires) as well as **`Site + <Building name>`** pairs when 2+ buildings have nodes. Added `bandedPresentationLayout()`, `crossBandWireGeometry()`, `cubicMidpoint()`, midpoint relationship-note pills (`⇄ <note>`), coloured per-card scope tags (`Site` in teal, building names in violet), **`FULL PROJECT MAP`** / **`COMBINED PROJECT MAP`** badges, and a **`Cross-map`** legend swatch (`minWidth: 1080px`). Extended `buildScopedJsonExport()` with `scope: 'combined'` (preserving Site fields, matching buildings, cross-map edges, and `exportMeta.counts.crossMapEdges`); full-map JSON with **`Hide rejected pathways`** unchecked exports unmodified `structuredClone(liveState)`.
- **`My Trace` triggers (`js/ui/trace-panel.js`, `js/app.js`):** Added a **`Full map`** (**`Full / Combined map`**) tile with **`Export full map`** under **`My Trace`** → **`Saved workspaces`**, and defaulted `#exportMapTraceButton` (**`Export map · SVG, PNG, PDF and JSON`**) to `initialScope: 'combined'`. Left D3.1 Workspace **`⇩ Export map`** (`#exportMapButton`), all G4/G5/G5.1 breakdown exports, and **`Export project`** (`openJsonExportModal()`) untouched.
- Bumped cache-busters to `g6-combined-map-export` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/graph/map-export.js`, `js/ui/trace-panel.js`). Exact 7 files changed: `index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. G6 is built and packaged, NOT yet deployed, browser-tested, or user-accepted; G7 has not started.

## G5.1 — All Buildings Map & Scoped JSON Export Settings (31 December 2026)

- **All buildings & multiple buildings map export (`js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `css/components.css`):** Added **`All buildings (N nodes)`** and **`Multiple buildings (choose)…`** checklist options (with **`Select all`** / **`Clear`**) inside `openMapExport()` (**`Export reasoning map`**) when 2+ buildings have nodes. Added optional `scopeTagResolver` to `stateNodeData()` / `createStateMapSnapshot()` so multi/all-buildings exports label each card with its building name. Added **`ALL BUILDINGS MAP`** / **`SELECTED BUILDINGS MAP`** badges, `-all-buildings-map.*` / `-selected-buildings-map.*` filenames, and an **`All buildings`** tile with **`Export all buildings map`** inside top-nav **`My Trace`** → **`Saved workspaces`**.
- **Scoped JSON export settings on `Export project` (`js/app.js`, `css/components.css`):** Added `openJsonExportModal()` (**`Export JSON data`**) triggered by **`Export project`** (`#exportJsonButton`) in top-nav **`My Trace`** with **`Full map / project (N)`**, **`Site Analysis (N)`**, **`All buildings (N)`**, and **`Select buildings`** scopes, **`Hide rejected pathways`** (unchecked by default), live node/connection summary, and filename preview. Extended `buildScopedJsonExport()` to support `scope: 'full'` (with optional rejected filtering) and multi/all-building exports (`buildingIds`, `buildingNames`, `allBuildings` in `exportMeta`). Kept full-project `exportProject()` intact when **`Full map / project`** is selected with **`Hide rejected pathways`** unchecked.
- Bumped cache-busters to `g5-1-all-buildings-json-scope` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/graph/map-export.js`, `js/ui/trace-panel.js`). Exact 7 files changed: `index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. Workspace **`⇩ Export map`** (`#exportMapButton`) untouched. G5.1 is built and packaged, NOT yet deployed, browser-tested, or user-accepted; G6–G7 have not started.

## G5 — Building Map Export (31 December 2026)

- **Building Design Map export (`js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `css/components.css`):** Extended `openMapExport()` (**`Export reasoning map`**) with a violet **`Building map (N)`** scope button, **`Building`** selector (including **`Unassigned (Building Design)`** when applicable), violet **`BUILDING DESIGN MAP`** badge (`#6d4aff`), `Building: <name>` (and optional `Site: <name>`) subtitle, and `-building-<slug>-map.*` filenames (`building-unassigned-map.*` for unassigned). Added violet **`Export building map`** buttons on building and unassigned tiles in top-nav **`My Trace`** → **`Saved workspaces`**.
- **Scoped JSON export for any map/view (`js/graph/map-export.js`, `js/app.js`, `css/components.css`, `index.html`):** Added **`JSON · Scoped trace data`** (`exportMapJSON()`, `safeExportName`) as a 4th export button in a balanced 2×2 `.export-map-choice-grid`. Added `buildScopedJsonExport()` generating re-importable TRACEWORK project JSON containing only the previewed nodes, strictly internal edges, scope-filtered hotspots/drawing stages/comments, cleared top-level site fields for building-only exports (preserving original site context in `exportMeta`), and a clean export history entry. Full-project **`Export project`** stays unchanged.
- **Stay in `My Trace` & snapshot hardening (`index.html`, `js/app.js`, `js/graph/map-export.js`):** Renamed `#exportMapTraceButton` to **`Export map · SVG, PNG, PDF and JSON`** and removed the forced `showView('workspace')` switch. Left D3.1's Workspace `#exportMapButton` untouched with no new Workspace export buttons added. Fixed `nodeData()` width clamping, added `currentViewTrace()` for hidden-workspace **`Current view`** exports, returned `nodeIds`/`edgeIds`/`viewLabel` from both snapshot functions, and parameterised `emptyMessage` in `createStateMapSnapshot()`.
- Bumped cache-busters to `g5-building-map-export` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/graph/map-export.js`, `js/ui/trace-panel.js`). Exact 7 files changed: `index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. G5 is built and packaged, NOT yet deployed, browser-tested, or user-accepted; G6–G7 have not started.

## G4 — Site Map Export (31 December 2026)

- **State-driven presentation-quality Site Analysis Map export (`js/graph/map-export.js`, `js/app.js`):** Added `createStateMapSnapshot()` and extracted shared `renderCardSvg()` / `renderLegendStripSvg()`. Renders all Site Analysis nodes and internal connections directly from project state with optional top teal accent bar, **`SITE ANALYSIS MAP`** badge, project title, `Site: <name> · <location>` subtitle, metadata count, and bottom ontology/wire legend strip (`minWidth: 980px`). Added **`Drawing Stage`** amber/ochre card recognition (`#2b2117` / `#e09f3e` / `#fef3c7`) to both `Current view` and state-based exports. Added `fileSuffix` support so Site Analysis exports save as `<project>-site-map.svg` / `.png` (`scale: 3` clamped safely) while `Current view` keeps `<project>-map.svg` / `.png`.
- **Export scope switcher & `My Trace` Site export trigger (`js/app.js`, `js/ui/trace-panel.js`, `css/components.css`):** Upgraded `openMapExport()` (**`Export reasoning map`**) with **`Current view`** / **`Site Analysis map (N)`** scope buttons and **`Include site title banner & legend`** toggle (live preview rebuild on any option/scope change). Added **`Export site map`** button on the **Site Analysis** card in top-nav **`My Trace`** → **`Saved workspaces`**.
- Bumped cache-busters to `g4-site-map-export` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/graph/map-export.js`, `js/ui/trace-panel.js`). Exact 7 files changed: `index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. User passed G3/G3.1 on 31 Dec 2026 and authorised advancing to G4. G4 is built and packaged, NOT yet deployed, browser-tested, or user-accepted; G5–G7 have not started.

## G3.1 — Drawing Overlay Resize & Alignment (31 December 2026)

- **PowerPoint-style resize & drag alignment for both overlay layers (`js/app.js`, `css/components.css`):** Added `normalizeOverlayTransform()` / `roundOverlayTransform()` and updated `openDrawingOverlayModal()` (**`Drawing overlay viewer`**) with **`Adjust Top`** (amber frame), **`Adjust Base`** (blue frame), **`Hide frame`**, and **`Reset fit`** controls plus a 4-corner selection frame (`nw`, `ne`, `sw`, `se`) and live scale pill (`Top · 100%` / `Base · 100%`). Drag inside the box to reposition; drag any corner handle to scale proportionally with the opposite corner pinned (`0.15x`–`4.0x`). Preserved `mix-blend-mode` blending by keeping `#overlayBaseImg` and `#overlayTopImg` as direct siblings without stacking-context wrappers. **`Swap base / top`** swaps transforms along with images; **`Save overlay settings`** persists `overlayBaseTransform` and `overlayTopTransform` (`cx`, `cy`, `scale`).
- **Disabled mode-button styling & tooltips (`css/components.css`, `js/app.js`):** Added `.drawing-overlay-mode-btn:disabled` (muted slate, `opacity: .45`, `cursor: not-allowed`) and descriptive `title` tooltips on **`Stage comparison`** and **`Uploaded overlay layer`**.
- Bumped cache-busters to `g3-1-overlay-resize` in `index.html` (`css/components.css`, `js/app.js`). `js/ui/trace-panel.js` stays at `g3-drawing-overlays` (unchanged). Exact 5 files changed: `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. G3 tested by user 31 Dec 2026 with resize/alignment requested as G3.1; G3.1 is not yet deployed, browser-tested, or user-accepted; G4–G7 have not started.

## G3 — Drawing Overlays (31 December 2026)

- **Transparent drawing overlay viewer (`js/app.js`, `js/ui/trace-panel.js`, `css/components.css`):** Added `openDrawingOverlayModal()` (**`Drawing overlay viewer`**) wired to **`Overlay compare`** and per-card **`Overlay`** buttons in top-nav **`My Trace`** → **`Drawing / Event Sequence`**, plus **`Compare overlay`** in the **Drawing Stage** **Guidance** inspector and preview modal. Supports **Stage comparison** (reusing existing `state.drawingSequence` images with zero extra storage), **Base drawing (bottom)** / **Active drawing (top)** selectors, **Overlay opacity** slider (`0%`–`100%`), **Blend mode** (`Multiply` / `Normal`), **`Swap base / top`**, **`Save overlay settings`** (`overlayBaseId`, `overlayOpacity`, `overlayBlendMode`), and live display of recorded **What changed** and **Reasoning**.
- **Optional per-stage transparent overlay layer (`js/app.js`, `css/components.css`):** Added collapsible **`Transparent overlay layer (optional)`** inside `openDrawingStageModal()` allowing PNG/WebP/JPEG transparent overlay uploads (alpha preserved via PNG/WebP under `360KB` guard + `3.2MB` project budget), preview with **`Remove overlay`**, default opacity, and default blend mode. Added **`Overlay`** / **`Overlay linked`** thumbnail pills and overlay count metadata in **`Drawing / Event Sequence`**.
- Bumped cache-busters to `g3-drawing-overlays` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/ui/trace-panel.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. **G2.2 live browser tests passed (user-confirmed 31 Dec 2026).** G3 is not yet deployed, browser-tested, or user-accepted; G4–G7 have not started.

## G2.2 — Image / Reference Modal Layout & Slate-Teal Theme (31 December 2026)

- **Matched `Image / Reference` modals to the `Drawing Stage` layout (`js/app.js`, `css/components.css`):** Added `.image-ref-modal` to `openImageReferenceUploader()` (**`Add Image / Reference`** / **`Edit Image / Reference`** / **`Replace Image / Reference`**) and the non-drawing `image-reference` preview branch of `openSavedArtifact()`, plus `.is-image-ref` on `#refUploadDrop`. Stacked **Node title**, **Origin**, and **Attribution or reference** cleanly full-width with consistent padding, borders, focus rings, preview image border, and primary action button (**`Save reference changes`** / **`Add reference node`** / **`Edit reference`**) in the cool slate-teal palette matching **`Image / Reference`** canvas nodes (`#174c52` / `#2f7d7a` / `#f0f9f7`).
- Bumped cache-busters to `g2-2-image-ref-modal-style` in `index.html` (`css/components.css`, `js/app.js`). `css/graph.css`, `js/graph/graph-renderer.js`, and `js/ui/trace-panel.js` remain unchanged. Exact 5 files changed: `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. **G2.1 live browser tests passed (user-confirmed 31 Dec 2026).** G2.2 is not yet deployed, browser-tested, or user-accepted; G3–G7 have not started.

## G2.1 — Drawing Stage Orange Theme, Refresh Stay-on-Page & Manual Save Button (30 December 2026)

- **Orange/amber Drawing Stage insert box & modal theme (`js/app.js`, `css/components.css`):** Added `.drawing-stage-modal` to `openDrawingStageModal()` and the `Drawing Stage` branch of `openSavedArtifact()`, plus `.is-drawing-stage` on `#drawingStageDrop`. Restyled the drop/insert box, dragover state, preview image border, stacked full-width form inputs/textareas/labels, focus ring, primary action button (**`Save changes`** / **`Add drawing stage`** / **`Edit drawing stage`**), and **My Trace** drawing card frame/thumbnail background in the warm amber/orange Drawing Stage palette. Non-drawing **`Image / Reference`** modals stay unchanged in cool slate-teal.
- **Stay on the same page/workspace on browser refresh (`js/app.js`):** Added `sessionStorage`-backed `LAST_VIEW_KEY` (`tracework-last-view-v1`), `rememberCurrentView()`, and `readRememberedView()`. Refreshing from **Workspace**, **Pathway Bank**, **My Trace**, or **Discussion** reopens the active project and view (restoring Workspace/Building/Map mode/zoom/scroll/hotspot via `restoreSavedViewport()`). Returning home via the **TRACEWORK** logo clears the remembered view so refreshing from the homepage stays on the homepage.
- **Manual **`Save`** button in topbar (`index.html`, `css/components.css`, `js/app.js`):** Restored compact **`Save`** (`#saveProjectNowButton`) beside **`Saved locally`** in `.topbar-actions` (visible whenever a project is open; calls `flushProjectSave({withViewport:true})` and displays toast confirmation).
- Bumped cache-busters to `g2-1-drawing-orange-refresh-save` in `index.html` (`css/components.css`, `js/app.js`). `css/graph.css`, `js/graph/graph-renderer.js`, and `js/ui/trace-panel.js` remain unchanged. Exact 5 files changed: `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. G2.1 is not yet deployed, browser-tested, or user-accepted; G3–G7 have not started.

## G2 — Drawing Changes (30 December 2026)

- **Recorded changes & reasoning per drawing stage (`js/app.js`, `js/ui/trace-panel.js`, `css/components.css`):** Added optional `changeSummary` (**What changed from previous drawing**) and `changeReasoning` (**Reasoning behind this change**) fields to `state.drawingSequence` records and `openDrawingStageModal()` (with a **`Comparing against Stage N`** banner for Stage 2+). Updated top-nav **`My Trace`** → **`Drawing / Event Sequence`** with a `X change(s) logged` count, amber `.trace-drawing-change-box` showing **`From Stage N`**, and a **`＋ Record change…`** quick button when empty. Existing G1–G1.3 stages and `note` fields remain intact with zero migration.
- **Drawing Stage inspector, preview & double-click routing (`js/app.js`):** Updated `renderReferenceInspector()`, `openSavedArtifact()`, and `onNodeDoubleClick` so **Drawing Stage** nodes (`meta.drawingStageId`) display **`Drawing Stage · Stage N of M`**, recorded changes/reasoning, and **`Edit drawing stage`** instead of **`Image / Reference`** / **`Edit reference`**. Non-drawing **`Image / Reference`** nodes remain unchanged.
- Bumped cache-busters to `g2-drawing-changes` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/ui/trace-panel.js`). `css/graph.css` and `js/graph/graph-renderer.js` remain at `g1-3-drawing-node-colour` (unchanged). Exact 6 files changed: `index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. G2 is not yet deployed, browser-tested, or user-accepted; G3–G7 have not started.

## G1.3 — Drawing Stage Colour & My Trace Toolbar Cleanup (29 December 2026)

- **Distinct Drawing Stage card styling (`js/graph/graph-renderer.js`, `css/graph.css`):** Tagged `image-reference` artifact nodes carrying `meta.drawingStageId` with `.is-drawing-stage` and `data-drawing-stage="true"`, changed the header to **`Drawing Stage`** and action button to **`Open drawing ↗`**, set `--base-node-color` / `--node-color` to `#d97706`, and added a warm amber/ochre dark card palette (`#2b2117` / `#7c5829` / `#e09f3e` / `#fef3c7`) matching `.trace-workspace-badge.is-drawing` so drawing nodes are visually distinct from cool slate-teal **`Image / Reference`** nodes. All resize, drag, preview, edit, double-click, and export behaviours stay unchanged.
- **Removed `#addDrawingStageButton` from top-nav `My Trace` toolbar (`index.html`, `js/app.js`):** Removed the top-right **`＋ Add drawing stage`** button inside `.trace-actions` (next to **`Export project`**) and its unused event listener in `js/app.js`.
- Bumped cache-busters to `g1-3-drawing-node-colour` in `index.html` (`css/graph.css`, `js/app.js`) and `js/app.js` (`js/graph/graph-renderer.js`). `css/components.css` and `js/ui/trace-panel.js` remain at `g1-drawing-event-sequence` (unchanged). Exact 6 files changed: `index.html`, `css/graph.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. All D3.1/E1–G1.2 saved data formats remain untouched. G1.3 is not yet deployed, browser-tested, or user-accepted; G2–G7 have not started.

## G1.2 — Simplified Drawing Stage Modal & Workspace Node (29 December 2026)

- **Simplified `openDrawingStageModal()` (`js/app.js`):** Matched the **`Add Image / Reference`** modal layout with just 3 fields: **Node title**, **Origin**, and **Attribution or reference**. Automatically assigns workspace scope, reasoning stage (`consequence` default), and selected node link without cluttering the dialog. Preserves existing `scope`, `reasoningStage`, `linkedNodeId`, and `note` when editing.
- **Created/updated Workspace canvas node alongside `state.drawingSequence` (`js/app.js`):** Fixed the issue where adding a drawing stage never placed a node on the **Workspace** canvas. Saving now creates a linked visual source node (`meta.artifactKind: 'image-reference'`, `meta.drawingStageId`) on the canvas (and updates it on edit), calls `checkpoint(...)`, `renderWorkspace()`, `refreshTraceDashboard()`, and `flushProjectSave({withViewport:false})`.
- Bumped cache-buster to `g1-2-drawing-stage-node` in `index.html` (`js/app.js`). `css/components.css` and `js/ui/trace-panel.js` remain at `g1-drawing-event-sequence` (unchanged). Exact 4 files changed: `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. All D3.1/E1–G1.1 saved data formats remain untouched. G1.2 is not yet deployed, browser-tested, or user-accepted; G2–G7 have not started.

## G1.1 — Drawing Stage Command Line Button (29 December 2026)

- **Added **`＋ Drawing stage`** to the workspace command line (`index.html`, `js/app.js`):** Added `#drawingStageDockButton` inside `.thought-actions` directly beside `#imageReferenceDockButton` (**`＋ Image / Reference`**), wired directly to `openDrawingStageModal()` so drawing stages can be added from **Workspace** as well as top-nav **My Trace**.
- Bumped cache-buster to `g1-1-drawing-stage-dock` in `index.html` (`js/app.js`). `css/components.css` and `js/ui/trace-panel.js` remain at `g1-drawing-event-sequence` (unchanged). Exact 4 files changed: `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. All D3.1/E1–G1 saved data formats remain untouched. G1.1 is not yet deployed, browser-tested, or user-accepted; G2–G7 have not started.

## G1 — Drawing / Event Sequence (29 December 2026)

- **Added Drawing / Event Sequence in top-nav `My Trace` (`index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`):** Added `#addDrawingStageButton` (**`＋ Add drawing stage`**) in `.trace-actions` and a full-width **`Drawing / Event Sequence`** card in `renderTraceDashboard(state)` with stage badges (`Stage 1`, `Stage 2`, …), compressed PNG/JPEG/WebP thumbnails (`900px` / JPEG `.72`→`.48` / `760KB` per-image / `3.2MB` project storage guard), **Workspace scope**, **Reasoning stage** (existing ontology labels only — no new `Event` node type), optional **Linked reasoning node**, optional **Short note**, and optional **Source reference**.
- **Non-destructive storage & lifecycle (`js/app.js`, `js/ui/trace-panel.js`):** Stored stages on `state.drawingSequence` (defaults to `[]` for existing projects with zero migration). Wired add/edit/reorder (`←` / `→`)/delete with `flushProjectSave({withViewport:false})`, history log events, a **`Drawings`** tile inside **`Saved workspaces`**, and `N drawing(s)` metadata in `projectWorkspaceSummary()` on homepage **`Your traces`** and `My Trace` library cards.
- Bumped cache-busters to `g1-drawing-event-sequence` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/ui/trace-panel.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/*`, `js/graph/*`, `js/ui/workspace.js`, `js/ui/panels.js`, `data/*`, and all D3.1/E1–F6.3 saved data formats remain untouched. G1 is not yet deployed, browser-tested, or user-accepted; G2–G7 have not started.

## F6.3 — Workspace Selector & Lock Button Fix (29 December 2026)

- **Restored `Workspace` lock button click listener (`js/app.js`):** Restored the 3 lines accidentally dropped in F6.2 between `#projectWorkspaceSelect`'s `change` handler and `#projectWorkspaceLockButton`'s `click` handler (`renderWorkspace();`, `});`, `els.projectWorkspaceLockButton?.addEventListener('click',()=>{`). Fixes the regression where switching **Workspace** automatically locked the selector and clicking the padlock button could not unlock it.
- Bumped cache-buster to `f6-3-workspace-lock-fix` in `index.html` (`js/app.js`). Exact 4 files changed: `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/ui/workspace.js`, `css/*`, `js/core/*`, `js/ui/panels.js`, `js/ui/trace-panel.js`, `js/graph/*`, `data/*`, and all D3.1/E1–F6.2 saved data formats remain untouched. F6.3 is not yet browser-tested or user-accepted; G-series has not started.

## F6.2 — Hotspot Addition, Brief Edit & Arrange Persistence Fixes (29 December 2026)

- **Fixed hotspot addition & offset bugs (`js/app.js`):** Replaced `TreeWalker`-only offset calculation in `textOffsetWithin()` with `Range.toString().length` (retaining `TreeWalker` fallback) so selections touching Element containers calculate exact offsets. Updated `manualPhrase()` to compute chunk-relative `baseOffset` accurately against `visible.brief`, attach modal-level `mouseup` listeners (`editHotspot` and `openSitePhraseSelection` as well), check duplicates via `hotspotWorkspaceScope()`, explicitly stamp `projectWorkspace` and `siteBriefSource` so Building Design Long Brief selections stay in Building Design, and reset `hotspotViewMode` from `'suggested'` to `'all'` after adding a manual hotspot. Updated `editHotspot()` duplicate checks to use `hotspotWorkspaceScope()`.
- **Fixed brief-edit re-anchoring & workspace assignment (`js/app.js`):** Added `findNearestBriefOffset()` and `computeEditedBriefSpan()`. Updated `saveSharedQuickBrief()`, `saveSharedLongBrief()`, and `editBriefChunk()` so existing non-archived hotspots re-anchor to their nearest matching occurrence, auto-detected additions are limited to non-overlapping matches inside the edited span, and new hotspots stay in the active workspace instead of being reclassified. Routed all Quick Brief edits in `applyEditedBrief()` through `saveSharedQuickBrief()` and guarded it in `All workspaces`.
- **Disabled brief editing in `All workspaces` (`js/app.js`, `js/ui/workspace.js`):** Hidden/disabled `#editBriefButton` (`✎`) and closed `#briefEditorWrap` while in **All workspaces**; guarded `#editBriefButton.onclick`, `addBriefChunk()`, `editBriefChunk()`, and `applyEditedBrief()`; hid `#briefChunkTools` (and reset any open chunk adder) when `hotspotsDisabled` is true inside `renderBrief()`.
- **Persisted `Arrange` map mode across switches (`js/app.js`):** Preserved per-mode/per-scope `arranged` state in `setWorkspaceMapMode()` (resolving `saved` after finalizing `aggregateScopeFilter`), `applyAggregateScopeFilter()` (saving outgoing state before changing scope and restoring destination `arranged` state when saved), `setAggregateLayout()` (calling `rememberActiveMapView()` and `queueViewportSave()`), `projectWorkspaceSelect` / `applyBuildingSwitch()`, and `selectHotspot()`.
- Bumped cache-busters to `f6-2-hotspot-brief-arrange-fixes` in `index.html` (`js/app.js`) and `js/app.js` (`js/ui/workspace.js`). Exact 5 files changed: `index.html`, `js/app.js`, `js/ui/workspace.js`, `README.md`, `CHANGELOG.md`. `css/*`, `js/core/*`, `js/ui/panels.js`, `js/ui/trace-panel.js`, `js/graph/*`, `data/*`, and all D3.1/E1–F6.1 saved data formats remain untouched. F6.2 is not yet browser-tested or user-accepted; G-series has not started.

## F6.1 — Complete Hotspot Filter Dropdown (29 December 2026)

- **Show all highlighted hotspots including `· 0` (`js/app.js`):** Updated `updateAggregateControls()` so `#aggregateHotspotFilter` includes every non-archived highlighted hotspot with non-empty text for the active view (including hotspots with `0` nodes yet), ordered by brief position `(start)`. Scoped `filterPool` through `matchesAggregateScopeFilter()` for accurate counts in both **Aggregate map** and **Field map**, while defensively keeping any hotspot present in `hotspotCounts`.
- **Scoped dropdown grouping (`js/app.js`):** In **Aggregate map** → **Combined**, grouped options under `<optgroup label="Site Analysis">` and `<optgroup label="Building Design">` when both scopes have hotspots; kept flat lists for **Site Only** (Site hotspots only), **Selected Building** (Building hotspots only), and **Field map** (active workspace hotspots).
- **Empty-filter messaging & safe auto-fit (`js/app.js`):** Updated `renderWorkspace()` to display contextual `#canvasEmpty` copy when `isMultiHotspotMode() && !hasNodes` (distinguishing a `0`-node hotspot filter from general filter/scope emptiness, and restoring D3.1's default `Choose a phrase to begin.` copy in **Focus map** or when nodes exist). Guarded `refitAggregate()` against calling `fitGraph()` while `#graphViewport` is hidden.
- Bumped cache-buster to `f6-1-all-hotspots-dropdown` in `index.html` (`js/app.js`). Exact 4 files changed: `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/*`, `js/core/*`, `js/ui/*`, `js/graph/*`, `data/*`, and all D3.1/E1–F6 saved data formats remain untouched. F6.1 is not yet browser-tested or user-accepted; G-series has not started.

## F6 — Saving Relationships and filter bar cleanup (29 December 2026)

- **Removed `All sections` dropdown (`index.html`, `js/app.js`):** Removed `#aggregateChunkFilter` from `#aggregateControls` and cleaned up `aggregateChunkFilter` state, `cacheEls()` binding, `onchange` handler, `captureUndoUI()` / `restoreUndoUI()`, `resetAggregateFilters()`, `updateAggregateControls()`, and `aggregateTrace()`.
- **Synchronous cross-map persistence & load normalisation (`js/app.js`):** Added `countCrossMapEdges(project)` and non-destructive `normalizeCrossMapEdgesOnLoad(project)` (called in `?resume=1` and `openSavedProject()`, saving only when a cross-map edge is missing `meta.crossMap` or `meta.crossMapDirection`). Added `flushProjectSave({withViewport:false})` to `connectNodes()` (for cross-map links), `updateCrossMapRelationNote()`, and `disconnectEdge()` (for cross-map links, logging `Cross-map relationship removed`).
- **Cross-map relationship summary & recovery (`js/ui/trace-panel.js`, `css/components.css`, `js/app.js`):** Added a **Cross-map** tile inside **Saved workspaces** and a **Saved cross-map relationships** card in **My Trace** showing scope badges, optional status badge, node pair, relationship note, and preserved source snippet. Added `⇄ N cross-map` to `projectWorkspaceSummary()`. Updated `handleProjectImport()` to display cross-map counts and refresh `renderSavedTraceLibrary()` when **My Trace** is open with no active project. Updated `combineProjectCopies()` to prefix `preservedSource` IDs (`siteNodeId`, `buildingNodeId`, `interpretationNodeId`).
- Bumped cache-busters to `f6-saving-relationships` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/ui/trace-panel.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, `css/graph.css`, `js/graph/graph-renderer.js`, `js/ui/panels.js`, `js/ui/workspace.js`, `js/graph/map-export.js`, `data/*`, and all D3.1/E1–F5 saved data formats remain untouched. F6 is not yet browser-tested or user-accepted; G-series has not started.

## F5 — Existing Map Controls across Site, Building, and Combined views (29 December 2026)

- **Locked hotspot selection in `All workspaces` (`js/ui/workspace.js`, `css/components.css`, `js/app.js`):** Added `isAllWorkspacesView()`, passed `hotspotsDisabled` to `renderBrief(...)`, disabled click/hover highlight feedback and set `cursor: default` on `#briefDocument` via `.tw-all-workspaces-view`, replaced `#hotspotList` with a guidance notice (`#hotspotCount` displays `—`), disabled `#addPhraseButton`, guarded `selectHotspot()` and `manualPhrase()`, cleared `selectedHotspotId` in `workspaceBriefState()`, and hid `#siteProjectDetails`, `#siteInformationDetails`, `#siteSourcePanel`, and Site brief upload hints while in **All workspaces**.
- **Scoped Hotspot & Section filter dropdowns + auto-fit (`js/app.js`):** Scoped `hotspotCounts` and `chunkCounts` in `updateAggregateControls()` to `nodesForActiveAggregateScope(state)` when in **Aggregate map** so **Site Only**, **Selected Building**, and **Combined** list only relevant hotspots and sections. Added auto-fit (`refitAggregate()`) on secondary filter changes (`aggregateHotspotFilter`, `aggregateChunkFilter`, `aggregateTypeFilter`, `aggregateStatusFilter`) and on `togglePathFocus()` in **Field map** / **Aggregate map**.
- **Multi-band `Original` / `Arrange` / drag / `Reflow` stability (`js/app.js`):** Added `isMultiBandAggregate()` and `aggregateArrangeStoreKey()`. Stored multi-band **Original** drag coordinates in `meta.aggregateBandOriginalPositions[scopeFilter]` (forwarding deltas into the matching **Arrange** key without mutating single-scope `n.x`/`n.y`) and multi-band **Arrange** coordinates in `meta.aggregateArrangedPositions['<frameworkId>@<scopeFilter>']`. Updated `aggregateOriginalPositions()` and `frameworkAggregateLayout()` to place saved multi-band coordinates directly without double-shifting, and updated `reflowAggregateMap()` to clear both base and active multi-band **Arrange** keys.
- **Scoped `Aggregate map` viewport & filter persistence (`js/app.js`):** Keyed **Aggregate map** entries in `scopedMapViews` as `aggregate:<aggregateScopeFilter>`, persisted `aggregateScopeFilter` inside `uiViewport`, and validated/restored it inside `restoreSavedViewport()` before computing `scopedMapViewKey()` and `aggregateArrangeSession`.
- Bumped cache-busters to `f5-map-controls` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/ui/workspace.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/ui/workspace.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/core/storage.js`, `js/graph/map-export.js`, `js/ui/panels.js`, `data/*`, and all D3.1/E1–F4 saved data formats remain untouched. F5 is not yet browser-tested or user-accepted; F6 has not started.

## F4 — Map Filters (Site Only, Selected Building, Combined) and Workspace dropdown cleanup (29 December 2026)

- **Moved `All workspaces` into the `Workspace` dropdown (`index.html`, `css/components.css`, `js/app.js`):** Removed the separate top-bar `#allWorkspacesButton` and its `.tw-all-workspaces-btn` CSS rules to declutter the top ribbon. Added `<option value="all">All workspaces</option>` inside `#projectWorkspaceSelect` (disabled when a project has no nodes, never mutating `state.projectWorkspace`). Selecting **All workspaces** jumps directly to **Aggregate map** with all workspaces visible and hides `#buildingSelectorGroup` until returning to **Building Design**.
- **Explicit F4 map filter buttons (`index.html`, `css/components.css`, `js/app.js`):** Added `#aggregateViewFilterBar` inside `#aggregateControls` (visible only in **Aggregate map**) with three segmented pills: **`Site Only`** (teal active), **`Selected Building`** (violet active), and **`Combined`** (teal active). Added `activeAggregateViewMode()` and unified `applyAggregateScopeFilter()` to sync active pills, **Arrange** sessions, auto-fit, and legend chips.
- **Contextual scope dropdown cleanup (`js/app.js`, `css/components.css`):** Narrowed `#aggregateScopeFilter` to show only the options relevant to the active F4 view — hidden in **Site Only**, showing individual buildings (plus **All buildings** / **Unassigned** when applicable) in **Selected Building**, and showing **All workspaces (Site + all)** plus `Site + <Building name>` pairs in **Combined**. Updated **Aggregate map** canvas titles (`Site Analysis — Site Only`, `<Building> — Selected Building`, `Site + <Building> — Combined map`, `Project — Combined map`), `#aggregateControlsLabel`, and `#aggregateToneLegend` chips to match only the visible scopes.
- Bumped cache-busters to `f4-map-filters` in `index.html` (`css/components.css`, `js/app.js`). Exact 5 files changed: `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/core/storage.js`, `js/graph/map-export.js`, `js/ui/panels.js`, `data/*`, and all D3.1/E1–F3.1 saved data formats remain untouched. F4 is not yet browser-tested or user-accepted; F5–F6 have not started.

## F3.1 — Auto-open Guidance on cross-map pills and All workspaces button (29 December 2026)

- **Auto-open Guidance panel on cross-map pills & midpoint labels (`js/app.js`, `js/graph/graph-renderer.js`):** Added `ensureInspectorOpen()` in `js/app.js` and invoked it inside `onNodeCrossMapClick` and `selectEdge(id, { forceOpen = false })`. Clicking any on-card cross-map pill (`⇄ N site link(s)` / `⇄ N building link(s)`) in **Focus map**, **Field map**, or **Aggregate map** now automatically re-opens **Guidance** when collapsed and scrolls to `.cross-map-section`. Clicking a wire midpoint pill (`.wire-cross-map-label`) passes `{ forceOpen: true }` so it always re-opens **Guidance** and scrolls to **Preserved Site Provenance** (or `.inspector-head`) instead of toggling the wire off.
- **Removed `Select workspace` and added **`All workspaces`** button (`index.html`, `css/components.css`, `js/app.js`):** Removed `<option value="">Select workspace</option>` from `#projectWorkspaceSelect` and cleared the default `#projectWorkspaceNote` text; updated `effectiveProjectWorkspace()` and the `change` handler to default non-destructively to `'building'` for open projects without `'site'`. Added `#allWorkspacesButton` beside the workspace lock, wired `showAllWorkspacesAggregate()`, extended `setWorkspaceMapMode(mode, { forceScope })`, synced active state in `updateMapModeControls()`, widened `#aggregateScopeFilter` to `220px`/`240px`, and updated `resetAggregateFilters()` to refresh **Arrange** sessions and auto-fit cleanly.
- Bumped cache-busters to `f3-1-pill-guidance-all-workspaces` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/graph/graph-renderer.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/core/storage.js`, `js/graph/map-export.js`, `js/ui/panels.js`, `data/*`, and all D3.1/E1–F3 saved data formats remain untouched. F3/F3.1 is not yet user-accepted; F4–F6 have not started.

## F3 — Combined Project Map (29 December 2026)

- **Scope-banded swimlanes & backdrop zones (`js/app.js`, `js/graph/graph-renderer.js`, `css/graph.css`):** Added `scopeBandKey`, `scopeBandOrder`, `matchesAggregateScopeFilter`, `nodesForActiveAggregateScope`, and `buildScopeZoneMeta` in `js/app.js`. Updated `aggregateOriginalPositions` and `frameworkAggregateLayout` (extracting `layoutSingleScopeGroup`) so **Aggregate map** stacks **Site Analysis**, each **Building**, and any **Unassigned** band cleanly in both **Original** and **Arrange** without cross-map edges pulling nodes across bands. Rendered `.graph-scope-zones` / `.graph-scope-zone` backdrop cards (aqua-teal for Site, violet-indigo for Buildings, slate for Unassigned) with node counts, optional Site name, and `⇄ N cross-map` badges that resize live on drag and expand `fitGraph()` bounds. **Focus map** and **Field map** remain unchanged.
- **Combined `Site + <Building>` view (`js/app.js`, `css/components.css`):** Entering **Aggregate map** from an active Building in a multi-building project now defaults to **`Site + <Building name> — Combined map`** (`combined:<buildingId>`), auto-fits cleanly, and exposes **`All workspaces (Site + all buildings)`** and per-building **`Site + <Building name>`** pairs inside `#aggregateScopeFilter`. Added cross-map edge counts to `#branchCount` and a teal wire swatch chip (`.tw-tone-chip.is-cross-map` / `.tw-tone-wire-swatch`) inside `#aggregateToneLegend`.
- **On-canvas wire layering & midpoint note pills (`js/graph/graph-renderer.js`, `css/graph.css`):** Sorted a non-mutated copy of `edges` so intra-map wires render first, cross-map wires above them, and the selected wire last. Added `curveMidpoint` and clickable SVG `.wire-cross-map-label` midpoint pills (`⇄ <truncated note up to 28 chars>`) on cross-map wires with a `relationNote`, keeping pills synced on drag/resize and wired for hover, click-to-inspect, and Shift-click disconnect.
- Bumped cache-busters to `f3-combined-project-map` in `index.html` (`css/components.css`, `css/graph.css`, `js/app.js`) and `js/app.js` (`js/graph/graph-renderer.js`). Exact 7 files changed: `index.html`, `css/graph.css`, `css/components.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, `js/graph/map-export.js`, `js/ui/panels.js`, `data/*`, and all D3.1/E1–F2.1 saved data formats remain untouched. F3 is not yet browser-tested or user-accepted; F4–F6 have not started.

## F2.1 — Cross-map dropdown grouping, clear direction wording and linking fixes (29 December 2026)

- **Framework-aware role grouping & sorting (`js/app.js`, `js/ui/panels.js`):** Added `shortNodeSnippet`, `nodeFrameworkRoleInfo`, `sortNodesByFrameworkRole`, and `groupedRoleOptionsHtml` in `js/app.js`. Grouped **BOTTOM NODE (SITE ANALYSIS)** in `openSiteLinkModal` into role `<optgroup>` headers ordered by the active framework (**TRACEWORK Grammar**, **Freeform**, and all 6 literature frameworks: **Requirements Elicitation**, **Five Whys**, **Laddering (Means–End)**, **Design Framing**, **Reflective Practice**, **Design Semantics**). Sorted every scope `<optgroup>` in `openNodeQuickLink` (`↗ Connect to…`) in the same active framework category order. Updated `openEditRelationNoteModal`, `renderConnectionInspector`, and `crossMapSectionMarkup` (`js/ui/panels.js`) to display active framework role labels.
- **Top / Bottom direction clarity & cross-map hint (`js/app.js`, `css/components.css`):** Replaced `1 · THIS NODE (START)` / `2 · CHOOSE THE OTHER NODE` / `This node → other node` with **`TOP NODE`**, **`BOTTOM NODE`**, live middle arrow banners (`#siteLinkArrow`, `#quickLinkArrow`), and dynamic direction options showing short quoted node snippets. Fixed `openNodeQuickLink` auto-direction so switching from a Site target back to a Building target resets cleanly to `'out'` when the user has not manually chosen a direction. Added `#quickLinkCrossHint` explaining that selecting a **`(cross-map)`** node reveals the preserved Site provenance preview and optional **Relationship note** field. Added `.link-direction-symbol.is-cross` and `.link-cross-hint` styles in `css/components.css`.
- **Linking selection & `editNode` TDZ bug fixes (`js/app.js`):** Updated `connectNodes` to keep the currently visible endpoint selected when linking across workspaces from **Focus map** or **Field map**, ensuring **Guidance → Cross-map site links** immediately renders the new link and **Edit note**. Moved `const tip = ...` above `const buildingSelectRow = ...` inside `editNode` to prevent a `ReferenceError` when opening **Edit** on a Building Design node in a project with buildings.
- Bumped cache-busters to `f2-1-link-clarity-grouping` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/ui/panels.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/ui/panels.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, `js/graph/graph-renderer.js`, `css/graph.css`, and all D3.1/E1–F2 saved data formats remain untouched. F2/F2.1 is not yet user-accepted; F3–F6 have not started.

## F2 — Source Preservation (29 December 2026)

- **Preserved site provenance snapshots (`js/app.js`):** Added `provenanceDisplayName`, `resolveSiteNodeProvenance`, `preservedCrossMapData`, and `siteProvenancePreviewHtml`. Updated `connectNodes` to perform a cycle-safe upstream BFS walk along Site Analysis edges and stamp `edge.meta.preservedSource` (`capturedAt`, `sourceText`, `sourceOrigin`, `sourceReference`, `recordTitle`, `attribution`, `interpretationText`, `interpretationNodeId`, `siteNodeLabel`, `buildingNodeLabel`, `siteScope`, `buildingScope`, `direction`, `siteName`, `siteLocation`) on every new cross-map edge. Pre-F2 cross-map edges without a snapshot automatically fall back to live provenance with zero migration.
- **Link modal provenance preview & quick-link note (`js/app.js`):** Added `siteProvenancePreviewHtml` to `#siteLinkTargetPreview` in `openSiteLinkModal` and `#linkTargetPreview` in `openNodeQuickLink` (for cross-map pairs), and added an optional `#quickLinkRelationNote` field in `openNodeQuickLink` visible only when linking across workspaces.
- **Relationship note editing & Guidance provenance (`js/app.js`, `js/ui/panels.js`):** Added `updateCrossMapRelationNote` and `openEditRelationNoteModal` wired as `onEditCrossMapNote`. Updated `crossMapSectionMarkup` and `crossMapKey` in `js/ui/panels.js` to show **Original source**, origin badge, **Ref**, **Site interpretation**, drift notice (`Original when linked: “…”`), and **Edit note** beside **View in Site** / **View in `<Building name>`** and **Unlink**. Enriched `_crossMapSummary` canvas pill tooltips with preserved source snippet and relationship note.
- **Wire inspector provenance (`js/app.js`, `css/components.css`):** Added **Preserved Site Provenance** section inside `renderConnectionInspector` for cross-map wires with source details, drift notice, inline **Relationship note** editor + **Save note** button, and **View in Site** / **View in `<Building name>`** jump buttons. Added matching CSS styles in `css/components.css`.
- Bumped cache-busters to `f2-source-preservation` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/ui/panels.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/ui/panels.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, `js/graph/graph-renderer.js`, `css/graph.css`, and all D3.1/E1–F1 saved data formats remain untouched. F3–F6 have not started.

## F1 — Cross-Map Relationships (29 December 2026)

- **Cross-map helper & scope metadata (`js/app.js`):** Added `nodeScopeLabel`, `crossMapEdgeInfo`, `crossMapLinksForNode`, `jumpToLinkedNode`, and `openSiteLinkModal`. Updated `connectNodes(source, target, result, extraMeta)` to detect cross-map edges, stamp `meta.crossMap = true`, `meta.crossMapDirection` (`'site-to-building'`/`'building-to-site'`), and optional `meta.relationNote`, and log/toast cross-map creation explicitly.
- **Building ↔ Site linking entry points:** Added **Cross-map site links** / **Linked building reasoning** section in `js/ui/panels.js` (with **＋ Link to site node**, **View in Site** / **View in `<Building name>`**, and **Unlink**), upgraded `openNodeQuickLink` (`↗ Connect to…`) with scope-grouped `<optgroup>`s, scope pills, and smart Site → Building direction defaulting, and added **⇄ Link to site node…** to the Building node right-click context menu.
- **On-canvas pills & wire distinction (`js/graph/graph-renderer.js`, `css/graph.css`):** Rendered compact clickable `.node-cross-map-pill` badges (`⇄ N site link(s)` / `⇄ N building link(s)`) on linked nodes and tagged cross-map wires with `.wire-cross-map` styled in teal (`#0f766e` idle, `#0d9488` hover) while preserving **Hide wire signals**, **Provisional**, **Rejected**, and **Selected** wire states.
- **Wire inspector (`js/app.js`, `css/components.css`):** Updated `renderConnectionInspector` to display `Cross-Map Connection · <Status>`, endpoint scope labels, and recorded `relationNote`. Added matching styling for cross-map inspector cards, scope pills, and modal cues.
- Bumped cache-busters to `f1-cross-map-relationships` in `index.html` (`css/components.css`, `css/graph.css`, `js/app.js`) and `js/app.js` (`js/graph/graph-renderer.js`, `js/ui/panels.js`). Exact 8 files changed: `index.html`, `css/graph.css`, `css/components.css`, `js/graph/graph-renderer.js`, `js/ui/panels.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E7.1 saved data formats remain untouched. F2–F6 have not started.

## E7.1 — Site panel cleanup, darker active hotspot, topbar save cleanup and tidy test projects (29 December 2026)

- **Site information panel cleanup:** Removed the `#siteInterpretations` textarea and its DOM bindings from `index.html` and `js/app.js` (keeping `SITE_FIELD_LABELS.interpretations` and stored `siteInformation.interpretations` data intact for backward compatibility). Updated the summary label to `Site details · Observations · Constraints · Sources`, made **Source references** full-width (`grid-column: 1 / -1` via `.tw-site-field-full`), and updated `js/ui/trace-panel.js` to count `X/3 site fields` while still showing **Site Analysis** if legacy `interpretations` text exists.
- **Darker selected hotspot contrast:** Added higher-specificity `#workspaceView #briefDocument.brief-document::highlight(tracework-brief-active)` and `#workspaceView.tw-site-view` rules in `css/components.css` (beating the earlier line 734 `#briefDocument.brief-document` rule) plus darker active chip styles in **Interpretive hotspots** and **Site information sources**.
- **Removed redundant topbar Save button:** Removed `#saveProjectNowButton` from `index.html`, its `.compact-save-button` style from `css/components.css`, and its JS bindings from `js/app.js`. All automatic `flushProjectSave()` calls and the **Saved locally** indicator remain untouched.
- **Tidied Show test projects strip:** Kept only **Site + Building · Short Test** (`#createSharedQuickBriefTestButton`) and **Site + Building · Long Test** (`#createSiteBuildingLongTestButton`) inside `#exampleActions`. All D3.1 JSON files in `data/` and all browser-saved projects remain untouched.
- **My Trace saved library metadata:** Added `projectWorkspaceSummary(p)` to cards rendered by `renderSavedTraceLibrary()` in `js/app.js` so **My Trace** (with no project open) matches homepage **Your traces**.
- Bumped cache-busters to `e7-1-site-hotspot-cleanup` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/ui/trace-panel.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/app.js`, `js/ui/trace-panel.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E7 saved data formats remain untouched. F1–F6 have not started.

## E7 — Workspace Saving (29 December 2026)

- **Per-workspace and per-building viewport memory:** Added `scopedMapViews` keyed by `scopedMapViewKey(state, mode)` (`focus:site`, `focus:building:<id>`, `workspace:site`, `workspace:building`, `aggregate`) and persisted `scopedViews` + `lastActiveBuildingId` inside `uiViewport` while keeping legacy `workspaceViews` intact for backward compatibility. Guarded `restoreSavedViewport()` so a restored Focus hotspot must match the active workspace scope.
- **Remembered active hotspot per scope:** Added `preferredHotspotForScope()` (with E6.4 offset fallback `chunkId` resolution) and wired it into `projectWorkspaceSelect`, `applyBuildingSwitch()`, and `setWorkspaceMapMode('focus')`, calling `rememberActiveMapView()` before every switch and restoring only the destination scope's saved Focus view (or resetting zoom/position cleanly for unvisited scopes).
- **Synchronous flush & explicit Save button:** Added `flushProjectSave({ withViewport, silentStatus })` wired to the new topbar **Save** button (`#saveProjectNowButton`), **Export project**, **Go home**, **Open About**, **Start new**, switching saved projects (`openSavedProject`), `pagehide`, and `visibilitychange`. The Save button is visible only while a project is open and reports a summary of saved workspaces and total node count.
- **My Trace workspace summary & project shelf metadata:** Enhanced `renderTraceDashboard()` in `js/ui/trace-panel.js` with a **Saved workspaces** card (Site Analysis name/location/node count/filled site fields, per-building node counts, and unassigned Building Design nodes, even when `nodes.length === 0`). Added `projectWorkspaceSummary(p)` in `renderProjectShelf()` to show a subtle workspace metadata line on project cards.
- **Shared Long Brief hotspot repair fix:** Updated `enterApp()` so shared Long Brief documents (`briefMode === 'document'` without a separate `siteBrief`) repair Site hotspot offsets against `brief` and `briefChunks`.
- Bumped cache-busters to `e7-workspace-saving` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/ui/trace-panel.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/app.js`, `js/ui/trace-panel.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E6.4 saved data formats remain untouched. F1–F6 have not started.

## E6.4 — Long Brief Seed Fix, Defensive Node-Type Guards & Aggregate → Focus Section Sync (28 December 2026)

- **Fixed `seedBuilding` argument shift in Long Brief Test:** Removed the unused `conText` parameter from `seedBuilding` inside `createSeparateWorkspaceLongTestProject()` (`js/app.js`), fixing the 6-vs-7 argument mismatch that placed body text into `node.type` and left `node.label` empty on all four buildings' third seeded nodes. Bumped the generated test project to **TRACEWORK — Site + Building Long Brief Test (E6.4)** (`tracework-test-site-building-long-e6-4`) with `e64-` node/edge IDs, leaving E6.3 and all earlier/personal projects untouched.
- **Defensive node-type guards:** Added valid-type checks in `createNode()` (`js/core/trace-model.js`), `mkNode` helpers (`js/app.js`), and `nodeMarkup()` (`js/graph/graph-renderer.js`) so unknown `type` values can never render inside `.node-type` and any malformed saved nodes safely render as `Note` with their original text preserved in `.node-label`.
- **Fixed Test 9 (Aggregate → Building C / D → Focus + Long Brief section sync):** Spread `Building A`–`Building D` hotspots across distinct document chunks in the E6.4 Long Brief test, added offset-fallback `chunkId` resolution in `firstHotspotForScope()`, auto-scrolled `.brief-file-card.active` into view when `activeBriefChunkId` changes (`js/ui/workspace.js`), and reset/framed the Focus viewport when switching straight out of **Field map** or **Aggregate map** via **Building** or **Workspace**.
- Bumped cache-busters in `index.html` (`js/app.js`) and `js/app.js` (`trace-model.js`, `graph-renderer.js`, `workspace.js`) to `e6-4-long-seed-type-guard`. Exact 7 files changed: `index.html`, `js/app.js`, `js/core/trace-model.js`, `js/graph/graph-renderer.js`, `js/ui/workspace.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E6.3 saved data formats remain untouched. E7 (Workspace Saving) and F1–F6 have not started.

## E6.3 — Field/Focus Auto-Switch, Dynamic Multi-Building Tones, Left-Aligned Ribbon Tools & 4-Building Long Brief Test (28 December 2026)

- **Auto-reset Building dropdown on Field/Aggregate maps:** Entering **Field map** or **Aggregate map** in **Building Design** automatically resets `#projectBuildingSelect` to **Select building** while remembering `lastActiveBuildingId` in session so returning to **Focus map** restores the right building cleanly (when no unassigned nodes exist).
- **Immediate Focus map + first-hotspot switch:** Selecting a building (or adding one via **＋ Building**) switches straight to **Focus map** at that building's first hotspot with nodes (falling back to the first scoped hotspot) and syncs `activeBriefChunkId` for Long Brief documents. Switching **Workspace** between **Site Analysis** and **Building Design** applies the exact same Focus map + first-hotspot + Long Brief section sync. Fixed `selectedWorkspaceHotspots(state)` to use `hotspotWorkspaceScope(state, h)` and exclude archived hotspots, and guarded `selectHotspot(id)` when clicked from Building Design **Field map** so it resolves the matching building instead of creating an unassigned duplicate.
- **Dynamic multi-building tonal hierarchy:** Added `buildingToneSpec(idx, total)` in `js/app.js`, injected dynamic inline CSS variables (`--scope-mix`, `--scope-bg-pct`, `--scope-border-pct`, `--scope-accent-w`, `--scope-grey`) in `js/graph/graph-renderer.js` without setting inline `--node-color`, replaced static `building-0..3` rules in `css/graph.css` with `[data-scope-tone="building"]`, and updated `#aggregateToneLegend` to render a synced tonal swatch for every building (keeping 2-building `100% / 58%` contrast and evenly distributing 3+ buildings down to `36%`).
- **Left-aligned primary ribbon buttons:** Moved **Reasoning Tools** and **Architectural Propositions** out of `.canvas-primary-actions` into `.canvas-left-tools` inside `.canvas-title-cluster` right after `#canvasTitle` (capped at `28ch` with ellipsis) and `#branchCount`, leaving only the map-mode toggle on the right end, with clean wrapping under `900px` and `760px`.
- **Pre-populated 4-building Long Brief test:** Updated **Try Site + Building · Long Test** to open `tracework-test-site-building-long-e6-3` (**TRACEWORK — Site + Building Long Brief Test (E6.3)**) in **TRACEWORK Grammar** with `Building A`–`Building D` and connected Site + Building nodes dynamically matched to detected hotspots across the 4 sections (leaving `tracework-test-site-building-long-e1-3` and all personal/earlier test projects untouched).
- Bumped cache-busters in `index.html` (`css/components.css`, `css/graph.css`, `css/responsive.css`, `js/app.js`) and `js/app.js` (`graph-renderer.js`) to `e6-3-field-switch-ribbon-tones`. Exact 8 files changed: `index.html`, `css/components.css`, `css/responsive.css`, `css/graph.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E6.2 saved data formats remain untouched. E7 (Workspace Saving) and F1–F6 have not started.

## E6.2 — Ribbon Stability, Command-Line Alignment, Tonal Hierarchy Fix & Pre-Populated TRACEWORK Grammar Test (28 December 2026)

- **Aligned command line across all frameworks:** Replaced conflicting height/row `!important` overrides in `css/responsive.css` with a clean auto-height grid for both **Freeform** (Attribution drawer + action buttons aligned on Row 2) and **TRACEWORK Grammar / literature frameworks** (`TRACEWORK reads this as` + buttons aligned on Row 2, Attribution drawer full-width on Row 3, hidden empty match/reason slots when idle, clean stacking under `760px` container width).
- **Slimmer, non-shifting ribbon across full-screen, half-screen, and narrow laptops:** Moved `#aggregateControls` below `.toolbar-actions` in `index.html` so switching **Focus map** ↔ **Field map** ↔ **Aggregate map** never shifts `.toolbar-actions` vertically. Grouped `.canvas-title-cluster` (ellipsising title + path badge) and `.canvas-primary-actions` (**Reasoning Tools**, **Architectural Propositions**, map-mode toggle) in a stable row, slimmed toolbar buttons/controls to `26px`, and tightened Field/Aggregate titles in `js/app.js`.
- **Fixed tonal scope hierarchy across every framework:** Removed inline `--node-color:${roleColor};` from `nodeMarkup()` in `js/graph/graph-renderer.js` (which had overridden every `data-scope-tone` rule in `css/graph.css`), added `canonicalFallbackColor(type)` hex fallbacks, sharpened the tonal steps (**Site darkest** → **Building 1 mid** → **Building 2 light** → **Building 3+ lighter** + grey steps when node types are hidden), and synced `#aggregateToneLegend` mixes in `js/app.js` (using `#8d93a0` for Freeform and `#7456e8` for structured frameworks).
- **Removed duplicate right-panel Image/Reference button:** Removed `#imageReferenceInspectorButton` from `index.html` and its listener from `js/app.js`; `#imageReferenceDockButton` inside the command line remains intact.
- **Pre-populated TRACEWORK Grammar test project:** Updated **Try Shared Quick Brief · Site + Building** to open a new non-destructive test project (`tracework-shared-quick-brief-e6-2`, named **TRACEWORK — Shared Quick Brief Test (E6.2)**) in **TRACEWORK Grammar** with `Building A`, `Building B`, 16 connected reasoning nodes, and 10 edges across Site Analysis, Building A, and Building B (leaving `tracework-shared-quick-brief-e4-5` and all user projects untouched).
- Bumped cache-busters in `index.html` (`css/components.css`, `css/graph.css`, `css/responsive.css`, `js/app.js`) and `js/app.js` (`graph-renderer.js`) to `e6-2-ribbon-tone-prefill`. Exact 8 files changed: `index.html`, `css/graph.css`, `css/components.css`, `css/responsive.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E6.1 saved data formats remain untouched. E7 (Workspace Saving) and F1–F6 have not started.

## E6.1 — Per-Node Building Selector, Tonal Scope Shading & 3 Map Modes (27 December 2026)

- Added a compact **per-node Building dropdown** (`.node-building-select`) inside the header row of Building Design nodes whenever a project has at least one building, plus a **Building** `<select id="editNodeBuilding">` row inside the **Edit node** modal, so nodes can be assigned to or moved between `Building A`, `Building B`, or `Unassigned` without prefixing labels. Site nodes display a crisp `Site` badge instead.
- Added **tonal scope shading** (`data-scope-tone` + `--base-node-color` / `color-mix`) so the active framework's exact node colours stay intact while stepping clearly from **Site (darkest)** → **1st building (mid)** → **2nd building (light)** → **3rd+ building (lighter)** across **Focus map**, **Field map**, and **Aggregate map**, with a compact tone legend inside the filter bar (`#aggregateToneLegend`).
- Added a **3rd map mode** — **Field map** (`#fieldMapModeButton`, internal key `'workspace'`) — between **Focus map** and **Aggregate map**:
  - **Focus map:** selected hotspot inside the active workspace or selected building.
  - **Field map:** all reasoning maps in the active workspace (all Site nodes when in **Site Analysis**, or all buildings + unassigned Building Design nodes together when in **Building Design**).
  - **Aggregate map:** all reasoning nodes across **Site Analysis** and **all Buildings** together.
- Added a scope filter dropdown (`#aggregateScopeFilter`) and dynamic section label (`#aggregateControlsLabel`) for **Field map** and **Aggregate map**, and updated `mapWorkspaceViews`, `aggregateOriginalPositions`, `frameworkAggregateLayout`, `aggregateTrace`, `openMapExport`, undo UI, and workspace/building switch handlers to preserve **Field map** and **Aggregate map** cleanly.
- Bumped cache-busters in `index.html` and `js/app.js` to `e6-1-field-map-tones`. Exact 7 files changed: `index.html`, `css/graph.css`, `css/components.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E6 saved data formats remain untouched. E7 (Workspace Saving) and F1–F6 have not started.

## E6 — Building Reasoning Map (27 December 2026)

- Scoped **Building Design** reasoning maps per active building via `meta.buildingId` using `activeBuildingIdForWorkspace`, `workspaceSelectionKey`, and updated `isNodeInSelectedWorkspace` in `js/app.js`; legacy/unassigned Building Design nodes (without `meta.buildingId`) stay visible under **Select building** without migration or overwriting.
- Tagged only newly created Building Design nodes with the active `buildingId` inside `updateState` and `createNode` (never tagging Site nodes or mutating existing records).
- Updated `selectHotspot`, `hotspotHandlers` (`resolveInput`), and `usePathway` to match `input` nodes within the active workspace/building and create building-scoped `branchId` values (`trace-<buildingId>-<hotspotId>`) so clicking the same hotspot in different buildings yields independent `Input` nodes.
- Added `applyBuildingSwitch` and updated the **Workspace** and **Building** switch handlers (plus add/remove building flows) to remember selected hotspots per key (`site`, `building`, `building:<id>`), clear transient selection/arrange/trace-check state, and fall back to **Focus map** when switching to an empty building or workspace.
- Scoped `aggregateOriginalPositions` and `frameworkAggregateLayout` (including `reasoningComponentOrder` and all four `refineFrameworkPositions` calls) strictly to the active workspace/building's nodes and edges.
- Bumped `js/app.js` cache-buster in `index.html` to `e6-building-maps`. Exact 4 files changed: `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E5 data formats remain untouched. E7 (Workspace Saving) and F1–F6 have not started.

## E5 — Building Selection (27 December 2026)

- Added `#buildingSelectorGroup` (**Building** dropdown, **＋ Building**, **✎** edit button) inside `.tw-project-workspace-row` in `index.html`, visible only when **Workspace** is **Building Design**, styled in `css/components.css` to match the slim E4.8 ribbon (`24px` height) and violet-purple (`#765ce8`) Building accent with clean narrow-screen wrapping.
- Added `projectBuildings`, `activeBuilding`, `renderProjectBuildingSelection`, `openAddBuildingModal`, and `openEditBuildingModal` in `js/app.js` to create, name, rename, remove, and select individual buildings per project (`buildings` array and `activeBuildingId`), with non-empty and case-insensitive uniqueness validation.
- Updated `renderWorkspace()` canvas titles to show `<Building name> — Building trace` (Focus map, no selected hotspot) and `<Building name> — Aggregate map` (Aggregate map) when a building is active; kept `Tracing “…”` unchanged when tracing a hotspot.
- Left all D3.1 controls, ontology, frameworks, Quick/Long/PDF workflows, E4.8/E4.9 shared brief views, legacy project records, and `js/core/storage.js` untouched; removing a building preserves existing hotspots and reasoning nodes.
- Bumped cache-busters in `index.html` to `e5-building-selection`. Exact 5 files changed: `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. E6 (separate per-building reasoning maps) has not started.

## E4.9 — Shared Long Brief filing system across workspaces (27 December 2026)

- Added `js/input/long-shared-view.js` to provide presentation-only shared Long Brief scoping, conservative Site/Building hotspot classification, and per-section `chunkMeta` (teal/purple scope, counts, and muted state) without migrating or overwriting saved D3.1 records.
- Unified **Site Analysis**, **Building Design**, and **Select workspace** to render the exact same D3.1 Long Brief filing system (`briefChunkNav`, `briefChunkFiles`, `briefChunkTools`) and kept the left panel titled **Your brief** instead of switching to an empty **Site brief** screen.
- Updated `js/ui/workspace.js` and `css/components.css` so filing cards show E4.8 aqua-teal (`#48c6b6`) and violet-purple (`#765ce8`) left-border accents and dots, while other-workspace/unselected sections appear softly muted yet remain clickable to read.
- Updated `js/app.js` so `selectBriefChunk`, `addBriefChunk`, `editBriefChunk`, and `applyEditedBrief` operate on the shared Long Brief across both workspaces (preserving existing hotspot IDs/workspaces and archiving unmatched wording), enabled **Move to Site Analysis / Building Design** in the Long Brief hotspot editor, and updated the Long Brief test button to open **TRACEWORK — Site + Building Long Brief Test** immediately with classified Site/Building hotspots.
- Bumped cache-busters in `index.html` and `js/app.js` to `e4-9-long-brief-filing`. Exact 7 files changed/added: `js/input/long-shared-view.js` *(new)*, `js/app.js`, `js/ui/workspace.js`, `css/components.css`, `index.html`, `README.md`, `CHANGELOG.md`. E5 has not started.

## E4.8 — Lighter Site teal contrast & slimmer Workspace ribbon (27 December 2026)

- Replaced the darker Site teal highlight with a lighter aqua-teal (`rgba(72,198,182,...)`) paired with crisp violet-purple (`rgba(118,92,232,...)`) and a subtle purple underline on Building highlights inside Site Analysis so overlapping Site and Building selections stay clearly readable in both workspaces.
- Also lightened the Site suggested/active highlight tints (`tracework-brief-suggested` and `tracework-brief-active`) to match the updated aqua-teal palette.
- Placed `02 · Reasoning field`, `? Tutorial`, and the `Workspace` selector + lock inside one compact top row (`tw-canvas-top-row`) with desktop right-padding to stay clear of the **Guidance** edge button, and wrapped cleanly below 700px.
- Slimmed `#projectWorkspaceSelect` and `#projectWorkspaceLockButton` to `24px` height, tightened `.tutorial-link`, `.tw-site-information summary`, and `.canvas-toolbar` vertical padding so the ribbon takes less canvas height.
- Updated `css/components.css` cache-buster in `index.html` to `v=e4-8-contrast-slim-ribbon`. Exact 4 files changed: `index.html`, `css/components.css`, `README.md`, `CHANGELOG.md`. No JavaScript, storage, data, or D3.1 functionality changed. E5 has not started.

## E4.7 — One Quick Brief across both workspaces (26 December 2026)

- Fixed the root mismatch shown in the E4.6 live screenshots: the earlier Quick Test used separate Site and Building source text because shared-brief rendering had been restricted to the newer demo. All Quick projects now display a single common project source in both workspaces, without rewriting their historical stored records.
- Both hotspot sets can be highlighted on the same words; the active set is stronger and the inactive set muted. No-workspace view retains a disabled, greyed-out copy of that same source.
- Site/Building hotspot lists, source-linked Input nodes, original Quick/Long project selection, pencil editing, framework controls, maps, saved projects and exports remain in place. Site-side Quick editing now updates the shared source non-destructively.
- The **Try Shared Quick Brief · Site + Building** homepage button opens the correct test project immediately (including an already-created copy), preventing accidental tests on the older mock; the older mock is not deleted or overwritten.
- Long Brief / PDF behaviour unchanged in this release. Full browser acceptance required before moving to E5.

## E4.6 — Shared Quick Brief display and dual hotspot colours (26 Dec 2026)
- One identical source in both workspaces and the greyed-out no-workspace state for the separate Shared Quick Brief Test.
- Both site (teal) and building (purple) hotspot highlights are visible in the brief, with the inactive set muted; editing and scoped hotspot/node behaviour are preserved.
- Corrected the hotspot editor to always use the shared source text for shared Quick Brief projects.
- No migration or rewriting of older D3.1 or earlier mock projects; existing website features remain.

## E4.5 — Shared fictional Quick Brief: identify site and building hotspots (26 Dec 2026)

- Added a separately generated **Shared Quick Brief Test** with one source brief, ten source-anchored hotspots and transparent site/building cue classification. Site and Building views show the same brief with different hotspot sets; the existing Site teal and Building visual styles remain.
- Original D3.1 source panel, editing, manual hotspot selection, node/reasoning functions and existing examples remain unchanged for their existing projects. Shared test users can correct a suggestion with **Move to Site Analysis / Building Design** in the hotspot editor before linking reasoning.
- Shared-test edits keep one source document and preserve hotspot/node IDs where wording remains. Legacy data remains unmigrated. Original Quick Test and Long Test remain available, with no automatic changes to browser-saved projects.
- README updated. E4 still requires live acceptance tests before E5.

## E4.4 — Restore original Quick Test brief + hotspots (26 Dec 2026)

- Corrected E4.3 test regression: the separate Site + Building **Quick Test** now has a fictional Site brief and five suggested hotspots, including existing test copies with an empty Site brief. No modifications to other projects or original D3.1 fixtures.
- Restored familiar left-hand brief and hotspot presentation as the primary Source panel; the optional site-information source cards were moved into the collapsible Site information area instead of displacing original controls.
- Original pencil opens/focuses the original brief editor. On reopen, site-brief hotspots and building hotspots are each repaired against their own source, rather than mixing offsets. Existing data and layout controls are preserved.
- README updated. E4 is still in testing; do not begin E5. The Long Brief mock project remains a separate subsequent test/fix.

## E4.3 — Restore the original project-level Quick / Long Brief behaviour (26 Dec 2026)

- Removed the duplicate Quick Brief / Long Brief selector introduced inside Site Analysis in E4.2. Brief type is selected only when creating the project on the homepage, consistent with original D3.1.
- Site and Building Design use the same project brief type but preserve independent content, hotspots and maps. Quick Brief stays compact; Long Brief retains document upload and existing chunk controls. Empty Site documents no longer show unusable chunk controls.
- Retained the optional E4 Site information sources section, every existing D3.1 function, test fixtures, 102 repository files, and all saved project data without any migration or destructive edits.
- Updated README. GitHub Pages live tests are required before closing E4. Do not advance to E5 until user confirms the original experience is restored in both Quick and Long Test projects.

## E4.2 — Restore brief and hotspot tools in both workspaces (26 Dec 2026)

- Corrected E4 behaviour that mistakenly hid the original D3.1 source and hotspot panel in Site Analysis. The original quick brief, long brief/document chunk navigation, automatic and manual hotspot selection, editing and source-linked node generation are now available in **both** workspaces.
- Site Analysis saves a separate site brief and document/chunks; it does not reuse, rewrite or delete the existing Building Design brief, hotspots or project records.
- Kept E4 Site information sources and site hotspots as an additional collapsible panel. Added site-document upload through the existing local document reader.
- Kept all 102 original repository files, frameworks, layouts, exports, examples and D3.1 functions intact; no migration or replacement of saved projects.
- README updated. Live GitHub Pages testing is required before closing E4 or moving to E5.

## E4 — Site Reasoning Map (2026-12-26)

- Connected manually entered E3 Site information to the existing TRACEWORK graph using source-linked site hotspots and original node/framework interactions.
- Introduced a separate Site Analysis source view and filtered reasoning map. Legacy unmarked D3.1 nodes are still Building Design, without migration or destructive overwriting.
- Recorded source wording snapshots and references on site input nodes; preserved site hotspots when editing Building Design brief text/chunks.
- Added muted teal site hotspot styling without altering D3.1 node colours, and retained all previously deployed controls.
- Updated README with E4 behaviour and tests. Automatic PDF cue classification remains scheduled for later E work.

## E3.2 — Compact Site Analysis panel and toolbar (26 December 2026)

- Moved the existing E2 Site name/location fields into the collapsible E3 Site information panel, retaining their element IDs and saved values. The panel holds all six fields and is collapsed on fresh page load.
- Reduced reasoning toolbar spacing without removing any tools, maps, node functionality, ontology, uploads or controls.
- Removed temporary public development-stage wording about later deployments from the workspace selection note.
- Preserved D3.1/E1/E2/E3 project data semantics, autosave, site fields, notes, mock and original test projects, Quick/Long briefs, PDF/chunks/hotspots, reasoning frameworks, maps and exports. No migrations or data resets.
- README updated with exact GitHub upload and manual acceptance test. No E4 node-linking changes were included in this release.

## E3 — Site Information (26 December 2026)

- After user-confirmed clean E2 testing, added four optional, multi-line Site Analysis fields: Site observations, Planning constraints, Source references, Interpretations.
- The new **Site information** section is collapsed by default and appears only in Site Analysis, keeping the laptop ribbon compact.
- Values save in the existing project record as `siteInformation`; switching workspaces and reopening restores them. Older D3.1 projects are not migrated or written on load.
- All existing D3.1/E1/E2 input modes, document/PDF upload, brief chunks, hotspots, node frameworks, maps, architectural propositions, exports, original examples, saved user projects and HTML/CSS/JS files are retained. E4 site reasoning maps, E5/E6 buildings and separate hotspots, PDF cue classification and hotspot colours are **not** part of E3.
- README includes instructions and E3 live test; deployment is not considered accepted until the user checks GitHub Pages.

## E2 — Site Project (25 December 2026)

- Following user-confirmed clean live tests of E1.4, closed E1 and started E2.
- Added **Site name** and **Site location** fields shown only when Site Analysis is selected in the existing workspace dropdown. No new site observations or reasoning-map separation added.
- Kept these two values in the project's existing saved record, without mutating legacy D3.1 projects on load and without replacing any brief, hotspot, graph, framework, export or tutorial functionality.
- Reused the independently saved Site + Building quick/long mock projects for safe manual testing. Original 13-node/42-node demonstrations and user's existing saved projects remain unchanged.
- Updated README with exact E2 deployment steps and manual tests. E3 and later items remain pending live verification.

## E1.4 — Project navigation and collapsible tests (25 December 2026)

- `Project` opens the current reasoning field. When no project is open, a selection dialog lets the user choose a saved project or create a new one, instead of silently treating the Project tab as a Home button.
- Left the TRACEWORK logo as the homepage action with existing save confirmation for an open trace.
- Moved all four optional test-project buttons into one compact horizontal strip, hidden until `Show test projects` is pressed. All original D3.1 examples and E1.2/E1.3 test project actions are retained unchanged.
- Kept current Quick Brief, Long Brief/Document, PDF/DOCX/TXT/MD upload, reasoning tools, storage formats and data untouched. UI-only improvement. No E2/E3 functionality introduced.
- Pending live browser acceptance before completing E1 and moving to E2.

## E1.3 — Workspace selector follow-up (25 December 2026)

- **Project** is now the top navigation label (and **Open project** on the About page); the existing `workspace` route, reasoning interface and keyboard behaviour remain unchanged.
- Added a second on-demand fictional Site + Building test project in **Long Brief or Document** format, with multiple source chunks and generated hotspots. Original E1.2 quick test and D3.1 13/42-node examples remain untouched.
- Minor style-only adjustments to half-screen/laptop toolbar, workspace selector note and brief-panel wrapping. No D3.1 controls removed.
- Updated README with E1, E1.2 and E1.3 release notes and step-by-step testing guidance. Site/building-specific data, separate hotspot sets and map workspaces remain future E2–E6 work.
- Source checks run; live GitHub Pages acceptance is still required before E2.

## E1.2 — Workspace selector refinements (25 December 2026)

- Added workspace lock, blank-selection dimming, legacy Building Design display default without migrating existing projects, a separate quick test project, and more accurate save status reporting.

## E1 — Workspace selector (25 December 2026)

- Added the Site Analysis / Building Design dropdown as an additive control to the existing D3.1 reasoning interface.

## D3.1 — Consolidated final deployment (21 October 2026)

- Applied the agreed D3.1 scope to the verified GitHub repository; removed the automatic browser-data reset to protect existing projects.
- Optional secure image-model backend (requires separate Worker and private billing); Freeform-first, opt-in framework suggestion, graph-sensitive Arrange and consultation-ready Markdown.
- Retained optional Short (13-node) and Long (42-node) examples without automatically loading them.
- Aggregate architectural propositions now use the **whole project graph**, independent of display-only filters, and return 3–5 **distinct system hypotheses** when the trace supports spatial translation. Focus users can switch directly to the Aggregate comparison. Original authored nodes and saved map coordinates remain untouched.
- Architectural proposition thumbnails and popup views now **fit the entire SVG sheet**; the outer dialog scrolls rather than cropping the artwork.
- Responsive dialog and workspace safeguards for narrow/short displays; historic notes remain exclusively under `docs/archive/`.
- Testing: local fixture/unit/browser smoke checks; final external-device acceptance pending.

## D3 — Example-Ready Clean Slate and Feature Freeze (19 October 2026)

- Final deployment name **D3** (no new D2.17 numbering).
- Restore the **Short Brief (13-node)** and **Long Brief (42-node)** test projects and separate on-demand homepage buttons; never seed on first visit.
- Preserve the D2.16 one-time clean-slate marker and clear-only-once behaviour, without repeating cleanup for a browser that already opened D2.16.
- Restore examples without overwriting existing projects or unexpectedly switching the active project.
- Keep all D2.15 accepted feature code unchanged; no replacement of framework or architectural generating modules.
- Final user verification required; optional secured model backend for original AI renders remains unconfigured by the static ZIP.

## D2.16 — Final Clean-Slate Release / D2 Feature Freeze

- One-time browser-local reset of TRACEWORK projects, active trace, tutorial state, panel preferences and optional model endpoint session. A stored marker ensures that **new projects are not removed on subsequent loads**.
- Exclude bundled short/long test projects and demo brief; remove Try an Example controls and clear illustrative Pathway Bank starter paths.
- Preserve built-in research/source data, reasoning/framework intelligence, architectural/visual node tools, exports, provenance and all accepted D2.15 behaviour; no refactoring of interaction logic.
- All existing TRACEWORK projects stored in the same browser will be deleted on its first visit to D2.16; users must export JSON backups before deploying/opening the release.
- Browser testing required. An optional secured backend is still required for genuine generative image output; offline diagrams remain procedural.

## D2.15 — Half-screen composer and visual-node alignment (testing candidate)

- Reflow Image / Reference + Add as Note + Add to Field onto their own row at compressed central canvas widths; keep full-width command bar styling unchanged.
- Apply drag-only dotted smart alignment guides to large architectural proposition and Image/Reference cards using the actual card dimensions, with 6px magnet snapping preserved.
- Keep guides ephemeral; no new connections or saved alignment edges.
- Cache-bust changed source modules/stylesheets.
- Preserve accepted D2.14 image editing, source attribution, halos and D1.9 interactions.
- Browser acceptance still required.

## D2.14 — Selection parity and editable references (test candidate)

- Fix Aggregate selection overriding the Focus-style halo; use one selected node style across Focus and Aggregate for every framework.
- Match highlighted supporting-thought rings to the same selection treatment.
- Relocate Image / Reference creation from the upper ribbon into the command composer and right Guidance panel.
- Give reference nodes a readable, title-cased, high-contrast origin label.
- Add editable reference title, origin, citation and optional image replacement via double-click, inspector and preview. Preserve edges and saved images.
- Preserve all D2.13 direct paste/drop, resize, framework tools, visual exports and existing propositions.
- Acceptance pending deployment browser testing; external model backend still needs configuration for true AI renders.

## D2.13 — Direct image paste/drop and image export repair (test candidate)

- Ctrl/Cmd+V with an image on the workspace opens a confirmation dialog to create a reference node, or replace a selected reference image. Text-field paste is left alone.
- Drag a PNG/JPEG/WebP onto a reasoning node to propose a linked reference node; drop onto an image-reference node to replace its image while preserving connections; drop onto the board to make an independent reference.
- Verify attribution and title before insertion. Existing modal upload/paste/drop remains.
- Correct map SVG/PNG/PDF export to embed JPEG/WebP image nodes as well as PNG, including reference nodes.
- Neither installed AI image generation nor full D2 acceptance is claimed: a secured backend and comprehensive browser regression remain outstanding.

## D2.12 — D2 Visual completion candidate (not accepted until browser testing)

- Image/Reference nodes: PNG/JPEG/WebP upload, drag/drop and clipboard paste in an explicit authoring modal, attribution/source, persistent local image, image preview, connection ports and vector-map exports.
- Resizable reasoning, digest, architectural-proposition and reference-image nodes with a visible bottom-right handle; pointer movement respects workspace zoom, updates edge positions, supports undo, stores dimensions for each map/arrangement and survives project save/reopen.
- Framework-sensitive Start Me Off and What Next prompts; selection uses the active framework and the actual thought rather than always returning the same method prompt.
- Full-trace prompt synthesis for image generation, using brief, source nodes and links, provenance, accepted/rejected history and current framework method.
- Optional secure model-backed image generation from an external Worker endpoint. This requires **separate backend setup and model API credentials**; no API keys or direct OpenAI calls in the browser. Offline template-based vector diagrams remain available and clearly identified as procedural.
- Framework highlight parity: contributing source nodes receive an equally prominent halo in Focus and Aggregate; authored sources are never rewritten.
- Previous D1.9 tested interactions kept without feature-level refactoring.
- D2.12 is a deployment candidate; API image generation and live browser interactions have not been verified in the target hosted environment.

## D2.11 — Final D2 visual parity and highlight consistency (test candidate)

- Make source-thought highlighting visually consistent between Focus and Aggregate maps.
- Keep the stronger Focus-style pink halo when a form or architectural proposition highlights contributing reasoning.
- Preserve Aggregate/Focus drawing outputs accepted in D2.10.
- Audit D2 tools for framework parity so reasoning tools, architectural propositions and inserted visual nodes remain available across TRACEWORK, Freeform and literature frameworks.
- Carry forward D2 visual capabilities and prepare the close of D2 before D3 verification.

## D2.11 — Architectural Plate Legibility (test candidate)

- Correct Evidence Themes title/body separation with larger vertical spacing and aligned rows.
- Replace confusing abstract relationship marks with a three-stage A + B → proposed form diagram, using current map themes and clearly distinguishing source from interpretation.
- Remove overlapping duplicate elevation and section labels; keep the architectural graphics and scheme generation intact.
- Remove stray inset plan caption outside its panel, and cache-bust changed renderer/module imports.
- Preserve accepted D2.9 form-card interaction and layout, framework-sensitive evidence, Focus schemes, rejected-path visibility, and D1.9 usability behaviour.
- Live browser acceptance still required.

## D2.9 — Artifact handling, architectural elaboration, and rejected-path visibility (test candidate)

- Cache-bust all changed module and graph stylesheet references.
- Treat architectural images as wide, tall artifacts in every framework-aware Arrange layout, with independent saved placements.
- Strong visible selection halo for form and architectural proposition nodes.
- Keep rejected traces visible and faded in Aggregate, consistent with Focus; preserve default all-status selection.
- Replace small Aggregate proposition sheets with a new larger architectural analysis plate: axonometric, plan, section, elevation, source-driven spatial relationship diagram, and trace evidence.
- Avoid treating multiple themes in the same sourced node as separate independent authored statements where another source is available.
- Preserve existing D1.9 interactions and accepted Focus studies.
- Live-browser visual and storage testing still required before acceptance.

## D2.7 — Aggregate Whole-Map Architectural Synthesis (test candidate)

- Aggregate form options now examine reasoning across the entire Aggregate map rather than taking one Focus-like pathway as a stand-in for a full-map design.
- Combine two documented spatial intentions per proposal where evidence supports them; show which source thoughts contributed, and distinguish speculative cross-branch translations.
- Use different morphologies and integrate layered movement, privacy, occupation, climate and adaptability in generated axonometric, plan and section drawings.
- Focus drawings, D2.6 workspace persistence, D2.5 terminology/source highlighting and frozen D1.9 interactions intentionally unchanged.
- Geometry is an offline procedural architectural hypothesis, not generative AI or a verified construction drawing.
- Browser testing required for deployment acceptance.

# TRACEWORK D2.6 — Workspace Continuity + Developed Aggregate Studies

- Restore each Focus and Aggregate map exactly where the user left it: Original/Arrange status, scroll position, zoom, and focused pathway, independently for each map. Persist both views when saving a project; restore legacy projects safely.
- Aggregate design studies: add sectional speculation, more detailed formal/occupation overlays, source-sensitive circulation and spatial tactics, plus clearer plan/section/axon reading. Keep assumptions explicitly identified and all geometry undimensioned.
- Focus studies and accepted D1.9/D2.5 interactions left unchanged.
- Release candidate: needs browser checks before acceptance.

## D2.5 — Clarity, adaptive dialogs and source-trace highlight (TEST BUILD, 19 October 2026)

- Removed intermediary Architectural Propositions selection screen. Open directly on **Reasoning Summary**, switch to **Design Studies** within the same dialog.
- Renamed generic feature labels to avoid assuming the user's project is a pavilion; renamed **Decision Brief** to **Reasoning Summary**.
- Preserved Focus example geometry and distinct pathway studies.
- Added aggregate form-relationship plan inset and more honest distinction between recorded spatial intentions and interpreted formal propositions.
- Selecting a saved study highlights source thoughts and their existing links, quieting unrelated wires instead of drawing duplicate links.
- Made proposition dialogs and comparison card grids responsive in half-screen widths.
- Preserved D1.9 interaction logic. Browser acceptance remains pending.

## D2.4 — 19 October 2026 · Focus/Aggregate architectural translation (revised deployment candidate)
- Focus Path/Focus Map generate pathway-specific whole-pavilion alternatives; Aggregate generates 3–5 form-study propositions for visual comparison.
- Add a programme-plan inset derived from the form strategy, with optional twenty-seat locations and a route trace when required by the source brief. A location marker is not a dimensional compliance claim.
- Display outstanding brief checks explicitly: seat provision, clear route, stable sheltered footprint, group/individual occupation.
- Differentiate Aggregate form families further, particularly folded vs petal roof geometry; maintain distinct source-led strategies.
- Keep source-linked image-node comparison and review its browser storage preflight.
- Retain D1.9 accepted metadata, text-selection, spotlight and wiring routines unchanged.
- Status: source and SVG rendering smoke tested; acceptance depends on deployed browser checks.

### Internal D2.4 development changes — not separately deployed

- Distinct map responsibilities: full integrated pavilion per Focus pathway; 3–5 abstract form translations in Aggregate.
- Expanded form vocabulary: curving screens, circular forums, roof petals, ribbons, radial rings, terraces, and per-scheme plan thumbnails.
- Secondary sourced spatial moves are included and explicitly trace-linked within Focus pavilion outputs; never overwrite saved authored reasoning.
- Entire comparison can be inserted onto the map as multiple source-linked, saved proposition image nodes. Existing individual export, Markdown and print remain.
- Aggregate studies select diverse documented strategies first; supplementary speculative geometric alternatives are labelled as such.
- D1.9 interactions not refactored. Website testing in a deployed browser still required before acceptance.

## D2.3 — Pathway-specific architectural propositions (19 October 2026)

- **Correction, not decoration:** Removed the repeated generic pavilion template and brief-driven form selection. Each scheme now derives its layout strategy chiefly from the candidate branch's recorded Spatial Consequence and interpretation, with source statements and explicit assumptions.
- **Architecture families:** circulation-spine/edge occupation, privacy gradient, expandable capacity, ventilated shelter, duration zoning, individual/group coexistence, distributed small occupation pockets, courtyard, tiering and reconfiguration. If there is no specific recorded spatial move, do not pretend a credible scheme exists.
- **Focus Path:** one selected branch, or choose among branches when focusing a shared Input. **Focus Map:** all relevant pathways of a hotspot. **Aggregate:** top three documented pathways ranked by a transparent evidence-completeness rubric, with score ties stated and an option to view all. Ranking is not architectural quality.
- **Comparison UI:** three visible together, single-view toggle, next/previous, detail-with-back navigation, comparison printing, per-option SVG/annotation PDF/Markdown and workspace image-node insertion. Existing D2.2 Markdown Digest retained.
- **Limits:** procedural pavilion concept studies, not photorealistic generation or buildable validated architecture. Tests must be repeated on deployed GitHub Pages, especially save/reopen and visual exports.

## D2.2 Architectural Propositions — 19 October 2026

- Added **Architectural Propositions** to Focus Path, Focus Map and Aggregate Map. Rule-based architectural axonometrics display formed structure, canopy, circulation, seating and relevant partitions rather than Spatial Studio keyword cards.
- Added three-branch Aggregate comparison grounded in actual alternatives, with disclosed trace-completeness ranking; no fabricated design-quality ranking or participant results.
- Added per-view Markdown Digests and a printable/exportable Architectural Proposition Sheet with numbered feature-to-reasoning annotations.
- Added persistent, movable workspace output nodes for visuals and digests, with source node IDs, system attribution, browser-local raster assets, JSON backups and image-aware map export.
- Kept the previously coded contextual frameworks and D1.9 accepted interaction baseline; added workspace tutorial step.
- Scope limitation: deterministic architectural concept models, not unrestricted generative rendering, certified geometry or measured performance.

## D2.1 — Framework readings and accessible tools (19 October 2026)
- Put Reasoning Tools beside the trace title so Start Me Off, What Next, Compare Structure and Decision Digest are easy to find.
- Made the inspector’s Explain This section lead with the active literature framework; retained the stored TRACEWORK category in a separately collapsed reference.
- Added active-framework role editing without silently rewriting the underlying TRACEWORK category or attribution. Preserved framework-specific overrides in project data.
- Strengthened detection of explicit spatial design actions across Reflective Practice and Design Framing; clarified low/zero wording scores.
- Retained the accepted D1.9 interactions and other D2.0 capabilities. Live regression checks remain necessary.

## D1.9 — Metadata dismissal and tutorial stability (19 October 2026)

- Kept the D1.8 command bar, panel controls, node links and layouts unchanged after live acceptance.
- The command-bar metadata drawer closes on an intentional click elsewhere in the workspace; a text-selection drag begun inside the drawer does not cause dismissal.
- Replaced the tour's four blurred fixed overlays with one cut-out spotlight layer to reduce intermittent grey flashes and screen-spanning redraw artefacts; retained click-outside dismissal and fast target changes.
- Existing saved projects, reasoning nodes, frameworks and research datasets are unaffected. The intermittent visual artefact still requires confirmation in the deployed browser.

# TRACEWORK — Changelog

## D2.2 — Framework-specific guidance and Decision Brief (19 October 2026)

- Explain This now explains the selected node through its active framework, using the statement, actual linked nodes and framework questions. Underlying categories remain secondary, optional historical metadata.
- Separated brief-first Start Me Off from selected-node What Next, using disabled states and distinct complete, editable example sentences. No suggestions are automatically saved as nodes.
- Inferred literature-lens readings are now available for genuinely unclassified Freeform notes without changing their recorded type.
- Replaced the Markdown-first digest view with a readable Decision Brief, including print or Save PDF and copy, while retaining Markdown as an optional export.
- Updated the workspace tutorial and removed the decorative icon from Reasoning Tools. Preserved D1.9 interaction baseline and example data.



This is the short release record. Detailed original notes, including past troubleshooting and test instructions, are preserved in [`docs/archive/`](docs/archive/INDEX.md). Release dates below follow those recorded in the original notes. **Current development release: D2.0; accepted usability baseline: D1.9.**

## D2.0 — Framework intelligence (19 October 2026)

- Added one **Reasoning Tools** dialog: context-sensitive Start Me Off, What Next, side-by-side Compare Structure and a downloadable/copyable Decision Digest. None of these analytical previews changes stored nodes or participant attribution.
- Framework comparison distinguishes saved roles from *inferred* analytical readings; Freeform remains unclassified until deliberately structured.
- Strengthened thought classification for explicit architectural actions and resulting spatial effects without representing cue matches as design correctness.
- D1.9 accepted interactions, project schema, saved layouts and previous exports are retained. Post-deployment D2.0 testing is required.

## D1.9 — Accepted usability baseline (19 October 2026)

- User-confirmed: intentional metadata click-outside dismissal, selection-drag safety, stable tutorial without grey flickering, and node connection sensitivity/feedback. Frozen as the D1 baseline.

## D1.8 — Command bar and panel refinement (19 October 2026)

- Rebuilt the stable-height composer as a separated, elongated entry with readable recognition results and a deliberately opened metadata panel; the working canvas does not jump when suggestions appear.
- Embedded collapse buttons inside Brief and Guidance; slim protruding reopen tabs appear only when collapsed.
- Clamped tutorial spotlight bounds to the visible viewport to prevent intermittent edge-spanning ghost lines during step transitions.
- Preserved the connection interaction, existing edits, saved traces, framework modes, original map layouts and exports.

## D releases — reasoning transparency and usability (14–18 October 2026)

| Release | Consolidated change |
|---|---|
| **D1.7** | Fixed-height bottom dock across classification updates; top-aligned panel controls; intentional backdrop-click edit dismissal; node-colour connection targeting and frame-synchronised wire preview; removed decorative tutorial top stripe. |
| **D1.6** | Full-width docked command line, panel-edge controls clear of headings, consistent dropdown scale and clickable help, non-accidental modal dismissal, forgiving link targets, faster tutorial spotlight tracking and clarified interface labels. |
| **D1.5** | Compact command line and panel-edge toggles; aligned provenance fields and per-field help in command input and edit dialog; named attribution/activity/record metadata, node and inspector visibility; live text-match feedback; saved viewport; focus/path Arrange maps with separate coordinates; tutorial dismissal/positioning improvements. |
| **D1.4** | One-row responsive ribbon; independently retractable Brief/Guidance panels; generalised provenance fields informed by PROV-O Entity/Agent/Activity; edit-triggered provenance/reasoning review; separate dismissal/pinning of warnings; loading resilience. |
| **D1.3** | Independent, simultaneous Gap in Reasoning and Provenance Gap notices; evidence-basis clarification; node-edit typography; compact ribbon. |
| **D1.2** | Contextual explanation of the *two connected thoughts*, including spatial considerations; advisory warnings for skipped stages; dark connection hover treatment. |
| **D1.1** | Non-modal wire inspector; optional wire legend; responsive header; provenance-consistency warnings distinct from structural gap warnings. |
| **D1** | Explain This; Gap in Reasoning terminology; wire signals; optional source/evidence fields and conceptual PROV-O grounding. |

## C releases — maps, references and recovery (12 October 2026)

| Release | Consolidated change |
|---|---|
| **C2.5** | No automatic example seeding for new users; optional short/long examples; export preview, rejected-path filtering and export-only rearrangement. |
| **C2.4** | Cleaned up the homepage project shelf while retaining JSON restore in My Trace and optional examples. |
| **C2.3** | Critical startup repair for a malformed spatial-reading template literal and cache references. |
| **C2.2** | Interactive framework explainer and linked research-reading library. |
| **C2.1** | Safe restoration of missing demonstration traces without overwriting other saved projects. |
| **C2.0** | Integrated map export (SVG/PNG/print-to-PDF), JSON recovery, project checks, combined-project source traceability and architectural search prompts. |
| **C1.5** | Improved term selection and clear separation of feature examples versus documented built precedents. |
| **C1.4** | Spatial Reading Studio selection repair, expanded vocabulary and tutorial adjustments. |
| **C1.3** | Spatial Literacy Studio with curated plan/section and conceptual studies. |
| **C1.2** | Operational spatial reading and architectural support across framework contexts. |
| **C1.1** | Improved fit/zoom, graph visibility and pilot-informed classification support. |
| **C1.0** | Original/Arrange layout independence, snapping and undoable Arrange reflow. |

## B releases — core interaction and source reliability (through 12 October 2026)

| Release | Consolidated change |
|---|---|
| **B2.3** | Map layout toggle and coordinated node movement across map contexts. |
| **B2.2** | Reliable editing and selection of source hotspots, validation and undo. |
| **B2.1** | Source-linked hotspot editing without breaking downstream reasoning. |
| **B2.0** | Responsive hotspot controls and source-panel readability. |
| **B1.9** | Stable source highlighting and inspector draft preservation. |
| **B1.8–B1.7** | Text-node/CSS highlighting and correct nested repository deployment. |
| **Round 2B.1** | Quick/Long Brief filing, naming and source-section handling. |

The archive includes every original TXT note, including versions not individually summarized here. Older test instructions and feature labels sometimes differ from current D1.9 behaviour; use the [current user guide](docs/user-guide.md) for day-to-day usage.

## Following the current baseline

Planned/under verification (not yet release claims): classification precision, contextual Start Me Off and What Next, Reveal/Compare Structure, authentic Freeform behaviour, Decision Digest, browser acceptance for image/reference nodes and resizing, secure model-service activation, comprehensive regression and final freeze. New releases should update **this file and the current README**, not add a new root-level TXT deployment note.
