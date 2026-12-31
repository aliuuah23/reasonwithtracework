# TRACEWORK — G8.2 (31 December 2026)

**G8.2: Pathway Bank Label Polish & Project-Aware Node Guidance.** Built directly on **G8.1** as the final website polish release before moving on to estate-scale Singapore site scoring, Dual Rubrics A/B, and the site-visit route. **G8.2 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.**

- **Pathway Bank UI cleanup (`js/app.js`, `js/evidence/pathway-bank.js`):**
  - Removed internal `M1`–`M5` lettering from all visible Pathway Bank chips, card badges, and `Inspect` modal headers; labels now display cleanly as **`Urban`**, **`Regulatory`**, **`Estate`**, **`Building`**, and **`Empirical`**. Internal filter keys remain intact, and `pathwaySearchText()` indexes the display headers alongside module IDs.
  - Removed the `"Current project: ... participant records."` banner text from `#pathwayContextNote` when a project is open (kept blank-state guidance intact when no project is open).
- **Project-aware Guidance panel (`js/ui/panels.js`, `js/reasoning/reading-suggestions.js`, `js/evidence/case-studies.js`, `js/reasoning/operational-design.js`, `js/reasoning/spatial-literacy.js`, `js/app.js`):**
  - Added `buildGuidanceContext(item, state)` in `js/ui/panels.js` combining the selected node text, linked source phrase (hotspot or branch `input`), cleaned project name, site name/location, meaningful active building name, site constraints/observations, and brief excerpt.
  - Upgraded **Architectural Keywords & Suggested Readings** (`js/reasoning/reading-suggestions.js`): expanded stop-word filtering to eliminate generic filler words (`Requiring`, `Itself`, `Move`, etc.), added `Flexibility & Adaptation` phrasing triggers plus `Learning & Civic Institutions`, `Urban Precinct & Estate Planning`, and `Regulatory & Environmental Codes` groups, restricted fallback keywords to real architectural/domain terms, and enriched search links with concise project context clues.
  - Upgraded **Built-Project Precedents** (`js/evidence/case-studies.js`): added bounded project-context bonus scoring so project/site/building clues refine and tie-break precedent selection without overriding explicit node matches, and filtered generic filler tokens.
  - Upgraded **Operational Design** (`js/reasoning/operational-design.js`): added urban/precinct and learning/civic feature rules, broadened adaptation cues, and fell back to project context when the node alone contains no direct keyword hit.
  - Upgraded **Spatial Reading** (`js/reasoning/spatial-literacy.js`): checks node text first, then linked phrase and project context (labelling fallback matches explicitly as matched via linked phrase/project context).
- **Preserved baselines & exact files changed (10):** Left `deployments/G7.2/`, `deployments/G8/`, `deployments/G8.1/`, `data/*`, `js/core/*`, `js/graph/*`, `js/ui/trace-panel.js`, `js/ui/workspace.js`, Workspace **`⇩ Export map`** (`#exportMapButton`), ontology, frameworks, and saved traces untouched. Cache-buster bumped to `g8-2-guidance-and-bank-polish`. Exact 10 files changed: `CHANGELOG.md`, `index.html`, `js/app.js`, `js/evidence/case-studies.js`, `js/evidence/pathway-bank.js`, `js/reasoning/operational-design.js`, `js/reasoning/reading-suggestions.js`, `js/reasoning/spatial-literacy.js`, `js/ui/panels.js`, `README.md`.

## GitHub deployment

Upload the **10 changed files** from `TRACEWORK_G8.2_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths. Commit to `main` as **`G8.2 — Pathway Bank Label Polish & Project-Aware Node Guidance`**. Hard refresh with **Ctrl + Shift + R**.

## Test G8.2 (keep existing traces safe; do not clear browser storage)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a project (e.g., **`Site + Building · Short Test`** under **`Show test projects ▾`**) and click top-nav **`Pathway Bank`**. Confirm the top filter bar displays **`Matched to brief`**, **`All 68`**, **`Starter 6`**, **`Urban 12`**, **`Regulatory 14`**, **`Estate 10`**, **`Building 10`**, and **`Empirical 16`** with **no `M1`–`M5` prefixes**.
3. Confirm the `"Current project: ... participant records."` paragraph is **gone**, and check that card headers and **`Inspect`** modals also show clean labels (e.g., **`Regulatory · Estate / Building`**, not `M2 · Estate / Building`). Search **`regulatory`** or **`urban`** and confirm matching entries appear.
4. In **`Project`**, select **`flexible learning hall`** and click the node **`Different uses without requiring the architecture itself to move`**. Check the right-hand **Guidance** panel:
   - **Spatial Reading** matches **`Flexible or Reconfigurable Layout`** (linked phrase/project context).
   - **Operational Design** shows **adaptation / fixed vs movable** questions rather than generic fallback text.
   - **Built-Project Precedents** surfaces relevant precedents tied to the node and project.
   - **Architectural Keywords & Suggested Readings** shows relevant architectural topics (e.g., **`Flexibility & Adaptation`**, **`Learning & Civic Institutions`**, **`Occupation & Social Space`**) and **zero junk keywords** like `Requiring`, `Itself`, or `Move`.
5. Confirm **zero existing projects were modified or removed** and **zero Console errors** occurred throughout.

---

# TRACEWORK — G8.1 (31 December 2026)

**G8.1: Non-Pavilion Architectural Propositions & Pathway Bank Module Filter.** Built directly on **G8** (user confirmed G8 live tests 1–2 and 5–8 on 31 Dec 2026, shared a live screenshot showing G8 `M2 · ESTATE / BUILDING` cards active in Pathway Bank, and flagged that Architectural Propositions still fell back to pavilion wording/drawings for non-pavilion projects). **G8.1 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.**

- **Scale-aware Non-Pavilion Architectural Propositions (`js/reasoning/architectural-propositions.js`, `js/app.js`):**
  - Added `detectProjectContext(state, nodes)` evaluating `projectName`, `brief`, `siteName`, `siteLocation`, `sitePlanningConstraints`, `siteObservations`, `siteBrief`, active building `name`/`notes`, `activeWorkspace`, and live non-artifact node labels.
  - Prevents tropical terms like `"sheltered walkway"` or `"canopy"` from misclassifying estates or buildings as `'Pavilion'`. Explicit pavilion briefs (e.g., Pilot 01 `"campus pavilion"`) stay in `'pavilion'` mode with all original Pilot 01 drawings and wording preserved untouched.
  - Added building-scale and estate-scale titles (`buildingNamed`, `estateNamed`), form descriptions (`buildingFormLabels`, `estateFormLabels`), secondary move summaries (`secondaryFormFor`), and feature sets (`featuresFor`), plus the missing `greenery` pattern entry across all maps and renderers.
  - Updated `scoreStrategies()` tie-breaking so Singapore estate/building patterns (`pops`, `skyrise`, `transit`, `bluegreen`, `universal`, `mixeduse`) take precedence over legacy pavilion keys on non-pavilion projects.
  - Expanded `briefChecks` beyond Pilot 01's 4 checks to include `Barrier-free / universal access`, `LUSH greenery / skyrise replacement`, `24-hour POPS / through-block permeability`, `Sheltered transit / Walk2Ride link`, `ABC Waters / flood resilience`, `Service & logistics separation`, and `Tropical daylight, shading & airflow`.
  - Added dedicated non-pavilion Focus axonometric (`architecturalGraphicFor`) and schematic block plan (`architecturalSchemePlan`) renderers, plus dedicated non-pavilion Aggregate massing axonometric, plan, section, and elevation renderers (`PRECINCT CLUSTER`, `COURTYARD BLOCK`, `RADIAL / FINGER BLOCKS`, `LINEAR SPINE / PODIUM`, `TERRACED PODIUM-TOWER`).
  - Kept `spec.fullPavilion` alongside `spec.isCompleteScheme`, `spec.projectScale`, and `spec.architecture` for full backwards compatibility with saved proposition nodes. Updated `propositionMarkdown()` and `openArchitecturalPropositions()` UI copy.
- **Pathway Bank Module Filter Bar (`index.html`, `css/components.css`, `js/app.js`):**
  - Added `#pathwayModuleBar` directly above `#pathwayGrid` showing instant counts and one-click filters: **`Matched to brief`**, **`All` (68)**, **`Starter` (6)**, **`M1 Urban` (12)**, **`M2 Regulatory` (14)**, **`M3 Estate` (10)**, **`M4 Building` (10)**, and **`M5 Empirical` (16)** (so users no longer have to scroll past the fold to reach `Browse all 68 pathways`).
  - Updated `renderPathwayBlank()` copy to remove the `"your pavilion"` assumption.
- **Preserved baselines & exact files changed (6):** Left `deployments/G7.2/`, `deployments/G8/`, `data/*`, `js/core/*`, `js/graph/*`, `js/ui/trace-panel.js`, `js/ui/workspace.js`, Workspace **`⇩ Export map`** (`#exportMapButton`), ontology, frameworks, and saved traces untouched. Cache-buster bumped to `g8-1-non-pavilion-propositions`. Exact 6 files changed: `CHANGELOG.md`, `css/components.css`, `index.html`, `js/app.js`, `js/reasoning/architectural-propositions.js`, `README.md`.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_G8.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`CHANGELOG.md`, `css/components.css`, `index.html`, `js/app.js`, `js/reasoning/architectural-propositions.js`, `README.md`). Commit to `main` as **`G8.1 — Non-Pavilion Architectural Propositions & Pathway Bank Module Filter`**. Hard refresh with **Ctrl + Shift + R**.

## Test G8.1 (keep existing traces safe; do not clear browser storage)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a non-pavilion project (e.g., **`Site + Building · Short Test`** or any estate/building trace) and click top-nav **`Pathway Bank`**. Confirm the new module filter bar appears above the cards with **`Matched to brief`**, **`All 68`**, **`Starter 6`**, **`M1 Urban 12`**, **`M2 Regulatory 14`**, **`M3 Estate 10`**, **`M4 Building 10`**, and **`M5 Empirical 16`**.
3. Click **`M2 Regulatory 14`** (or search **`POPS`**). Click **`Inspect`** on **`POPS 24-Hour Accessibility, Sightlines & Seating`** (or any M2 card) and confirm **`Input`**, **`Interpretive demand`**, and clickable **`Official source ↗`** link render cleanly. Select a phrase in **Workspace** and click **`Use as starting point`** to confirm a provisional branch inserts cleanly.
4. In **Workspace**, open **`Architectural Propositions`** on a non-pavilion project (even if its brief mentions `"sheltered walkway"` or `"canopy"`), switch to **`Design Studies`**, and confirm **Focus** studies show architectural massing/block plans with **no `"pavilion"` labels or park benches**.
5. Switch the workspace map mode to **`Aggregate map`**, open **`Architectural Propositions`** → **`Design Studies`**, and confirm **`MASSING STUDY`** plates show architectural block massing (`PRECINCT CLUSTER`, `COURTYARD BLOCK`, `RADIAL / FINGER BLOCKS`, `LINEAR SPINE / PODIUM`, `TERRACED PODIUM-TOWER`), **`Massing, levels and spatial profile`**, and **no pavilion canopies or benches**.
6. *(Optional preservation check)* Open a true pavilion trace (e.g., Pilot 01) and confirm **`Architectural Propositions`** still uses pavilion mode cleanly.
7. Confirm **zero existing projects were modified or removed** and **zero Console errors** occurred throughout.

---

# TRACEWORK — G8 (31 December 2026)

**G8: Singapore M1–M5 Repository & Pilot 01 Integration.** Built directly on **G7.2** (user confirmed E1–G7.2 are deployed, browser-tested, and accepted on 31 Dec 2026). **G8 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.**

- **Surface 1 — Pathway Bank (`data/pathways.json`, `js/evidence/pathway-bank.js`, `js/app.js`):**
  - Preserved all **6 original starter pathways** verbatim and integrated **62 validated repository pathways** from `repository/exports/pathways-export.json` (**M1=12, M2=14, M3=10, M4=10, M5=16** → **68 total pathways**).
  - Upgraded `searchPathways()` (multi-token search across `concept`, `source`, `module`, `scale`, `clause`, `input`, `interpretiveDemand`, `tags`, and `steps`), `findRelatedPathways()` (weighted concept/tag/text scoring), and `rankPathwaysForBrief()` (adds Singapore regulatory/estate cues and dynamic tag/concept matching alongside starter cues; also checks `sitePlanningConstraints` and `siteObservations`).
  - Updated `renderPathwayCards()`, `pathCard()`, and `inspectPathway()` to display `module · scale` badges, `Input` / `Interpretive demand` metadata, clickable `Official source ↗` HTTPS links when available, and dynamic `Browse all N pathways` count. `usePathway()` records `sourceReference` in node `meta` when present.
- **Surface 2 — Case-Study Precedents (`data/case-studies.json`, `js/evidence/case-studies.js`):**
  - Preserved all **13 existing precedents** verbatim and added **6 verified Singapore estate/building precedents** (*Kampung Admiralty*, *Punggol Digital District*, *Jurong Lake District*, *Jurong Innovation District*, *Sungei Kadut Eco-District*, *Our Tampines Hub* — **19 total**).
  - Expanded `synonyms` with Singapore urban, estate, and regulatory vocabulary (`zoning`, `gpr`, `setback`, `gfa`, `pops`, `lush`, `skyrise`, `accessible`, `barrier`, `ramp`, `fire`, `egress`, `drainage`, `swale`, `walk2ride`, `mrt`, `pcn`, `precinct`, `estate`, `district`, `campus`, `industrial`, `mixed`, `podium`, `grid`, `core`, `service`, `logistics`, `hub`, `civic`, `intergenerational`, `tropical`, `ventilation`).
- **Surface 3 — References (`data/references.json`, `js/evidence/references.js`, `js/ui/framework-explorer.js`):**
  - Preserved all **12 academic references** verbatim and added **13 verified official Singapore statutory handbooks, codes, and agency guidelines** with live HTTPS URLs (**25 total**: URA Master Plan, URA SPACE, URA Urban Design Guidelines, URA DC Guidelines, URA GFA Handbook, URA POPS, URA Greenery/LUSH 3.0, BCA Code on Accessibility, BCA Green Mark 2021, SCDF Fire Code 2023, PUB ABC Waters & COPSWD, LTA Active Mobility/Walk2Ride/WCP, NParks PCN/City in Nature).
- **Surface 4 — Pilot 01 Empirical Evidence (`data/pilot-role-examples.json`, `data/pilot-transition-evidence.json`, `js/evidence/pilot-evidence.js`):**
  - Reconciled directly against `2026_M.Arch_Pilot Experiment 01/R Analysis/Pilot_Experiment_01_Master_Coding.xlsx` (`12_Ontology_Nodes` = **249 raw nodes**, `13_Ontology_Edges` = **243 raw edges** across P01–P10). Updated workbook metadata explaining why `230` deduplicated mappable role examples and `181` direct non-Adaptation edge transitions are used for balanced classifier/wire-signal display while all 10 participant empirical pathways are preserved in `M5`.
- **Surface 5 — Architectural Propositions (`js/reasoning/architectural-propositions.js`):**
  - Preserved all **11 pavilion patterns** untouched and added **6 Singapore estate/building/regulatory spatial patterns**: `pops`, `skyrise`, `transit`, `bluegreen`, `universal`, and `mixeduse` (wired into `patterns`, `named`, `formLabels`, `affinities`, `featureDefinitions`, `geometricTrace`, `schemePlan`, `secondaryMoves`, and `graphicFor`). Extended `buildingType()` for integrated hubs, estate districts, campuses, and industrial estates.
- **Preserved baselines & exact files changed (17):** Left `deployments/G7.2/`, all D3.1/G7.2 storage/export/graph/workspace/tutorial logic, Workspace **`⇩ Export map`** (`#exportMapButton`), ontology, frameworks, and saved traces untouched. Cache-buster bumped to `g8-sg-repository`. Exact 17 files changed: `about.html`, `CHANGELOG.md`, `data/case-studies.json`, `data/pathways.json`, `data/pilot-role-examples.json`, `data/pilot-transition-evidence.json`, `data/references.json`, `index.html`, `js/app.js`, `js/evidence/case-studies.js`, `js/evidence/pathway-bank.js`, `js/evidence/pilot-evidence.js`, `js/evidence/references.js`, `js/reasoning/architectural-propositions.js`, `js/ui/framework-explorer.js`, `js/ui/panels.js`, `README.md`.

## GitHub deployment

Upload the **17 changed files** from `TRACEWORK_G8_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths. Commit to `main` as **`G8 — Singapore M1–M5 Repository & Pilot 01 Integration`**. Hard refresh with **Ctrl + Shift + R**.

## Test G8 (keep existing traces safe; do not clear browser storage)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open any saved project (or **`Site + Building · Short Test`** under **`Show test projects ▾`**) and confirm all existing traces, workspaces, buildings, drawings, and **`⇩ Export map`** still load cleanly.
3. Click top-nav **`Pathway Bank`**. Confirm the **`Browse all 68 pathways (...)`** toggle appears (or search **`POPS`**, **`LUSH`**, **`GFA`**, **`Walk2Ride`**, **`Pilot 01`**, and **`flexibility`**) and verify **M1–M5** badges plus all **6 original starter pathways** appear.
4. Click **`Inspect`** on a Singapore regulatory pathway (e.g., **`POPS 24-Hour Accessibility, Sightlines & Seating`**) and confirm **`Input`**, **`Interpretive demand`**, and clickable **`Official source ↗`** link render cleanly. Select a phrase in **Workspace** and click **`Use as starting point`** to verify a provisional branch is inserted intact.
5. In **Workspace**, select or add a node containing Singapore keywords (e.g., **`POPS plaza`**, **`LUSH sky terrace`**, **`MRT Walk2Ride`**, or **`heavy freight logistics`**) and confirm **Guidance** surfaces matching Singapore precedents (*Kampung Admiralty*, *Punggol Digital District*, *Jurong Lake District*, *Jurong Innovation District*, *Sungei Kadut Eco-District*, *Our Tampines Hub*).
6. Click **`Architectural Propositions`** on a trace containing terms like **`POPS`**, **`LUSH`**, **`MRT`**, **`rain garden`**, **`barrier-free`**, or **`mixed-use`** and confirm an isometric study renders cleanly alongside existing pavilion patterns with **zero Console errors**.
7. Click **`About`** (`about.html`) and scroll to **`Research Foundations`**. Confirm all **12 academic references** plus **13 official Singapore agency handbooks/guidelines** (25 total) display with working HTTPS links.
8. Confirm **zero existing projects were modified or removed** and **zero Console errors** occurred throughout.

---

# TRACEWORK — G7.2 (31 December 2026)

**G7.2: Updated Tutorials & All-Device Tour Renewal.** Built directly on **G7.1** (user confirmed all updates through G7.1 passed live browser testing on 31 Dec 2026). **G7.2 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.**

- **Renewed tutorial completion markers for all devices (`js/ui/tutorials.js`):**
  - Bumped tutorial marker keys to per-section `tracework:tutorial-seen:<section>:v4` and framework tour keys to `tracework:framework-tutorial:<id>:v3`.
  - Added `pruneLegacyTutorialMarkers()` to clear only superseded `tracework:tutorial-seen:*` / `tracework:framework-tutorial:*` keys when the updated site loads — renewing the pop-up walkthroughs across every device without touching IndexedDB (`tracework-storage`), `localStorage` project banks, active project pointers, or saved traces.
- **Updated all 7 tours & framework guide to match E1–G7.1 (`js/ui/tutorials.js`, `js/ui/trace-panel.js`):**
  - Updated `welcome` (5 steps), `landing` (4 steps), `workspace` (11 steps), `pathways` (2 steps), `trace` (6 steps), `discussion` (3 steps), `about` (3 steps), and `openFrameworkTutorial()` using verbatim current UI labels covering: `Site Analysis`, `Building Design`, `All workspaces`, `Building` / `＋ Building`, `Site information` / `Site information sources`, `Focus map` / `Field map` / `Aggregate map` (`Site Only`, `Selected Building`, `Combined`), `Original` / `Arrange` / `↺ Reflow`, cross-map linking (`⇄` pills, teal wires, `Preserved Site Provenance`), `＋ Image / Reference` vs `＋ Drawing stage`, `Drawing / Event Sequence`, `Drawing overlay viewer` (`Adjust Top`, `Adjust Base`, `Hide frame`, `Reset fit`), **Expanded storage (IndexedDB)**, dedicated per-map exports (`Export site map`, `Export building map`, `Export all buildings map`, `Export full map`, `Export map · SVG, PNG, PDF and JSON`), scoped JSON export/recovery (`Import & open`), manual `Save`, and refresh stay-on-page behaviour.
  - Added semantic `data-trace-section` attributes (`drawings`, `workspaces`, `cross-map`) in `js/ui/trace-panel.js` (zero visual/functional change).
- **View-aware auto-tours, visibility checks & popover readability (`js/ui/tutorials.js`, `js/app.js`, `css/components.css`):**
  - Added `isVisibleTarget()` across both `openTutorial()` and `openSpotlightTour()` so hidden views are never falsely treated as anchored, plus centered scrim fallback when no target is visible and `ArrowLeft`/`ArrowRight`/`Escape` keyboard navigation.
  - Added `closeActiveTutorial()` and view-aware auto-tour triggers: `welcome` fires only when homepage `#landingView` is visible; `workspace` and `trace` auto-open once per browser when entering **Workspace** or **My Trace** (and cancel cleanly on view switch or when a modal is open).
  - Improved tutorial popover readability (`10px` eyebrow/step counters, `16px` heading, `12px` body with scroll cap, hidden caret on centered fallback).
- **Preserved baselines & exact files changed (8):** Left `js/core/storage.js`, `js/core/project-audit.js`, `js/core/ontology.js`, `js/core/frameworks.js`, `js/graph/*`, `js/ui/workspace.js`, `js/ui/panels.js`, `data/*`, Workspace **`⇩ Export map`** (`#exportMapButton`), and all saved projects untouched. Cache-busters bumped to `g7-2-tutorials-update` in `index.html` (`css/components.css`, `js/app.js`), `about.html` (`css/components.css`, `js/ui/tutorials.js`), and `js/app.js` (`js/ui/trace-panel.js`, `js/ui/tutorials.js`). Exact 8 files changed: `about.html`, `CHANGELOG.md`, `css/components.css`, `index.html`, `js/app.js`, `js/ui/trace-panel.js`, `js/ui/tutorials.js`, `README.md`.

## GitHub deployment

Upload the **8 changed files** from `TRACEWORK_G7.2_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`about.html`, `CHANGELOG.md`, `css/components.css`, `index.html`, `js/app.js`, `js/ui/trace-panel.js`, `js/ui/tutorials.js`, `README.md`). Commit to `main` as **`G7.2 — Updated Tutorials & All-Device Tour Renewal`**. Hard refresh with **Ctrl + Shift + R**.

## Test G7.2 (keep existing traces safe; do not clear browser storage)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. On the homepage, confirm the renewed **`Welcome to TRACEWORK`** pop-up tour opens automatically (even if you saw the old tutorial previously) with 5 steps covering **`Quick brief`** / **`Long Brief or Document`**, **`Show test projects ▾`**, **`Your traces`** (**Expanded browser storage (IndexedDB)**), and navigation.
3. Click **`Next →`** (or press `ArrowRight` / `ArrowLeft`) through to **`Done`** (or **`Skip for now`**), and confirm all previously saved traces under **`Your traces`** are still present and untouched.
4. Refresh (**F5**) on the homepage and confirm **`Welcome to TRACEWORK`** does **not** pop up a second time. Click **`? Tutorial`** beside **`Quick brief`** to confirm it still opens manually on demand.
5. Open a saved trace (with Site Analysis, Buildings, cross-map links, or drawings if available). Confirm the renewed **`WORKSPACE TOUR`** (`Reading and building a trace`, 11 steps) opens automatically once, highlights current controls (`Workspace`, `Site information`, `Focus map` / `Field map` / `Aggregate map`, `Original` / `Arrange`, `＋ Drawing stage`, `Guidance`, `⇩ Export map`), and stays readable with zero clipping.
6. Refresh (**F5**) in **Workspace** and confirm it does **not** auto-reopen. Click **`? Tutorial`** in the Workspace header to confirm manual replay works.
7. Click top-nav **`My Trace`**. Confirm the renewed **`MY TRACE TOUR`** (`Read the project’s reasoning memory`, 6 steps) opens automatically once, highlighting **`#traceStorageStatus`**, **`Saved workspaces`**, **`Drawing / Event Sequence`**, **`Saved cross-map relationships`**, **`Export map · SVG, PNG, PDF and JSON`**, and **`Export project`** / **`Import saved JSON`**.
8. Open **`About`** (`about.html`) and confirm the renewed **`ABOUT TOUR`** opens once and **`? Tutorial`** works cleanly.
9. Confirm zero existing projects were modified or removed and **zero Console errors** occurred throughout.

---

# TRACEWORK — G7.1 (31 December 2026)

**G7.1: Expanded Browser Storage (IndexedDB).** Built directly on **G7** (user confirmed G7 JSON export/import accuracy passed live browser testing on 31 Dec 2026 and requested expanding browser storage after hitting the ~5 MB `localStorage` ceiling on import). **G7.1 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.**

- **IndexedDB storage engine with non-destructive migration (`js/core/storage.js`):**
  - Replaced the ~5 MB `localStorage` single-key bank (`tracework.projects.v3`) with IndexedDB (`tracework-storage` v1, object store `projects` keyed by `projectId`) plus an in-memory cache keeping existing `saveProject` / `loadProject` / `listProjects` APIs intact.
  - On startup (`initStorage()`), existing `localStorage` projects are merged by newest `updatedAt`, migrated into IndexedDB inside a single `readwrite` transaction, and legacy bank keys (`tracework.projects.v3`, `tracework.project.v2`) are removed **only after `tx.oncomplete` succeeds** (preventing deleted projects from resurrecting on reload). `tracework.activeProject.v3` remains in `localStorage`.
  - Requests `navigator.storage.persist()` best-effort and gracefully falls back to `localStorage` if IndexedDB is unavailable.
  - Added `getStorageBackend()`, `onStorageError()`, `saveProjectAsync()`, `ensureProjectAsync()`, and `getStorageInfo()`.
- **App wiring, raised budget & storage readout (`js/app.js`, `index.html`, `css/components.css`):**
  - Awaited `initStorage()` before restoring or listing projects and registered `onStorageError()` so any async write failure surfaces in the save status and toast.
  - Raised the per-project drawing/image storage guard via `maxProjectStorageBytes()` to **`40 MB`** when IndexedDB is active (`3.2 MB` on `localStorage` fallback).
  - Converted **`Import saved JSON`** (**`Import copy`** / **`Import & open`**) and **`Combine projects`** to await `ensureProjectAsync()` / `saveProjectAsync()`, disabling buttons while saving so large imports complete cleanly before the modal closes.
  - Added live storage readout (`#traceStorageStatus` in top-nav **`My Trace`** and updated `.project-local-note` on homepage **`Your traces`**) showing **`Expanded storage (IndexedDB)`** (or **`Standard storage (~5 MB limit)`** fallback), used bytes, trace count, and browser quota.
  - Exported `.json` files remain completely unchanged in format. IndexedDB is still local to this browser/device/profile, so JSON export remains the right way to back up or move projects between desktop, laptop, and iPad.
- **Preserved baselines & exact files changed (6):** Left `js/core/project-audit.js`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, D3.1 Workspace **`⇩ Export map`** (`#exportMapButton`), ontology, frameworks, and all D3.1/E1–G7 saved records untouched. Cache-busters bumped to `g7-1-indexeddb-storage` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/core/storage.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/core/storage.js`, `js/app.js`, `README.md`, `CHANGELOG.md`.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_G7.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/core/storage.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G7.1 — Expanded Browser Storage (IndexedDB)`**. Hard refresh with **Ctrl + Shift + R**.

## Test G7.1 (keep existing traces safe; do not clear browser storage)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. On the homepage under **Your traces**, verify all previously saved traces are still present (migrated automatically without clearing storage) and the note reads **`Expanded browser storage (IndexedDB · … across N traces · … browser quota)`**.
3. Open a saved trace (or click top-nav **`My Trace`**). Confirm the badge right under **`Your project's reasoning memory.`** shows **`Expanded storage (IndexedDB)`** with your used space, trace count, and browser quota.
4. Click **`Import saved JSON`** and choose the scoped or full JSON export that previously triggered **`Could not save imported project. Browser storage may be full`**. Click **`Import & open`**. Confirm it saves and opens cleanly as a separate local trace with **zero storage error** and accurate **Site Analysis**, **Buildings**, **Connections**, and **Drawing / Event Sequence**.
5. Refresh the page (**F5**). Confirm the imported copy stays saved in **Your traces** / **`My Trace`** and the storage readout reflects the updated trace count and size.
6. Confirm **zero Console errors** throughout. You can inspect `Application` → `IndexedDB` → `tracework-storage` → `projects` in DevTools if you want to verify records directly (and delete any temporary imported copies from homepage **Your traces** afterwards).

---

# TRACEWORK — G7 (31 December 2026)

**G7: JSON Export & Recovery.** Built directly on **G6** (user confirmed G6 live browser tests passed on 31 Dec 2026 and authorised advancing to G7). **G7 is built and packaged, NOT yet deployed, browser-tested, or user-accepted.**

- **Full E/F/G audit & Site-brief hotspot checks (`js/core/project-audit.js`):**
  - Fixed `misplaced` and `unknownChunk` checks so Site Analysis hotspots validate against `project.siteBrief` / `project.siteBriefChunks` instead of triggering false warnings against `project.brief`.
  - Added structural checks for duplicate building IDs and duplicate drawing stage IDs (`problems`), plus warnings for unknown building references, missing `overlayBaseId` targets, and missing drawing `linkedNodeId` / `canvasNodeId` targets.
  - Extended `auditProject().stats` with `siteNodes`, `buildingNodes`, `buildings`, `crossMapEdges`, `drawingStages`, `drawingChanges`, `drawingOverlays`, `siteFieldsFilled`, and `hasSiteInfo`.
- **Recovery manifest, non-destructive normalisation & `Import & open` (`js/app.js`, `css/components.css`):**
  - Cleaned dangling `linkedNodeId`, `canvasNodeId`, and `overlayBaseId` references inside `buildScopedJsonExport()` so scoped JSON exports pass `auditProject()` cleanly.
  - Added `summarizeProjectRecovery()` and `normalizeRecoveredProject()` (normalising `buildings`, `drawingSequence`, `overlayBaseTransform` / `overlayTopTransform`, `overlayOpacity`, `overlayBlendMode`, and cross-map edge metadata on imported clones without modifying saved projects).
  - Updated **`Export JSON data`** (`openJsonExportModal()`) with colour-coded recovery pills (**Site info**, **buildings**, **⇄ cross-map**, **drawings / changes / overlays**) inside `#jsonExportSummary`; full-project **`Export project`** (`tracework-YYYY-MM-DD.json`) stays unchanged when **`Hide rejected pathways`** is unchecked.
  - Updated **`Project check`** (`openProjectAudit()`) with E/F/G stat chips (**site nodes**, **Site info ✓**, **buildings**, **⇄ cross-map**, **drawings / overlays**).
  - Upgraded **`Import saved JSON`** (`handleProjectImport()`) with a structured recovery breakdown card (scoped-export tag when applicable, **Site Analysis**, **Buildings**, **Connections**, and **Drawing / Event Sequence**), a primary **`Import & open`** button alongside **`Import copy`**, and clearer storage-quota feedback when drawing images exceed browser storage.
- **Preserved baselines & exact files changed (6):** Left D3.1 Workspace **`⇩ Export map`** (`#exportMapButton`), `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/core/storage.js`, ontology, frameworks, and all D3.1/E1–G6 saved records untouched. Cache-busters bumped to `g7-json-export-recovery` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/core/project-audit.js`). Exact 6 files changed: `index.html`, `css/components.css`, `js/core/project-audit.js`, `js/app.js`, `README.md`, `CHANGELOG.md`.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_G7_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/core/project-audit.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G7 — JSON Export`**. Hard refresh with **Ctrl + Shift + R**.

## Test G7 (start in top-nav `My Trace`; do not overwrite your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a multi-building test project (from homepage **Your traces**) that has: Site Analysis info + nodes, at least 2 buildings with nodes, at least 1 cross-map link (with preserved source/note), and at least 2 drawing stages (with a recorded change, an overlay or stage comparison, and a resized/shifted overlay transform if saved).
3. Click top-nav **`My Trace`** → **`Project check`**. Confirm the stats strip displays **site nodes**, **`Site info ✓ (X/3)`**, **buildings**, **`⇄ N cross-map`**, and **drawings / overlays** with **zero structural errors** and no false Site Brief hotspot warnings.
4. Click **`Export project`** in the top **`My Trace`** toolbar. Keep **`Full map / project (N)`** selected with **`Hide rejected pathways`** unchecked. Confirm the summary shows colour-coded recovery pills (**Site info**, **buildings**, **⇄ cross-map**, **drawings**) and the filename `tracework-YYYY-MM-DD.json`. Click **`Export JSON`**.
5. Click **`Import saved JSON`** and choose the `tracework-YYYY-MM-DD.json` you just downloaded. Confirm **`Import TRACEWORK project?`** displays the recovery card with accurate **Site Analysis**, **Buildings**, **Connections** (including `⇄ N cross-map` and preserved-source count), and **Drawing / Event Sequence** (stages, changes, overlays), plus both **`Import copy`** and **`Import & open`**.
6. Click **`Import & open`**. Confirm the copy opens as a separate local trace (`(imported copy)`) leaving your original untouched. Verify **Site info**, **buildings**, **cross-map relationships**, **Drawing / Event Sequence** (changes, notes, overlays, and overlay resize/position transforms in **`Drawing overlay viewer`**) all survived intact.
7. Still in **`My Trace`**, open **`Export project`** again and export a scoped JSON (e.g. **`Site Analysis (N)`** or **`Select buildings`**). Confirm the summary pills update to match that scope only.
8. Click **`Import saved JSON`** and choose the scoped JSON. Confirm the **`Scoped export · …`** tag appears in the recovery card with zero structural errors and no dangling drawing/overlay warnings, then click **`Import copy`** and verify it saves cleanly as a separate copy.
9. Confirm **zero Console errors** throughout and return to your original project (or delete the imported test copies from homepage **Your traces** when done).

---

# TRACEWORK — G6 (31 December 2026)

**G6: Combined Map Export.** Built directly on **G5.1** (user requested ensuring **SVG, PNG, PDF, and JSON** can all export the **Full / Combined map** alongside all breakdown maps). **G6 is built and packaged, NOT yet deployed, browser-tested, or user-accepted. G7 has not started.**

- **Full / Combined map export (`js/graph/map-export.js`, `js/app.js`, `css/components.css`):**
  - Added **`Full / Combined map (N)`** as the first scope button in **`Export reasoning map`** (`openMapExport()`) so **SVG · Editable vector**, **PNG · High-resolution image**, **PDF · Vector print**, and **JSON · Scoped trace data** can all export the complete project map (Site Analysis + all buildings + cross-map relationships).
  - Added **`Combined scope`** selector when a project has Site nodes and 2+ buildings with nodes: **`Full map — Site + all buildings (N nodes)`** (default) and **`Site + <Building name> (N nodes)`** pairs.
  - Added swimlane band layout (`bandedPresentationLayout()`), vertical/horizontal cross-band Bézier curves (`crossBandWireGeometry()` + `cubicMidpoint()`), teal cross-map wires (`#0f766e`), midpoint relationship-note pills (`⇄ <note>`), coloured per-card scope tags (teal **`Site`**, violet **`<Building name>`**), **`FULL PROJECT MAP`** / **`COMBINED PROJECT MAP`** badges, and a **`Cross-map`** wire entry in the bottom legend strip (`minWidth: 1080px` when cross-map wires are present).
  - Filenames save as `<project>-full-map.*` for full project exports and `<project>-combined-<building-slug>-map.*` for `Site + <Building>` pair exports.
  - Full-map JSON with **`Hide rejected pathways`** unchecked exports the complete unmodified project JSON (`structuredClone(liveState)`); full-map JSON with **`Hide rejected pathways`** checked uses `buildScopedJsonExport(..., { scope: 'full', omitRejected: true })`; `Site + <Building>` pair JSON uses `buildScopedJsonExport(..., { scope: 'combined' })` preserving Site fields, matching buildings, cross-map edges, and `exportMeta.counts.crossMapEdges`.
- **Dedicated `My Trace` triggers (`js/ui/trace-panel.js`, `js/app.js`, `index.html`):**
  - Added a **`Full map`** tile (**`Full / Combined map`**) with **`Export full map`** inside top-nav **`My Trace`** → **`Saved workspaces`** (showing node count and `⇄ N cross-map` when cross-map edges exist).
  - Updated **`Export map · SVG, PNG, PDF and JSON`** (`#exportMapTraceButton`) in **`My Trace`** to open directly on **`Full / Combined map (N)`** with preview auto-generated.
  - Left D3.1's Workspace **`⇩ Export map`** (`#exportMapButton`), all G4/G5/G5.1 breakdown exports (**`Site Analysis map`**, individual **`Building map`**, **`All buildings`**, **`Multiple buildings (choose)…`**), and **`Export project`** (`openJsonExportModal()`) intact.
- **Cache-busters & exact files changed (7):** Bumped to `g6-combined-map-export` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/graph/map-export.js`, `js/ui/trace-panel.js`). Exact 7 files changed: `index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`.

## GitHub deployment

Upload the **7 changed files** from `TRACEWORK_G6_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G6 — Combined Map Export`**. Hard refresh with **Ctrl + Shift + R**.

## Test G6 (start in top-nav `My Trace`; do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a multi-building test project from homepage **Your traces** (or **Show test projects ▾** → **Site + Building · Short Test**) that has Site Analysis nodes, at least 2 buildings with nodes, and at least one cross-map link (with a relationship note if available).
3. Click top-nav **`My Trace`**. Under **`Saved workspaces`**, confirm the **`Full map`** tile (**`Full / Combined map`**) appears with total node count, `⇄ N cross-map` count (if linked), and the **`Export full map`** button alongside **`Export site map`**, **`Export building map`**, and **`Export all buildings map`**.
4. Click **`Export full map`**. Confirm you stay in **`My Trace`**, **`Export reasoning map`** opens on **`Full / Combined map (N)`** with **`Combined scope`** set to **`Full map — Site + all buildings (N nodes)`**, and the preview renders automatically with:
   - **`FULL PROJECT MAP`** badge and top deep-teal bar,
   - stacked swimlane bands (**`Site Analysis`**, each building, and **`Unassigned`** if present),
   - teal **`Site`** and violet **`<Building name>`** tags on cards,
   - teal cross-map wires connecting bands (with `⇄ <note>` midpoint pills for noted links),
   - bottom legend strip including **`Cross-map`**.
5. Click **`SVG · Editable vector`**, **`PNG · High-resolution image`**, **`PDF · Vector print`**, and **`JSON · Scoped trace data`**. Confirm SVG, PNG, and JSON download as `<project>-full-map.*` and PDF opens A3 landscape print preview showing the full swimlane map cleanly.
6. Toggle **`Hide rejected pathways`** off and on, **`Automatically arrange export`** off and on, and **`Include full map title banner & legend`** off and on; confirm the preview updates live each time.
7. Switch **`Combined scope`** to **`Site + <Building name>`**. Confirm the preview updates to **`COMBINED PROJECT MAP`** with only Site and that building's swimlane band plus cross-map links between them. Export **`SVG`**, **`PNG`**, and **`JSON`** and confirm filenames end in `-combined-<building-slug>-map.*`.
8. Click **`Site Analysis map (N)`** and **`Building map (N)`** (single building, **`All buildings`**, and **`Multiple buildings (choose)…`**) inside the same modal and confirm all breakdown maps still preview cleanly.
9. Close **`Export reasoning map`**. Click **`Export map · SVG, PNG, PDF and JSON`** in the top **`My Trace`** toolbar and confirm it opens directly on **`Full / Combined map (N)`** with preview ready.
10. Click **`Export project`** in the top **`My Trace`** toolbar, confirm **`Full map / project (N)`** (unchecked **`Hide rejected pathways`**) still downloads the complete backup JSON (`tracework-YYYY-MM-DD.json`), then click **`Import saved JSON`** to verify the `-full-map.json` and `-combined-*.json` downloads import as separate copies with **zero structural errors** and **zero Console errors**.

---

# TRACEWORK — G5.1 (31 December 2026)

**G5.1: All Buildings Map & Scoped JSON Export Settings.** Built directly on **G5** (user requested an **All buildings** map export and the same scope settings for **JSON** exports so the whole map is not exported every time). **G5.1 is built and packaged, NOT yet deployed, browser-tested, or user-accepted. G6–G7 have not started.**

- **All buildings & multiple buildings map export (`js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `css/components.css`):**
  - Extended **`Building`** dropdown inside **`Export reasoning map`** (`openMapExport()`) with **`All buildings (N nodes)`** and **`Multiple buildings (choose)…`** (with checkboxes, **`Select all`**, and **`Clear`**) whenever 2+ buildings (including **`Unassigned (Building Design)`**) have nodes.
  - Added optional `scopeTagResolver` to `stateNodeData()` / `createStateMapSnapshot()` so multi-building and all-buildings SVG/PNG/PDF exports label every card with its building name (bottom-right violet tag on reasoning cards, top-right tag on artifact cards).
  - Exports use **`ALL BUILDINGS MAP`** / **`SELECTED BUILDINGS MAP`** badges, dynamic `All buildings (...) · Site: ...` / `Buildings: ... · Site: ...` subtitles, and `-all-buildings-map.*` / `-selected-buildings-map.*` filenames (internal connections only; single-building exports remain unchanged).
  - Added an **`All buildings`** tile with **`Export all buildings map`** inside top-nav **`My Trace`** → **`Saved workspaces`** when 2+ buildings have nodes.
- **Scoped JSON export settings on `Export project` (`js/app.js`, `css/components.css`):**
  - Clicking **`Export project`** (`#exportJsonButton`) in top-nav **`My Trace`** now opens **`Export JSON data`** (`openJsonExportModal()`) with four scope choices: **`Full map / project (N)`**, **`Site Analysis (N)`**, **`All buildings (N)`**, and **`Select buildings`** (checkbox list with **`Select all`** / **`Clear`**).
  - Includes **`Hide rejected pathways`** (unchecked by default so full backups remain intact unless opted in), live node/connection count summary, and exact filename preview.
  - Upgraded `buildScopedJsonExport()` to handle `scope: 'full'` (with optional rejected filtering) and multi/all-building targets (`buildingIds`, `buildingNames`, `allBuildings` recorded in `exportMeta`). **`Full map / project`** with **`Hide rejected pathways`** unchecked exports the exact original full-project JSON via `exportProject()`.
  - Updated **`JSON · Scoped trace data`** inside **`Export reasoning map`** to pass multi/all-building selections consistently.
- **Preserved baselines:** Left D3.1's Workspace **`⇩ Export map`** (`#exportMapButton`) untouched with no new Workspace export buttons. Cache-busters bumped to `g5-1-all-buildings-json-scope` in `index.html` (`css/components.css`, `js/app.js`) and `js/app.js` (`js/graph/map-export.js`, `js/ui/trace-panel.js`).
- **Exact files changed (7):** `index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`.

## GitHub deployment

Upload the **7 changed files** from `TRACEWORK_G5.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G5.1 — All Buildings Map & Scoped JSON Export Settings`**. Hard refresh with **Ctrl + Shift + R**.

## Test G5.1 (start in top-nav `My Trace`; do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a multi-building test project from homepage **Your traces** (or **Show test projects ▾** → **Site + Building · Short Test**).
3. Click top-nav **`My Trace`**. Under **`Saved workspaces`**, confirm an **`All buildings`** tile appears with **`Export all buildings map`** when 2+ buildings have nodes.
4. Click **`Export all buildings map`**. Confirm you stay in **`My Trace`**, **`Export reasoning map`** opens on **`Building map (N)`** with **`All buildings (N nodes)`** selected, the preview renders with **`ALL BUILDINGS MAP`** badge, building name tags on each card, bottom ontology/wire legend, and `-all-buildings-map` scope description.
5. Export **`SVG · Editable vector`**, **`PNG · High-resolution image`**, and **`JSON · Scoped trace data`**. Confirm filenames end in `-all-buildings-map.*`.
6. Change the **`Building`** dropdown to **`Multiple buildings (choose)…`**. Confirm checkboxes appear with **`Select all`** and **`Clear`**. Uncheck one building and confirm preview, badge (**`SELECTED BUILDINGS MAP`**), and node counts update live. Switch back to a single building and confirm no redundant building tag appears on cards.
7. Close **`Export reasoning map`**. Still in **`My Trace`**, click **`Export project`** in the top toolbar. Confirm **`Export JSON data`** opens with **`Full map / project (N)`**, **`Site Analysis (N)`**, **`All buildings (N)`**, and **`Select buildings`**, and **`Hide rejected pathways`** unchecked by default.
8. Test **`Site Analysis (N)`**, **`All buildings (N)`**, and **`Select buildings`** (check/uncheck individual buildings) in **`Export JSON data`**, confirm live node/connection counts and filename preview update, then export one scoped JSON.
9. Click **`Import saved JSON`**, select the exported **`All buildings`** or **`Select buildings`** JSON file, and confirm it passes validation with **zero structural errors** and imports as a separate copy containing only the chosen building(s) and internal edges.
10. Open **`Export project`** again, keep **`Full map / project (N)`** selected with **`Hide rejected pathways`** unchecked, click **`Export JSON`**, and confirm full backup JSON downloads cleanly (`tracework-YYYY-MM-DD.json`) with **zero Console errors**.

---

# TRACEWORK — G5 (31 December 2026)

**G5: Building Map Export & Scoped JSON Export.** Built directly on **G4** (G4 packaged; user confirmed export workflow stays in top-nav **`My Trace`** and requested scoped JSON export alongside SVG/PNG/PDF). **G5 is built and packaged, NOT yet deployed, browser-tested, or user-accepted. G6–G7 have not started.**

- **Building Design map export (`js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `css/components.css`):**
  - Extended `openMapExport()` (**`Export reasoning map`**) with a violet **`Building map (N)`** scope button and a **`Building`** selector listing every named building (plus **`Unassigned (Building Design)`** when unassigned nodes exist).
  - Exports individual Building Design maps via `createStateMapSnapshot()` with a violet top accent bar (`#6d4aff`), **`BUILDING DESIGN MAP`** badge, project title, `Building: <name>` (plus optional `· Site: <name>`) subtitle, metadata count, and bottom ontology/wire legend strip.
  - Filenames save as `<project>-building-<slug>-map.svg` / `.png` / `.json` (avoiding duplicate `building-building-` prefixes; unassigned saves as `-building-unassigned-map.*`). High-resolution PNG uses `scale: 3` (clamped safely by `8192px` / `24MP`).
  - Added violet **`Export building map`** buttons inside top-nav **`My Trace`** → **`Saved workspaces`** for every building with nodes and for **`Unassigned (Building Design)`** (auto-renders preview on open).
- **Scoped JSON export across Current view, Site Analysis, and Building Design (`js/graph/map-export.js`, `js/app.js`, `css/components.css`, `index.html`):**
  - Added **`JSON · Scoped trace data`** (`exportMapJSON()`) as the 4th export button in a balanced 2×2 grid alongside **`SVG · Editable vector`**, **`PNG · High-resolution image`**, and **`PDF · Vector print`**.
  - Exports only the nodes, internal connections (no broken cross-map edges), relevant hotspots, scope-matched drawing stages, comments, and `exportMeta` matching the active preview and **`Hide rejected pathways`** toggle. Output passes `auditProject()` and re-imports cleanly via **`My Trace`** → **`Import saved JSON`** without overwriting existing traces.
  - Full-project **`Export project`** in **`My Trace`** remains unchanged.
- **Stay inside `My Trace` & defensive snapshot hardening (`index.html`, `js/app.js`, `js/graph/map-export.js`):**
  - Updated **`Export map · SVG, PNG, PDF and JSON`** (`#exportMapTraceButton`) in **`My Trace`** so clicking it opens **`Export reasoning map`** directly inside **`My Trace`** without switching back to **Workspace**.
  - Left D3.1's existing **`⇩ Export map`** (`#exportMapButton`) in **Workspace** untouched; added no new export buttons to **Workspace**.
  - Fixed `nodeData()` in `js/graph/map-export.js` to clamp card width before wrapping text, routed hidden-workspace **`Current view`** snapshots through `createStateMapSnapshot(currentViewTrace(liveState))`, and parameterised `emptyMessage` in `createStateMapSnapshot()`.
- **Exact files changed (7):** `index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G4 saved records remain untouched.

## GitHub deployment

Upload the **7 changed files** from `TRACEWORK_G5_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G5 — Building Map Export`**. Hard refresh with **Ctrl + Shift + R**.

## Test G5 (start in top-nav `My Trace`; do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a multi-building test project from homepage **Your traces** (or **Show test projects ▾** → **Site + Building · Short Test**).
3. Click top-nav **`My Trace`**. Confirm the top toolbar shows **`Export project`**, **`Import saved JSON`**, **`Project check`**, **`Export map · SVG, PNG, PDF and JSON`**, and **`Reset local data`**. Confirm **`Saved workspaces`** shows **`Export site map`** on the **Site Analysis** tile and violet **`Export building map`** buttons on each building tile that has nodes (and on **`Unassigned (Building Design)`** if present).
4. Click **`Export building map`** on a building tile. Confirm you stay inside **`My Trace`**, **`Export reasoning map`** opens directly on **`Building map (N)`** with that building selected in the **`Building`** dropdown, the preview already rendered with the violet **`BUILDING DESIGN MAP`** badge, `Building: <name>` subtitle, ontology/wire legend strip, and a 2×2 export format grid (**`SVG`**, **`PNG`**, **`PDF`**, **`JSON`**).
5. Switch the **`Building`** dropdown to a second building and confirm the preview and description update live to that building's nodes and connections. Toggle **`Hide rejected pathways`**, **`Automatically arrange export`**, and **`Include building title banner & legend`**; confirm the preview updates live each time.
6. Click **`SVG · Editable vector`**, **`PNG · High-resolution image`**, **`PDF · Vector print`**, and **`JSON · Scoped trace data`**. Confirm SVG, PNG (high-res), and JSON download with `-building-<slug>-map.*` filenames (no duplicate `building-building-` prefix), and PDF opens A3 landscape print preview.
7. Switch scope to **`Site Analysis map (N)`** and **`Current view`** inside the same modal; confirm preview works without leaving **`My Trace`** and export **`JSON · Scoped trace data`** for each.
8. Close the modal. Still in **`My Trace`**, click **`Import saved JSON`**, select the Building scoped JSON you downloaded in step 6, and confirm it passes validation with **zero structural errors** and imports cleanly as a separate copy showing only that building's nodes and internal edges (no empty **Site Analysis · 0 nodes** card).
9. Click **`Export map · SVG, PNG, PDF and JSON`** in the **`My Trace`** toolbar and confirm it opens the modal while keeping you on **`My Trace`**. Click **`Export project`** and confirm full-project JSON export still works with **zero Console errors**.

---

# TRACEWORK — G4 (31 December 2026)

**G4: Site Map Export.** Built directly on **G3.1** (user passed G3/G3.1 on 31 Dec 2026 and authorised advancing to G4). **G4 is built and packaged, NOT yet deployed, browser-tested, or user-accepted. G5–G7 have not started.**

- **Presentation-quality Site Analysis Map export (`js/graph/map-export.js`, `js/app.js`):**
  - Added `createStateMapSnapshot()` in `js/graph/map-export.js` to render all Site Analysis nodes and internal Site connections straight from project state as vector SVG, high-resolution PNG (`scale: 3`, clamped safely by `8192px` / `24MP` limits), or vector print PDF (A3 landscape).
  - Exports include a clean presentation header (`SITE ANALYSIS MAP` badge, top teal accent bar, project title, optional `Site: <name> · <location>` subtitle, framework/mode/node/connection count) and an optional bottom ontology + wire status legend strip (`minWidth: 980px` so labels never clip on small maps).
  - Updated `renderCardSvg()` (shared by both `Current view` and state-based exports) so **`Drawing Stage`** cards render in their warm amber/ochre palette (`#2b2117` / `#e09f3e` / `#fef3c7`) instead of slate-teal **`Image / Reference`**.
  - Filenames include `-site-map.svg` / `-site-map.png` for Site Analysis exports while preserving `-map.svg` / `-map.png` for **`Current view`**.
- **Export scope switcher & direct `My Trace` trigger (`js/app.js`, `js/ui/trace-panel.js`, `css/components.css`):**
  - Added **`Current view`** / **`Site Analysis map (N)`** scope buttons and **`Include site title banner & legend`** toggle inside **`Export reasoning map`** (`openMapExport()`). Automatically defaults to **`Site Analysis map`** when opened from **Site Analysis** workspace or via **`Export site map`**.
  - Added **`Export site map`** button directly inside the **Site Analysis** tile under top-nav **`My Trace`** → **`Saved workspaces`** (auto-generates the preview on open).
  - Existing **`Current view`** DOM-based export remains intact.
- **Exact files changed (7):** `index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G3.1 saved records remain untouched.

## GitHub deployment

Upload the **7 changed files** from `TRACEWORK_G4_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/graph/map-export.js`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G4 — Site Map Export`**. Hard refresh with **Ctrl + Shift + R**.

## Test G4 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a test project from homepage **Your traces** (or **Show test projects ▾** → **Site + Building · Short Test**) that has **Site Analysis** nodes (and optionally a **Site name** / **Site location**).
3. In **Workspace**, switch **Workspace** to **`Site Analysis`** and click **`⇩ Export map`**. Confirm **`Export reasoning map`** opens with **`Site Analysis map (N)`** selected in teal and **`Include site title banner & legend`** checked.
4. Click **`Preview map`**. Confirm the preview shows the **`SITE ANALYSIS MAP`** badge, top teal bar, project title, `Site: <name> · <location>` subtitle (if filled), all Site Analysis nodes & internal wires (no Building Design nodes), and the bottom ontology/wire legend strip.
5. Toggle **`Hide rejected pathways`**, **`Automatically arrange export`**, and **`Include site title banner & legend`**; confirm the preview updates live each time.
6. Click **`SVG · Editable vector`**, **`PNG · High-resolution image`**, and **`PDF · Vector print`**. Confirm SVG and PNG download as `<project>-site-map.svg` / `<project>-site-map.png` (crisp high-res) and PDF opens A3 print preview.
7. Go to top-nav **`My Trace`** → **`Saved workspaces`** and click **`Export site map`** on the **Site Analysis** tile. Confirm the modal opens directly on **`Site Analysis map (N)`** with preview already rendered.
8. Switch the modal toggle to **`Current view`** (or open **`⇩ Export map`** from **Building Design**), preview, and confirm existing **`Current view`** export still works with **zero Console errors**.

---

# TRACEWORK — G3.1 (31 December 2026)

**G3.1: Drawing Overlay Resize & Alignment.** Built directly on **G3** (G3 tested by user 31 Dec 2026; resize/alignment and disabled-button styling requested as G3.1). **G3.1 is built and packaged, NOT yet deployed, browser-tested, or user-accepted. G4–G7 have not started.**

- **PowerPoint-style corner resize & drag alignment for both overlay layers (`js/app.js`, `css/components.css`):**
  - Added layer selector toolbar above the overlay viewport: **`Adjust Top`** (amber frame), **`Adjust Base`** (blue frame), **`Hide frame`**, and **`Reset fit`**.
  - Added a live selection frame with 4 corner handles (`nw`, `ne`, `sw`, `se`) and a size pill (`Top · 100%` / `Base · 100%`). Drag inside the frame to reposition; drag any corner handle to resize proportionally with the opposite corner pinned (`0.15x`–`4.0x`).
  - Kept `#overlayBaseImg` and `#overlayTopImg` as direct siblings inside `#overlayViewport` (no stacking-context wrapper) so **`Multiply (linework)`** blending works accurately while resizing or moving either image.
  - **`Swap base / top`** swaps both layers' saved transforms so aligned drawings remain in place. **`Save overlay settings`** persists `overlayBaseTransform` and `overlayTopTransform` (`cx`, `cy`, `scale`) alongside `overlayBaseId`, `overlayOpacity`, and `overlayBlendMode`.
- **Disabled button clarity (`css/components.css`, `js/app.js`):**
  - Added `.drawing-overlay-mode-btn:disabled` styling (muted grey, `opacity: .45`, `cursor: not-allowed`) and descriptive hover tooltips on **`Stage comparison`** and **`Uploaded overlay layer`** so locked buttons are immediately distinguishable from clickable ones.
- **Exact files changed (5):** `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/ui/trace-panel.js` stays at `g3-drawing-overlays`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G3 saved records remain untouched.

## GitHub deployment

Upload the **5 changed files** from `TRACEWORK_G3.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G3.1 — Drawing Overlay Resize & Alignment`**. Hard refresh with **Ctrl + Shift + R**.

## Test G3.1 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a test project from homepage **Your traces** (or **Show test projects ▾** → **Site + Building · Short Test**) with at least **2 drawing stages**.
3. Open top-nav **`My Trace`** → **`Drawing / Event Sequence`** and click **`Overlay compare`** (or **`Overlay`** on Stage 2).
4. Confirm **`Uploaded overlay layer`** now appears **greyed out with a `not-allowed` cursor** when the active stage has no uploaded overlay PNG (hover to see the tooltip explaining why).
5. Confirm **`Adjust Top`** is active with an **amber selection frame** and 4 corner handles (`Top · 100%`). Drag inside the frame to move the top image and drag any corner handle to resize it proportionally while keeping the opposite corner pinned.
6. Click **`Adjust Base`**. Confirm the selection frame switches to **blue** (`Base · 100%`). Move and resize the base image so both drawings line up.
7. Click **`Hide frame`** to inspect the clean alignment (confirm **`Multiply (linework)`** and **`Overlay opacity`** still blend cleanly). Click **`Save overlay settings`**, close the modal, reopen **`Overlay`**, and confirm both image sizes/positions persisted.
8. Click **`Reset fit`** to confirm both layers snap back to centered `100%`, and click **`Swap base / top`** after resizing to confirm positions swap cleanly with **zero Console errors**.

---

# TRACEWORK — G3 (31 December 2026)

**G3: Drawing Overlays.** Built directly on the user-accepted **G2.2** baseline (all G2.2 live browser tests passed). **G3 is not yet deployed, browser-tested, or user-accepted. G4–G7 have not started.**

- **Interactive transparent drawing overlay viewer (`js/app.js`, `js/ui/trace-panel.js`, `css/components.css`):**
  - Added **`Drawing overlay viewer`** (`openDrawingOverlayModal()`) accessible via **`Overlay compare`** / **`Overlay`** on **My Trace** → **`Drawing / Event Sequence`**, **`Compare overlay`** in the **Drawing Stage** **Guidance** inspector, and **`Compare overlay`** inside the **`Open drawing ↗`** preview modal.
  - Supports **Stage comparison** (reuses existing `state.drawingSequence` images with **zero extra localStorage cost**) with selectable **Base drawing (bottom)** and **Active drawing (top)**, **Overlay opacity** slider (`0%`–`100%`), **Blend mode** (`Multiply (linework)` / `Normal (fade)`), **`Swap base / top`**, and **`Save overlay settings`** (`overlayBaseId`, `overlayOpacity`, `overlayBlendMode`) alongside the stage's recorded **What changed** and **Reasoning**.
- **Optional transparent overlay layer per stage (`js/app.js`, `css/components.css`):**
  - Added a collapsible **`Transparent overlay layer (optional)`** section inside **`Add drawing stage`** / **`Edit drawing stage`** supporting PNG/WebP/JPEG overlay upload (preserving alpha transparency in PNG/WebP under a `360KB` per-overlay guard and existing `3.2MB` project budget), preview + **`Remove overlay`**, **Default overlay opacity**, and **Default blend mode**.
  - Added **`Overlay`** / **`Overlay linked`** corner badges and overlay count summary inside **My Trace** → **`Drawing / Event Sequence`**. Existing G1–G2.2 records stay intact with zero migration.
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G2.2 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_G3_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G3 — Drawing Overlays`**. Hard refresh with **Ctrl + Shift + R**.

## Test G3 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a test project from homepage **Your traces** (or **Show test projects ▾** → **Site + Building · Short Test**) that has at least **2 drawing stages** (add a second via **`＋ Drawing stage`** if needed).
3. Open top-nav **`My Trace`** → **`Drawing / Event Sequence`**. Confirm **`Overlay compare`** appears in the section header and **`Overlay`** appears on each drawing stage card.
4. Click **`Overlay compare`** (or **`Overlay`** on Stage 2). Confirm the **`Drawing overlay viewer`** opens with **Stage 1** as Base and **Stage 2** as Top, displaying any recorded **What changed** and **Reasoning** below.
5. Drag **`Overlay opacity`** between `0%` and `100%`, toggle **`Blend mode`** between **`Multiply (linework)`** and **`Normal (fade)`**, and click **`Swap base / top`**. Click **`Save overlay settings`** and confirm the **`Overlay settings saved.`** toast appears and the card shows **`Overlay linked`**.
6. In **Workspace**, select a **Drawing Stage** node and confirm **`Compare overlay`** appears in **Guidance** (and inside **`Open drawing ↗`** preview).
7. Click **`Edit drawing stage`**, expand **`Transparent overlay layer (optional)`**, upload a PNG/WebP overlay image, click **`Save changes`**, then reopen **`Overlay`** and toggle between **`Stage comparison`** and **`Uploaded overlay layer`**. Confirm **zero Console errors** throughout.

---

# TRACEWORK — G2.2 (31 December 2026)

**G2.2: Image / Reference Modal Layout & Slate-Teal Theme.** Built directly on **G2.1** (live on GitHub Pages via #147; all G2.1 browser tests passed). **G2.2 is not yet deployed, browser-tested, or user-accepted. G3–G7 have not started.**

- **Neater stacked `Image / Reference` modal matching `Drawing Stage` (`js/app.js`, `css/components.css`):**
  - Added `.image-ref-modal` to `openImageReferenceUploader()` (**`Add Image / Reference`**, **`Edit Image / Reference`**, **`Replace Image / Reference`**) and the non-drawing `image-reference` preview branch of `openSavedArtifact()`.
  - Added `.is-image-ref` to `#refUploadDrop` for cohesive cool slate-teal styling (`#f0f9f7` background, `#2f7d7a` dashed border, `#174c52` text, `#cdebe6` dragover) matching **`Image / Reference`** cards on the canvas.
  - Stacked **Node title**, **Origin**, and **Attribution or reference** full-width with consistent borders, focus rings, preview image border, and slate-teal **`Save reference changes`** / **`Add reference node`** / **`Edit reference`** buttons.
  - **Drawing Stage** amber/orange modals remain unchanged.
- **Exact files changed (5):** `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/ui/trace-panel.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G2.1 saved records remain untouched.

## GitHub deployment

Upload the **5 changed files** from `TRACEWORK_G2.2_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G2.2 — Image / Reference Modal Layout & Slate-Teal Theme`**. Hard refresh with **Ctrl + Shift + R**.

## Test G2.2 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a test project from homepage **Your traces** (or **Show test projects ▾** → **Site + Building · Short Test**).
3. Double-click an existing **`Image / Reference`** node (or click **`＋ Image / Reference`**) to open **`Edit Image / Reference`** / **`Add Image / Reference`**. Confirm **Node title**, **Origin**, and **Attribution or reference** now stack cleanly full-width below the image preview in cool **slate-teal**, matching the layout of **`Edit drawing stage`**.
4. Confirm the drop box and **`Save reference changes`** / **`Add reference node`** button are styled in matching slate-teal, and click **`Open reference ↗`** to confirm the preview modal also matches.
5. Double-click a **`Drawing Stage`** node to confirm it still renders in warm **amber/orange** with **zero Console errors**.

---

# TRACEWORK — G2.1 (30 December 2026)

**G2.1: Drawing Stage Orange Theme, Refresh Stay-on-Page & Manual Save Button.** Built directly on **G2**. **G2.1 is not yet deployed, browser-tested, or user-accepted. G3–G7 have not started.**

- **Orange/amber theme for all Drawing Stage boxes & insert box (`js/app.js`, `css/components.css`):**
  - Restyled `#drawingStageDrop` (`.ref-upload-drop.is-drawing-stage`) in **`Add drawing stage`** / **`Edit drawing stage`** from green to warm amber/orange (`#fffbeb` background, `#d97706` dashed border, `#92400e` text, `#fde68a` dragover).
  - Stacked all modal fields cleanly full-width inside `.drawing-stage-modal` with warm amber borders, focus rings, preview image border, and **`Save changes`** / **`Add drawing stage`** button styling.
  - Warmed up **My Trace** **`Drawing / Event Sequence`** card borders and thumbnail backdrops to match. Regular **`Image / Reference`** modals remain unchanged in cool slate-teal.
- **Refresh stays on the same page / workspace (`js/app.js`):**
  - Stored `{ view, projectId }` in tab-scoped `sessionStorage` (`tracework-last-view-v1`) on view switches and cleared it when returning home via the **TRACEWORK** logo. Refreshing (**F5** / **Ctrl + Shift + R**) from **Workspace**, **Pathway Bank**, **My Trace**, or **Discussion** reopens the same project and view (including saved Workspace/Building/Map mode/zoom/scroll/hotspot).
- **Manual **`Save`** button (`index.html`, `css/components.css`, `js/app.js`):**
  - Restored compact **`Save`** (`#saveProjectNowButton`) beside **`Saved locally`** in the top bar whenever a project is open, calling `flushProjectSave({withViewport:true})` with toast feedback.
- **Exact files changed (5):** `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/ui/trace-panel.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G2 saved records remain untouched.

## GitHub deployment

Upload the **5 changed files** from `TRACEWORK_G2.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G2.1 — Drawing Stage Orange Theme, Refresh Stay-on-Page & Manual Save Button`**. Hard refresh with **Ctrl + Shift + R**.

## Test G2.1 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a test project from homepage **Your traces** (or **Show test projects ▾** → **Site + Building · Short Test**). Confirm **`Save`** appears beside **`Saved locally`** in the top bar (and is hidden on the homepage).
3. In **Workspace**, click **`Save`** and confirm the **`Saved locally.`** toast appears.
4. Double-click a **Drawing Stage** node (or click **`＋ Drawing stage`**). Confirm the insert/drop box is **orange/amber** (not green), all fields stack cleanly full-width below the image preview, and **`Save changes`** / **`Add drawing stage`** is styled in warm amber. Also verify a regular **`Image / Reference`** modal remains cool green/slate-teal.
5. Refresh the page (**F5** or **Ctrl + Shift + R**) directly from **Workspace** and confirm it stays on **Workspace** in the same project (same workspace/building/map mode). Switch to top-nav **`My Trace`**, refresh again, and confirm it stays on **`My Trace`**.
6. Click the **TRACEWORK** logo to return home, refresh on the homepage, and confirm it stays on the homepage with **zero Console errors** throughout.

---

# TRACEWORK — G2 (30 December 2026)

**G2: Drawing Changes.** Built directly on the user-accepted **G1.3** baseline (all G1.3 live browser tests passed). **G2 is not yet deployed, browser-tested, or user-accepted. G3–G7 have not started.**

- **What changed & reasoning behind each change (`js/app.js`, `js/ui/trace-panel.js`, `css/components.css`):**
  - Added two optional fields to `openDrawingStageModal()` (**`Add drawing stage`** / **`Edit drawing stage`**): **What changed from previous drawing** (`changeSummary`) and **Reasoning behind this change** (`changeReasoning`), plus a subtle comparison banner (`Comparing against Stage N: <title>`) whenever adding or editing Stage 2+.
  - Stored both fields non-destructively on `state.drawingSequence` items (defaults to `''` for existing G1–G1.3 stages with zero migration; `note` stays preserved).
  - Updated **`Drawing / Event Sequence`** in top-nav **`My Trace`** to show a `X changes logged` counter, amber-tinted change records with **`From Stage N`** labels (**What changed:** / **Reasoning:**), and a one-click **`＋ Record change from Stage N`** (or **`＋ Record initial change / reasoning`**) button when a stage has no recorded change yet.
- **Drawing Stage inspector, preview & double-click (`js/app.js`):**
  - Selecting a **Drawing Stage** node on the **Workspace** canvas now shows **`Drawing Stage · Stage N of M`**, its **`Drawing changes`** section, **`Edit drawing stage`**, **`Preview`**, and **`Add another drawing`** inside **`Guidance`**.
  - Clicking **`Open drawing ↗`** now shows the stage's recorded changes and an **`Edit drawing stage`** button.
  - Double-clicking a **Drawing Stage** node now opens **`Edit drawing stage`** directly (regular **`Image / Reference`** nodes continue opening **`Edit Image / Reference`**).
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G1.3 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_G2_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G2 — Drawing Changes`**. Hard refresh with **Ctrl + Shift + R**.

## Test G2 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a test project (homepage → **Show test projects ▾** → **Site + Building · Short Test** or reopen a saved test copy from homepage **Your traces**).
3. In **Workspace**, click **`＋ Drawing stage`** to add **Stage 1** (or double-click your existing **Drawing Stage** node to verify it opens **`Edit drawing stage`** instead of **`Edit Image / Reference`**).
4. Add a **second** drawing stage via **`＋ Drawing stage`**. Confirm the modal displays **`Comparing against Stage 1: <title>`** and the two optional fields: **What changed from previous drawing** and **Reasoning behind this change**. Fill both in and click **`Add drawing stage`**.
5. Select the **Stage 2** node on the **Workspace** canvas and check **Guidance**: confirm it displays **`Drawing Stage · Stage 2 of 2`**, **`Comparing against Stage 1`**, **What changed**, **Reasoning**, and **`Edit drawing stage`**. Click **`Open drawing ↗`** on the card and confirm the preview modal also displays the recorded change and reasoning.
6. Open top-nav **`My Trace`** → **`Drawing / Event Sequence`**. Confirm the header shows **`2 stages · 1 change logged`** (or **`2 changes logged`** if Stage 1 has one), **Stage 2** shows the amber change box with **`From Stage 1`**, and **Stage 1** shows **`＋ Record initial change / reasoning`** if empty. Click **`←`** to reorder **Stage 2** to **Stage 1** and confirm the **`From Stage`** label updates dynamically to the new order.
7. Hard refresh (**Ctrl + Shift + R**), reopen the test project, and confirm both drawing changes and reasoning persist cleanly with **zero Console errors** throughout.

---

# TRACEWORK — G1.3 (29 December 2026)

**G1.3: Distinct Drawing Stage Node Colour & My Trace Toolbar Cleanup.** Built directly on **G1.2**. **G1.3 is not yet deployed, browser-tested, or user-accepted. G2–G7 have not started.**

- **Distinct Drawing Stage node colour (`js/graph/graph-renderer.js`, `css/graph.css`):** Drawing stage cards (`meta.drawingStageId`) now render with class `.is-drawing-stage` / `data-drawing-stage="true"`, header **`Drawing Stage`**, button **`Open drawing ↗`**, and a warm amber/ochre dark card palette (`#2b2117` background, `#7c5829` border, `#e09f3e` accent/port, `#f7cf86` header, `#fef3c7` / `#78350f` provenance pill, amber selected halo) so they are immediately distinct from cool slate-teal **`Image / Reference`** nodes and match the `is-drawing` badge in top-nav **My Trace**.
- **Removed duplicate **`＋ Add drawing stage`** button from My Trace header (`index.html`, `js/app.js`):** Removed `#addDrawingStageButton` from the top-right **My Trace** toolbar (`.trace-actions`) and its listener in `js/app.js`, leaving **`Export project`**, **`Import saved JSON`**, **`Project check`**, **`Export map · SVG, PNG and PDF`**, and **`Reset local data`** untouched. Adding drawing stages stays available in **Workspace** via **`＋ Drawing stage`**.
- **Exact files changed (6):** `index.html`, `css/graph.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/components.css`, `js/ui/trace-panel.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G1.2 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_G1.3_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/graph.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G1.3 — Drawing Stage Colour & My Trace Toolbar Cleanup`**. Hard refresh with **Ctrl + Shift + R**.

## Test G1.3 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open a test project (homepage → **Show test projects ▾** → **Site + Building · Short Test** or reopen a saved test copy from homepage **Your traces**).
3. In **Workspace**, confirm your existing or newly added **Drawing Stage** node displays in the **warm amber/ochre palette** with header **`Drawing Stage`** and **`Open drawing ↗`**, clearly distinct from the teal-slate **`Image / Reference`** node.
4. Click top-nav **My Trace**. Confirm **`＋ Add drawing stage`** is no longer in the top action bar beside **`Export project`**.
5. Confirm the **`Drawing / Event Sequence`** card still displays your saved drawing stages cleanly and **zero Console errors** appear throughout.

---

# TRACEWORK — G1.2 (29 December 2026)

**G1.2: Simplified Drawing Stage Modal & Workspace Node Creation.** Built directly on **G1.1**. **G1.2 is not yet deployed, browser-tested, or user-accepted. G2–G7 have not started.**

- **Simplified modal (`js/app.js`):** Trimmed **`Add drawing stage`** / **`Edit drawing stage`** down to the same 3 fields as **`Add Image / Reference`**: **Node title**, **Origin**, and **Attribution or reference**. Workspace scope, reasoning stage, and linked node are derived automatically behind the scenes (preserving existing values on edit).
- **Workspace node creation (`js/app.js`):** Fixed the bug where adding a drawing stage only saved to `state.drawingSequence` (visible in top-nav **My Trace**) without creating a node on the **Workspace** canvas. Saving now creates/updates a linked visual source node on the canvas (`meta.drawingStageId`) **and** keeps `state.drawingSequence` in sync, calling `renderWorkspace()` and `refreshTraceDashboard()`.
- **Exact files changed (4):** `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/*`, `js/ui/trace-panel.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `js/graph/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G1.1 saved records remain untouched.

## GitHub deployment

Upload the **4 changed files** from `TRACEWORK_G1.2_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G1.2 — Simplified Drawing Stage Modal & Workspace Node`**. Hard refresh with **Ctrl + Shift + R**.

## Test G1.2 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen a saved test copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** with no project open).
3. In **Workspace**, click **`＋ Drawing stage`** beside **`＋ Image / Reference`**. Confirm the modal shows only the drop zone, **Node title**, **Origin**, and **Attribution or reference** (matching **`Add Image / Reference`**).
4. Upload a PNG/JPEG/WebP image, enter a **Node title** (e.g. `Ground floor massing v1`), choose an **Origin**, optionally enter **Attribution or reference**, and click **`Add drawing stage`**.
5. Confirm the new drawing node **appears immediately on the Workspace canvas** (and links to the selected reasoning node if one was selected beforehand).
6. Open top-nav **My Trace** and confirm the same stage appears inside **`Drawing / Event Sequence`**, the **`Drawings`** tile increments, and editing the stage updates both the sequence card and the canvas node.
7. Confirm **zero Console errors** throughout.

---

# TRACEWORK — G1.1 (29 December 2026)

**G1.1: Drawing Stage Button in Command Line.** Built directly on **G1**. **G1.1 is not yet deployed, browser-tested, or user-accepted. G2–G7 have not started.**

- **Command line shortcut (`index.html`, `js/app.js`):** Added **`＋ Drawing stage`** (`#drawingStageDockButton`) in the workspace command line (`.thought-actions`) directly beside **`＋ Image / Reference`**, wired to the existing `openDrawingStageModal()` flow so drawing stages can be added directly from **Workspace** as well as from top-nav **My Trace**.
- **Exact files changed (4):** `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/*`, `js/ui/trace-panel.js`, `js/ui/workspace.js`, `js/ui/panels.js`, `js/core/*`, `js/graph/*`, `data/*`, ontology, frameworks, and all D3.1/E1–G1 saved records remain untouched.

## GitHub deployment

Upload the **4 changed files** from `TRACEWORK_G1.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G1.1 — Drawing Stage Command Line Button`**. Hard refresh with **Ctrl + Shift + R**.

## Test G1.1 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen a saved test copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** with no project open).
3. In **Workspace**, check the bottom command line beside **`＋ Image / Reference`**. Confirm **`＋ Drawing stage`** sits cleanly beside it with aligned height and no clipping or overlap (check both normal and narrower window widths).
4. Click **`＋ Drawing stage`** in the command line. Confirm the **`Add drawing stage`** modal opens with the current **Workspace scope** preselected. Upload a PNG/JPEG/WebP image, enter a **Drawing title**, choose a **Reasoning stage**, and click **`Add drawing stage`**.
5. Open top-nav **My Trace** and confirm the new drawing stage appears inside **`Drawing / Event Sequence`**, the **`Drawings`** tile in **`Saved workspaces`** increments, and homepage **Your traces** reflects the updated drawing count.
6. Confirm **zero Console errors** throughout.

---

# TRACEWORK — G1 (29 December 2026)

**G1: Drawing / Event Sequence.** Built directly on the user-accepted **F6.3** baseline (all F6.3 live browser tests passed). **G1 is not yet deployed, browser-tested, or user-accepted. G2–G7 have not started.**

- **Drawing / Event Sequence inside top-nav `My Trace` (`index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`):**
  - Added a dedicated **`＋ Add drawing stage`** button (`#addDrawingStageButton`) in the `My Trace` header bar and a full-width **`Drawing / Event Sequence`** card inside `renderTraceDashboard(state)` (with an empty-state callout and card-header **`＋ Add drawing stage`** button so it is visible even on empty projects).
  - Stored drawing stages non-destructively on `state.drawingSequence` (no new ontology `Event` node type; all existing D3.1/E1–F6.3 ontology, frameworks, nodes, edges, and saved projects remain untouched).
  - Each stage supports a compressed PNG/JPEG/WebP image (same `900px` / JPEG `.72`→`.48` / `760KB` per-image / `3.2MB` project storage guard as Image / Reference nodes), **Drawing title**, **Workspace scope** (`Combined / Project`, `Site Analysis`, or any named Building), **Reasoning stage** (`General stage`, `Input`, `Interpretation`, `Grounding`, `Spatial consequence`, `Evaluation`, `Goal`, `Note`), optional **Linked reasoning node**, optional **Short note**, and optional **Source reference**.
  - Added **`←` / `→`** stage reordering, **`Edit`**, and **`Delete`** controls with synchronous `flushProjectSave({withViewport:false})` and history log entries (`Drawing stage added`, `Drawing stage updated`, `Drawing stage moved`, `Drawing stage deleted`).
  - Added a **`Drawings`** tile inside **`Saved workspaces`** in top-nav `My Trace` and `N drawing(s)` metadata in `projectWorkspaceSummary()` on homepage **`Your traces`** and `My Trace` library cards.
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/state.js`, `js/core/storage.js`, `js/core/trace-model.js`, `js/graph/*`, `js/ui/workspace.js`, `js/ui/panels.js`, `data/*`, ontology, frameworks, and all D3.1/E1–F6.3 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_G1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`G1 — Drawing / Event Sequence`**. Hard refresh with **Ctrl + Shift + R**.

## Test G1 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen a saved test copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** with no project open).
3. Click top-nav **My Trace**. Confirm **`＋ Add drawing stage`** appears in the top action bar and the **`Drawing / Event Sequence`** card appears with **`0 stages`** and an empty-state message.
4. Click **`＋ Add drawing stage`**. Upload or drop a PNG/JPEG/WebP architectural drawing, enter a **Drawing title** (e.g. `Site massing v1`), select **Workspace scope** (`Site Analysis`), **Reasoning stage** (`Grounding`), optionally link a node and add a short note/source, and click **`Add drawing stage`**. Confirm **Stage 1** appears with thumbnail, badges, and a **`Drawings`** tile inside **`Saved workspaces`**.
5. Add a second drawing stage (e.g. `Building A layout v1`, scope `Building · Building A`, stage `Spatial consequence`). Click **`←`** on **Stage 2** and confirm it moves to **Stage 1** (and history updates). Click **`Edit`** on one stage, change its title or note, click **`Save changes`**, and confirm it updates without replacing the image.
6. Hard refresh (**Ctrl + Shift + R**). Confirm homepage **Your traces** shows **`2 drawings`** on the card, reopen the project, open top-nav **My Trace**, and confirm both drawing stages, order, badges, and notes persist.
7. Delete one stage with **`Delete`** → **`Delete stage`**, confirm the count decrements cleanly and reasoning nodes remain untouched, and confirm **zero Console errors** throughout.

---

# TRACEWORK — F6.3 (29 December 2026)

**F6.3: Workspace Selector & Lock Button Fix.** Built directly on F6.2 (all other F6.2 checks passed in browser testing). **F6.3 is not yet browser-tested or user-accepted. G-series (Drawing, Event Sequence and Export) has not started.**

- **Restored separate `Workspace` dropdown & lock button listeners (`js/app.js`):** In F6.2, the closing `renderWorkspace(); });` of `#projectWorkspaceSelect`'s `change` handler and the opening `els.projectWorkspaceLockButton?.addEventListener('click',()=>{` header were accidentally dropped. Switching **Workspace** therefore toggled `projectWorkspaceLocked` (locking the dropdown on every switch), and clicking the padlock button did nothing. Restoring those 3 lines separates workspace switching from the lock button again.
- **Exact files changed (4):** `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/ui/workspace.js`, `css/*`, `js/core/*`, `js/ui/panels.js`, `js/ui/trace-panel.js`, `js/graph/*`, `data/*`, ontology, frameworks, and all D3.1/E1–F6.2 saved records remain untouched.

## GitHub deployment

Upload the **4 changed files** from `TRACEWORK_F6.3_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F6.3 — Workspace Selector & Lock Button Fix`**. Hard refresh with **Ctrl + Shift + R**.

## Test F6.3 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Open your test copy (or homepage → **Show test projects ▾** → **Site + Building · Short Test**). If **Workspace** is still locked from F6.2, click the padlock button next to **Workspace** and confirm it unlocks immediately.
3. Switch **Workspace** between **Site Analysis**, **Building Design**, and **All workspaces** multiple times. Confirm the dropdown stays **unlocked** and the workspace updates immediately each time (no auto-locking).
4. Click the padlock button to **lock** **Workspace**. Confirm the dropdown becomes disabled. Click the padlock button again to **unlock** it and confirm you can switch back to **Building Design** / **Site Analysis**.
5. Confirm **zero Console errors** throughout.

---

# TRACEWORK — F6.2 (29 December 2026)

**F6.2: Hotspot Addition, Brief Edit & Arrange Persistence Fixes.** Built directly on F6.1. **F6.2 is not yet browser-tested or user-accepted. G-series (Drawing, Event Sequence and Export) has not started.**

- **Hotspot addition & brief editing fixes (`js/app.js`):**
  - Updated `textOffsetWithin()` to use `Range.toString().length` (with `TreeWalker` fallback) so double/triple-click or boundary selections on Element nodes produce exact offsets instead of falling through to the end of the brief.
  - Updated `manualPhrase()` to compute chunk-relative `baseOffset` accurately against `visible.brief`, listen for `mouseup` on the modal wrapper as well as `#phraseSelectionText`, check duplicates via `hotspotWorkspaceScope()`, **always stamp explicit `projectWorkspace` and `siteBriefSource`** on newly added manual hotspots (preventing Building Design Long Brief selections from being reclassified into Site Analysis), and reset `hotspotViewMode` from `'suggested'` to `'all'` so new designer-selected hotspots are immediately visible.
  - Updated `editHotspot()` duplicate checks to use `hotspotWorkspaceScope()` and added modal-level `mouseup` listeners to `editHotspot()` and `openSitePhraseSelection()`.
  - Added `findNearestBriefOffset()` and `computeEditedBriefSpan()` in `js/app.js`. Updated `saveSharedQuickBrief()`, `saveSharedLongBrief()`, and `editBriefChunk()` so existing hotspots re-anchor to their nearest matching occurrence, auto-detected additions are restricted strictly to non-overlapping matches inside the newly edited span, and newly added hotspots inherit the active workspace instead of being reclassified into the wrong workspace. Simplified `applyEditedBrief()` to route all Quick Brief edits through `saveSharedQuickBrief()` (preserving nodes, edges, and hotspots) and guard against `All workspaces`.
- **Brief editing disabled in `All workspaces` (`js/app.js`, `js/ui/workspace.js`):** Hidden and disabled `#editBriefButton` (`✎`) in `All workspaces`, closed `#briefEditorWrap` if open on entry, guarded `#editBriefButton.onclick`, `addBriefChunk()`, `editBriefChunk()`, and `applyEditedBrief()`, and hid `#briefChunkTools` (resetting any open chunk adder) when `hotspotsDisabled` is true.
- **Persistent `Arrange` map mode across switches (`js/app.js`):** Preserved per-mode/per-scope `arranged` state in `setWorkspaceMapMode()` (resolving `saved` after finalizing `aggregateScopeFilter` instead of clearing it to `null`), `applyAggregateScopeFilter()` (saving outgoing state before changing scope and restoring the destination scope's `arranged` flag), `setAggregateLayout()` (recording `rememberActiveMapView()` and queuing viewport save immediately on toggle), `projectWorkspaceSelect` / `applyBuildingSwitch()`, and `selectHotspot()`.
- **Exact files changed (5):** `index.html`, `js/app.js`, `js/ui/workspace.js`, `README.md`, `CHANGELOG.md`. `css/*`, `js/core/*`, `js/ui/panels.js`, `js/ui/trace-panel.js`, `js/graph/*`, `data/*`, ontology, frameworks, and all D3.1/E1–F6.1 saved records remain untouched.

## GitHub deployment

Upload the **5 changed files** from `TRACEWORK_F6.2_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `js/app.js`, `js/ui/workspace.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F6.2 — Hotspot Addition, Brief Edit & Arrange Persistence Fixes`**. Hard refresh with **Ctrl + Shift + R**.

## Test F6.2 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen a saved copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** with no project open).
3. **Add new hotspot (`＋ Select text from brief`):** Switch **Workspace** → **Building Design**. Click **`＋ Select text from brief`**, drag or double-click a new word/phrase in the brief, and click **Add selected text**. Confirm the exact selected words appear as a new hotspot in **Building Design** (not a different word, and not inside **Site Analysis**), and appear in **`All hotspots`** inside **Field map** / **Aggregate map**. Repeat once in **Site Analysis** and confirm it stays in **Site Analysis**.
4. **Edit brief (`✎`) without corrupting hotspots:** In **Building Design**, click **`✎`**, add a short new phrase/sentence containing a new architectural term, and save. Confirm existing hotspots remain anchored to their exact original words and workspaces, and any newly detected hotspot is added to **Building Design** only (never shifting an existing hotspot or flagging the wrong workspace). Repeat once on a **Long Test** copy if available.
5. **No brief editing in `All workspaces`:** Switch **Workspace** → **All workspaces**. Confirm the **`✎`** brief-edit pencil button is hidden, **`＋ Select text from brief`** is disabled, and in Long Briefs the chunk tools (`Edit current` / `＋ Chunk`) are hidden. Switch back to **Site Analysis** or **Building Design** and confirm **`✎`** returns.
6. **`Arrange` mode persists across mode switches:** Switch to **Aggregate map** → click **`Arrange`**. Switch to **Focus map** (or **Field map** / **`Site Only`** / **`Selected Building`**), then return to **Aggregate map** (or **All workspaces**). Confirm **Aggregate map** is still in **`Arrange`** mode (not reset to **`Original`**). Repeat by toggling **`Arrange`** in **Focus map**, switching to **Site Analysis** or another building and back, and confirming **`Arrange`** persists per scope.
7. Confirm **zero Console errors** throughout.

---

# TRACEWORK — F6.1 (29 December 2026)

**F6.1: Complete Hotspot Filter Dropdown.** Built directly on F6 (all other F6 checks passed in browser testing). **F6.1 is not yet browser-tested or user-accepted. G-series (Drawing, Event Sequence and Export) has not started.**

- **All highlighted hotspots shown in `All hotspots` (`js/app.js`):** Updated `updateAggregateControls()` so `#aggregateHotspotFilter` lists every non-archived highlighted hotspot for the active view — including `· 0` hotspots with no nodes yet — ordered by position in the brief. Scoped `filterPool` through `matchesAggregateScopeFilter()` so counts match the active scope in both **Aggregate map** and **Field map**, and never hides a hotspot that has visible nodes.
- **Scoped grouping in `Combined` (`js/app.js`):** In **Aggregate map** → **Combined**, when both Site and Building hotspots exist, options are grouped under **`Site Analysis`** and **`Building Design`** `<optgroup>` headings. **Site Only** lists all Site hotspots; **Selected Building** lists all Building hotspots; **Field map** lists all hotspots for the active workspace.
- **Clear empty-filter canvas message & safe refit (`js/app.js`):** Updated `renderWorkspace()` to explain when a selected hotspot (`· 0`) or filter combination has no nodes in the active view (restoring the default D3.1 `Choose a phrase to begin.` copy in **Focus map** or when nodes are visible). Guarded `refitAggregate()` so it skips `fitGraph()` when `#graphViewport` is hidden.
- **Exact files changed (4):** `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/*`, `js/core/*`, `js/ui/*`, `js/graph/*`, `data/*`, ontology, frameworks, and all D3.1/E1–F6 saved records remain untouched.

## GitHub deployment

Upload the **4 changed files** from `TRACEWORK_F6.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F6.1 — Complete Hotspot Filter Dropdown`**. Hard refresh with **Ctrl + Shift + R**.

## Test F6.1 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen your saved copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** with no project open). Switch **Workspace** → **All workspaces** (or **Aggregate map** → **Combined** → **`Site + Building A`**). Open **`All hotspots`** and confirm all **10** highlighted hotspots appear grouped under **`Site Analysis`** and **`Building Design`**, including `mature trees · 0`, `quiet workshop · 0`, and `sheltered entrance · 0`.
3. Select a **`· 0`** hotspot (e.g. **`mature trees · 0`**). Confirm the canvas shows **`No nodes in this view for “mature trees”.`** with guidance to switch to **Focus map** or choose **All hotspots / Reset filters**. Switch back to **`All hotspots`** (or click **Reset filters**) and confirm the map returns and auto-fits cleanly.
4. Click **`Site Only`** and confirm **`All hotspots`** shows all **5** Site hotspots (including `mature trees · 0`). Click **`Selected Building`** and confirm **`All hotspots`** shows all **5** Building hotspots (including `quiet workshop · 0` and `sheltered entrance · 0`). Switch to **Field map** inside **Site Analysis** and **Building Design** and confirm every workspace hotspot appears.
5. **Building new maps:** Highlight a new phrase in **Your brief** (or use **+ Add phrase**) in **Site Analysis** or **Building Design**. Switch to **Field map** or **Aggregate map** and confirm the new hotspot appears immediately in **`All hotspots`** with **`· 0`**. Create a node on that hotspot in **Focus map**, return to **Field map** / **Aggregate map**, and confirm the count updates to **`· 1`** (and **zero console errors**).

---

# TRACEWORK — F6 (29 December 2026)

**F6: Saving Relationships and filter bar cleanup.** Built directly on the user-accepted F5 baseline. **F6 is not yet browser-tested or user-accepted. G-series (Drawing, Event Sequence and Export) has not started.**

- **Removed `All sections` dropdown (`index.html`, `js/app.js`):** Removed `#aggregateChunkFilter` (**`All sections`**) from `#aggregateControls` along with its state variable, event listener, undo snapshot/restore entry, reset logic, dropdown population, and `aggregateTrace()` filter check.
- **Synchronous cross-map persistence & load normalisation (`js/app.js`):** Added `countCrossMapEdges()` and non-destructive `normalizeCrossMapEdgesOnLoad()` (run on `?resume=1` and `openSavedProject()`, saving only when a cross-map edge lacks `meta.crossMap` or `meta.crossMapDirection`, without touching `preservedSource`, `relationNote`, or legacy projects without cross-map links). Flushed saves synchronously via `flushProjectSave({withViewport:false})` when creating a cross-map link (`connectNodes`), editing a relationship note (`updateCrossMapRelationNote`), or removing a cross-map link (`disconnectEdge`, logging **`Cross-map relationship removed`**).
- **Cross-map visibility across `My Trace`, `Your traces`, Import & Combine (`js/ui/trace-panel.js`, `css/components.css`, `js/app.js`):** Added a **Cross-map** tile inside **Saved workspaces** and a dedicated **Saved cross-map relationships** card inside top-nav **My Trace** (with scope badges, status pills when provisional/rejected, node pair, relationship note, and preserved source snippet). Added `⇄ N cross-map` to `projectWorkspaceSummary()` on homepage **Your traces** and **My Trace** library cards. Updated `handleProjectImport()` to report cross-map link counts and refresh **My Trace** when open with no active project. Updated `combineProjectCopies()` to prefix `preservedSource` node IDs (`siteNodeId`, `buildingNodeId`, `interpretationNodeId`) so cloned provenance pointers stay aligned.
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, `css/graph.css`, `js/graph/graph-renderer.js`, `js/ui/panels.js`, `js/ui/workspace.js`, `js/graph/map-export.js`, `data/*`, ontology, frameworks, and all D3.1/E1–F5 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_F6_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/ui/trace-panel.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F6 — Saving Relationships and filter bar cleanup`**. Hard refresh with **Ctrl + Shift + R**.

## Test F6 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen your saved copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** with no project open).
3. **`All sections` removed:** Switch **Workspace** → **All workspaces** (or click **Aggregate map**). Confirm the filter bar contains **All hotspots**, **All node types**, and **All statuses**, with **no `All sections` dropdown**.
4. **Create, annotate & save a cross-map link:** If your copy has none yet, switch to **Building Design**, select a `Building A` node, click **＋ Link to site node** inside **Guidance → Cross-map site links**, pick a Site node, add a short **Relationship note** (e.g. `Aligns hall entry with shaded spine`), and confirm. Edit the note once and save.
5. **Inspect `My Trace` & reload persistence:** Click top-nav **My Trace**. Confirm **Saved workspaces** includes the **`Cross-map`** tile and **`Saved cross-map relationships`** lists the scope badges, node pair, your relationship note, and preserved source snippet. Reload the page (**Ctrl + Shift + R**), confirm homepage **Your traces** shows **`⇄ N cross-map`** on the card, click **Open**, and verify the cross-map link, note, and preserved source are all intact in both **Aggregate map** and top-nav **My Trace**.
6. **JSON export → import recovery check:** In top-nav **My Trace**, click **Export project** to download the JSON backup. Return home (**TRACEWORK** logo), open top-nav **My Trace** (with no project open), click **Import saved JSON**, and select the exported file. Confirm the import dialog reports **`(including ⇄ N cross-map)`**, click **Import copy**, and verify the imported copy appears immediately in the list. Open it and confirm the cross-map link, note, preserved source, and **`Saved cross-map relationships`** card all match.
7. **Delete/undo persistence check:** On the imported copy only, disconnect a cross-map wire (Shift-click wire or **Unlink**), confirm **My Trace** decrements the count and reloads without the deleted link, then confirm **zero console errors**.

---

# TRACEWORK — F5 (29 December 2026)

**F5: Existing Map Controls across Site, Building, and Combined views (plus `All workspaces` hotspot-selection lock from F4 testing).** Built directly on the user-accepted F4 baseline. **F5 is not yet browser-tested or user-accepted. F6 (Saving Relationships audit) has not started.**

- **Hotspot selection locked in `All workspaces` (F4 test comment):** While **Workspace** is set to **All workspaces** (**Aggregate map** → **Combined** → **All workspaces (Site + all)**), `#briefDocument` becomes non-interactive (`cursor: default`, no hover darkening, no active highlight), `#hotspotList` displays a calm notice directing you to switch **Workspace** to **Site Analysis** or **Building Design**, `#hotspotCount` shows `—`, `#addPhraseButton` is disabled, and `selectHotspot()` / `manualPhrase()` guard against accidental switching. `#siteProjectDetails`, `#siteInformationDetails`, `#siteSourcePanel`, and Site brief upload hints stay hidden in **All workspaces**.
- **Scoped Hotspot & Section filters + auto-fit (F5):** In **Aggregate map**, the **Hotspot** and **Section** dropdowns inside `#aggregateControls` now derive their counts from the active F4 view pool (**Site Only**, **Selected Building**, or **Combined**), so **Site Only** shows only Site hotspots/sections and **Selected Building** shows only that building's hotspots/sections. Changing any secondary filter (**Hotspot**, **Section**, **Node type / role**, **Status**) auto-fits the visible canvas cleanly.
- **Stable `Original` / `Arrange` / drag / `Reflow` across multi-band views (F5):** Fixed double-shifting when dragging nodes in multi-band **Combined** views (`All workspaces` and `Site + <Building>`). Per-scope `Original` drag placements are stored separately under `meta.aggregateBandOriginalPositions[scopeFilter]` (forwarding deltas into the matching `Arrange` layout without mutating single-scope `n.x`/`n.y`), and per-scope `Arrange` placements are stored under `meta.aggregateArrangedPositions['<frameworkId>@<scopeFilter>']`. Clicking **Reflow** resets both the active single-scope and active multi-band **Arrange** positions cleanly.
- **`Focus path` auto-fit & `aggregateScopeFilter` persistence (F5):** Toggling **◎ Focus path** / **◎ Show all** in **Field map** or **Aggregate map** now auto-fits the canvas. `uiViewport` now persists and validates `aggregateScopeFilter` and keys **Aggregate map** viewport memory per scope (`aggregate:<scopeFilter>`), restoring your exact filter view, zoom, and pan across reload.
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/ui/workspace.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/core/storage.js`, `js/graph/map-export.js`, `js/ui/panels.js`, `data/*`, ontology, frameworks, and all D3.1/E1–F4 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_F5_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/ui/workspace.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F5 — Existing Map Controls across Site, Building, and Combined views`**. Hard refresh with **Ctrl + Shift + R**.

## Test F5 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen your saved copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** with no project open).
3. **`All workspaces` hotspot-selection lock:** Open **Workspace** → **All workspaces**.
   - In **Your brief**, confirm the cursor is a normal arrow (not a pointer), hovering highlighted phrases does **not** darken them, and clicking highlighted words does **not** jump out to **Focus map**.
   - Confirm the hotspot chip list is replaced by: **`Hotspot selection is disabled in All workspaces. Switch Workspace to Site Analysis or Building Design to select a hotspot.`** and the count shows **`—`**.
   - Confirm **Add phrase** (`#addPhraseButton`) is disabled, and **Site information** / Site source fields stay hidden.
4. **Scoped filters & auto-fit:** While in **Aggregate map**, click **`Site Only`**. Open the **Hotspot** filter dropdown and confirm only Site hotspots appear. Click **`Selected Building`** and pick **`Building A`** — confirm only `Building A` hotspots appear. Pick a single hotspot, verify the canvas auto-fits cleanly, then reset back to **`All hotspots`** / **`Combined`**.
5. **`Original` / `Arrange` / drag / `Reflow` in multi-band `Combined`:**
   - In **`Combined`** (**`All workspaces (Site + all)`**), drag one node slightly in **`Original`**. Click **`Arrange`** — confirm bands align vertically without overlap and the dragged node stays cleanly placed (no jumping or double-shift).
   - Drag one node slightly in **`Arrange`**, switch to **`Site Only`**, then back to **`Combined`** (**`All workspaces`**) — confirm your arranged position holds without double-shifting.
   - Click **`Reflow`** — confirm the active multi-band **`Arrange`** layout resets cleanly and auto-fits. Click **`Original`** to confirm your authored positions remain intact.
6. **`Focus path` across views:** Select a linked node in **`Combined`**, click **`◎ Focus path`**, and confirm only its connected ancestors/descendants show and the canvas auto-fits. Click **`◎ Show all`** and confirm the full combined map returns and auto-fits.
7. **Persistence & reload check:** Select **`Site + Building A`** inside **`Combined`**, zoom slightly, then reload the page. Reopen the test project from homepage **Your traces** → **Open** (or top-nav **My Trace** → **Open** with no project open) and confirm **`Site + Building A`** restores cleanly with **zero console errors**.
8. **Return to `Building Design`:** Switch **Workspace** → **Building Design**. Confirm hotspots in **Your brief** and the hotspot chip list are interactive again, **Building** selector reappears, and **Focus map** opens cleanly.

---

# TRACEWORK — F4 (29 December 2026)

**F4: Map Filters (`Site Only`, `Selected Building`, `Combined`) and `Workspace` dropdown cleanup.** Built directly on the F3.1 baseline after live browser testing (F3.1 pill auto-open test passed). **F4 is not yet browser-tested or user-accepted. F5–F6 (Existing Map Controls & Saving Relationships audit) have not started.**

- **Decluttered top ribbon (`All workspaces` inside `Workspace` dropdown):** Removed the standalone top-bar **All workspaces** button (`#allWorkspacesButton`) and placed **All workspaces** as an option inside the **Workspace** dropdown (`#projectWorkspaceSelect`) beside **Site Analysis** and **Building Design** (disabled if a project has zero nodes; saved `state.projectWorkspace` is never mutated). Picking **All workspaces** opens **Aggregate map** showing Site Analysis and every Building together and hides the **Building** selector until you switch back to **Building Design**.
- **Explicit F4 Map Filters (`Site Only` · `Selected Building` · `Combined`):** Replaced the long 7-option unlabeled scope dropdown in **Aggregate map** with three explicit segmented filter pills inside `#aggregateControls`:
  - **Site Only** — shows only Site Analysis nodes (hides the secondary dropdown).
  - **Selected Building** — shows the active building's nodes, with a contextual dropdown to switch between individual buildings (plus **All buildings** when 2+ buildings exist and **Unassigned** when legacy unassigned nodes exist).
  - **Combined** — shows Site Analysis + either a selected building (`Site + <Building name>`) or **All workspaces (Site + all)**, with teal cross-map wires and preserved counts.
- **Synced titles, legend & `Arrange`:** Canvas titles, filter label, and tone legend chips now show only the scopes currently visible (`Site Analysis — Site Only`, `<Building> — Selected Building`, `Site + <Building> — Combined map`, `Project — Combined map`). Switching any filter while in **Arrange** rebuilds the layout and auto-fits cleanly. **Focus map** and **Field map** remain unchanged.
- **Exact files changed (5):** `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/graph/graph-renderer.js`, `js/core/storage.js`, `js/graph/map-export.js`, `js/ui/panels.js`, `data/*`, ontology, frameworks, and all D3.1/E1–F3.1 saved records remain untouched.

## GitHub deployment

Upload the **5 changed files** from `TRACEWORK_F4_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F4 — Map Filters (Site Only, Selected Building, Combined) and Workspace dropdown cleanup`**. Hard refresh with **Ctrl + Shift + R**.

## Test F4 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen your saved copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** with no project open).
3. **`Workspace` dropdown cleanup:** Confirm there is **no** separate **All workspaces** button in the top ribbon. Open **Workspace** and confirm the 3 options are **Site Analysis**, **Building Design**, and **All workspaces**.
4. **Select `All workspaces` from `Workspace`:** Confirm it jumps directly to **Aggregate map**, hides the **Building** selector, shows title **`Project — Combined map`**, lights up **`Combined`**, and displays **Site Analysis**, **`Building A`**, and **`Building B`** together.
5. **Test `Site Only`:** In the filter bar under the toolbar, click **`Site Only`**. Confirm only the **Site Analysis** band is shown, the title reads **`Site Analysis — Site Only`**, the secondary building dropdown **hides**, and the legend shows only **`Site (dark)`**.
6. **Test `Selected Building`:** Click **`Selected Building`**. Confirm the pill turns violet, the contextual dropdown lists **`Building A`**, **`Building B`**, and **`All buildings`** (no `Site +` entries), and switching between **`Building A`** and **`Building B`** updates the canvas, title, and legend chip cleanly.
7. **Test `Combined` & `Arrange`:** Click **`Combined`**. Confirm it shows **`Site + <Building>`** (or switch the contextual dropdown to **`All workspaces (Site + all)`**), cross-map teal wires reappear, and **Workspace** syncs to **`All workspaces`** when all scopes are shown. Click **`Arrange`**, switch between **`Site Only`**, **`Selected Building`**, and **`Combined`**, and confirm each aligns cleanly without overlap. Click **`Original`**, then click **`Show all`** and confirm all scopes return.
8. **Return to `Building Design` & reload:** Open **Workspace** → **Building Design**. Confirm **Building** selector reappears and **Focus map** opens. Reload the page, reopen the test project from homepage **Your traces** → **Open** (or top-nav **My Trace** → **Open**), and confirm **zero console errors**.

---

# TRACEWORK — F3.1 (29 December 2026)

**F3.1: Auto-open Guidance on cross-map pills and All workspaces button.** Refines F3 following live browser testing (Tests 5 and 6). **F3/F3.1 is not yet user-accepted. F4–F6 (Map Filters, Existing Map Controls & Saving Relationships audit) have not started.**

- **Auto-open Guidance panel on cross-map pills & wires (Test 5 fix):** Added `ensureInspectorOpen()` in `js/app.js`. Clicking any on-card cross-map pill (`⇄ N site link(s)` / `⇄ N building link(s)`) in **Focus map**, **Field map**, or **Aggregate map** now automatically re-opens the right-hand **Guidance** panel if it was collapsed and scrolls directly to `.cross-map-section`. Clicking a teal cross-map wire midpoint pill (`⇄ <note>`) passes `{forceOpen:true}` so it always re-opens **Guidance** (instead of toggling the wire off when **Guidance** was hidden) and scrolls to **Preserved Site Provenance**.
- **Removed `Select workspace` and added **`All workspaces`** button (Test 6 fix):** Removed the empty `<option value="">Select workspace</option>` entry from `#projectWorkspaceSelect` (leaving only **Site Analysis** and **Building Design**, with open projects defaulting cleanly to **Building Design** without mutating saved data) and cleared the `"Choose a workspace to continue."` note. Added a top-bar **`All workspaces`** button (`#allWorkspacesButton`) beside the workspace lock that jumps directly to **Aggregate map** with **`All workspaces (Site + all buildings)`** selected and auto-fitted, highlights active when that view is shown, and stays synced with `#aggregateScopeFilter` (widened to display full option labels clearly). Updated **Show all** (`resetAggregateFilters`) to also refresh **Arrange** layout and auto-fit when used from a combined view.
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `css/graph.css`, `js/core/storage.js`, `js/graph/map-export.js`, `js/ui/panels.js`, `data/*`, ontology, frameworks, and all D3.1/E1–F3 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_F3.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F3.1 — Auto-open Guidance on cross-map pills and All workspaces button`**. Hard refresh with **Ctrl + Shift + R**.

## Test F3.1 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen your saved copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** with no project open).
3. **Topbar `Workspace` & `All workspaces` check:** Open the **Workspace** dropdown and confirm **only** **Site Analysis** and **Building Design** appear (no **Select workspace** option). Confirm the teal-tinted **All workspaces** button sits right beside the workspace lock button.
4. **Test 5 — Auto-open `Guidance` on cross-map pills across all map types:**
   - Ensure at least one `Building A` node has a cross-map link to a Site node with a **Relationship note**.
   - **Collapse** the right-hand **Guidance** panel using `◧`/`◨`.
   - In **Focus map**, click the **`⇄ N site link(s)`** pill on the linked `Building A` node card. Confirm **Guidance** automatically re-opens and scrolls straight to **Cross-map site links**.
   - Collapse **Guidance** again, click **Field map**, and click the **`⇄ N site link(s)`** pill on the node card. Confirm **Guidance** re-opens and scrolls to **Cross-map site links**.
   - Collapse **Guidance** again, click **Aggregate map**, and click the teal **`⇄ <note>`** midpoint pill on the cross-map wire. Confirm **Guidance** re-opens and scrolls straight to **Preserved Site Provenance**. Repeat once with the midpoint pill already selected (collapse **Guidance**, click the same midpoint pill again) and confirm it **re-opens** rather than deselecting.
5. **Test 6 — `All workspaces` button & `Arrange` alignment:**
   - While inside `Site + Building A` in **Aggregate map**, confirm the scope dropdown inside the filter bar reads cleanly without harsh truncation.
   - Click the top-bar **All workspaces** button. Confirm it lights up solid teal, the scope dropdown reads **`All workspaces (Site + all buildings)`**, all three stacked zones appear (**Site Analysis**, **`Building A`**, **`Building B`**), and the map auto-fits cleanly.
   - Click **Arrange** and confirm each band aligns into framework columns vertically without pulling Building nodes up into the Site band. Switch back to **Original**.
   - Click **Focus map** (in **Building Design**), then click the top-bar **All workspaces** button again. Confirm it jumps directly to **Aggregate map** showing **Site Analysis**, **`Building A`**, and **`Building B`** (not just `Site + Building A`).
6. **Persistence & regression check:** Reload the page, reopen the Short Test from homepage **Your traces** → **Open** (or top-nav **My Trace** → **Open** with no project open), confirm **All workspaces** and **Guidance** auto-open work as above, and confirm **zero console errors**.

---

# TRACEWORK — F3 (29 December 2026)

**F3: Combined Project Map.** Built directly on the user-accepted F2.1 baseline. **F3 is not yet browser-tested or user-accepted. F4–F6 (Map Filters, Existing Map Controls & Saving Relationships audit) have not started.**

- **Scope-banded swimlanes in `Aggregate map` (Original & Arrange):** Entering **Aggregate map** now separates **Site Analysis**, each individual **Building**, and any **Unassigned** nodes into stacked horizontal bands with soft translucent backdrop zones (aqua-teal for Site, violet-indigo for Buildings, slate for Unassigned). Each zone header displays the scope badge, optional Site name, node count, and `⇄ N cross-map` count. In **Arrange**, each band uses its own intra-band layout (so cross-map wires never pull Building nodes up into the Site row) while keeping framework columns aligned horizontally across bands.
- **Combined `Site + <Building>` entry & scope selector:** Clicking **Aggregate map** from an active Building in a multi-building project opens straight into **`Site + <Building name> — Combined map`** (`COMBINED PROJECT MAP · SITE + <BUILDING NAME>`) and fits cleanly on screen. The scope dropdown inside `#aggregateControls` also offers **`All workspaces (Site + all buildings)`** and per-building **`Site + <Building name>`** pairs (showing node and `⇄` cross-map counts), alongside **`Site Analysis`**, **`All buildings`**, individual buildings, and **`Unassigned`**.
- **On-canvas cross-map wire labels & layering:** Cross-map wires render above intra-map wires (with the selected wire always on top). Any cross-map link with a **Relationship note** displays a clickable midpoint pill (`⇄ <note>`) directly on the teal curve; hovering highlights both pill and wire, clicking opens **Preserved Site Provenance**, and Shift-click disconnects. Dragging nodes dynamically updates both wire curves, midpoint pills, and scope zone boundaries.
- **Header & legend cross-map counts:** The **Aggregate map** header count appends `· ⇄ N cross-map` when cross-map wires are visible, and the legend bar adds a teal wire swatch chip (`⇄ N cross-map link(s)`).
- **Focus map & Field map unchanged:** Scope zone backdrops and vertical band stacking apply only inside **Aggregate map**.
- **Exact files changed (7):** `index.html`, `css/graph.css`, `css/components.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, `js/graph/map-export.js`, `js/ui/panels.js`, `data/*`, ontology, frameworks, and all D3.1/E1–F2.1 saved records remain untouched.

## GitHub deployment

Upload the **7 changed files** from `TRACEWORK_F3_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/graph.css`, `css/components.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F3 — Combined Project Map`**. Hard refresh with **Ctrl + Shift + R**.

## Test F3 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test** (or reopen your saved copy from homepage **Your traces** → **Open** / top-nav **My Trace** → **Open** when no project is open). Confirm `Building A` opens in **Building Design** → **Focus map**.
3. **Ensure at least one cross-map link with a note exists:** If your copy has none yet, select a `Building A` node (e.g. `Single column-free hall…`), click **＋ Link to site node** inside **Guidance → Cross-map site links**, pick a Site node, add a short **Relationship note** (e.g. `Aligns hall entry with shaded spine`), and confirm.
4. **Combined `Site + Building A` entry:** While still in `Building A`, click **Aggregate map**.
   - Confirm the title reads **`Site + Building A — Combined map`**, the filter bar reads **`COMBINED PROJECT MAP · SITE + BUILDING A`**, the branch count shows **`· ⇄ N cross-map`**, and the legend includes the teal wire chip **`⇄ N cross-map link(s)`**.
   - Confirm **Site Analysis** appears in the upper aqua-teal dashed zone and **`Building A`** appears in the lower violet-indigo dashed zone (with **`Building B`** excluded until selected).
5. **Cross-map wire midpoint label & clicking:** Confirm each teal cross-map wire with a **Relationship note** shows a teal **`⇄ <note>`** pill at its curve midpoint. Hover it to verify both pill and wire highlight; click the pill to verify **Guidance → Preserved Site Provenance** opens cleanly.
6. **Scope switcher & `Arrange` alignment:** Open the scope dropdown inside the filter bar and select **`All workspaces (Site + all buildings)`**. Confirm all three stacked zones appear (**Site Analysis**, **`Building A`**, **`Building B`**) and the map auto-fits. Click **Arrange** and verify each band aligns into framework columns vertically without pulling Building nodes up into the Site band. Switch back to **`Site + Building A`** and back to **Original**.
7. **Live dragging & zone resizing:** Drag one node slightly outward inside the **`Building A`** zone and confirm the dashed zone box, teal cross-map curve, and midpoint pill follow live. Confirm **Focus map** and **Field map** still show **no** zone backdrops.
8. **Persistence & regression check:** Reload the page, reopen the Short Test from homepage **Your traces** → **Open** (or top-nav **My Trace** → **Open** with no project open), enter **Aggregate map**, and confirm zone headers, cross-map wires, midpoint labels, and **Preserved Site Provenance** persist with **zero console errors**.

---

# TRACEWORK — F2.1 (29 December 2026)

**F2.1: Cross-map dropdown grouping, clear direction wording and linking fixes.** Refines F2 following live browser testing. **F2/F2.1 is not yet user-accepted. F3–F6 (Combined Project Map, Map Filters, Existing Map Controls & Saving Relationships audit) have not started.**

- **Framework-aware dropdown grouping & sorting:** Added `nodeFrameworkRoleInfo`, `sortNodesByFrameworkRole`, and `groupedRoleOptionsHtml` in `js/app.js`.
  - In **＋ Link to site node** (`openSiteLinkModal`), the **BOTTOM NODE (SITE ANALYSIS)** dropdown now groups nodes cleanly under role `<optgroup>` headers in exact active framework order (`Input` → `Interpretation` → `Grounding` → `Spatial consequence` → `Evaluation` → `Goal` → `Unclassified Note` for **TRACEWORK Grammar** / **Freeform**, and the exact category order for all 6 literature frameworks: **Requirements Elicitation**, **Five Whys**, **Laddering (Means–End)**, **Design Framing**, **Reflective Practice**, and **Design Semantics**, with `Visual / Reference` last).
  - In **`↗ Connect to…`** (`openNodeQuickLink`), each scope `<optgroup>` (`<Current scope>`, `Site Analysis (cross-map)`, other buildings) now sorts its options in the same exact active framework category order and shows active framework role labels.
  - Updated **Guidance** (`js/ui/panels.js`), **Edit relationship note**, and the **Wire inspector** to show active framework role labels consistently.
- **Unambiguous Top / Bottom connection direction wording:** Replaced `1 · THIS NODE (START)` / `2 · CHOOSE THE OTHER NODE` / `This node → other node` with **`TOP NODE`** vs **`BOTTOM NODE`**, a live middle arrow banner (`↑ Bottom (Site) informs Top (Building) ↑` / `↓ Top node leads to bottom node ↓`), and dynamic direction options showing short quoted node snippets (e.g. `Bottom ↑ Top — “Maintain an unobstructed…” → “Single column-free hall…”`). Switching from a Site node back to a Building node inside **`↗ Connect to…`** also resets direction cleanly to `'out'` when the user has not manually chosen a direction. Added a helper hint inside **`↗ Connect to…`** when a same-map node is selected explaining that picking a **`(cross-map)`** node reveals the preserved Site provenance preview and optional **Relationship note** field.
- **Linking & editing bug fixes:**
  - Fixed `connectNodes` so creating a cross-map link from a single-workspace **Focus map** or **Field map** keeps the visible endpoint selected (instead of selecting the hidden node in the other workspace), so **Guidance → Cross-map site links** immediately shows the new link, preserved source, and **Edit note**.
  - Fixed a Temporal Dead Zone (`ReferenceError: Cannot access 'tip' before initialization`) inside `editNode()` when editing a Building Design node in a project with buildings.
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/ui/panels.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, `js/graph/graph-renderer.js`, `css/graph.css`, ontology, frameworks, D3.1 fixtures, and all E1–F2 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_F2.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/ui/panels.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F2.1 — Cross-map dropdown grouping, clear direction wording and linking fixes`**. Hard refresh with **Ctrl + Shift + R**.

## Test F2.1 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test**. Confirm `Building A` opens in **Building Design** → **Focus map**.
3. **Grouped dropdown & Top/Bottom direction in `＋ Link to site node`:** Click the `Building A` node `Single column-free hall supporting lectures, crits, and group studio`. In the right **Guidance** panel, under **Cross-map site links**, click **＋ Link to site node**.
   - Open **BOTTOM NODE (SITE ANALYSIS)** and confirm nodes are grouped cleanly under **`Input`**, **`Interpretation`**, **`Grounding`**, **`Spatial consequence`** (not mixed).
   - Pick **`Maintain an unobstructed 4 m shaded walkway along the central axis`** under **`Spatial consequence`**. Confirm the preview shows **BOTH** **`Original source`** (`Brief` badge, `“pedestrian route”`) **AND** **`Site interpretation`** (`“Continuous spine linking the forecourt to both learning buildings”`).
   - Confirm the middle banner reads **`↑ Bottom (Site) informs Top (Building) ↑`** and the **Connection direction** dropdown shows quoted snippets (`Bottom ↑ Top (Site informs Building) — “…” → “…”` and `Top ↓ Bottom (Building responds to Site) — “…” → “…”`). Flip direction and confirm the middle arrow updates live, then switch back to **`Bottom ↑ Top`**.
   - Enter **`Aligns hall entry with shaded spine`** in **Relationship note** and click **Link to site node →**. Confirm `Single column-free hall…` **stays selected** and **Guidance → Cross-map site links** immediately shows the new link, **Original source**, **Site interpretation**, **`Relation:`** note, **`View in Site`**, **`Edit note`**, and **`Unlink`**.
4. **Framework-aware grouping across another framework:** Switch top **Framework** dropdown to **`Requirements Elicitation`** (or **`Design Semantics`**), click **`＋ Link to site node`** on another `Building A` node, and confirm the dropdown groups update to match that framework's exact categories in order. Switch back to **`TRACEWORK Grammar`**.
5. **Grouped dropdown, hint & optional note in on-card `↗ Connect to…`:** Click the **`↗ Connect to…`** button **directly on** the `Building A` node card `Visual link from the learning hall into the shaded central courtyard`.
   - Confirm **BOTTOM NODE (CONNECT TO)** lists `Building A` nodes sorted by role (`Input` → `Interpretation` → …), followed by **`Site Analysis (cross-map)`** sorted by role, followed by `Building B` sorted by role.
   - Confirm while a `Building A` node is selected, the **Relationship note** input is **hidden** and a dashed hint explains how to reveal it.
   - Now select **`Continuous spine linking the forecourt to both learning buildings`** under **`Site Analysis (cross-map)`**. Confirm the hint hides, **`Connection direction`** auto-switches to **`Bottom ↑ Top`** with quoted snippets, the middle arrow turns teal (`↑ Bottom node leads to top node ↑`), and both the **Original source** preview and **Relationship note** input appear.
   - Enter **`Links courtyard view to central spine`** and click **Create connection →**. Confirm `Visual link from the learning hall…` **stays selected** and **Guidance → Cross-map site links** displays the link and note.
6. **Edit note (Guidance & Wire inspector):** On `Single column-free hall…`, click **`Edit note`** inside **Guidance → Cross-map site links**, change the text to **`Revised entry alignment`**, and click **`Save note`**. Then click **`Aggregate map`**, click the **teal cross-map wire** between Site and `Building A`, and confirm **`Preserved Site Provenance`** shows **`Original source`**, **`Site interpretation`**, the updated **`Relationship note`**, **`View in Site`**, and **`View in Building A`**. Change the note to **`Wire-edited entry alignment`** and click **`Save note`**; confirm it saves without losing wire selection.
7. **Drift preservation & Building-node Edit modal fix:** Click **`View in Site`** inside the wire inspector (or Guidance) to jump to the linked Site node. Double-click the Site node, slightly edit its wording, and click **`Save Changes`**. Click **`View in Building A`** (or click the teal wire in **`Aggregate map`**) and confirm the amber notice **`Original when linked: “…”`** (or **`Original site wording when linked: “…”`**) displays the original text captured before editing. Also double-click a `Building A` node to confirm the **Edit** modal opens cleanly with **zero console errors** (fixes the `tip` TDZ bug).
8. **Persistence:** Reload the page completely, reopen the Short Test from homepage **Your traces** → **Open** (or top-nav **My Trace** → **Open** with no project open), and confirm both links, the preserved source snapshot, the amber drift notice, and the edited **Relationship note** persist. Confirm **zero console errors**.

---

# TRACEWORK — F2 (29 December 2026)

**F2: Source Preservation.** Built directly on the user-accepted F1 baseline. **F3–F6 (Combined Project Map, Map Filters, Existing Map Controls & Saving Relationships audit) have not started.**

- **Preserved site provenance snapshots:** When creating any cross-map link (Building ↔ Site), TRACEWORK runs an upstream cycle-safe walk on the **Site Analysis** side to resolve the original brief/site-field hotspot (`sourceText`, `sourceOrigin`), `sourceReference`, `recordTitle`, `attribution`, and nearest `interpretationText`, saving a non-destructive `edge.meta.preservedSource` snapshot alongside `meta.crossMap`, `meta.crossMapDirection`, and optional `meta.relationNote`. Pre-F2 cross-map edges without a snapshot automatically resolve live provenance with zero migration.
- **Link-time provenance preview & quick-link note:** Both **＋ Link to site node** and **↗ Connect to…** (when a cross-map pair is selected) preview the exact Site provenance that will be preserved before confirming. **↗ Connect to…** now also reveals an optional **Relationship note** field for cross-map links.
- **Guidance panel provenance, drift indicator & inline editing:** **Cross-map site links** and **Linked building reasoning** display preserved **Original source** (with origin badge), **Ref**, **Site interpretation**, and an amber drift notice (`Original when linked: “…”`) if the Site node wording is edited later. Added **Edit note** beside **View in Site** / **View in `<Building name>`** and **Unlink**.
- **Wire inspector provenance & editing:** Clicking a cross-map wire shows a **Preserved Site Provenance** section with source details, drift indicator, an inline **Relationship note** input + **Save note** button, and two-way **View in Site** / **View in `<Building name>`** jump buttons. Canvas cross-map pill tooltips also include the preserved source snippet and relationship note.
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/ui/panels.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, `js/graph/graph-renderer.js`, `css/graph.css`, ontology, frameworks, D3.1 fixtures, and all E1–F1 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_F2_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/ui/panels.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F2 — Source Preservation`**. Hard refresh with **Ctrl + Shift + R**.

## Test F2 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test**. Confirm `Building A` opens in **Building Design** → **Focus map**.
3. **Preview provenance in `＋ Link to site node`:** Select a `Building A` node (e.g. `Single column-free hall supporting lectures, crits, and group studio`). In **Guidance**, under **Cross-map site links**, click **＋ Link to site node**. Pick a **Site Analysis node** that traces back to a brief hotspot or interpretation (e.g. `Continuous spine linking the forecourt to both learning buildings`). Confirm the destination preview shows the **Original source** / origin badge / **Site interpretation** box before linking. Enter an optional **Relationship note** (e.g. `Aligns hall entry with shaded spine`) and click **Link to site node →**.
4. **Preview provenance & note in `↗ Connect to…`:** Click **`↗ Connect to…`** on another `Building A` node. Confirm the **Relationship note** field stays hidden when another `Building A` node is selected, then pick a node under **`Site Analysis (cross-map)`**. Confirm the provenance preview box and the **Relationship note** input both appear. Create the link.
5. **Inspect preserved provenance in Guidance:** On the linked `Building A` node, confirm **Cross-map site links** displays **Original source** (with origin badge), **Site interpretation** (when different from the linked node label), and your **Relation:** note.
6. **Edit note inline (Guidance & Wire inspector):** Click **Edit note** inside **Cross-map site links**, update the note, and click **Save note**. Click **Aggregate map**, click the teal cross-map wire, and confirm **Preserved Site Provenance** shows the updated **Relationship note**, source metadata, **View in Site**, and **View in Building A**. Change the note in the wire inspector and click **Save note**; confirm it saves without losing selection.
7. **Drift preservation test:** Click **View in Site** to jump to the linked Site node. Double-click the Site node, slightly edit its wording, and click **Save Changes**. Click **View in Building A** (or inspect the teal wire in **Aggregate map**) and confirm the amber notice **`Original when linked: “…”`** (or **`Original site wording when linked: “…”`**) displays the original text captured at link time.
8. **Backward compatibility & persistence:** Verify any pre-F2 cross-map links still show live provenance with zero errors. Reload the page completely, reopen the Short Test from homepage **Your traces** → **Open** (or top-nav **My Trace** → **Open** with no project open), and verify the preserved source snapshot, drift notice, and edited **Relationship note** persist. Confirm zero console errors.

---

# TRACEWORK — F1 (29 December 2026)

**F1: Cross-Map Relationships.** Built directly on the user-accepted E7.1 baseline. **F2–F6 (Source Preservation, Combined Project Map, Map Filters, Existing Map Controls & Saving Relationships audit) have not started.**

- **Cross-map relationship creation (Building ↔ Site):** Link any **Building Design** node directly to any **Site Analysis** node from three places:
  1. Right-hand **Guidance** inspector → **Cross-map site links** → **＋ Link to site node** (with direction selector defaulting to `Site node → this building node (informs decision)` and an optional **Relationship note**).
  2. Node **↗ Connect to…** modal, now grouped by scope (`<Current scope>`, `Site Analysis (cross-map)`, or `<Building name> (cross-map)`) with scope pills on both endpoints and automatic `Other node → this node` direction defaulting when linking a Building node to a Site node.
  3. Right-click context menu on a Building Design node → **⇄ Link to site node…**.
- **Edge & node metadata preservation:** Cross-map edges are stamped non-destructively with `meta.crossMap = true`, `meta.crossMapDirection` (`'site-to-building'` or `'building-to-site'`), and optional `meta.relationNote`. Both linked nodes stay inside their own workspaces with their original sources and metadata intact.
- **On-canvas pills & distinct cross-map wires:** Linked nodes display a compact clickable pill (`⇄ N site link(s)` on Building nodes, `⇄ N building link(s)` on Site nodes) that selects the node and scrolls the **Guidance** panel to its cross-map section. Cross-map wires render in distinct teal (`#0f766e` idle, `#0d9488` hover) in **Aggregate map**, preserving **Hide wire signals**, **Provisional**, **Rejected**, and **Selected** wire states.
- **Two-way inspector navigation & unlink:** **Guidance** shows **Cross-map site links** on Building nodes (with **View in Site** and **Unlink**) and **Linked building reasoning** on Site nodes (with **View in `<Building name>`** and **Unlink**). Clicking **View in Site** / **View in `<Building name>`** switches workspace, building, active hotspot/section, and focuses the linked node. Selecting a cross-map wire shows `Cross-Map Connection · <Status>`, both endpoint scopes, and any recorded **Relationship note**.
- **Exact files changed (8):** `index.html`, `css/graph.css`, `css/components.css`, `js/graph/graph-renderer.js`, `js/ui/panels.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, ontology, frameworks, D3.1 fixtures, and all E1–E7.1 saved records remain untouched.

## GitHub deployment

Upload the **8 changed files** from `TRACEWORK_F1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/graph.css`, `css/components.css`, `js/graph/graph-renderer.js`, `js/ui/panels.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`F1 — Cross-Map Relationships`**. Hard refresh with **Ctrl + Shift + R**.

## Test F1 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Site + Building · Short Test**. Confirm `Building A` opens in **Building Design** → **Focus map**.
3. **Link from Guidance panel:** Click a node in `Building A` (e.g. `Single column-free hall supporting lectures, crits, and group studio`). In the right **Guidance** panel, find **Cross-map site links** → click **＋ Link to site node**. Pick a **Site Analysis node** (e.g. `Continuous spine linking the forecourt to both learning buildings`), confirm direction defaults to `Site node → this building node (informs decision)`, enter a **Relationship note** (e.g. `Aligns hall entry with shaded spine`), and click **Link to site node →**. Confirm the toast confirms the cross-map link and the card now displays the **`⇄ 1 site link`** pill.
4. **Link via `↗ Connect to…`:** Click **`↗ Connect to…`** on another `Building A` node (e.g. `Visual link from the learning hall into the shaded central courtyard`). Confirm the dropdown groups choices under `Building A`, **`Site Analysis (cross-map)`**, and `Building B`. Pick a node under `Site Analysis (cross-map)` and confirm direction defaults to `Other node → this node (what led here)` with the `⇄ Cross-map link (Site Analysis ↔ Building Design)` badge. Click **Create connection →**.
5. **Jump between workspaces (`View in Site` ↔ `View in Building A`):** Click the **`⇄ 1 site link`** pill on the first `Building A` node; confirm **Guidance** scrolls to **Cross-map site links** showing the linked Site node and your **Relationship note**. Click **View in Site**: confirm it switches to **Site Analysis**, selects the linked Site node, and shows **Linked building reasoning** with **View in Building A**. Click **View in Building A** and confirm it returns directly to `Building A`.
6. **Right-click context menu:** Right-click a `Building A` node and confirm **⇄ Link to site node…** appears (and does **not** appear when right-clicking a Site Analysis node).
7. **Aggregate map wire styling & wire inspector:** Click **Aggregate map**. Confirm cross-map wires appear in **teal** distinct from normal grey wires. Click a teal cross-map wire and confirm **Guidance** shows **`Cross-Map Connection · Active`**, both endpoint scopes (`FROM · Site Analysis · ...` and `TO · Building A · ...`), and your **Relationship note**. Toggle **Hide wire signals** on and back off to confirm wires switch cleanly to neutral solid and back to teal.
8. **Persistence & Unlink:** Reload the page completely, reopen the Short Test from homepage **Your traces** → **Open** (or top-nav **My Trace** → **Open** with no project open), and verify the pills, inspector lists, relationship note, and teal wires in **Aggregate map** persist. Click **Unlink** on one link in **Guidance**, confirm removal, and press **Ctrl + Z** to verify Undo restores it. Confirm zero console errors.

---

# TRACEWORK — E7.1 (29 December 2026)

**E7.1: Site panel cleanup, darker active hotspot, topbar save cleanup and tidy test projects.** Refines E7 following live browser testing. **F1–F6 (Cross-Map Relationships & Combined Project Map) have not started.**

- **Site information cleanup & full-width Source references:** Removed the **Interpretations** textarea from **Site information** (`index.html`, `js/app.js`) so interpretations stay in workspace reasoning nodes. Expanded **Source references** across both columns (`grid-column: 1 / -1`) below **Site observations** and **Planning constraints**. Updated the **Site information** summary label and **My Trace** field count to `X/3 site fields`. Older saved `siteInformation.interpretations` records and site-field hotspot labels remain preserved non-destructively.
- **Darker selected hotspot contrast:** Raised CSS specificity (`#workspaceView #briefDocument.brief-document::highlight(tracework-brief-active)` and `.tw-site-view` equivalent) so active brief highlights render darker in both **Building Design** (deep violet-purple) and **Site Analysis** (deep teal), matching darker active chips inside **Interpretive hotspots** and **Site information sources**.
- **Removed redundant topbar Save button:** Removed `#saveProjectNowButton` and `.compact-save-button` because every edit already auto-saves locally. All E7 synchronous `flushProjectSave()` calls remain active on **Export project**, **TRACEWORK** → **Return to home?** → **Go home**, **Open About**, **Start new**, switching saved projects, `pagehide`, and `visibilitychange`, alongside the **Saved locally** status indicator.
- **Tidied Show test projects strip:** Trimmed **Show test projects ▾** down to two reusable buttons: **Site + Building · Short Test** (reuses/opens `tracework-shared-quick-brief-e6-2`) and **Site + Building · Long Test** (reuses/opens `tracework-test-site-building-long-e6-4`). All D3.1 JSON fixtures in `data/` and all existing saved browser projects remain untouched.
- **Consistent My Trace saved library cards:** Added the subtle workspace metadata line (`Site: ... · N buildings · M nodes`) to cards in **My Trace** when no project is open, matching the homepage **Your traces** shelf.
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/app.js`, `js/ui/trace-panel.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, ontology, frameworks, D3.1 fixtures, and all E1–E7 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_E7.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/app.js`, `js/ui/trace-panel.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`E7.1 — Site panel cleanup, darker active hotspot, topbar save cleanup and tidy test projects`**. Hard refresh with **Ctrl + Shift + R**.

## Test E7.1 (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. **Homepage check:** Confirm the topbar has **Saved locally** and `＋` only (no **Save** button). Click **Show test projects ▾** and confirm only two buttons appear: **Site + Building · Short Test** and **Site + Building · Long Test**. Confirm your existing personal project(s) under **Your traces** are untouched.
3. **Open Short Test:** Click **Site + Building · Short Test** (or open your existing copy from **Your traces** → **Open**). Confirm no **Save** button appears in the topbar when a project is open, and **Saved locally** stays visible.
4. **Darker selected hotspot:** In **Building Design**, click different chips under **Interpretive hotspots** (e.g. `flexible learning hall`, `courtyard view`). Confirm both the selected chip and its highlighted words inside the brief are noticeably darker and easy to distinguish from unselected hotspots. Switch **Workspace** to **Site Analysis** and repeat to confirm the darker teal active state in **Interpretive hotspots**, the brief text, and (if present) **Site information sources**.
5. **Site information cleanup:** In **Site Analysis**, expand **Site information**. Confirm **Interpretations** is gone, the summary reads `Site details · Observations · Constraints · Sources`, and **Source references** spans the full width below **Site observations** and **Planning constraints**. Enter a test **Site name**, **Site location**, and a line in **Source references** (or keep existing test text).
6. **My Trace (project open vs no project open):**
   - While the project is **open**, click **My Trace** in the top navigation. Confirm **Saved workspaces** shows **Site Analysis** with `X/3 site fields`, plus each building and its actual current node count (16 total nodes on a fresh Short Test, or your current saved node count if you previously added nodes).
   - Click **TRACEWORK** → **Go home** in **Return to home?**. Now with **no project open**, confirm homepage **Your traces** displays the workspace summary line on the test card, and clicking **My Trace** in the top navigation opens the saved trace library (showing the same workspace summary line).
7. **Reload & Export/Import persistence:** Reload the page completely, reopen the Short Test from homepage **Your traces** → **Open** (or **My Trace** → **Open** with no project open), and confirm the **Site information** fields, both buildings, node counts, remembered hotspots, and saved viewport persist. In **My Trace**, click **Export project** to save a JSON backup; return home, click **My Trace** → **Import saved JSON**, and verify the imported copy matches.
8. **Long Test E6.4 Test 9 regression check:** Go home → **Show test projects ▾** → **Site + Building · Long Test**. Click **Aggregate map**, then select `Building C` in the **Building** dropdown: confirm immediate switch to **Focus map**, clean framing, and matching Long Brief filing card activation/scroll. Repeat for `Building D`. Confirm zero console errors.

---

# TRACEWORK — E7 (29 December 2026)

**E7: Workspace Saving.** Built directly on the user-accepted E6.4 baseline. **F1–F6 (Cross-Map Relationships & Combined Project Map) have not started.**

- **Per-workspace and per-building viewport memory (`scopedViews`):** Saved zoom, scroll position, selected hotspot, focused pathway, and Arrange state independently per scope (`focus:site`, `focus:building:<id>`, `workspace:site`, `workspace:building`, `aggregate`) inside `uiViewport`, alongside `lastActiveBuildingId`. Switching between **Site Analysis**, individual buildings, **Field map**, and **Aggregate map** never overwrites another workspace's saved view or active hotspot.
- **Remembered active hotspot per scope:** Added `preferredHotspotForScope()` so returning to **Site Analysis** or a previously viewed building reopens its remembered hotspot (with E6.4 offset fallback `chunkId` resolution), falling back cleanly to the first scoped hotspot when none is remembered yet.
- **Synchronous save flush & explicit `Save` button:** Added `flushProjectSave()` wired to the new topbar **Save** button (`#saveProjectNowButton`, shown only when a project is open), **Export project**, **Go home**, **Open About**, **Start new**, switching saved projects, `pagehide`, and `visibilitychange`. Clicking **Save** writes immediately and toasts a summary of saved workspaces and node count.
- **My Trace workspace summary & project shelf metadata:** Added a **Saved workspaces** card to **My Trace** (`js/ui/trace-panel.js`) showing **Site Analysis** (name, location, node count, filled site fields), each building (name, node count), and any unassigned Building Design nodes — even when a project has site details and zero nodes yet. Project cards on the home shelf now display a subtle workspace summary line when site or building data exists.
- **Shared Long Brief hotspot repair fix:** Fixed `enterApp()` so shared Long Brief documents (`briefMode === 'document'` without a separate `siteBrief`) repair Site hotspot offsets against the shared `brief` and `briefChunks` instead of skipping repair.
- **Exact files changed (6):** `index.html`, `css/components.css`, `js/app.js`, `js/ui/trace-panel.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, ontology, frameworks, D3.1 controls, and all E1–E6.4 saved records remain untouched.

## GitHub deployment

Upload the **6 changed files** from `TRACEWORK_E7_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/app.js`, `js/ui/trace-panel.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as **`E7 — Workspace Saving`**. Hard refresh with **Ctrl + Shift + R**.

## Test E (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**. Confirm the topbar **Save** button is hidden on the homepage.
2. Homepage → **Show test projects ▾** → click **Try Shared Quick Brief · Site + Building**. Confirm the **Save** button appears in the topbar right next to **Saved locally**.
3. **One site + two buildings check:** In **Site Analysis**, expand **Site information**, enter a test **Site name** (e.g. `Woodlands Test Site`), **Site location** (e.g. `Singapore`), and a line in **Site observations**. Select a Site hotspot (not the default first one if you want to test hotspot memory) and zoom/pan slightly.
4. Switch **Workspace** to **Building Design**. Select `Building A`, pick a non-default hotspot (e.g. `courtyard view`), and zoom/pan slightly. Switch **Building** to `Building B` and pick a hotspot. Switch back to **Site Analysis** and then **Building Design → `Building A`**: confirm each scope restores its own remembered hotspot and viewport without overwriting the other.
5. Click the topbar **Save** button. Confirm a toast reports the saved workspaces and node count (e.g. `Saved locally — Site + 2 buildings (16 nodes).`).
6. Open **My Trace**. Confirm the **Saved workspaces** card lists **Site Analysis** (`Woodlands Test Site`, `Singapore`, node count, `1/4 site fields`), **`Building A`**, and **`Building B`** with their individual node counts.
7. Reload the page completely. On the homepage under **Your traces**, confirm the project card shows the workspace summary line (`Site: Woodlands Test Site · 2 buildings · 16 nodes`). Click **Open** and verify the Site fields, both buildings, node counts, remembered hotspots, and saved viewport persist.
8. Click **Export project** to download the JSON backup, then click **Import project** (or **New** → import from homepage) to import the JSON as a separate copy. Open the imported copy and verify **Site Analysis**, **`Building A`**, **`Building B`**, and **My Trace → Saved workspaces** match completely.
9. **E6.4 Test 9 regression check:** Open **Try Site + Building · Long Test** (**TRACEWORK — Site + Building Long Brief Test (E6.4)**). Click **Aggregate map**, then select **`Building C`** from the **Building** dropdown: confirm immediate switch to **Focus map**, clean framing, and matching Long Brief filing card activation/scroll. Repeat for **`Building D`**. Confirm zero console errors.

---

# TRACEWORK — E6.4 (28 December 2026)

**E6.4: Long Brief Test Seed Fix, Defensive Node-Type Guards & Aggregate → Focus Section Sync.** Built directly on the E6.3 baseline following live browser testing. **E7 (Workspace Saving) and F1–F6 (Cross-Map Relationships & Combined Project Map) have not started.**

- **Fixed `seedBuilding` argument mismatch in Long Brief Test:** Removed an unused `conText` parameter from `seedBuilding` inside `createSeparateWorkspaceLongTestProject()` (`js/app.js`). Previously, all four buildings' third seeded nodes shifted the body text into `node.type` and left `node.label` empty, so text such as *"Deep shaded veranda along west facade for passive cooling"* appeared uppercase in the node-type slot and vanished when changed. Bumped the test project to **TRACEWORK — Site + Building Long Brief Test (E6.4)** (`tracework-test-site-building-long-e6-4`) with clean `e64-` node/edge IDs; earlier test projects (including E6.3) and personal projects remain untouched.
- **Defensive node-type guards (creation + rendering):** Added valid-type checks in `createNode()` (`js/core/trace-model.js`), `mkNode` helpers (`js/app.js`), and `nodeMarkup()` (`js/graph/graph-renderer.js`). Unknown `node.type` strings can no longer render in `.node-type`; any previously created malformed cards safely display as **Note** with their original text preserved in the card body.
- **Test 9 fix (Aggregate → Building C / D → Focus + Long Brief section sync):** Spread `Building A`–`Building D` seeded hotspots across distinct document chunks in the E6.4 Long Brief test, added offset fallback `chunkId` resolution in `firstHotspotForScope()`, scrolled `.brief-file-card.active` into view when `activeBriefChunkId` changes (`js/ui/workspace.js`), and reset/framed the **Focus map** viewport when switching directly out of **Field map** or **Aggregate map** via the **Building** or **Workspace** dropdowns.
- **Exact files changed (7):** `index.html`, `js/app.js`, `js/core/trace-model.js`, `js/graph/graph-renderer.js`, `js/ui/workspace.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E6.3 saved records remain untouched.

## GitHub deployment

Upload the **7 changed files** from `TRACEWORK_E6.4_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `js/app.js`, `js/core/trace-model.js`, `js/graph/graph-renderer.js`, `js/ui/workspace.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as `E6.4 — Long Brief seed fix, node-type guards and Aggregate-to-Focus section sync`. Hard refresh with **Ctrl + Shift + R**.

## Test (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages. Open DevTools Console and confirm **zero errors**.
2. Homepage → **Show test projects ▾** → click **Try Site + Building · Long Test**. Confirm **TRACEWORK — Site + Building Long Brief Test (E6.4)** opens in **TRACEWORK Grammar** with **Workspace** = **Building Design**, **Building** = `Building A`, and **Focus map**.
3. **Check all 4 buildings' third nodes:** Cycle **Building** dropdown through **`Building A`**, **`Building B`**, **`Building C`**, and **`Building D`**. Confirm each building's third node shows the proper type badge in the header and its full statement in the card body:
   - `Building A`: **Spatial consequence** — `12 m clear bay with operable acoustic timber partitions`
   - `Building B`: **Evaluation** — `Check clerestory glare and reverberation during group sessions`
   - `Building C`: **Spatial consequence** — `Deep shaded veranda along west facade for passive cooling`
   - `Building D`: **Goal** — `Create porous shaded entry inviting pedestrian pass-through`
4. **Type-change safety check:** On **`Building C`**'s veranda node, click its **Spatial consequence** label and change it to **Evaluation**, then back to **Spatial consequence**. Confirm the text *"Deep shaded veranda along west facade for passive cooling"* remains intact in the card body throughout.
5. **Test 9 (Aggregate → Building C → Building D):** Click **Aggregate map**. Confirm **Building** dropdown resets to **Select building**. Pick **`Building C`** from the **Building** dropdown: confirm it switches immediately to **Focus map**, frames cleanly, opens `Building C`'s first hotspot, and activates/scrolls its matching Long Brief filing card on the left. Click **Aggregate map** again, then pick **`Building D`**: confirm the same immediate **Focus map** switch, clean framing, and matching Long Brief filing card activation/scroll.
6. **Legacy E6.3 safety check (if present in My Trace):** Open **My Trace** → **TRACEWORK — Site + Building Long Brief Test (E6.3)** (if previously created) and inspect **`Building C`**. Confirm the defensive renderer safely shows **Note** in the header and preserves *"Deep shaded veranda along west facade for passive cooling"* in the card body instead of putting it in the type slot.
7. Reload the page and reopen **TRACEWORK — Site + Building Long Brief Test (E6.4)** from **My Trace** to confirm zero regressions and zero console errors.

---

# TRACEWORK — E6.3 (28 December 2026)

**E6.3: Auto-Reset Building Dropdown on Field/Aggregate Map, First-Hotspot Auto-Switch, Site Analysis Symmetry, Dynamic Multi-Building Tonal Scale, Left-Aligned Ribbon Tools & 4-Building Long Brief Test.** Built directly on the E6.2 baseline following live browser testing. **E7 (Workspace Saving) and F1–F6 (Cross-Map Relationships & Combined Project Map) have not started.**

- **Field map & Aggregate map reset Building dropdown:** Entering **Field map** or **Aggregate map** inside **Building Design** automatically resets the **Building** dropdown to **Select building** (remembering the last active building in session so returning to **Focus map** restores it cleanly when no unassigned nodes exist).
- **Picking a building or switching workspace jumps to Focus map at its first hotspot:** Choosing any building in the **Building** dropdown (or adding a new building via **＋ Building**) switches immediately to **Focus map** and opens that building's first hotspot with nodes (falling back to the first scoped hotspot). Switching **Workspace** between **Site Analysis** and **Building Design** behaves identically, and automatically syncs the active Long Brief document section (`activeBriefChunkId`). Clicking a hotspot from Building Design **Field map** resolves the matching building instead of creating a stray unassigned duplicate.
- **Dynamic tonal hierarchy for any number of buildings:** Replaced fixed 4-step `building-0..3` CSS rules with computed per-building CSS variables (`buildingToneSpec(idx, total)`). Two buildings keep the exact **100% / 58%** contrast from E6.2; 3, 4, 5, 8, or 12+ buildings distribute evenly from **100% (mid)** down to **36% (light)** with matching **Site (darkest)** contrast, matching grey steps when node types are hidden, and synced `#aggregateToneLegend` swatches for every building.
- **Left-aligned primary ribbon buttons:** Moved **Reasoning Tools** and **Architectural Propositions** to the left end of the canvas header row immediately after `#canvasTitle` (capped at `28ch` with ellipsis) and the path badge, keeping only the **Focus map | Field map | Aggregate map** toggle on the right end. Wraps cleanly under `900px` and `760px`.
- **Pre-populated 4-building Long Brief test:** Updated **Try Site + Building · Long Test** to open **TRACEWORK — Site + Building Long Brief Test (E6.3)** (`tracework-test-site-building-long-e6-3`) in **TRACEWORK Grammar** with **4 buildings** (`Building A`, `Building B`, `Building C`, `Building D`) and connected Site + Building nodes across all 4 document sections. Older test projects (`tracework-test-site-building-long-e1-3`, `tracework-shared-quick-brief-e4-5`, `tracework-shared-quick-brief-e6-2`) and all personal projects remain untouched.
- **Exact files changed (8):** `index.html`, `css/components.css`, `css/responsive.css`, `css/graph.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E6.2 saved records remain untouched.

## GitHub deployment

Upload the **8 changed files** from `TRACEWORK_E6.3_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `css/responsive.css`, `css/graph.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as `E6.3 — Field/Focus auto-switch, dynamic multi-building tones, left-aligned ribbon tools and 4-building Long Brief test`. Hard refresh with **Ctrl + Shift + R**.

## Test (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages.
2. **Left-aligned ribbon tools:** Homepage → **Show test projects ▾** → click **Try Shared Quick Brief · Site + Building**. Confirm **Reasoning Tools** and **Architectural Propositions** sit on the **left** right after the title and path count badge, and only **Focus map | Field map | Aggregate map** sits on the right. Resize to half-screen width and confirm clean ellipsis/wrapping without pushing controls off-screen.
3. **Quick Brief Field map ↔ Building dropdown auto-switch:** In **Building Design**, click **Field map**. Confirm the **Building** dropdown resets automatically to **Select building**. Now pick **`Building B`** from the **Building** dropdown: confirm it switches **immediately** to **Focus map** at `Building B`'s first hotspot (`quiet workshop`). Click **Aggregate map**: confirm **Building** dropdown resets to **Select building** again. Pick **`Building A`**: confirm it switches immediately to **Focus map** at `Building A`'s first hotspot (`flexible learning hall`).
4. **Site Analysis symmetry:** Switch **Workspace** to **Site Analysis**. Confirm it jumps straight to **Focus map** at the first Site hotspot with nodes (`pedestrian route`). Click **Field map** (confirm `Site Analysis — Field map` shows all Site nodes in darkest tone), then switch **Workspace** back to **Building Design** and confirm it returns straight to **Focus map** at the active building's first hotspot.
5. **Click hotspot from Field map guard:** In **Building Design**, click **Field map** (dropdown shows **Select building**). Click hotspot **`courtyard view`** in the left brief: confirm it opens `Building A`'s existing `courtyard view` trace in **Focus map** instead of creating a new unassigned duplicate.
6. **Long Brief + 4-building dynamic tones:** Return home → **Show test projects ▾** → click **Try Site + Building · Long Test**. Confirm **TRACEWORK — Site + Building Long Brief Test (E6.3)** opens in **TRACEWORK Grammar** with **Workspace** = **Building Design**, **Building** = `Building A`, **Focus map**, and the corresponding Long Brief section active on the left.
7. In the Long Brief test, click **Field map**: confirm **Building** dropdown resets to **Select building**, all **4 buildings** (`Building A`, `Building B`, `Building C`, `Building D`) appear together with **4 distinct tonal steps** (`tone 1 · mid` → `tone 2` → `tone 3` → `tone 4 · light`), and the tone legend shows a swatch for every building.
8. Click **Aggregate map**: confirm **Site (dark)** plus all 4 building tones appear together cleanly. Test **Hide node types** (confirm grey steps remain distinct from dark Site to light Building D), then click **Show node types**. Switch **Framework** to `Requirements Elicitation` and `Freeform (Low Structure)` to verify dynamic tones persist across frameworks, then switch back to `TRACEWORK Grammar`.
9. Pick **`Building C`** and then **`Building D`** from the **Building** dropdown while in **Aggregate map**: confirm each selection switches immediately to **Focus map**, opens that building's first hotspot, and automatically scrolls/activates its corresponding Long Brief filing section on the left.
10. Switch **Workspace** to **Site Analysis** inside the Long Brief test: confirm it jumps straight to **Focus map** on the first Site hotspot and activates its Site Long Brief section. Reload the page and reopen both test projects from **My Trace** to confirm zero regressions.

---

# TRACEWORK — E6.2 (28 December 2026)

**E6.2: Ribbon Stability, Command-Line Alignment, Tonal Hierarchy Fix, Right-Panel Cleanup & Pre-Populated TRACEWORK Grammar Test.** Built directly on the E6.1 baseline following live browser testing. **E7 (Workspace Saving) and F1–F6 (Cross-Map Relationships & Combined Project Map) have not started.**

- **Aligned command line in every framework:** **Freeform** puts `Attribution · Activity · Supporting Record (Optional)` and the action buttons on one aligned row; **TRACEWORK Grammar** and all 6 literature frameworks put `TRACEWORK reads this as` + buttons on Row 2 and the Attribution drawer cleanly below on Row 3, with zero overlap when empty and clean stacking on narrow screens.
- **Slimmer, non-shifting ribbon:** Moved the filter/tone-legend bar (`#aggregateControls`) below `.toolbar-actions` so toggling **Focus map** ↔ **Field map** ↔ **Aggregate map** never shifts the layout/zoom/undo toolbar vertically. Locked the title cluster (`#canvasTitle` truncates with ellipsis) and slimmer `26px` **Reasoning Tools**, **Architectural Propositions**, and map-mode controls in predictable positions across full-screen, half-screen, and narrow laptop windows.
- **Tonal scope hierarchy fixed:** Removed inline `--node-color` from `nodeMarkup()` in `js/graph/graph-renderer.js` so `css/graph.css` tonal rules apply consistently across **TRACEWORK Grammar**, **Freeform**, and all 6 literature frameworks (**Site darkest** → **Building A mid** → **Building B light** → **Building C+ lighter**, with matching grey steps when node types are hidden and synced legend swatches).
- **Removed duplicate right-panel button:** Removed `＋ Image / Reference` from the top of the right **Guidance** panel; the command-line `＋ Image / Reference` button remains intact.
- **Pre-populated TRACEWORK Grammar test project:** Clicking **Try Shared Quick Brief · Site + Building** now opens **TRACEWORK — Shared Quick Brief Test (E6.2)** (`tracework-shared-quick-brief-e6-2`) directly in **TRACEWORK Grammar** with `Building A`, `Building B`, **16 connected nodes**, and **10 edges** across Site Analysis (`pedestrian route`, `afternoon shade`), Building A (`flexible learning hall`, `courtyard view`), and Building B (`quiet workshop`, `sheltered entrance`). Older test projects (`tracework-shared-quick-brief-e4-5`) and personal projects are untouched.
- **Exact files changed (8):** `index.html`, `css/graph.css`, `css/components.css`, `css/responsive.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`.

## GitHub deployment

Upload the **8 changed files** from `TRACEWORK_E6.2_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/graph.css`, `css/components.css`, `css/responsive.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as `E6.2 — Ribbon stability, command-line alignment, tonal hierarchy fix and prefilled TRACEWORK Grammar test`. Hard refresh with **Ctrl + Shift + R**.

## Test (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages.
2. Homepage → **Show test projects ▾** → click **Try Shared Quick Brief · Site + Building**. Confirm **TRACEWORK — Shared Quick Brief Test (E6.2)** opens in **TRACEWORK Grammar**, **Workspace** = **Building Design**, **Building** = `Building A`, **Focus map**, with hotspot **`flexible learning hall`** showing 4 connected nodes (`flexible learning hall` → `Single column-free hall supporting lectures, crits, and group studio` → `Span 12 m clear hall with acoustic folding partitions along the east bay` → `Enable rapid reconfiguration between 20-person seminar and 80-person crit`).
3. Confirm the right **Guidance** panel no longer has `＋ Image / Reference` at the top, and the command line below the canvas **does** still have `＋ Image / Reference`.
4. **Extend `courtyard view` (Building A):** In the left **Interpretive hotspots** list, click **`courtyard view`**. Confirm 2 connected nodes appear (`courtyard view` → `Visual link from the learning hall into the shaded central courtyard`). In the command line, type: `Glaze the west wall with operable vertical timber fins` → confirm role dropdown = `Spatial consequence` (or change it to `Spatial consequence`) → click **Add to field →**. Drag from the right port of **`Visual link from the learning hall into the shaded central courtyard`** to the left port of **`Glaze the west wall with operable vertical timber fins`**. Confirm both cards show `Building A`.
5. **Ribbon stability (full-screen & half-screen):** Click **Focus map** → **Field map** → **Aggregate map** → **Focus map** in **both** full-screen and half-screen Chrome widths. Confirm `.toolbar-actions` (`Original | Arrange`, `Export map`, `Undo`, `Find`, `Focus path`, `Fork`, `Compare`, zoom, `Fit`) does **not** jump vertically, the title truncates cleanly, and `Reasoning Tools` / `Architectural Propositions` stay slim and aligned.
6. **Field map & tonal hierarchy (Building Design):** Click **Field map**. Confirm title reads `Building Design — Field map` and both `Building A` (mid tone, thicker accent bar) and `Building B` (visibly lighter tone) appear together with the tone legend (`Building A (mid)`, `Building B (light)`).
7. **Per-node Building dropdown:** In **Field map**, find **`Recessed 3 m canopy overhang aligned with the site pedestrian route`** (`sheltered entrance`, currently `Building B`). Change its card dropdown from `Building B` to `Building A` → confirm its colour shade darkens immediately to match `Building A`. Change it back to `Building B` → confirm it lightens again.
8. **Aggregate map & framework tonal consistency:** Click **Aggregate map**. Confirm title reads `Project — Aggregate map` and **all 3 tones** appear clearly: **Site (darkest)** (`pedestrian route`, `afternoon shade` with `Site` badge) → **`Building A` (mid)** → **`Building B` (light)**. Switch **Framework** dropdown to `Requirements Elicitation`, then `Design Semantics`, then `Freeform (Low Structure)` and verify:
   - Command line stays cleanly aligned in every framework (including **Freeform** Row 2: `Attribution · Activity · Supporting Record (Optional)` beside the 3 buttons).
   - Tonal darkness hierarchy (`Site` darkest → `Building A` mid → `Building B` light) holds in every framework.
   - Switch back to `TRACEWORK Grammar`.
9. **Add a Site node (`pedestrian route`):** Switch **Workspace** to **Site Analysis**, click **Focus map**, click hotspot **`pedestrian route`**. Type: `Preserve mature tree canopies to keep midday walk below 32 C` → set role to `Grounding` → click **Add to field →**. Connect **`Continuous spine linking the forecourt to both learning buildings`** → **`Preserve mature tree canopies to keep midday walk below 32 C`**. Confirm it shows the dark **`Site`** badge and darkest tone.
10. Reload the page and reopen **TRACEWORK — Shared Quick Brief Test (E6.2)** from **My Trace**: confirm all added nodes, connections, and tonal assignments persist.

---

# TRACEWORK — E6.1 (27 December 2026)

**E6.1: Per-Node Building Selector, Tonal Scope Shading & 3 Map Modes (`Focus map`, `Field map`, `Aggregate map`).** Built directly on the E6 baseline following live browser testing. **E7 (Workspace Saving) and F1–F6 (Cross-Map Relationships & Combined Project Map) have not started.**

- **Per-node Building dropdown (no more typing `Building A: ...`):** Whenever a project has buildings, every Building Design node shows a compact dropdown in its top-right corner (`Unassigned`, `Building A`, `Building B`, etc.) and inside **Edit node**. Picking a building immediately assigns or moves that node (and updates its colour shade). Site nodes show a compact `Site` badge.
- **Tonal scope shading across every framework:** Site and each building keep the exact same node-type colour legend for the active framework, stepped by lightness so they separate at a glance in multi-scope maps: **Site (darkest)** → **Building A (mid)** → **Building B (light)** → **Building C+ (lighter)**, paired with a compact tone legend inside the filter bar.
- **Three map modes:**
  - **Focus map** — Reasoning around the selected hotspot in the active workspace or selected building.
  - **Field map** — Everything inside the active workspace (**Site Analysis** = all Site nodes; **Building Design** = all buildings together + any unassigned nodes).
  - **Aggregate map** — Every reasoning node across **Site Analysis** and **all Buildings** together.
- **Scope filter in Field map & Aggregate map:** Filter cleanly by **All workspaces**, **Site Analysis**, **All buildings**, individual buildings (`Building A`, `Building B`), or **Unassigned** alongside the existing hotspot, section, node-type, and status filters.
- **Exact files changed (7):** `index.html`, `css/graph.css`, `css/components.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js` and all D3.1/E1–E6 saved records remain untouched.

## GitHub deployment

Upload the **7 changed files** from `TRACEWORK_E6.1_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/graph.css`, `css/components.css`, `js/graph/graph-renderer.js`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as `E6.1 — Per-node building selector, tonal shading and Field map`. Hard refresh with **Ctrl + Shift + R**.

## Test (do not edit your original personal projects)

*Every step that adds a node explicitly tells you which node to connect it to.*

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages.
2. Open **My Trace** (or **Homepage → Show test projects ▾**) and open **TRACEWORK — Shared Quick Brief Test**.
3. Switch **Workspace** to **Building Design**. Add `Building A` and `Building B` via **＋ Building** (if not already present). Verify the 3 map-mode buttons read **Focus map**, **Field map**, and **Aggregate map**.
4. Select `Building A` in the top **Building** dropdown. **Click 1 Building hotspot** in the brief to create its `Input` node (call it **`Input A`**). Add 1 reasoning node using the command bar (e.g. `Shared atrium for daylight`). **Connect `Input A` → `Shared atrium for daylight`** by dragging from `Input A`'s right port (`port-out`) to the new node's left port (`port-in`). Confirm both nodes show `Building A` in their top-right dropdown.
5. Switch the top **Building** dropdown to `Building B`. Confirm the canvas switches cleanly to `Building B` (no `Building A` nodes leak in). **Click the same Building hotspot** to create **`Input B`**. Add 1 reasoning node (e.g. `Shaded courtyard pocket`). **Connect `Input B` → `Shaded courtyard pocket`**. Confirm both nodes show `Building B` in their dropdown and are visibly lighter than `Building A`.
6. Click **Field map**: confirm the title reads `Building Design — Field map (All buildings)` and **both** `Building A` (mid tone) and `Building B` (lighter tone) appear together with the tone legend and scope filter dropdown (`All buildings`, `Building A`, `Building B`). Test filtering **Field map** to `Building A` only, then back to **All buildings**.
7. Test the **per-node dropdown**: in **Field map**, change `Shaded courtyard pocket`'s card dropdown from `Building B` to `Building A`. Confirm its colour shade updates immediately to match `Building A`'s mid tone. Change it back to `Building B` and confirm it returns to the lighter tone. (Also test **double-clicking** the node to verify the **Building** dropdown appears inside **Edit**.)
8. Switch **Workspace** to **Site Analysis** and click **Focus map** (if not already there). **Click 1 Site hotspot** to create **`Site Input`**. Add 1 Site reasoning node (e.g. `Afternoon glare on west edge`). **Connect `Site Input` → `Afternoon glare on west edge`**. Confirm both show the dark **`Site`** badge and darker tonal shade.
9. Click **Aggregate map**: confirm the title reads `Project reasoning — Aggregate map` and **all three groups** (`Site` darkest → `Building A` mid → `Building B` light) appear together in one field, even with their connections intact. Switch the **Framework** dropdown (e.g. to `TRACEWORK Grammar` or `Requirements Elicitation`) and confirm the tonal darkness hierarchy stays consistent across the framework's colours.
10. Reload the page and reopen the project from **My Trace**: verify `Site`, `Building A`, and `Building B` keep their assigned dropdowns, connections, and separate **Focus map** views intact.

---

# TRACEWORK — E6 (27 December 2026)

**E6: Building Reasoning Map.** Built directly on the user-accepted E5 baseline. **E7 (Workspace Saving) and F1–F6 (Cross-Map Relationships & Combined Project Map) have not started.**

- **Separate reasoning maps per building:** In **Building Design**, each selected building now has its own isolated reasoning map scoped via `meta.buildingId` across **Focus map**, **Aggregate map**, **Original / Arrange**, and **Trace check**. Selecting **Select building** (no building active) shows only legacy/unassigned Building Design nodes without migrating or overwriting saved D3.1 or E1–E5 records.
- **Independent hotspot `Input` nodes per building:** Clicking the same Building Design hotspot in `Building A` and `Building B` creates separate `Input` nodes (with building-scoped `branchId` and `meta.buildingId`) so each building develops its own design intentions, interpretations, spatial operations, alternatives, and evaluations without colliding or sharing edits.
- **Clean switching between buildings and workspaces:** Switching the **Building** dropdown, adding/removing a building, or switching **Workspace** remembers the last selected hotspot per building/workspace (`building:<id>`, `building`, `site`), clears transient selection/arrange state, and returns cleanly from **Aggregate map** to **Focus map** if the destination building/workspace has zero reasoning nodes yet.
- **Scoped Aggregate layouts:** `aggregateOriginalPositions` and `frameworkAggregateLayout` (including `reasoningComponentOrder` and `refineFrameworkPositions` across Freeform, network, cycle, and ordered layouts) now operate strictly on the active workspace/building's nodes and edges.
- **Exact files changed (4):** `index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`. `js/core/storage.js`, ontology, frameworks, Quick/Long/PDF workflows, E4.8/E4.9 shared brief views, E5 building controls, and exports remain untouched.

## GitHub deployment

Upload the **4 changed files** from `TRACEWORK_E6_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as `E6 — Building Reasoning Map`. Hard refresh with **Ctrl + Shift + R**.

## Test (do not edit your original personal projects)

*Note: **Aggregate map** stays disabled in any workspace/building until at least one reasoning node exists in it. The steps below explicitly tell you when to click a hotspot and add nodes so both **Focus map** and **Aggregate map** are tested.*

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages.
2. Open **My Trace** (or **Homepage → Show test projects ▾**) and open **TRACEWORK — Shared Quick Brief Test** (or **TRACEWORK — Site + Building Long Brief Test**).
3. Switch **Workspace** to **Building Design**. Add two buildings with **＋ Building**: `Building A` and `Building B` (if not already present). Confirm **Aggregate map** is disabled on an empty building.
4. Select `Building A` in the **Building** dropdown. **Click a Building hotspot** in the brief to create its `Input` node, then add **1–2 reasoning nodes** (for example an Interpretation or Spatial Consequence via the command bar or right panel).
5. Confirm **Aggregate map** is now **enabled** in `Building A`. Click **Aggregate map**: verify the title reads `Building A — Aggregate map` and only `Building A`'s nodes appear. Switch back to **Focus map** and confirm **Original / Arrange** still work.
6. Switch the **Building** dropdown to `Building B`. Confirm the map switches cleanly (empty if `Building B` has no nodes yet), **Aggregate map** disables again (or resets to **Focus map** if you switched while on Aggregate), and none of `Building A`'s nodes leak into `Building B`.
7. In `Building B`, **click the same Building hotspot** you used in `Building A`, and add **1 different reasoning node** clearly labelled for `Building B` (e.g. `Building B courtyard move`). Confirm **Aggregate map** enables and reads `Building B — Aggregate map`, showing **only** `Building B`'s nodes.
8. Switch back to `Building A` and check both **Focus map** and **Aggregate map**: verify `Building A`'s original nodes remain intact with no `Building B` nodes mixed in.
9. Switch the **Building** dropdown to **Select building** (unassigned): verify neither `Building A`'s nor `Building B`'s nodes appear there (only pre-existing legacy/unassigned Building Design nodes, if any).
10. Switch **Workspace** to **Site Analysis**. **Click 1 Site hotspot** (creating its `Input` node) and add **1 Site note/interpretation** if none exist yet. Confirm **Aggregate map** enables and reads `Site reasoning — Aggregate map` with only Site nodes.
11. Reload the page and reopen the project from **My Trace**: verify `Building A`, `Building B`, and **Site Analysis** all keep their separate nodes intact when you switch between them.

---

# TRACEWORK — E5 (27 December 2026)

**E5: Building Selection.** Built directly on the user-accepted E4.9 baseline. **E6 (separate per-building reasoning maps) has not started.**

- **Building selector in Building Design:** Added a compact **Building** dropdown, **＋ Building** button, and **✎** edit button inside the slim E4.8 Workspace ribbon (`#buildingSelectorGroup`), visible only when **Workspace** is set to **Building Design**.
- **Create, name, rename, remove, and select buildings:** Clicking **＋ Building** opens the **Add building** modal with non-empty and case-insensitive uniqueness validation; clicking **✎** opens **Edit building** to rename or remove the selected building (removal preserves all existing hotspots and reasoning nodes).
- **Non-destructive project storage:** Buildings are saved per project as `buildings` (`{ id, name, createdAt }`) and `activeBuildingId` only when added or selected. Legacy D3.1 projects and E1–E4.9 records are not migrated or overwritten.
- **Active building reflected in canvas title:** When no hotspot is selected in Focus map, the title shows `<Building name> — Building trace` (or **Your trace** if no building is selected); in Aggregate map, it shows `<Building name> — Aggregate map` (or **Project reasoning — Aggregate map**). Tracing a selected hotspot keeps `Tracing “…”`.
- **Exact files changed (5):** `index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`. All D3.1 controls, ontology, frameworks, Quick/Long/PDF workflows, E4.8/E4.9 shared brief views, maps, and exports remain intact.

## GitHub deployment

Upload the **5 changed files** from `TRACEWORK_E5_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`index.html`, `css/components.css`, `js/app.js`, `README.md`, `CHANGELOG.md`). Commit to `main` as `E5 — Building Selection`. Hard refresh with **Ctrl + Shift + R**.

## Test (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages.
2. Open **My Trace** (or **Homepage → Show test projects ▾**) and open **TRACEWORK — Shared Quick Brief Test** (or **TRACEWORK — Site + Building Long Brief Test**).
3. In **Site Analysis**, verify the **Building** selector group is **hidden**.
4. Switch **Workspace** to **Building Design**: confirm **Building** dropdown (`No buildings yet`), **＋ Building**, and disabled **✎** button appear cleanly on the Workspace ribbon without crowding **Guidance**.
5. Click **＋ Building**, test blank submit and enter `Building A`, then click **Add building**: confirm `Building A` is selected, **✎** enables, and the canvas title reads `Building A — Building trace` (or `Building A — Aggregate map` in **Aggregate map**).
6. Click **＋ Building** again and add `Building B`; try adding `building a` to verify duplicate-name validation rejects it.
7. Switch between `Building A`, `Building B`, and `Select building` in the **Building** dropdown: confirm the canvas title updates and no hotspots/nodes are lost.
8. Select `Building B`, click **✎**, rename it to `Building B — Workshop`, and click **Save name**: confirm the dropdown and canvas title update.
9. Reload the page and reopen the project from **My Trace**: confirm both buildings and the active selection persist in **Building Design** (and remain hidden in **Site Analysis** and **Select workspace**).
10. Click **✎** on `Building B — Workshop`, click **Remove building**, and confirm: verify it disappears from the dropdown, **✎** disables, and all existing brief text/hotspots/nodes stay intact.
11. Narrow the browser window to half-screen width and confirm the **Building** controls wrap cleanly inside the ribbon without clipping behind **Guidance**.

---

# TRACEWORK — E4.9 (27 December 2026)

**E4.9: Shared Long Brief filing system across Site Analysis, Building Design, and Select workspace.** Built directly on the user-verified E4.8 baseline. **E5 has not started.**

- **Restored D3.1 filing system for Long Brief projects:** Both **Site Analysis** and **Building Design** (and **Select workspace**) now show the exact same shared Long Brief filing cards (`briefChunkNav`, `briefChunkFiles`, `briefChunkTools`) instead of replacing the left panel with an empty **Site brief** screen.
- **Teal & purple filing accents with muted read-only cards:** Each filing card carries subtle E4.8 aqua-teal (`#48c6b6`) and/or violet-purple (`#765ce8`) accents and dots showing whether that section holds Site, Building, or both hotspot sets. Sections belonging only to the other workspace appear softly muted/greyed out — still clickable to expand and read — while only active-workspace hotspots can be selected as Input nodes.
- **Non-destructive classification & editing:** Added `js/input/long-shared-view.js` to classify Long Brief hotspots and section metadata presentation-only, without migrating or overwriting saved D3.1 records. Editing a Long Brief or chunk now updates the shared document across both workspaces while preserving existing hotspot IDs/workspaces and archiving unmatched wording. **Edit hotspot** now offers **Move to Site Analysis / Building Design** in Long Brief mode too.
- **Long Brief Test button opens immediately:** Clicking the existing Long Brief test button under **Show test projects ▾** now opens **TRACEWORK — Site + Building Long Brief Test** immediately (or creates it with classified Site/Building hotspots and opens it in **Site Analysis**).
- **Exact files changed/added (7):** `js/input/long-shared-view.js` *(new)*, `js/app.js`, `js/ui/workspace.js`, `css/components.css`, `index.html`, `README.md`, `CHANGELOG.md`. No storage format changes; all D3.1 controls and Quick Brief E4.8 behaviour preserved.

## GitHub deployment

Upload the **7 files** from `TRACEWORK_E4.9_ONLY_CHANGED_FILES.zip` using their exact repo-relative paths (`js/input/long-shared-view.js`, `js/app.js`, `js/ui/workspace.js`, `css/components.css`, `index.html`, `README.md`, `CHANGELOG.md`). Commit to `main` as `E4.9 — Shared Long Brief filing system across workspaces`. Hard refresh with **Ctrl + Shift + R**.

## Test (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages.
2. Homepage → **Show test projects ▾** → **Try Site + Building · Long Test** (or open **TRACEWORK — Site + Building Long Brief Test** from **My Trace**).
3. In **Site Analysis**, verify the left panel title reads **Your brief** and all 4 filing cards (`01. SITE CONDITIONS`, `02. MOVEMENT AND ACCESS`, `03. PROGRAMME AND BUILDINGS`, `04. EVALUATION AND REVISION`) appear with teal/purple borders and dots.
4. Click a **muted** filing card (if one has only Building hotspots): confirm it **expands/opens to read** while its purple highlights stay visible and muted, and its hotspot chips do **not** appear in Site Analysis's active list.
5. Switch **Workspace** to **Building Design**: confirm the exact same 4 filing cards stay visible, teal/purple accents swap focus, active Building hotspots become clickable, and Site hotspots stay softly muted in the text.
6. Switch **Workspace** to **Select workspace**: confirm all 4 filing cards remain visible and muted/greyed out, with no editable workspace selection active.
7. Click a hotspot's pencil icon in Site Analysis or Building Design (before adding reasoning) and verify **Move to Building Design / Site Analysis** works.
8. Add or edit a tiny test chunk/wording and reopen the project from **My Trace**: confirm the shared sections, hotspots, and your other saved projects remain intact.

---

# TRACEWORK — E4.8 (27 December 2026)

**E4.8 polish: lighter Site teal contrast and slimmer Workspace ribbon.** Built directly on the user-verified E4.7 baseline. **E5 has not started.**

- **Lighter Site teal & clearer overlap contrast:** Updated the CSS Highlight colours in the Quick Brief so Site Analysis uses a lighter aqua-teal (`rgba(72,198,182,...)`) paired with crisp violet-purple (`rgba(118,92,232,...)`) for Building Design, plus a subtle purple underline on Building highlights inside Site Analysis. Overlapping words (such as Building `route` inside Site `pedestrian route`) remain distinct in both views.
- **Slimmer Workspace button & compact ribbon:** Combined `02 · Reasoning field`, `? Tutorial`, and the `Workspace` selector + lock onto a single compact top row (`.tw-canvas-top-row`), slimmed `#projectWorkspaceSelect` and `#projectWorkspaceLockButton` down to `24px` height, and tightened vertical padding on `.tw-site-information summary` and `.canvas-toolbar`.
- **Zero JS or data changes:** Only 4 files changed (`index.html`, `css/components.css`, `README.md`, `CHANGELOG.md`). No JavaScript, ontology, storage, saved projects, or D3.1 controls were modified.

## GitHub deployment

Upload the **4 changed files** from `TRACEWORK_E4.8_ONLY_CHANGED_FILES.zip` using their original paths: `index.html`, `css/components.css`, `README.md`, `CHANGELOG.md`. Commit to `main` as `E4.8 — Lighter Site teal contrast and slimmer Workspace ribbon`. Hard refresh with **Ctrl + Shift + R**.

## Test (do not edit your original personal projects)

1. Hard refresh (**Ctrl + Shift + R**) on GitHub Pages.
2. Open **My Trace** → open **TRACEWORK — Site + Building Test Project** (or **Homepage → Show test projects ▾ → Try Shared Quick Brief · Site + Building**).
3. In **Site Analysis**, check that the lighter aqua-teal highlights read cleanly alongside the purple **Building Design** highlights (including the subtle purple underline where they overlap, e.g. `route` inside `pedestrian route`).
4. Switch **Workspace** to **Building Design** and back to **Site Analysis**: confirm overlapping words remain easy to distinguish in both views.
5. Check the top of **02 · Reasoning field**: confirm `02 · Reasoning field`, `? Tutorial`, **Workspace** dropdown, and lock button sit cleanly on one compact row with noticeably slimmer height and more vertical room for the canvas.
6. Confirm **Site information** expands and collapses cleanly, and check **Select workspace** keeps the same brief visible and greyed out.
7. Shrink the browser window to half-screen width and confirm the top row wraps cleanly without clipping behind **Guidance** or hiding any D3.1 controls.

---

# TRACEWORK — E4.7 (26 December 2026)

**E4.7 correction: one shared Quick Brief across Site Analysis and Building Design.** E4 remains under testing; E5 has not started.

- E4.6 only shared the source in the NEW sample project, while the earlier Quick Test still had two different recorded briefs. That difference caused the live mismatch.
- E4.7 uses one identical displayed source for both workspaces in **all Quick Brief projects**. In ordinary projects this is the original project brief. The earlier fictional Site + Building Quick Test uses its existing fictional site text in both views (without deleting its older stored building brief).
- Site and Building hotspots remain separate. Where both sets exist, teal and purple highlights appear on the same document, with inactive highlights muted. Select workspace leaves the same brief visible and greyed out. Original D3.1 hotspot controls, nodes, frameworks, maps, exports, and brief type are preserved.
- The **Try Shared Quick Brief · Site + Building** button now immediately OPENS the correct named test project, whether it was already saved or newly created. This avoids accidentally testing the older separate-brie​f mock. (Its old project data remains intact.)
- The shared test has five Site and five Building hotspots; the older Quick Test keeps its original five Site and one Building hotspots rather than having fabricated extra architectural interpretations added.
- A Quick Brief edited from Site Analysis updates one project source for both workspaces; its prior hotspot/node IDs remain and unmatched selections are archived rather than deleted. Existing D3.1 Building Design editing is otherwise preserved. No mass project migration, browser-storage clearing or changes to `js/core/storage.js`.
- Long Brief / Document is **not changed** in E4.7; it will be addressed separately only after the shared Quick Brief passes.

## GitHub deployment

Upload the six changed/added files from `TRACEWORK_E4.7_ONLY_CHANGED_FILES.zip` using their original paths; commit to `main` as `E4.7 — Unify Quick Brief across workspaces`. Hard refresh with Ctrl + Shift + R.

## Test (do not edit your original personal projects)

1. Homepage → **Show test projects** → **Try Shared Quick Brief · Site + Building**. The button opens the correct **TRACEWORK — Shared Quick Brief Test** immediately.
2. In Site Analysis verify the full brief, five teal site hotspots and five purple building highlights (muted). Switch Building Design: the **words remain identical**, purple highlights become stronger, Site highlights muted, and the list contains five building hotspots.
3. Select **Select workspace**: the same text remains visible but disabled/greyed. Re-select Site Analysis. Check original pencil editor, a hotspot Input node, saving and reopening through My Trace.
4. Separately, open the older **TRACEWORK — Site + Building Test Project** (if present): its single displayed Quick Brief now remains identical in both workspaces. Its previous hotspot counts may differ because recorded data is preserved.

All other historical D3.1 capabilities and previous E release notes remain in `CHANGELOG.md` and the existing source files.

---

## E4 — Site Reasoning Map (26 December 2026)

- In **Site Analysis**, the left Source panel now displays text from the existing **Site information** fields rather than duplicating the original Building Design brief.
- Choose **Select wording to trace**, then use the full entry or select an exact phrase. This creates a site hotspot and an **Input** node in TRACEWORK's existing reasoning map. Continue using the original reasoning framework, node types, and connection tools.
- Site hotspots are marked separately and use muted teal. Site and Building Design maps are independently displayed through the workspace selector; legacy D3.1 traces remain in Building Design without a data migration.
- Site hotspot records retain the selected text, site field, source snapshot and source-reference text. Changing a site field later does **not** erase past reasoning.
- All existing D3.1 brief, long-document, PDF, hotspot editing, frameworks, node tools, map modes, exports and projects are retained. PDF auto-classification and building-specific maps are scheduled for later E updates.
- **Test:** Open the separate Site + Building test project; add or confirm an observation, choose Site Analysis, trace a phrase, make a second interpretation with existing reasoning tools, switch to Building Design and back, save and reopen. Verify that original projects still exist.

# TRACEWORK — E3.2 (26 December 2026)

**Current deployment:** E3.2 — Compact Site Analysis panel and reasoning ribbon. Built on the user-deployed E3 code. **E4 has not started.**

## E3.2 changes

- In **Project → Workspace → Site Analysis**, **Site name** and **Site location** now sit *inside* the existing collapsible **Site information** panel, above its four existing fields (Site observations, Planning constraints, Source references, Interpretations). Click **Site information** to expand and edit all six; on a fresh page load, the panel is collapsed by default.
- Removed temporary E1-stage public workspace messages (such as “follow in E4”); the workspace dropdown and lock are unchanged. If no workspace is selected, a short neutral prompt remains.
- Slightly reduced padding and gaps in the existing reasoning toolbar and map controls for laptop and half-screen usability. **No buttons, frameworks, node functions, exports, map controls or project functionality were removed.**
- The original E2/E3 element IDs and autosave logic (`siteName`, `siteLocation`, `siteInformation`) remain unchanged. Existing saved values and browser-local projects are not migrated, reset, overwritten or altered by this deployment. Quick Brief, Long Brief or Document, manual chunks, PDF uploads, original test examples and the new independent site/building test projects remain available.
- E4 still handles linking site information to TRACEWORK's existing reasoning nodes; E3 fields are not a second reasoning system. Workspace-specific map/hotspot filing and automatic document cue classification are **not** implemented by E3.2.

## GitHub deployment

From `TRACEWORK_E3.2_ONLY_CHANGED_FILES.zip`, upload only these five repo-relative files to `main`: `index.html`, `js/app.js`, `css/components.css`, `README.md`, `CHANGELOG.md`. Suggested commit: `E3.2 — Compact Site Analysis panel and toolbar`. Hard-refresh with **Ctrl + Shift + R**. Use the separate **TRACEWORK — Site + Building Test Project**, not your personal projects, for validation. Keep JSON backups of important personal projects (stored in the browser, not in either ZIP).

## Test E3.2

1. Open **My Trace → TRACEWORK — Site + Building Test Project**, select **Site Analysis**, and check that the toolbar shows a collapsed **Site information** section but **not** two separate Site name/Location rows.
2. Click **Site information**; verify all six existing fields appear, including the Site name/location and four notes from E3. Previously entered values should be preserved.
3. Edit one site field, click outside it, confirm **Saved locally**, switch to **Building Design**, then back to **Site Analysis**. Reopen the disclosure and confirm the value remains.
4. Click **My Trace** and reopen the test project. Verify entered values persist. Ensure no D3.1 tools disappeared, and check the toolbar at normal and half-screen widths.
5. Confirm the public workspace no longer says “Separate site hotspots and maps follow in E4”. Existing projects remain listed but need not be opened/edited.

**Acceptance:** E3.2 is complete only after the user approves the live deployment. If defective, fix under E3.3; announce E4 only after E3 is clean.

---

# TRACEWORK — E3 (26 December 2026)

**Deployment step:** **E3 — Site Information**, continuing the user-tested E2 deployment and the existing D3.1 website. E4 has **not** started.

## E3 changes

- Under **Workspace → Site Analysis**, expand **Site information** to enter four independent, optional categories: **Site observations**, **Planning constraints**, **Source references**, and **Interpretations**.
- Each category accepts multiple lines and is saved in the **current project** as `siteInformation` using the existing autosave mechanism. Switching to Building Design hides the panel without clearing the entries. Reopening the same project restores them.
- The fields do **not** replace, parse or alter Quick Brief, Long Brief/Document, uploaded PDFs, manual chunks, hotspots, node ontology, Focus/Aggregate maps, Frameworks, Architectural Propositions or exports. Legacy projects do not receive new fields unless a user actually enters information.
- The Site information section is collapsed by default to keep laptop-size screens usable. It is available only under Site Analysis.
- E4–E6 will cover workspace-specific site/building hotspots, reasoning maps, manual and PDF cue classification and muted hotspot colours. E7 will verify saving of both workspaces. No automatic PDF classification is claimed in E3.

## GitHub deployment

Replace only `index.html`, `js/app.js`, `css/components.css`, `README.md`, and `CHANGELOG.md` from `TRACEWORK_E3_ONLY_CHANGED_FILES.zip`, preserving their relative paths. Commit directly to `main` as `E3 — Add site information fields`. Then hard-refresh (**Ctrl + Shift + R**) on GitHub Pages.

**Do not upload the complete repository ZIP as a patch.** Existing saved projects are browser-local; keep independent JSON backups through My Trace. No automatic data deletion or migration is included.

## Test E3 (new test project only)

1. Go to **My Trace** and open **TRACEWORK — Site + Building Test Project**; do not edit established work.
2. Select **Site Analysis** under **Workspace**, then expand **Site information** below Site name and Site location.
3. Enter short sample text into each of the four boxes; check **Saved locally** after typing.
4. Switch to **Building Design**. **Site information** should disappear, but the original brief/hotspots should continue to work as in E2.
5. Switch back to **Site Analysis**, expand the section if necessary, and confirm all entries remain.
6. Go to **My Trace**, reopen the same test project, and verify the entries are restored. Confirm all other saved projects remain listed without opening or changing them.

**E3 pass condition:** all four site information categories persist through workspace changes and reopening, with no regression of D3.1 and E1/E2 features. Only then consider E4.

---

# TRACEWORK — E2 (25 December 2026)

**Current website:** D3.1 continuation (presented on 19 November 2026).  
**Current deployment step:** **E2 — Site Project**. E1/E1.2/E1.3/E1.4 completed live testing and the user confirmed all clear. **E3 has not started.**

## E2 changes

- Selecting **Site Analysis** now reveals **Site name** and **Site location** fields immediately beneath the existing Workspace selector.
- The two values are saved independently in the current project (`siteName`, `siteLocation`) by the existing browser-local project save process; switching to **Building Design** temporarily hides the site fields, not the saved values.
- The blank **Select workspace** choice keeps site fields hidden. Existing D3.1 projects, example projects and previously authored reasoning data are **not migrated or changed** just by opening them.
- Test E2 using the existing, separate **TRACEWORK — Site + Building Test Project** or **Long Brief Test**. Do not edit valuable existing projects.
- No E3 information fields, separate site/building briefs/hotspots, cross-map relationships or drawings are introduced by E2. All existing D3.1 tools, project controls, document uploads and test projects stay available.

## Deploy E2 through GitHub Pages

Replace only `index.html`, `js/app.js`, `css/components.css`, `README.md` and `CHANGELOG.md` from **TRACEWORK_E2_ONLY_CHANGED_FILES.zip**, preserving those repository-relative paths. Commit directly to `main` as `E2 — Add site name and location fields`. Hard-refresh the live site using **Ctrl + Shift + R**. Do not remove or rename other repository files.

**Saved projects are browser-local**, not embedded inside the ZIP; before clearing browser storage or changing devices, export important projects to JSON through My Trace.

## E2 live testing (separate mock project only)

1. Open **My Trace**, and choose **TRACEWORK — Site + Building Test Project** (or its long-brief equivalent). If missing, return home, expand **Show test projects**, create the separate quick/long test and open it under **Your traces**.
2. Under **Workspace**, select **Site Analysis**. Verify the new **Site name** and **Site location** fields appear.
3. Type a fictional site name and location. Wait until the save status reports **Saved locally**.
4. Switch to **Building Design**: the site fields should disappear. Switch back to **Site Analysis**: both values should remain.
5. Reopen the same test project using **My Trace** and check that both values survived. Optionally export it as JSON and verify `siteName` and `siteLocation` are present.
6. Check the original brief, hotspots, framework selection and map controls still appear. Check existing saved project names are still listed without editing them.

**Pass condition:** both fields can be edited, saved and restored inside the same test project without changing any D3.1 reasoning, maps, files or old projects. Only then move to E3.

## Scheduled later work (do not silently implement in E2)

- **E3–E6:** Separate manual/document/PDF input filing for Site Analysis vs Building Design, automatic cue detection with manual correction, separate hotspot sets and muted colour differences; site/building maps and building selection.
- **E7:** Reliable workspace-specific saving and reopening, including separated information.
- **F:** Site/building cross-map relationships and Combined Project Map filters.
- **G:** Drawing/Event sequence and scoped map/JSON exports.

---

# TRACEWORK — E1.4 (25 December 2026)

**Current website:** D3.1 continuation (presented on 19 November 2026).  
**Current deployment step:** **E1.4 — navigation and homepage examples only.** E1 is not yet closed until the live-site tests pass. **E2 is not implemented.**

## E1.4 changes

- **Project** (top navigation) opens the existing reasoning field when a project is currently open. Otherwise, it offers a choice: **open a saved project** or **create a new project**. It does not auto-load, overwrite or create a project when the page is refreshed.
- The **TRACEWORK logo** remains the route to the homepage (with its existing save/leave confirmation for an open project). The homepage still has Quick brief, Long Brief or Document, upload and manual chunk controls.
- The four existing **Try…** buttons are unchanged and now appear inside a **single horizontal, scrollable strip**, collapsed by default behind **Show test projects**. The two canonical D3.1 examples (13/42 nodes) and the two separate Site + Building quick/long tests are retained. Each demo still creates or restores a project **only when explicitly clicked**.
- Existing D3.1 functions, user projects and stored project schemas are untouched. No storage reset or project migration. No site/building hotspot separation has been introduced; that is planned for E3–E6.

## Deploy E1.4 via GitHub Pages

Replace only `index.html`, `js/app.js`, `css/components.css`, `README.md` and `CHANGELOG.md` from the E1.4 patch ZIP, keeping these repository-relative paths. Commit to `main` with `E1.4 — Fix Project navigation and collapse tests`. Hard refresh with **Ctrl + Shift + R**. **Do not delete any unrelated repository files.**

Your authored project records reside in browser local storage, not the deployment ZIP. For additional safety, export important ones using **My Trace → Export project** before changing browser settings or clearing site data.

## E1.4 live testing

1. Refresh homepage. Confirm **Show test projects** replaces the four visible test buttons. Click to expand: all four appear in **one horizontally scrolling strip**; collapse again.
2. Click **Project** from the homepage. If no trace is open, confirm an **Open or create a project** dialog appears, showing saved projects and **Create new project**. Click **Cancel**. No project should change.
3. Click **Project** again, choose the **Site + Building quick or long test project**. Confirm it opens correctly. Click **Project** while it is open and verify it stays in the reasoning field.
4. Click the **TRACEWORK** logo. Confirm the old leave/save dialog still offers **Go home**, then take it. Verify the original site loads; saved projects remain listed under **Your traces**.
5. Click **Project** and reopen the same test. Confirm the workspace selection and lock work as before. Check half-screen layout and the four examples, without changing important older projects.

## Later items explicitly **not** in E1.4

- **E2:** Site name and location.
- **E3–E6:** Separate site/building manual entry, document/PDF cue assignment and editable classification, hotspot filing and distinct colours (dim inactive hotspots), independent site/building maps and named buildings.
- **E7:** Save and restore all site/building information in one project.
- **F:** Cross-map relationships and map filters.
- **G:** Drawing/event sequence and scoped exports.

---

# TRACEWORK — E1.3 (25 December 2026)

**Current website:** Continuing the existing D3.1 website presented on 19 November 2026.  
**Current deployment step:** **E1.3** — E1 refinements only. **E2 (Site Project) is NOT yet implemented.**  
**Important:** Existing D3.1 features, original 13-node and 42-node examples, locally saved projects, reasoning frameworks, ontology, maps, export tools and their underlying files are unchanged. No automatic project migration, deletion or data reset has been introduced.

## E1–E1.3 changes

- **E1:** Added Site Analysis / Building Design workspace selector, without separating the reasoning data yet.
- **E1.2:** Added workspace lock/unlock, inactive blank-selection display, older-project Building Design display default without rewriting saved records, a separate on-demand quick-brief **Site + Building Test Project**, and honest save-failure messages.
- **E1.3:** Renamed the **top navigation label** from **Workspace** to **Project**. The `data-view="workspace"` navigation route and all its functions remain unchanged. The selector inside the reasoning field remains labelled **Workspace**.
- **E1.3:** Added an optional **Try Site + Building · Long Test** action beside the existing quick test. It creates a separate fictional, multi-section **Long Brief or Document** project with generated hotspots, on click only. It does not overwrite the quick test, existing projects or the canonical short/long examples.
- **E1.3:** Made small, additive CSS adjustments to toolbar button size, spacing and wrapping, particularly in half-screen/laptop-width use; reinforced text/controls staying inside the brief panel. No existing controls were removed or moved to new menus.
- Existing **Quick brief**, **Long Brief or Document**, local PDF/DOCX/TXT/MD upload, manual entry, source chunks and hotspot creation remain available. **Separate site vs building hotspot sets and maps are NOT implemented by E1.3**; those follow under E3–E6 as agreed.

## Deploy E1.3 via GitHub Pages

Update the repository root with the seven changed files in the E1.3 patch ZIP, preserving their exact paths: `index.html`, `js/app.js`, `css/components.css`, `css/responsive.css`, `about.html`, `README.md` and `CHANGELOG.md`. **Seven** files are included. Commit directly to `main` with message `E1.3 — Refine Project navigation and long-brief test` and hard-refresh the website (`Ctrl+Shift+R`). Never remove unrelated files. Keep a JSON backup of important saved traces via **My Trace → Export project**; browser local storage is not contained in the GitHub ZIP.

## Manual E1.3 test (do not start E2 until accepted)

1. Open the homepage: confirm both original example buttons are still present; click **Try Site + Building · Long Test**, then open **TRACEWORK — Site + Building Long Brief Test** under **Your traces**.
2. Confirm the source panel has multiple brief sections and hotspots, and the selector offers Site Analysis / Building Design. Test selecting and locking/unlocking a workspace, then reopening this new test project.
3. Return to the homepage: confirm **Quick brief**, **Long Brief or Document**, and PDF/DOCX/TXT/MD upload still appear/function as before (do not upload sensitive files to a test unless intended).
4. Check the top navigation reads **Project** and still opens the original reasoning field. Check the same ribbon at full and half-screen widths; report any clipping or cramped controls.
5. Check original short (13 nodes) and long (42 nodes) examples still open; leave pre-existing personal projects untouched. Report observations for E1.4, if needed, **before E2**.

---

## Historical documentation (retained unchanged below)

# TRACEWORK D3 — Final Example-Ready Feature Freeze (19 October 2026)

**Status:** Final D3 deployment candidate. All user-accepted D2.15 interactions are unchanged.

- **Optional examples restored:** Home includes two separate actions: **Try Short Brief · 13 nodes** and **Try Long Brief · 42 nodes**. Each is a fully connected test trace, NOT an automatically seeded project. Click to add just that example under **Your traces**; existing projects and edits are never overwritten. The buttons do not change the active project.
- **Clean start retained:** This release carries forward D2.16's one-time TRACEWORK browser-data reset. If the browser has already opened D2.16, its reset marker is preserved and D3 **will not reset new data again**. If this is the first clean-slate release ever opened in a browser, previous TRACEWORK saves there are deleted on first load: **export any project worth keeping to JSON first**. Other websites are unaffected.
- **No other demos:** The legacy one-click prefill fixture and automatic starter pathways remain removed. Framework resources, research references, and empirical context remain available.
- **Feature freeze:** No functional changes to D2.15 maps, framework choices, provenance, reasoning tools, node alignment, resize, image nodes, architectural studies, exports or D1.9 accepted interactions.
- **Backend limitation:** Original model-generated imagery still needs a separately hosted secured service; local vector diagrams remain procedural.

## D3 short final acceptance
1. **Clean and examples:** Home begins without seeded traces; add each example independently and confirm exactly 13/42 nodes; refresh and confirm they persist without duplicates.
2. **Maps and reasoning:** Open an example; check Focus/Aggregate, Original/Arrange, framework modes, source/rejected highlighting, and preserved D1.9 interactions.
3. **Visuals and storage:** Paste or drop a reference, edit/resize/align it, save/reopen and check SVG/PNG/PDF/JSON exports.

## Previous release notes

D2.16 established the clean-slate policy; D3 supersedes its example-removal decision. Other prior improvements are recorded in CHANGELOG.md.

## D2.15 validation

Focused follow-up to D2.14: check half-screen Image/Reference command positioning and dotted drag-to-align guides for image/form cards. No change to generation, reasoning or project data.

## D2.14 deployment candidate

Test Focus/ Aggregate selection halo parity, command-line/right-panel image insertion, image node editing and existing framework/image persistence. The external model-backed generation endpoint is optional and remains unconfigured on a static GitHub Pages deployment. Final D2 acceptance requires live testing.

## D2.13 — Direct image paste/drop and image export repair (test candidate)

- Ctrl/Cmd+V with an image on the workspace opens a confirmation dialog to create a reference node, or replace a selected reference image. Text-field paste is left alone.
- Drag a PNG/JPEG/WebP onto a reasoning node to propose a linked reference node; drop onto an image-reference node to replace its image while preserving connections; drop onto the board to make an independent reference.
- Verify attribution and title before insertion. Existing modal upload/paste/drop remains.
- Correct map SVG/PNG/PDF export to embed JPEG/WebP image nodes as well as PNG, including reference nodes.
- Neither installed AI image generation nor full D2 acceptance is claimed: a secured backend and comprehensive browser regression remain outstanding.

# TRACEWORK D2.12 — D2 Visual and model connection (testing candidate)

## How to test

1. Add Image / Reference using the new workspace toolbar control. Upload, paste or drop an image; provide provenance and a citation; insert it, resize it from the lower-right grip, save and reopen it.
2. Resize an ordinary reasoning card and an architectural proposition card. Verify wires follow as the size changes, Original/Arrange dimensions remain independent, and PNG/SVG/PDF exports have correct image and node sizes.
3. Compare Start Me Off and What Next across framework modes; check that different method-specific questions appear. The authored trace itself must not change.
4. Select architectural Design Studies, inspect a study and use Copy full-trace image prompt. The prompt should mention *your exact project*, not boilerplate pavilion answers.
5. OPTIONAL: To obtain genuinely new AI architectural renders, deploy `optional-model-backend/worker.js` as a separate secured Cloudflare Worker (instructions included), then use Connect image model and Generate with image model. Until configured, the site provides offline *procedural* diagrams, not model-generated pictures. Model usage incurs costs; do not put your API key on GitHub Pages.

This release is a candidate for testing, not a D2 freeze; model-backed generation requires separate configuration and live confirmation.

## D2.11

Final D2 deployment candidate for visual parity, source-highlighting consistency and framework-wide tool availability.

## D2.11 — Legibility-only corrective release

This is a narrowly scoped architectural presentation adjustment to the D2.9 release. It improves labels and evidence relationship readability on Aggregate sheets. Architecture geometry, provenance, framework logic, workspace arrangement and node interaction remain unchanged. Tested offline, pending deployment verification.

## D2.9 testing candidate

Deployment fixes form-node visibility, framework-aware arrangements, Aggregate rejected traces, and rich source-led architectural analysis. The on-device procedural drawing system **does not call an AI image service**; every interpretation must be checked.

## D2.7 — Workflow clarity and aggregate reasoning diagrams (test deployment)

- Architectural Propositions opens immediately on a readable **Reasoning Summary**; **Design Studies** is the second tab. No blank intermediate selection modal.
- All generic controls use building-type-neutral language; project-specific typology remains visible only in outputs derived from a relevant brief.
- Aggregate proposals now show distinct programme relationship plans and separate recorded reasoning from system-proposed formal possibilities. Focus example geometry is preserved.
- Selecting a saved design study highlights its contributing source thoughts and existing connecting wires without creating extra edges.
- Dialog width and study-grid columns adapt to half-screen and smaller windows.
- Regression testing and visual acceptance are still required before freezing.

# TRACEWORK — Give reasoning traction

**Latest deployed release:** D2.3. **Next deployment candidate:** D2.4 — complete Focus pavilion configurations, Aggregate architectural form research, board comparison, and revised architectural translation (19 October 2026). **Accepted interaction baseline:** D1.9. D2.4 requires live-browser testing before acceptance.

TRACEWORK is a browser-based research prototype for making architectural design reasoning explicit and inspectable. It helps designers trace language, interpretation, supporting grounds, spatial propositions, evaluation and design goals. It **does not** certify design decisions, infer a person's historical thoughts, or automatically produce verified architecture.

**Live website:** https://aliuuah23.github.io/reasonwithtracework/

## Start here

1. Open the website; choose **Quick brief** or **Long Brief or Document** and start a trace. Use the optional Short and Long example buttons to restore the 13-node or 42-node test trace; they are never seeded automatically.
2. Select a phrase or interpretive hotspot in your source. Develop connected reasoning nodes; use the right-hand guidance and optional links, alternatives and evaluations.
3. Switch between **Focus Map** and **Aggregate Map**; choose **Original Map** or **Arrange Map** when appropriate. Framework views are analytic lenses and should not be mistaken for participants' recorded reasoning.
4. Use **My Trace** to inspect saved projects, run a project check and export a JSON backup. Use **Export map** and its preview for SVG, PNG or vector PDF (Chrome print-to-PDF).

Projects are currently stored **in this browser on this device**. Before clearing browser data or changing computers, **export a JSON backup**. Opening the site on another device does not transfer projects automatically.

## Capabilities in the D1.9 codebase

- Editable brief hotspots; linked thought nodes; optional branches, rejections, connections and undo.
- TRACEWORK Grammar, Freeform (Low Structure) and six adapted research-framework lenses.
- Original/Arrange map views including focus and focused pathways; arrangement coordinates are separate from authored originals; alignment, fit/zoom and guided connection explanations.
- **Gap in Reasoning** and **Provenance Gap** advisories; consistent Attribution, Generation Activity and Supporting Record fields in command input, node editor and inspector (conceptually informed by PROV-O).
- Independently retractable Brief and Guidance edge tabs, a full-width bottom command dock, a shorter toolbar, and per-project saved map viewport.
- Spatial Reading Studio, curated feature examples, built-project references and linked reading/search resources.
- Project export/import, combined-project copies, project checks and map export previews.

**D1.9 usability baseline (accepted in the live browser):** Metadata click-outside dismissal, safe text selection, tutorial transitions and node-link interaction are green-lit. Subsequent builds must preserve their behaviour.

**D2.0 additions (pending deployed-browser testing):** A single optional Reasoning Tools dialog provides context-sensitive **Start Me Off**, **What Next**, non-destructive **Compare Structure** and a Markdown **Decision Digest** based on recorded statements. In Freeform, creating a new thought defaults to an unclassified note; assigning a role is deliberate. Thought recognition has stronger spatial-action and spatial-effect cues. These are rule-based guidance features, not verified interpretations or generated architecture.

## Guides and research

- [User guide](docs/user-guide.md) — core workflow, maps, provenance, exports and safe recovery.
- [Research foundations](docs/research-foundations.md) — research positioning and interpretive limits.
- [Developer notes](docs/developer-notes.md) — architecture, deployment and regression tests.
- [Changelog](CHANGELOG.md) — concise release progression.
- [Historical notes](docs/archive/INDEX.md) — complete original release TXT files and the original README, preserved rather than deleted.

## Deployment from a repository copy

This is a static GitHub Pages website. Keep `index.html`, `about.html`, `css/`, `js/` and `data/` at the repository root. Upload the **contents** of the deployment ZIP with these directory paths intact; do not flatten them into a single folder. Running from `file://` can block browser module and JSON fetching; GitHub Pages or a local HTTP server is required.

**D2.3 Architectural Propositions (test build):** Focus Path selects one documented chain; Focus Map shows the pathways attached to the selected hotspot; Aggregate Map compares the top three branches by a **documentary-support score**, and allows viewing all paths when rankings are tied. Side-by-side, one-at-a-time, back-to-comparison, annotated SVG, printable comparison and rationale sheets, scoped Markdown and workspace image-node insertion are available. Different **spatial consequences** lead to different procedural concept studies (circulation, privacy, capacity, climate, occupation duration, individual/group coexistence, distributed pause, courtyard, tiers, reconfiguration). Documented reasoning is never changed.

**Validation and limits:** This release is a static, offline, rule-based *pavilion-oriented architectural concept prototype*; no remote image-generation API is involved. It cannot establish that a design is constructible, sufficiently sheltered, accessible, structurally safe, sized for a specified number of users, or aesthetically ready for an architectural crit. It deliberately withholds a formed scheme where no identifiable spatial move is recorded. The score ranks **completeness of supporting trace**, not design quality. Comparable completeness produces a **tie**, not a claim that one path is strongest. Unsupported building types must be reviewed manually. Designers should compare the schematic outputs to participant drawings without attributing TRACEWORK-generated form to participants.

D2.3 updates the website code and its existing documentation; no new root-level change-note files are created. Historical notes remain preserved under `docs/archive/`.

## Current limitations and planned work

- Projects remain in browser-local storage without cross-device sync. Back up JSON projects regularly.
- Recognition percentages are heuristic wording fits, not probabilities or correctness scores. Framework comparisons are analytical readings, **not** historical evidence that a designer or pilot participant employed those structures.
- Context-sensitive prompts are deterministic starting points to edit, not automatic architecture. Digests reflect only recorded nodes, links, status and attribution.
- Image or Reference nodes, resizing, large-asset persistence and visual-node exports remain planned for the D2 Visual release.
- D3 will verify complete journeys, map exports, framework comparisons, responsive layouts, tutorials and recovery before final freeze.

For historic details see [archived deployment notes](docs/archive/INDEX.md).

D2.1: Find Reasoning Tools beside the trace title. In a literature framework, the inspector and Edit Node lead with its active reading; the underlying TRACEWORK classification remains retained, separately accessible.


### D2.2 Reasoning Tools

With no thought selected, **Start Me Off** suggests complete editable sentences from the source language. Select a thought to enable **What Next** for direct development of that thought. **Compare Structure** shows analytical readings without altering historical roles; **Reasoning Summary** provides a print-ready summary for review. Suggestions are not validated claims and are not saved without an explicit user action. Unclassified Freeform notes can receive optional inferred labels in a literature framework while remaining stored as notes.

### D2.2 Architectural Propositions — formed design outputs

From **Focus Path**, **Focus Map**, or **Aggregate Map**, open **Architectural Propositions** beside Reasoning Tools. Two parallel outputs are available: (a) a scope-specific, editable and downloadable **Markdown Digest**, which can be inserted into the canvas as a digest node; (b) a **formed architectural axonometric proposition** with canopy, columns, circulation, programme/occupation and screens where the recorded reasoning supports them. Aggregate mode compares up to three documented branches, ranked by trace completeness, not supposed architectural quality. The system does not invent missing participant branches.

A visual proposition can be previewed, exported as SVG, printed as an **Architectural Proposition Sheet**, downloaded as a Markdown rationale and returned to the workspace as a dark, source-linked **Architectural Proposition Node**. These embedded assets are included in project JSON backups and map image/vector exports where supported. Browser-local storage is limited: the system checks a conservative budget, and users should export a JSON backup before storing many image nodes. User upload/paste and drag-resizing follow in D2 Visual.

**Interpretive boundary:** This is local deterministic procedural axonometry, not AI image generation, full building design or BIM. Forms are diagrammatic architectural schemes, not dimensionally verified proposals, and structural, accessibility, climate and seat-count claims must be independently tested. The system explicitly differentiates linked recorded thoughts from inferred forms and visual assumptions.


### D2.4 — Focus as complete pavilion / Aggregate as architectural form research

**Focus Path / Focus Map:** Each documented pathway can be selected individually, developed as a whole-pavilion diagram (roof, circulation, occupation, seating, privacy/climate where spatially stated), and compared with the other complete alternatives. Secondary recorded spatial ideas within the same route are represented together instead of disappearing behind the primary typology. Drawings include a small plan diagram and a disclosure of authored vs system-inferred features. No performance claim is made for fitting, dimensions, seats, access or structure.

**Aggregate Map:** Presents up to five abstract architectural form studies. It prioritises distinct recorded spatial intentions (not simply highest completeness score), using circular forums, roof petals, ribbons, radial terraces, and folded structures. When fewer than three documented distinct routes exist, additional form studies are explicit speculative translations of an existing recorded route — not new evidence. They must be assessed by the designer.

**Both modes:** Compare side by side, inspect individually, print comparison, export each SVG and source-linked Markdown, insert one proposition node, or **Place images on map** to save an ordered, source-linked group of image nodes beside the reasoning network. Browser-local budget is checked before insertion. Existing D1.9 node/wire/text/tutorial behaviours are untouched.

**IMPORTANT:** Procedural diagrams and inferred occupancy configurations are illustrative only; they do not deliver full architectural design verification or guarantee presentation quality. Review source links, linework and omissions before using them in critique.

#### D2.4 candidate refinement — architectural translation consistency

Focus schemes use a strategy-linked programme-plan inset and identify pilot brief checks (additional seats, route, sheltered footprint and individual/group use where present in the brief). Twenty seats are indicated as potential seat loci when the brief requests them; this is **not** evidence of dimensional clearance, occupancy or access compliance. Source-led secondary spatial ideas are shown alongside the primary form. Aggregate adopts five differentiated form-making morphologies (archipelago, annulus, radial canopy, directional ribbons and an oblique accordion-fold canopy), with distinct source assignments and no false attribution to participants. The original D1.9 interaction implementations have not been refactored. All visual and saving interactions require live browser PASS/FAIL checks.


## D2.7 update
Each map remembers its own Original/Arrange mode and canvas position when switching. Aggregate studies now include plan, sectional intent and axonometric morphology, with explicit speculative qualifications. Focus schemes remain unchanged.

## Current deployment (D3.1)

Deploy the full repository without deleting local projects. Check **Aggregate map → Architectural Propositions → Design Studies** for 3–5 system-proposed studies. Focus Map can switch directly to Aggregate comparison. The entire drawing fits inside the scrollable popup. Historic release files remain in `docs/archive/`; the only current root documentation is this README and `CHANGELOG.md`. Export saved projects as JSON before deployment as a backup. Secure AI image generation remains optional and is not active until a backend is configured.


### E4.2 — Restored original brief and hotspots to both workspaces (26 Dec 2026)
- Site Analysis now retains the full original D3.1 source panel: quick brief, long brief/document, file upload (PDF/DOCX/TXT/MD), document chunks, automatic hotspots and manual selection/edit/delete. The existing renderer and reasoning tools are reused rather than replaced.
- Site brief text, type, chunks, selected section and uploaded file name are kept in separate project fields; site hotspots remain explicitly tagged. Building Design brief, existing hotspots, nodes, examples and data are never migrated, overwritten or deleted.
- The E4 Site information sources remain available in a collapsible secondary section. Site information can still generate source-linked input nodes independently.
- Site source/hotspot colours are muted teal; Building Design keeps its previous styles.
- No new project is created automatically. Test only in the separate Site + Building Test Project.
- This is a corrective release under E4, **not E5**. Check site quick/long brief import, original hotspot selection, source-to-input reasoning, workspace switching, saving and reopening on the hosted site before advancing.


### E4.3 — Restore original project brief type (26 Dec 2026)
- Corrected E4.2's confusing, additional Quick Brief / Long Brief switch inside Site Analysis. The original D3.1 homepage choice determines **one brief type per project**, in both Site Analysis and Building Design.
- Quick Brief projects keep the original compact brief-and-hotspot panel, including edit, analysis, manual hotspots and existing node creation. Long Brief projects keep the original chunk/file interface and document support; Site Analysis adds an upload control **only** for Long Brief projects.
- Site Analysis and Building Design still keep their brief contents, hotspots and reasoning maps separate, and Site information sources remain an optional additional section. No legacy project data is migrated, deleted or rewritten, including any entries saved with E4.2.
- A new Site Analysis brief starts empty (so Building Design data is not copied or overwritten). Use the original ✎ edit control to enter wording in either project type. On Long Brief projects, PDF/DOCX/TXT/MD upload is also available.
- For live testing, use the separate **Site + Building Quick Test** and **Site + Building Long Test** projects. Do not edit older D3.1 projects. Confirm both formats, hotspots, chunk navigation, workspace separation and reload persistence.


### E4.4 — Quick Test: original brief and hotspots restored (26 Dec 2026)
- **Quick Test only:** the independently saved `TRACEWORK — Site + Building Test Project` now includes a fictional **Site brief** and five ready-to-use, editable site hotspots. Existing copies of that exact test project receive the sample only if the Site brief was entirely empty. Previously entered test-site observations, nodes and other records are retained. No user-authored projects or original 13/42-node demonstration projects are seeded, migrated or changed.
- The original D3.1 **Source brief + Interpretive hotspots** left panel remains the primary site input, including the pencil editor, manual hotspot selection, editing and connections to reasoning nodes. The pencil now focuses and reveals its original editor.
- E3/E4 additional **Site information sources** are still available, but only inside the optional collapsible **Site information** section, not replacing or cluttering the original left panel.
- Corrected project-reopen hotspot recovery: Building Design hotspots are repaired against the building brief; Site brief hotspots are repaired against the Site brief; manually collected Site information hotspots are left alone. No new reasoning ontology, files, projects or D3.1 functions removed.
- **Live test:** open the existing Site + Building Quick Test, select Site Analysis, confirm short fictional brief and visible hotspots; click hotspot to create Input node; use ✎ to edit; switch to Building Design to verify its original brief remains; reopen and check site highlights persist. Long Test will be reviewed separately after the Quick Test is confirmed clean.


### E4.5 — One fictional shared Quick Brief, identified by workspace (26 Dec 2026)
- Added an **additional on-demand** fictional project, `TRACEWORK — Shared Quick Brief Test`, under the existing collapsed **Show test projects** strip. It is one *Quick Brief*, not two separate briefs, and contains source text mentioning both site and buildings. Original Quick Test, Long Test, 13/42-node examples, and every user project are untouched.
- Each of ten source-anchored example phrases is **identified** as Site Analysis or Building Design using transparent wording cues and its sentence (not an automatic statement of architectural correctness). The SAME unmodified brief is shown in both workspaces. The original D3.1 hotspots, pencil editing, manual phrase selection and reasoning map tools remain in place, with Site Analysis teal colouring.
- Use the existing hotspot pencil to **Move to Site Analysis / Building Design** before creating reasoning if a suggested classification is wrong. Once a source node exists, reassignment is blocked rather than silently moving reasoning between maps.
- Editing this shared fictional brief uses one editor and rechecks hotspot text against the same source, retaining source-linked hotspot IDs and existing reasoning. Only the explicit shared-test project receives this new source behaviour. Other Quick Brief projects, existing saved traces, long briefs and their source data retain their previous behaviour. E5/E6 will extend the agreed independent building maps and workspace-aware inputs; longer documents will be addressed separately.
- **Live test:** create Shared Quick Brief Test, open it from Your traces; in Site Analysis observe identical source text with site hotspots; switch to Building Design, confirm same text but building hotspots; return, use pencil/manual selection and create reasoning; save/reopen; check old test projects remain.


### E4.6 — Shared Quick Brief display and workspace colours (26 Dec 2026)
- The **separate** `TRACEWORK — Shared Quick Brief Test` has **one identical Quick Brief** in Site Analysis, Building Design and the inactive `Select workspace` view. The inactive source area is dimmed; choosing a workspace re-enables it.
- Both sets of source-anchored highlights appear on the same brief at once: muted **teal** for site wording, muted **purple** for building wording. The inactive workspace's colour is lighter. Hotspot lists and reasoning maps remain scoped to the selected workspace.
- Original D3.1 Quick/Long Brief rendering, pencil editing, manual/automatic hotspots, prior test projects and personal projects are unchanged. This is **not** the earlier `TRACEWORK — Site + Building Test Project`, which deliberately retains its previous independent test data. Use the **Shared Quick Brief Test** to test one shared source.
- README and CHANGELOG updated. The next work still requires live-browser confirmation; do not advance to E5 if any regression is observed.
