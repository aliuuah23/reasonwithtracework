// E4.9: One shared Long Brief filing system across Site Analysis and Building Design.
// Presentation-only classification and view scoping: NEVER migrate, mutate, or
// overwrite historical D3.1 project records in browser storage.
import { chunkBrief } from './brief-chunker.js';
import { classifyQuickBriefWording } from './workspace-cues.js';

const SITE_SECTION_CUES = [
  /\bsite\b/i, /\bcontext\b/i, /\blandscape\b/i, /\burban\b/i, /\bclimate\b/i,
  /\bmature trees?\b/i, /\btrees?\b/i, /\bforecourt\b/i, /\bmovement\b/i,
  /\baccess\b/i, /\bcirculation\b/i, /\bpublic realm\b/i, /\boutdoor\b/i,
  /\bpedestrian\b/i, /\bstreet\b/i, /\bdrainage\b/i, /\bnoise\b/i,
  /\bshade\b/i, /\bshaded\b/i, /\bboundary\b/i, /\bplanning\b/i, /\bconstraints?\b/i
];

const BUILDING_SECTION_CUES = [
  /\bbuilding\b/i, /\bbuildings\b/i, /\bprogramme\b/i, /\bprogram\b/i,
  /\bhall\b/i, /\bworkshop\b/i, /\broom\b/i, /\brooms\b/i, /\binterior\b/i,
  /\bmassing\b/i, /\bfacade\b/i, /\bfloor\b/i, /\bentrance\b/i, /\bentrances\b/i,
  /\bpartition\b/i, /\bpartitions\b/i, /\bspatial\b/i, /\bevaluation\b/i,
  /\brevision\b/i, /\balternatives?\b/i, /\bproposal\b/i, /\bdesign\b/i
];

const cueHits = (value, rules) => rules.reduce((n, re) => n + (re.test(String(value || '')) ? 1 : 0), 0);

function classifyChunkScope(chunk) {
  const title = String(chunk?.title || '');
  const text = String(chunk?.text || '');
  const site = cueHits(title, SITE_SECTION_CUES) * 3 + cueHits(text, SITE_SECTION_CUES);
  const building = cueHits(title, BUILDING_SECTION_CUES) * 3 + cueHits(text, BUILDING_SECTION_CUES);
  return site > building ? 'site' : 'building';
}

function hotspotBelongsToChunk(hotspot, chunk) {
  if (!chunk) return false;
  if (hotspot.chunkId === chunk.id) return true;
  const start = Number(hotspot.start);
  return Number.isFinite(start) && start >= Number(chunk.start) && start < Number(chunk.end);
}

export function resolveDocumentHotspotWorkspace(state, hotspot) {
  if (hotspot?.projectWorkspace === 'site' || hotspot?.projectWorkspace === 'building') {
    return hotspot.projectWorkspace;
  }
  const brief = String(state?.brief || '');
  const start = Number(hotspot?.start) || 0;
  const quickGuess = classifyQuickBriefWording(hotspot?.text || '', brief, start);
  if (!quickGuess.ambiguous) return quickGuess.workspace;

  const chunks = state?.briefChunks?.length ? state.briefChunks : [];
  const chunk = chunks.find(c => hotspotBelongsToChunk(hotspot, c)) || null;
  if (chunk) return classifyChunkScope(chunk);
  return quickGuess.workspace;
}

export function longWorkspaceView(state, workspace = '') {
  const brief = String(state?.brief || '');
  const chunks = state?.briefChunks?.length ? state.briefChunks : (brief ? chunkBrief(brief) : []);
  const activeBriefChunkId = chunks.some(c => c.id === state?.activeBriefChunkId)
    ? state.activeBriefChunkId
    : (chunks[0]?.id || null);

  const all = (state?.hotspots || [])
    .filter(h => h && !h.archived && !h.siteField)
    .map(h => {
      const resolvedScope = resolveDocumentHotspotWorkspace({ ...state, brief, briefChunks: chunks }, h);
      return { ...h, projectWorkspace: resolvedScope };
    });

  const chunkMeta = {};
  for (const chunk of chunks) {
    const inChunk = all.filter(h => hotspotBelongsToChunk(h, chunk));
    const siteCount = inChunk.filter(h => h.projectWorkspace === 'site').length;
    const buildingCount = inChunk.filter(h => h.projectWorkspace === 'building').length;
    let scope;
    if (siteCount > 0 && buildingCount > 0) scope = 'both';
    else if (siteCount > 0) scope = 'site';
    else if (buildingCount > 0) scope = 'building';
    else scope = classifyChunkScope(chunk);

    const activeCount = workspace === 'site'
      ? siteCount
      : workspace === 'building'
        ? buildingCount
        : (siteCount + buildingCount);

    const muted = workspace === ''
      ? true
      : workspace === 'site'
        ? (siteCount === 0 && scope === 'building')
        : (buildingCount === 0 && scope === 'site');

    chunkMeta[chunk.id] = { scope, siteCount, buildingCount, activeCount, muted };
  }

  const scoped = workspace === ''
    ? []
    : all.filter(h => workspace === 'site'
      ? h.projectWorkspace === 'site'
      : h.projectWorkspace === 'building');

  const dualColour = Boolean(state?.projectWorkspaceChoiceMade) || all.some(h => h.projectWorkspace === 'site');

  return {
    ...state,
    brief,
    briefMode: 'document',
    briefChunks: chunks,
    activeBriefChunkId,
    chunkMeta,
    ...(dualColour ? { sharedBriefHotspots: all, sharedBriefWorkspace: workspace } : {}),
    hotspots: scoped,
    selectedHotspotId: scoped.some(h => h.id === state?.selectedHotspotId) ? state.selectedHotspotId : null
  };
}
