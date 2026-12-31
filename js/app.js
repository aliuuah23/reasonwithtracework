import { recommendFrameworks } from './reasoning/framework-recommender.js';
import { consultationMarkdown, consultationActions } from './reasoning/consultation-brief.js';
import { traceImagePrompt, generatedImagePlate } from './reasoning/trace-image-prompts.js?v=d2.12';
import { auditProject } from './core/project-audit.js?v=g7-json-export-recovery';
import { supportedOptions, aggregateFormOptions, makePropositionSpec, renderPropositionSVG, propositionMarkdown } from './reasoning/architectural-propositions.js?v=g8-1-non-pavilion-propositions';
import { startSuggestions, nextSuggestions, compareFrameworkReadings, decisionDigest, decisionBrief } from './reasoning/framework-intelligence.js?v=d2.13-framework-prompts';
import { createMapSnapshot, createStateMapSnapshot, exportMapSVG, exportMapPNG, exportMapPDF, exportMapJSON, safeExportName } from './graph/map-export.js?v=g6-combined-map-export';
import { getState, resetState, replaceState, patchState, updateState as updateBaseState, subscribe, logEvent } from './core/state.js';
import { initStorage, getStorageBackend, onStorageError, getStorageInfo, saveProject, saveProjectAsync, loadProject, listProjects, ensureProject, ensureProjectAsync, deleteProject, clearAllProjects, exportProject } from './core/storage.js?v=g7-1-indexeddb-storage';
import { loadOntology, typeLabels } from './core/ontology.js';
import { getFramework, provenanceOptions, inferLegacyProvenance, frameworkLegend, frameworkCategories, getFrameworkCategory, classifyFrameworkThought, canonicalTypeForFrameworkRole, frameworkRoleForNode } from './core/frameworks.js?v=d2.2';
import { createNode as createRawNode, createEdge } from './core/trace-model.js?v=e6-4-long-seed-type-guard';
import { nodeGuidance } from './core/node-guidance.js';
import { evidenceKinds, generationActivities, inferredEvidenceKind, bridgePrompt, provenanceConnectionCheck } from './core/reasoning-transparency.js?v=d1-6-labels';
import { normaliseBrief } from './input/brief-parser.js';
import { chunkBrief, attachChunksToHotspots } from './input/brief-chunker.js';
import { readBriefFile } from './input/document-loader.js';
import { detectHotspots, normaliseHotspotSelection, repairHotspotRanges } from './input/hotspot-detector.js?v=c1.0';
import { SHARED_QUICK_TEST_BRIEF, sharedQuickTestHotspots, classifyQuickBriefWording } from './input/workspace-cues.js';
import { sharedQuickSource, quickWorkspaceView } from './input/quick-shared-view.js';
import { longWorkspaceView, resolveDocumentHotspotWorkspace } from './input/long-shared-view.js';
import { classifyThought, setPilotRoleExamples } from './input/thought-classifier.js';
import { addInterpretation } from './reasoning/interpretation.js';
import { addGrounding } from './reasoning/grounding.js';
import { addConsequence } from './reasoning/consequences.js';
import { addEvaluation, addGoal } from './reasoning/evaluation.js';
import { createBranch, forkNext, nextNodeType, rejectBranch, restoreBranch, repairSharedInputs } from './reasoning/branching.js';
import { renderGraph } from './graph/graph-renderer.js?v=g1-3-drawing-node-colour';
import { applyZoom, fitGraph, focusNode, bindCanvasPan, bindWheelZoom } from './graph/graph-interactions.js';
import { connectionCheck } from './graph/connection-rules.js?v=d1-2';
import { explainConnectionPair } from './core/connection-explainer.js?v=d1-2';
import { loadPathways, searchPathways, rankPathwaysForBrief } from './evidence/pathway-bank.js?v=g8-2-guidance-and-bank-polish';
import { loadCaseStudies } from './evidence/case-studies.js?v=g8-2-guidance-and-bank-polish';
import { loadPilotEvidence, transitionEvidence, transitionSummary } from './evidence/pilot-evidence.js?v=g8-sg-repository';
import { branchSummaries, compareBranches } from './compare/pathway-compare.js';
import { renderBrief, renderLegend, toggleBriefEditor } from './ui/workspace.js?v=f6-2-hotspot-brief-arrange-fixes';
import { renderEmptyInspector, renderHotspotInspector, renderNodeInspector, buildGuidanceContext } from './ui/panels.js?v=g8-2-guidance-and-bank-polish';
import { renderTraceDashboard } from './ui/trace-panel.js?v=g7-2-tutorials-update';
import { openModal, closeModal } from './ui/modals.js?v=d1-7-refinement';
import { toast, coach, setSaveStatus } from './ui/notifications.js?v=d1-5-closable';
import { spatialReadModalMarkup, bindSpatialModal, detectSpatialTerms } from './reasoning/spatial-literacy.js?v=g8-2-guidance-and-bank-polish';
import { bindTutorialTriggers, maybeOpenFirstVisitTutorial, maybeOpenFrameworkTutorial, resetTutorialProgress, closeActiveTutorial } from './ui/tutorials.js?v=g7-2-tutorials-update';

const $ = s => document.querySelector(s);
const els = {};
let ontology = [];
let pathways = [];
let pathwayBankShowAll = false; // Visibility only; never changes saved project nodes.
let pathwayBankModule = 'matched';
let pathwayBankProjectId = null;
let caseStudies = [];
let pilotEvidence = {pairs:{},source:{}};
let saveTimer = null;
let canvasZoom = 1;
let showHotspotSuggestions = true;
let hotspotViewMode = 'all';
let showNodeTypes = true;
let showWireSignals = true;
let landingBriefMode = 'quick';
let pendingBriefFileName = '';
let pendingBriefChunks = [];
let pendingActiveChunkId = null;
let lastAddedNodeId = null;
let selectedEdgeId = null;
let selectedNodeIds = new Set();
let traceIssueNodeIds = new Set();
let focusPathRootId = null;
let workspaceMapMode = 'focus';
let lastActiveBuildingId = null;
function isMultiHotspotMode(mode=workspaceMapMode){return mode==='workspace'||mode==='aggregate';}
let aggregateScopeFilter = 'all';
let aggregateHotspotFilter = 'all';
let aggregateTypeFilter = 'all';
let aggregateStatusFilter = 'all';
let aggregateArrangeSession = null;
let aggregateArrangeBlend = 0;
let focusArrangeMode = false;
let viewportSaveTimer = 0;
let viewportRestorePending = null;
// Separate, reversible canvas positions for each map. UI-only; does not change authored nodes.
let mapWorkspaceViews = {focus:null,workspace:null,aggregate:null};
function isAllWorkspacesView(){
  return workspaceMapMode==='aggregate' && aggregateScopeFilter==='all';
}
function isMultiBandAggregate(state){
  return workspaceMapMode==='aggregate' && scopeBandOrder(state,nodesForActiveAggregateScope(state)).length>=2;
}
function aggregateArrangeStoreKey(state,frameworkId=state.frameworkId||'tracework'){
  return isMultiBandAggregate(state)?`${frameworkId}@${aggregateScopeFilter}`:frameworkId;
}
// E7: Per-workspace / per-building Focus & Field viewport memory.
let scopedMapViews = {};
function scopedMapViewKey(state,mode=workspaceMapMode){
  if(mode==='aggregate')return `aggregate:${aggregateScopeFilter||'all'}`;
  if(mode==='workspace')return `workspace:${effectiveProjectWorkspace(state)||'building'}`;
  return `focus:${workspaceSelectionKey(state)||'building'}`;
}
function captureActiveMapView(){
  const s=getState(), vp=els.graphViewport;
  return {zoom:canvasZoom,left:vp?.scrollLeft||0,top:vp?.scrollTop||0,
    hotspotId:s.selectedHotspotId||null,focusRoot:focusPathRootId,
    arranged:workspaceMapMode==='focus'?focusArrangeMode:aggregateArrangeBlend===100};
}
function rememberActiveMapView(){
  const state=getState();
  if(!state.brief||!els.graphViewport)return;
  const snap=captureActiveMapView();
  mapWorkspaceViews[workspaceMapMode]=snap;
  scopedMapViews[scopedMapViewKey(state,workspaceMapMode)]=snap;
}
function savedMapViewFor(state,mode=workspaceMapMode){
  return scopedMapViews[scopedMapViewKey(state,mode)]||(mode==='aggregate'?mapWorkspaceViews.aggregate:null);
}
function applySavedMapView(view){
  if(!view)return false;
  canvasZoom=Math.max(.02,Math.min(1.6,Number(view.zoom)||1));
  updateZoomLabel();
  viewportRestorePending={left:Math.max(0,Number(view.left)||0),top:Math.max(0,Number(view.top)||0)};
  delete els.graphViewport.dataset.needsInitialPosition;
  return true;
}
function persistViewport({immediate=false}={}){
  const state=getState(),vp=els.graphViewport;
  if(!state.brief||!vp||els.app.classList.contains('hidden'))return;
  rememberActiveMapView();
  const snapshot={zoom:canvasZoom,left:vp.scrollLeft,top:vp.scrollTop,mapMode:workspaceMapMode,
    aggregateScopeFilter,
    hotspotId:state.selectedHotspotId,focusRoot:focusPathRootId,focusArranged:focusArrangeMode,
    aggregateArranged:aggregateArrangeBlend===100,workspaceViews:mapWorkspaceViews,
    scopedViews:scopedMapViews,lastActiveBuildingId};
  patchState({uiViewport:snapshot},{silent:true});
  clearTimeout(viewportSaveTimer);
  if(!immediate)viewportSaveTimer=setTimeout(()=>saveProject(getState()),320);
}
function flushProjectSave({withViewport=true,silentStatus=false}={}){
  clearTimeout(saveTimer);
  clearTimeout(viewportSaveTimer);
  const state=getState();
  if(!state.brief)return false;
  if(withViewport && els.graphViewport && !els.app.classList.contains('hidden')){
    persistViewport({immediate:true});
  }
  const saved=saveProject(getState());
  if(!silentStatus)setSaveStatus(saved?'Saved locally':'Save failed — export your project',false);
  return saved;
}
function queueViewportSave(){
  clearTimeout(viewportSaveTimer);
  viewportSaveTimer=setTimeout(()=>persistViewport(),260);
}
function restoreSavedViewport(project){
  const v=project?.uiViewport;
  if(!v||!Number.isFinite(Number(v.zoom)))return false;
  workspaceMapMode=['workspace','aggregate'].includes(v.mapMode)?v.mapMode:'focus';
  mapWorkspaceViews={focus:null,workspace:null,aggregate:null};
  scopedMapViews={};
  for(const mode of ['focus','workspace','aggregate']){
    const entry=v.workspaceViews?.[mode];
    if(entry&&Number.isFinite(Number(entry.zoom)))mapWorkspaceViews[mode]={...entry};
  }
  if(v.scopedViews && typeof v.scopedViews==='object'){
    for(const [k,entry] of Object.entries(v.scopedViews)){
      if(entry&&Number.isFinite(Number(entry.zoom)))scopedMapViews[k]={...entry};
    }
  }
  lastActiveBuildingId=(v.lastActiveBuildingId && projectBuildings(project).some(b=>b.id===v.lastActiveBuildingId))
    ?v.lastActiveBuildingId
    :(project.activeBuildingId||null);
  // F5: Restore and validate aggregateScopeFilter before computing scoped view keys or Arrange sessions.
  const savedScope=typeof v.aggregateScopeFilter==='string'?v.aggregateScopeFilter:'all';
  const validBuildingIds=new Set(projectBuildings(project).map(b=>b.id));
  const scopeValid=savedScope==='all'||savedScope==='site'||savedScope==='all-buildings'||savedScope==='unassigned'
    ||(savedScope.startsWith('building:')&&validBuildingIds.has(savedScope.slice('building:'.length)))
    ||(savedScope.startsWith('combined:')&&validBuildingIds.has(savedScope.slice('combined:'.length)));
  aggregateScopeFilter=scopeValid?savedScope:'all';
  // Backward-compatible restoration for projects saved before D2.6.
  if(!mapWorkspaceViews[workspaceMapMode])mapWorkspaceViews[workspaceMapMode]={zoom:v.zoom,left:v.left,top:v.top,hotspotId:v.hotspotId,focusRoot:v.focusRoot,arranged:workspaceMapMode==='focus'?v.focusArranged:v.aggregateArranged};
  const scopedActive=scopedMapViews[scopedMapViewKey(project,workspaceMapMode)];
  const active=scopedActive||mapWorkspaceViews[workspaceMapMode];
  const fv=scopedMapViews[scopedMapViewKey(project,'focus')]||mapWorkspaceViews.focus;
  focusPathRootId=project.nodes?.some(n=>n.id===(fv?.focusRoot||v.focusRoot))?(fv?.focusRoot||v.focusRoot):null;
  focusArrangeMode=Boolean(fv?.arranged??v.focusArranged);
  const arranged=Boolean(active?.arranged??v.aggregateArranged);
  if(isMultiHotspotMode()&&arranged){
    const frameworkId=project.frameworkId||'tracework';
    aggregateArrangeSession={frameworkId,before:aggregateOriginalPositions(project),target:frameworkAggregateLayout(project,frameworkId)};
    aggregateArrangeBlend=100;
  }else{aggregateArrangeSession=null;aggregateArrangeBlend=0;}
  canvasZoom=Math.max(.02,Math.min(1.6,Number(active.zoom)||1));
  viewportRestorePending={left:Math.max(0,Number(active.left)||0),top:Math.max(0,Number(active.top)||0)};
  if(active.hotspotId){
    const match=project.hotspots?.find(h=>h.id===active.hotspotId);
    const scopeOk=workspaceMapMode!=='focus'||(match && !match.archived && hotspotWorkspaceScope(project,match)===effectiveProjectWorkspace(project));
    if(match && scopeOk) patchState({selectedHotspotId:active.hotspotId},{silent:true});
  }
  return true;
}
const undoStack = [];
const MAX_UNDO = 30;
const projectMergeSelection=new Set();
// Independent UI-only panel state. Never deletes or modifies a saved trace.
const PANEL_PREF_KEY='tracework-panel-visibility-v1';
// G2.1: Remember active view & project across browser refreshes within this tab.
const LAST_VIEW_KEY='tracework-last-view-v1';
function rememberCurrentView(view,projectId=''){
  try{
    if(!view||view==='landing')sessionStorage.removeItem(LAST_VIEW_KEY);
    else sessionStorage.setItem(LAST_VIEW_KEY,JSON.stringify({view,projectId:projectId||''}));
  }catch(_){}
}
function readRememberedView(){
  try{
    const parsed=JSON.parse(sessionStorage.getItem(LAST_VIEW_KEY)||'null');
    if(!parsed||typeof parsed!=='object')return null;
    const allowed=new Set(['workspace','pathways','trace','discussion']);
    if(!allowed.has(parsed.view))return null;
    return {view:parsed.view,projectId:typeof parsed.projectId==='string'?parsed.projectId:''};
  }catch(_){return null;}
}
function updateManualSaveButton(){
  const btn=document.getElementById('saveProjectNowButton');
  if(!btn)return;
  const hasProject=Boolean(getState().brief);
  btn.classList.toggle('hidden',!hasProject);
  btn.disabled=!hasProject;
}
const panelVisibility={source:true,inspector:true};
function applyPanelVisibility(){
  const w=els.workspace;if(!w)return;
  w.classList.toggle('panel-source-closed',!panelVisibility.source);
  w.classList.toggle('panel-inspector-closed',!panelVisibility.inspector);
  for(const [side,id,label] of [['source','toggleSourcePanel','Brief'],['inspector','toggleInspectorPanel','Guidance']]){
    const btn=document.getElementById(id);if(!btn)continue;
    btn.setAttribute('aria-expanded',String(panelVisibility[side]));
    btn.setAttribute('aria-label',(panelVisibility[side]?'Hide ':'Show ')+label+' panel');
    btn.title=(panelVisibility[side]?'Hide ':'Show ')+label+' panel';
    btn.classList.toggle('is-collapsed',!panelVisibility[side]);
    // Reopening tabs only exist outside a panel after it has been hidden.
    btn.hidden=panelVisibility[side];
    const inline=document.getElementById(side==='source'?'collapseSourcePanel':'collapseInspectorPanel');
    if(inline) inline.setAttribute('aria-expanded',String(panelVisibility[side]));
  }
}
function togglePanelVisibility(side){
  if(!(side in panelVisibility))return;
  panelVisibility[side]=!panelVisibility[side];
  try{localStorage.setItem(PANEL_PREF_KEY,JSON.stringify(panelVisibility));}catch(_){}
  applyPanelVisibility();
}
function ensureInspectorOpen(){
  if(panelVisibility.inspector)return false;
  panelVisibility.inspector=true;
  try{localStorage.setItem(PANEL_PREF_KEY,JSON.stringify(panelVisibility));}catch(_){}
  applyPanelVisibility();
  return true;
}


function maxProjectStorageBytes(){
  return getStorageBackend()==='indexeddb'?40_000_000:3_200_000;
}
function formatStorageBytes(bytes){
  const n=Number(bytes)||0;
  if(n>=1024*1024*1024)return `${(n/(1024*1024*1024)).toFixed(1)} GB`;
  if(n>=1024*1024)return `${(n/(1024*1024)).toFixed(1)} MB`;
  if(n>=1024)return `${Math.max(1,Math.round(n/1024))} KB`;
  return `${Math.max(0,Math.round(n))} B`;
}
async function updateStorageReadout(){
  let info;
  try{ info=await getStorageInfo(); }
  catch{ return; }
  const isIdb=info.backend==='indexeddb';
  const traceCount=info.projectCount;
  const traceLabel=`${traceCount} trace${traceCount===1?'':'s'}`;
  const usedLabel=`${formatStorageBytes(info.projectsBytes)} across ${traceLabel}`;
  const quotaLabel=isIdb&&Number.isFinite(info.quotaBytes)&&info.quotaBytes>0
    ?` · ${formatStorageBytes(info.quotaBytes)} browser quota`
    :'';
  const statusEl=document.getElementById('traceStorageStatus');
  if(statusEl){
    statusEl.innerHTML=`<span class="trace-storage-badge${isIdb?'':' is-fallback'}">${isIdb?'Expanded storage (IndexedDB)':'Standard storage (~5 MB limit)'}</span><span class="trace-storage-meta">${escapeHtml(usedLabel+quotaLabel)}</span>`;
  }
  const shelfNote=document.querySelector('.project-local-note');
  if(shelfNote){
    shelfNote.textContent=isIdb
      ?`Expanded browser storage (IndexedDB · ${usedLabel}${quotaLabel}) · future accounts can use private studios or classrooms.`
      :`Standard browser storage (~5 MB limit · ${usedLabel}) · future accounts can use private studios or classrooms.`;
  }
}

async function init(){
  // D3.1 IMPORTANT: no automatic storage cleanup. Preserve existing maps and exports.
  cacheEls();
  await initStorage();
  onStorageError(()=>{
    setSaveStatus('Save failed — export your project',false);
    toast('Could not save to browser storage. Export the project as JSON.');
  });
  // Optional libraries are nonfatal: a missing reference file must never disable navigation.
  [ontology,pathways,caseStudies,pilotEvidence] = await Promise.all([
    loadOntology(),loadPathways(),loadCaseStudies(),loadPilotEvidence()
  ]);
  // C1.1: local, transparently coded P01–P10 node examples inform role matches.
  try{
    const examplesResponse=await fetch('./data/pilot-role-examples.json?v=g8-sg-repository');
    if(examplesResponse.ok)setPilotRoleExamples(await examplesResponse.json());
  }catch(error){ console.warn('Pilot role examples unavailable: rule-only classification remains active.',error); }
  try{const saved=JSON.parse(localStorage.getItem(PANEL_PREF_KEY)||'{}');for(const k of ['source','inspector'])if(typeof saved[k]==='boolean')panelVisibility[k]=saved[k];}catch(_){}
  applyPanelVisibility();
  renderLegend(frameworkLegend('tracework'));
  bindGlobalEvents();
  bindTutorialTriggers();
  updateUndoButton();
  bindCanvasPan(els.graphViewport);
  els.graphViewport.addEventListener('scroll',queueViewportSave,{passive:true});
  window.addEventListener('pagehide',()=>flushProjectSave({withViewport:true,silentStatus:true}));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushProjectSave({withViewport:true,silentStatus:true});});
  bindWheelZoom(els.graphViewport,{getZoom:()=>canvasZoom,setZoom:zoomTo,
    getSelectedNode:()=>{
      const id=[...selectedNodeIds][0]||getState().activeNodeId;
      return id?els.graphNodes?.querySelector(`[data-id="${CSS.escape(String(id))}"]`):null;
    }});
  // C2.5: new devices deliberately start empty. Existing browser projects remain untouched.
  // The two canonical examples are added only when the visitor selects the Short or Long example button.
  renderProjectShelf();
  updateStorageReadout();
  renderEmptyInspector();
  const params=new URLSearchParams(window.location.search);
  const remembered=readRememberedView();
  if(params.get('resume')==='1'){
    const active=loadProject();
    if(active){
      repairSharedInputs(active);
      const stripped=stripLegacyAggregateDemo(active);
      const normalized=normalizeCrossMapEdgesOnLoad(active);
      if(stripped||normalized) saveProject(active);
      replaceState(active); enterApp(false);
      if(remembered&&remembered.view!=='workspace'&&(!remembered.projectId||remembered.projectId===active.projectId))showView(remembered.view);
    }
    history.replaceState(null,'',window.location.pathname);
  }else if(remembered){
    const targetProject=remembered.projectId
      ?listProjects().find(p=>p.projectId===remembered.projectId)||null
      :(remembered.view==='trace'?null:loadProject());
    if(targetProject&&targetProject.brief){
      repairSharedInputs(targetProject);
      const stripped=stripLegacyAggregateDemo(targetProject);
      const normalized=normalizeCrossMapEdgesOnLoad(targetProject);
      if(stripped||normalized) saveProject(targetProject);
      replaceState(targetProject); enterApp(false);
      if(remembered.view!=='workspace')showView(remembered.view);
    }else if(remembered.view==='trace'){
      showView('trace');
    }
  }
  updateManualSaveButton();
  subscribe(state => {
    if(!state.brief) return;
    setSaveStatus('Saving…',true);
    clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>{ const saved=saveProject(state); setSaveStatus(saved?'Saved locally':'Save failed — export your project',false); if(!saved)toast('Could not save to this browser. Export the project as JSON.'); renderProjectShelf(); updateStorageReadout(); },220);
  });
  if(!els.landing.classList.contains('hidden')){
    maybeOpenFirstVisitTutorial('welcome',{guard:()=>!els.landing.classList.contains('hidden')});
  }
}

function ensureFrameworkLockButton(){
  let button=document.getElementById('frameworkLockButton');
  const select=document.getElementById('frameworkSelect');
  if(button || !select) return button;
  const wrap=select.closest('.framework-control-wrap') || select.parentElement?.parentElement;
  if(!wrap) return null;
  button=document.createElement('button');
  button.className='framework-lock-button';
  button.id='frameworkLockButton';
  button.type='button';
  button.setAttribute('aria-pressed','false');
  button.setAttribute('aria-label','Lock framework for this project');
  button.title="Lock this project's framework so it cannot be changed accidentally";
  button.innerHTML='<span class="framework-lock-glyph" aria-hidden="true"></span>';
  wrap.appendChild(button);
  return button;
}

function cacheEls(){
  ensureFrameworkLockButton();
  Object.assign(els,{
    landing:$('#landingView'),app:$('#appView'),workspace:$('#workspaceView'),pathways:$('#pathwaysView'),trace:$('#traceView'),discussion:$('#discussionView'),
    briefLanding:$('#landingBrief'),projectNameLanding:$('#landingProjectName'),briefEditor:$('#briefEditor'),briefFileInput:$('#briefFileInput'),briefFileStatus:$('#briefFileStatus'),briefChunkPreview:$('#briefChunkPreview'),documentBriefTools:$('#documentBriefTools'),hotspotViewSelect:$('#hotspotViewSelect'),graphViewport:$('#graphViewport'),graphStage:$('#graphStage'),graphSurface:$('#graphSurface'),graphNodes:$('#graphNodes'),graphEdges:$('#graphEdges'),canvasEmpty:$('#canvasEmpty'),
    siteSourcePanel:$('#siteSourcePanel'),siteSourceEntries:$('#siteSourceEntries'),siteHotspotList:$('#siteHotspotList'),sourcePanelTitle:$('#sourcePanelTitle'),
    siteBriefTools:$('#siteBriefTools'),siteBriefHint:$('#siteBriefHint'),siteBriefFileInput:$('#siteBriefFileInput'),siteBriefFileStatus:$('#siteBriefFileStatus'),
    projectWorkspaceSelect:$('#projectWorkspaceSelect'),projectWorkspaceLockButton:$('#projectWorkspaceLockButton'),buildingSelectorGroup:$('#buildingSelectorGroup'),projectBuildingSelect:$('#projectBuildingSelect'),addBuildingButton:$('#addBuildingButton'),renameBuildingButton:$('#renameBuildingButton'),siteProjectDetails:$('#siteProjectDetails'),siteProjectName:$('#siteProjectName'),siteProjectLocation:$('#siteProjectLocation'),siteInformationDetails:$('#siteInformationDetails'),siteObservations:$('#siteObservations'),sitePlanningConstraints:$('#sitePlanningConstraints'),siteSourceReferences:$('#siteSourceReferences'),
    thoughtDock:$('#thoughtDock'),freeThoughtInput:$('#freeThoughtInput'),thoughtTypeSelect:$('#thoughtTypeSelect'),thoughtReason:$('#thoughtReason'),thoughtMatches:$('#thoughtMatches'),addFreeThoughtButton:$('#addFreeThoughtButton'),addLooseNoteButton:$('#addLooseNoteButton'),toggleHotspotsButton:$('#toggleHotspotsButton'),traceCheckButton:$('#traceCheckButton'),toggleNodeTypesButton:$('#toggleNodeTypesButton'),toggleWireSignalsButton:$('#toggleWireSignalsButton'),undoButton:$('#undoButton'),findNodeButton:$('#findNodeButton'),focusPathButton:$('#focusPathButton'),focusMapModeButton:$('#focusMapModeButton'),fieldMapModeButton:$('#fieldMapModeButton'),aggregateMapModeButton:$('#aggregateMapModeButton'),aggregateControls:$('#aggregateControls'),aggregateControlsLabel:$('#aggregateControlsLabel'),aggregateViewFilterBar:$('#aggregateViewFilterBar'),filterSiteOnlyButton:$('#filterSiteOnlyButton'),filterSelectedBuildingButton:$('#filterSelectedBuildingButton'),filterCombinedButton:$('#filterCombinedButton'),aggregateScopeFilter:$('#aggregateScopeFilter'),aggregateToneLegend:$('#aggregateToneLegend'),aggregateHotspotFilter:$('#aggregateHotspotFilter'),aggregateTypeFilter:$('#aggregateTypeFilter'),aggregateStatusFilter:$('#aggregateStatusFilter'),resetAggregateFiltersButton:$('#resetAggregateFiltersButton'),arrangeAggregateButton:$('#arrangeAggregateButton'),originalAggregateButton:$('#originalAggregateButton'),reflowArrangeButton:$('#reflowArrangeButton'),frameworkSelect:$('#frameworkSelect'),suggestFrameworkButton:$('#suggestFrameworkButton'),frameworkLockButton:$('#frameworkLockButton'),workspaceTutorialButton:$('#workspaceTutorialButton'),thoughtReadingLabel:$('#thoughtReadingLabel'),thoughtProvenanceSelect:$('#thoughtProvenanceSelect'),thoughtGenerationActivity:$('#thoughtGenerationActivity'),thoughtEvidenceKind:$('#thoughtEvidenceKind'),thoughtAttributionName:$('#thoughtAttributionName'),thoughtActivityDetails:$('#thoughtActivityDetails'),thoughtRecordTitle:$('#thoughtRecordTitle'),thoughtSourceReference:$('#thoughtSourceReference')
  });
}

function bindGlobalEvents(){
  $('#toggleSourcePanel')?.addEventListener('click',()=>togglePanelVisibility('source'));
  $('#toggleInspectorPanel')?.addEventListener('click',()=>togglePanelVisibility('inspector'));
  $('#collapseSourcePanel')?.addEventListener('click',()=>togglePanelVisibility('source'));
  $('#collapseInspectorPanel')?.addEventListener('click',()=>togglePanelVisibility('inspector'));
  $('#saveProjectNowButton')?.addEventListener('click',()=>{
    if(!getState().brief){toast('Open a project first.');return;}
    const saved=flushProjectSave({withViewport:true});
    updateStorageReadout();
    toast(saved?'Saved locally.':'Save failed — export your project.');
  });
  // D3: clean initial project shelf, but allow explicit, separate restoration of
  // the 13-node and 42-node canonical examples. Never seed them automatically.
  $('#restoreShortExampleButton')?.addEventListener('click',()=>restoreCanonicalExample('short'));
  $('#restoreLongExampleButton')?.addEventListener('click',()=>restoreCanonicalExample('long'));
  $('#createSiteBuildingTestButton')?.addEventListener('click',createSeparateWorkspaceTestProject);
  $('#createSharedQuickBriefTestButton')?.addEventListener('click',createSharedQuickBriefTestProject);
  $('#createSiteBuildingLongTestButton')?.addEventListener('click',createSeparateWorkspaceLongTestProject);
  // E7.1: keep the reusable Short and Long Site + Building test projects in one collapsible strip.
  $('#toggleExampleButtons')?.addEventListener('click',()=>{
    const strip=$('#exampleActions'),button=$('#toggleExampleButtons');
    if(!strip||!button)return;
    const opening=strip.classList.contains('hidden');
    strip.classList.toggle('hidden',!opening);
    button.setAttribute('aria-expanded',String(opening));
    button.textContent=opening?'Hide test projects ▴':'Show test projects ▾';
  });
  document.querySelectorAll('[data-brief-mode]').forEach(b=>b.onclick=()=>setLandingBriefMode(b.dataset.briefMode,{clear:true}));
  els.briefFileInput?.addEventListener('change',handleBriefFileUpload);
  els.briefLanding.addEventListener('input',()=>{ if(landingBriefMode==='document'){ pendingBriefChunks=chunkBrief(els.briefLanding.value); pendingActiveChunkId=pendingBriefChunks[0]?.id||null; updateLandingChunkPreview(); } });
  $('#startTracingButton').onclick=()=>startFromBrief(els.briefLanding.value,{mode:landingBriefMode,fileName:pendingBriefFileName,projectName:els.projectNameLanding?.value||'',chunks:landingBriefMode==='document'?pendingBriefChunks:null});
  $('#brandButton').onclick=()=>getState().brief?confirmReturnHome():showLanding();
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',e=>{ e.preventDefault(); showView(b.dataset.view); }));
  $('#newProjectButton').onclick=()=>getState().brief?confirmNewProject():els.briefLanding.focus();
  $('#aboutLink').onclick=e=>{ if(!getState().brief)return; e.preventDefault(); confirmLeaveForAbout(); };
  $('#editBriefButton').onclick=()=>{
    if(isAllWorkspacesView()){
      toast('Switch Workspace to Site Analysis or Building Design to edit the brief.');
      return;
    }
    // E4.4: preserve the original D3.1 pencil editor and make it visible
    // even when Site Analysis starts from a separately stored brief.
    toggleBriefEditor(true,workspaceBriefState(getState()));
    els.briefEditor?.focus();
    els.briefEditor?.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  $('#cancelBriefEdit').onclick=()=>toggleBriefEditor(false,workspaceBriefState(getState()));
  els.siteBriefFileInput?.addEventListener('change',uploadSiteBrief);
  $('#applyBriefEdit').onclick=()=>applyEditedBrief();
  $('#addPhraseButton').onclick=manualPhrase;
  // E1.2: Store the selected view only, never migrate or overwrite D3.1 records.
  // Separate site/building hotspot maps are implemented later in E4/E6.
  els.projectWorkspaceSelect?.addEventListener('change', event=>{
    if(getState().projectWorkspaceLocked){
      renderProjectWorkspaceSelection();
      return;
    }
    const selection=event.target.value;
    if(selection==='all'){
      if(!(getState().nodes||[]).length){
        toast('Add at least one reasoning node first to view all workspaces.');
        renderProjectWorkspaceSelection();
        return;
      }
      showAllWorkspacesAggregate();
      return;
    }
    if(!['site','building'].includes(selection))return;
    const previous=getState();
    rememberActiveMapView();
    const fromKey=workspaceSelectionKey(previous);
    const remembered={...(previous.workspaceSelectedHotspots||{})};
    if(fromKey)remembered[fromKey]=previous.selectedHotspotId||null;
    let nextBuildingId=previous.activeBuildingId||null;
    const buildings=projectBuildings(previous);
    if(selection==='building' && !nextBuildingId && buildings.length>0 && !hasUnassignedBuildingNodes(previous)){
      nextBuildingId=resolveDefaultBuildingId(previous);
    }
    if(selection==='building' && nextBuildingId)lastActiveBuildingId=nextBuildingId;
    if(selection==='site' || selection==='building')workspaceMapMode='focus';
    const targetPick=selection?preferredHotspotForScope(previous,selection,selection==='building'?nextBuildingId:null):{hotspotId:null,chunkId:null};
    const nextPatch={
      projectWorkspace:selection,
      projectWorkspaceChoiceMade:true,
      workspaceSelectedHotspots:remembered,
      selectedHotspotId:targetPick.hotspotId||null,
      activeNodeId:null
    };
    if(selection==='building')nextPatch.activeBuildingId=nextBuildingId;
    if(previous.briefMode==='document' && targetPick.chunkId)nextPatch.activeBriefChunkId=targetPick.chunkId;
    patchState(nextPatch);
    selectedNodeIds.clear();selectedEdgeId=null;focusPathRootId=null;traceIssueNodeIds.clear();
    aggregateArrangeSession=null;aggregateArrangeBlend=0;focusArrangeMode=false;
    toggleBriefEditor(false,workspaceBriefState(getState()));
    resetAggregateFilters({render:false});
    if(workspaceMapMode==='workspace' && !(getState().nodes||[]).some(n=>isNodeInActiveWorkspaceField(getState(),n))){
      workspaceMapMode='focus';
    }else if(workspaceMapMode==='aggregate' && !(getState().nodes||[]).length){
      workspaceMapMode='focus';
    }
    if(workspaceMapMode==='focus'){
      const destSaved=savedMapViewFor(getState(),'focus');
      focusArrangeMode=Boolean(destSaved?.arranged);
      if(!applySavedMapView(destSaved)){
        canvasZoom=1;
        updateZoomLabel();
        if(els.graphViewport)els.graphViewport.dataset.needsInitialPosition='1';
      }
    }
    renderWorkspace();
  });
  els.projectWorkspaceLockButton?.addEventListener('click',()=>{
    const state=getState();
    const selected=effectiveProjectWorkspace(state);
    if(!state.brief||!selected)return;
    const locked=!Boolean(state.projectWorkspaceLocked);
    // The stored D3.1 brief, hotspots and reasoning graph remain unchanged.
    patchState({projectWorkspace:selected,projectWorkspaceChoiceMade:true,projectWorkspaceLocked:locked});
    renderProjectWorkspaceSelection();
    toast(locked?'Workspace locked.':'Workspace unlocked.');
  });
  // E6.3: Switching to a building jumps immediately to Focus map at that building's first hotspot.
  els.projectBuildingSelect?.addEventListener('change',event=>{
    if(effectiveProjectWorkspace(getState())!=='building')return;
    const nextId=event.target.value||null;
    applyBuildingSwitch(nextId,{},{switchToFocus:Boolean(nextId)});
    renderWorkspace();
  });
  els.addBuildingButton?.addEventListener('click',openAddBuildingModal);
  els.renameBuildingButton?.addEventListener('click',openEditBuildingModal);
  // E2: Site details are only written when typed. Never migrate or rewrite older projects.
  els.siteProjectName?.addEventListener('input',event=>{
    if(effectiveProjectWorkspace(getState())!=='site')return;
    patchState({siteName:event.target.value});
  });
  els.siteProjectLocation?.addEventListener('input',event=>{
    if(effectiveProjectWorkspace(getState())!=='site')return;
    patchState({siteLocation:event.target.value});
  });
  // E3: Four optional site-information fields, kept separate from the D3.1 brief,
  // hotspots and graph. Never populate or rewrite legacy project records on load.
  for(const [element,key] of [
    [els.siteObservations,'observations'],
    [els.sitePlanningConstraints,'planningConstraints'],
    [els.siteSourceReferences,'sourceReferences']
  ]){
    element?.addEventListener('input',event=>{
      if(effectiveProjectWorkspace(getState())!=='site')return;
      const old=getState().siteInformation||{};
      patchState({siteInformation:{...old,[key]:event.target.value}});
      renderSiteSource(getState());
    });
  }
  els.toggleHotspotsButton.onclick=()=>{ showHotspotSuggestions=!showHotspotSuggestions; els.toggleHotspotsButton.textContent=showHotspotSuggestions?'Hide suggestions':'Show suggestions'; renderWorkspace(); };
  if(els.hotspotViewSelect) els.hotspotViewSelect.onchange=()=>{ hotspotViewMode=els.hotspotViewSelect.value||'all'; renderWorkspace(); };
  els.traceCheckButton.onclick=openTraceCheck;
  els.toggleNodeTypesButton.onclick=()=>{ showNodeTypes=!showNodeTypes; updateFrameworkControls(getState()); renderGraphState(); };
  if(els.toggleWireSignalsButton) els.toggleWireSignalsButton.onclick=()=>{ showWireSignals=!showWireSignals; els.toggleWireSignalsButton.textContent=showWireSignals?'Hide wire signals':'Show wire signals'; renderWorkspace(); };
  $('#branchButton').onclick=forkActive;
  $('#compareButton').onclick=openCompare;
  $('#reasoningToolsButton').onclick=()=>openReasoningTools();
  $('#suggestFrameworkButton')?.addEventListener('click',openFrameworkRecommendation);
  $('#architecturalPropositionButton').onclick=()=>openArchitecturalPropositions();
  // Image creation belongs alongside the node-composition controls, not the
  // global architectural studies ribbon. Both actions work in every framework.
  const addImageFromSelection=()=>{
    const selected=getState().nodes.find(n=>n.id===getState().activeNodeId);
    openImageReferenceUploader({linkedSourceId:selected&&!selected.meta?.artifactKind?selected.id:null});
  };
  $('#imageReferenceDockButton')?.addEventListener('click',addImageFromSelection);
  $('#drawingStageDockButton')?.addEventListener('click',()=>openDrawingStageModal());
  const workspaceAcceptsImage=()=>Boolean(getState().brief)&&!els.workspace?.classList.contains('hidden')&&
    document.getElementById('modalBackdrop')?.classList.contains('hidden');
  // Ctrl/Cmd+V copies image data into a NEW reference node from the workspace.
  // Typing and ordinary copy/paste in text-editing fields remain unaffected.
  document.addEventListener('paste',event=>{
    if(!workspaceAcceptsImage()||event.target.closest('input,textarea,select,[contenteditable="true"]'))return;
    const file=[...(event.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'))?.getAsFile();
    if(!file)return;
    event.preventDefault();
    const targetId=event.target.closest('.graph-node')?.dataset.id||getState().activeNodeId;
    const target=getState().nodes.find(n=>n.id===targetId);
    openImageReferenceUploader({initialFile:file,linkedSourceId:target?.meta?.artifactKind?null:target?.id,replaceNodeId:target?.meta?.artifactKind==='image-reference'?target.id:null});
  });
  // Dropping an image onto a reasoning node links a new reference to that thought.
  // Dropping onto an existing reference replaces its image, after user confirmation.
  // Dropping on the canvas with no target creates an independent image/reference node.
  const imageFromTransfer=dt=>[...(dt?.files||[])].find(file=>file.type.startsWith('image/'))||null;
  els.graphViewport.addEventListener('dragover',event=>{
    if(!workspaceAcceptsImage()||!imageFromTransfer(event.dataTransfer))return;
    event.preventDefault();event.dataTransfer.dropEffect='copy';
  });
  els.graphViewport.addEventListener('drop',event=>{
    if(!workspaceAcceptsImage())return;
    const file=imageFromTransfer(event.dataTransfer);if(!file)return;
    event.preventDefault();event.stopPropagation();
    const targetId=event.target.closest('.graph-node')?.dataset.id;
    const target=getState().nodes.find(n=>n.id===targetId);
    openImageReferenceUploader({initialFile:file,linkedSourceId:target?.meta?.artifactKind?null:target?.id,replaceNodeId:target?.meta?.artifactKind==='image-reference'?target.id:null});
  });
  $('#fitButton').onclick=()=>{ canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface); updateZoomLabel();queueViewportSave(); };
  $('#zoomOutButton').onclick=()=>zoomTo(canvasZoom-.1);
  $('#zoomInButton').onclick=()=>zoomTo(canvasZoom+.1);
  $('#pathwaySearch').addEventListener('input',e=>renderPathwayCards(e.target.value));
  $('#exportJsonButton').onclick=()=>openJsonExportModal();
  $('#exportMapButton').onclick=()=>openMapExport();
  $('#exportMapTraceButton').onclick=()=>openMapExport({initialScope:'combined'});
  $('#importJsonButton').onclick=()=>$('#importJsonFile').click();
  $('#importJsonFile').onchange=handleProjectImport;
  $('#projectAuditButton').onclick=openProjectAudit;
  $('#resetLocalDataButton').onclick=confirmResetLocalData;
  $('#addDiscussionButton').onclick=addDiscussionNote;
  els.freeThoughtInput.addEventListener('input',updateThoughtSuggestion);
  // Explicitly keep editing keys native inside the command line. The workspace
  // has global Delete/Ctrl+Z shortcuts, so this guard prevents a focused textarea
  // from ever deleting a node or consuming its own text undo/delete action.
  els.freeThoughtInput.addEventListener('keydown',e=>{
    if(['Backspace','Delete'].includes(e.key) || ((e.ctrlKey||e.metaKey) && ['z','y'].includes(e.key.toLowerCase()))) e.stopPropagation();
  });
  els.thoughtTypeSelect.addEventListener('change',()=>{ els.thoughtTypeSelect.dataset.manual='1'; updateThoughtSuggestion(); });
  if(els.thoughtProvenanceSelect) els.thoughtProvenanceSelect.addEventListener('change',updateThoughtSuggestion);
  els.addFreeThoughtButton.onclick=addFreeThought;
  els.addLooseNoteButton.onclick=()=>els.freeThoughtInput.value.trim()?addLooseNote():addBlankNode();
  if(els.undoButton) els.undoButton.onclick=undoLast;
  if(els.findNodeButton) els.findNodeButton.onclick=openNodeSearch;
  if(els.focusPathButton) els.focusPathButton.onclick=togglePathFocus;
  if(els.focusMapModeButton) els.focusMapModeButton.onclick=()=>setWorkspaceMapMode('focus');
  if(els.fieldMapModeButton) els.fieldMapModeButton.onclick=()=>setWorkspaceMapMode('workspace');
  if(els.aggregateMapModeButton) els.aggregateMapModeButton.onclick=()=>setWorkspaceMapMode('aggregate');
  if(els.frameworkSelect) els.frameworkSelect.onchange=()=>setFrameworkMode(els.frameworkSelect.value);
  if(els.frameworkLockButton) els.frameworkLockButton.onclick=toggleFrameworkLock;
  if(els.aggregateScopeFilter) els.aggregateScopeFilter.onchange=()=>{
    applyAggregateScopeFilter(els.aggregateScopeFilter.value||'all');
  };
  if(els.filterSiteOnlyButton) els.filterSiteOnlyButton.onclick=()=>applyAggregateScopeFilter('site');
  if(els.filterSelectedBuildingButton) els.filterSelectedBuildingButton.onclick=()=>{
    const st=getState();
    const buildings=projectBuildings(st);
    let bid=aggregateScopeFilter.startsWith('combined:')
      ? aggregateScopeFilter.slice('combined:'.length)
      : (lastActiveBuildingId || st.activeBuildingId || null);
    if(bid && !buildings.some(b=>b.id===bid))bid=null;
    if(!bid && buildings.length)bid=buildings[0].id;
    applyAggregateScopeFilter(bid?`building:${bid}`:'all-buildings');
  };
  if(els.filterCombinedButton) els.filterCombinedButton.onclick=()=>{
    const st=getState();
    const buildings=projectBuildings(st);
    if(aggregateScopeFilter.startsWith('building:')){
      const bid=aggregateScopeFilter.slice('building:'.length);
      if(buildings.some(b=>b.id===bid)){
        applyAggregateScopeFilter(`combined:${bid}`);
        return;
      }
    }
    if(aggregateScopeFilter==='site' && buildings.length>1){
      const bid=(lastActiveBuildingId && buildings.some(b=>b.id===lastActiveBuildingId))
        ? lastActiveBuildingId
        : buildings[0].id;
      applyAggregateScopeFilter(`combined:${bid}`);
      return;
    }
    applyAggregateScopeFilter('all');
  };
  const refitAggregate=()=>{
    setTimeout(()=>{
      if(!isMultiHotspotMode()||els.graphViewport?.classList.contains('hidden'))return;
      canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);
      updateZoomLabel();
      queueViewportSave();
    },40);
  };
  if(els.aggregateHotspotFilter) els.aggregateHotspotFilter.onchange=()=>{ aggregateHotspotFilter=els.aggregateHotspotFilter.value||'all'; focusPathRootId=null; selectedEdgeId=null; renderWorkspace(); refitAggregate(); };
  if(els.aggregateTypeFilter) els.aggregateTypeFilter.onchange=()=>{ aggregateTypeFilter=els.aggregateTypeFilter.value||'all'; focusPathRootId=null; selectedEdgeId=null; renderWorkspace(); refitAggregate(); };
  if(els.aggregateStatusFilter) els.aggregateStatusFilter.onchange=()=>{ aggregateStatusFilter=els.aggregateStatusFilter.value||'all'; focusPathRootId=null; selectedEdgeId=null; renderWorkspace(); refitAggregate(); };
  if(els.resetAggregateFiltersButton) els.resetAggregateFiltersButton.onclick=resetAggregateFilters;
  if(els.arrangeAggregateButton) els.arrangeAggregateButton.onclick=arrangeAggregateMap;
  if(els.originalAggregateButton) els.originalAggregateButton.onclick=()=>setAggregateLayout('original');
  if(els.reflowArrangeButton) els.reflowArrangeButton.onclick=reflowAggregateMap;
  document.addEventListener('keydown',handleWorkspaceKeydown,{capture:true});
  bindGlobalHelpPopovers();
  document.addEventListener('pointerdown',e=>{ if(!e.target.closest?.('.node-context-menu')) closeNodeContext(); if(!e.target.closest?.('.node-status-menu,.node-status')) document.getElementById('nodeStatusMenu')?.remove(); if(!e.target.closest?.('.node-type-menu,.node-type')) document.getElementById('nodeTypeMenu')?.remove(); });
  // D1.9: dismiss only the command bar's optional metadata drawer on an
  // intentional pointer press outside it. A selection drag that STARTS inside
  // can still finish outside without closing or losing input focus. Never
  // collapse the drawer in response to typing, framework changes or help.
  document.addEventListener('pointerdown',event=>{
    if(event.button !== 0 && event.pointerType === 'mouse') return;
    const details=els.thoughtDock?.querySelector('.thought-advanced-metadata');
    if(!details?.open || details.contains(event.target)) return;
    if(event.target.closest?.('.classification-help-popover')) return;
    details.open=false;
  }, {capture:true});
  els.graphViewport.addEventListener('click',e=>{
    if(e.target.closest?.('.graph-node,.trace-edge,.trace-edge-hit,.node-port,button,input,textarea,select,a'))return;
    clearNewNodeHalo(); selectedEdgeId=null; selectedNodeIds.clear();
    patchState({activeNodeId:null},{silent:true}); renderWorkspace();
  });
}

function setLandingBriefMode(mode='quick',{clear=false}={}){
  const next=mode==='document'?'document':'quick';
  const changed=next!==landingBriefMode;
  landingBriefMode=next;
  if(clear && changed){
    els.briefLanding.value='';
    pendingBriefFileName='';
    pendingBriefChunks=[];
    pendingActiveChunkId=null;
    if(els.briefFileInput)els.briefFileInput.value='';
    if(els.briefFileStatus)els.briefFileStatus.textContent='PDF, DOCX, TXT or MD · processed locally in your browser.';
  }
  document.querySelectorAll('[data-brief-mode]').forEach(b=>b.classList.toggle('active',b.dataset.briefMode===landingBriefMode));
  els.documentBriefTools?.classList.toggle('hidden',landingBriefMode!=='document');
  els.briefLanding.placeholder=landingBriefMode==='document'
    ? 'Paste a long brief here, or upload PDF, DOCX, TXT or MD…'
    : 'Paste a brief, requirement, design statement or project intention…';
  pendingBriefChunks=landingBriefMode==='document'?chunkBrief(els.briefLanding.value):[];
  pendingActiveChunkId=pendingBriefChunks[0]?.id||null;
  updateLandingChunkPreview();
  if(changed)els.briefLanding.focus();
}

async function handleBriefFileUpload(){
  const file=els.briefFileInput?.files?.[0];
  if(!file)return;
  pendingBriefFileName=file.name||'';
  if(els.briefFileStatus)els.briefFileStatus.textContent=`Reading ${pendingBriefFileName}…`;
  try{
    const text=normaliseBrief(await readBriefFile(file));
    if(!text)throw new Error('No readable text was found in that file.');
    els.briefLanding.value=text;
    pendingBriefChunks=chunkBrief(text);
    pendingActiveChunkId=pendingBriefChunks[0]?.id||null;
    if(els.briefFileStatus)els.briefFileStatus.textContent=`${pendingBriefFileName} · ${pendingBriefChunks.length} section${pendingBriefChunks.length===1?'':'s'} detected · processed locally`;
    updateLandingChunkPreview();
  }catch(err){
    pendingBriefChunks=[];
    if(els.briefFileStatus)els.briefFileStatus.textContent=`Could not read ${pendingBriefFileName}. ${err?.message||'Try pasting the brief instead.'}`;
    toast('Could not read that brief file. You can still paste the text directly.');
  }
}

function composeBriefChunks(chunks=[]){
  let brief='';
  const clean=[];
  chunks.forEach((chunk,index)=>{
    const text=normaliseBrief(chunk?.text||'');
    if(!text)return;
    if(brief)brief+='\n\n';
    const start=brief.length;
    brief+=text;
    clean.push({...chunk,id:chunk.id||`brief-chunk-${index+1}`,index:clean.length,title:String(chunk.title||`Section ${clean.length+1}`).trim()||`Section ${clean.length+1}`,start,end:start+text.length,text});
  });
  return {brief,chunks:clean};
}

function updateLandingChunkPreview(){
  if(!els.briefChunkPreview)return;
  const show=landingBriefMode==='document';
  els.briefChunkPreview.classList.toggle('hidden',!show);
  if(!show){els.briefChunkPreview.innerHTML='';return;}
  if(pendingActiveChunkId && !pendingBriefChunks.some(c=>c.id===pendingActiveChunkId)) pendingActiveChunkId=pendingBriefChunks[0]?.id||null;
  const active=pendingBriefChunks.find(c=>c.id===pendingActiveChunkId)||null;
  els.briefChunkPreview.innerHTML=`
    <div class="brief-chunk-preview-head"><div><strong>${pendingBriefChunks.length?`${pendingBriefChunks.length} brief section${pendingBriefChunks.length===1?'':'s'}`:'Build the brief as chunks'}</strong><span>${pendingBriefChunks.length?'Click any section to inspect or edit it before tracing.':'Useful when the source document has unclear or inconsistent headings.'}</span></div><button type="button" class="secondary-button mini" id="landingAddChunk">＋ Chunk</button></div>
    ${pendingBriefChunks.length?`<div class="brief-chunk-preview-list">${pendingBriefChunks.map((c,i)=>`<button type="button" class="landing-chunk-chip ${c.id===active?.id?'active':''}" data-landing-chunk="${escapeHtml(c.id)}">${i+1}. ${escapeHtml(c.title)}</button>`).join('')}</div>`:'<div class="landing-chunk-empty">Paste the full brief above for automatic filing, or add source chunks manually.</div>'}
    ${active?`<div class="landing-chunk-editor"><div class="landing-chunk-editor-head"><strong>Selected chunk</strong><span>Edits here stay inside this one project.</span></div><input id="landingChunkTitle" type="text" maxlength="70" value="${escapeHtml(active.title)}" placeholder="Chunk name"><textarea id="landingChunkText" rows="4" placeholder="Paste or write this source chunk…">${escapeHtml(active.text)}</textarea><div class="inline-actions"><button type="button" class="text-button mini" id="landingRemoveChunk">Remove</button><button type="button" class="primary-button compact" id="landingSaveChunk">Save chunk</button></div></div>`:''}`;
  els.briefChunkPreview.querySelectorAll('[data-landing-chunk]').forEach(b=>b.onclick=()=>{pendingActiveChunkId=b.dataset.landingChunk;updateLandingChunkPreview();});
  els.briefChunkPreview.querySelector('#landingAddChunk')?.addEventListener('click',()=>{
    const id=`landing-chunk-${Date.now()}`;
    pendingBriefChunks=[...pendingBriefChunks,{id,index:pendingBriefChunks.length,title:`Chunk ${pendingBriefChunks.length+1}`,start:0,end:0,text:'',manual:true}];
    pendingActiveChunkId=id;
    updateLandingChunkPreview();
    requestAnimationFrame(()=>els.briefChunkPreview.querySelector('#landingChunkTitle')?.select());
  });
  els.briefChunkPreview.querySelector('#landingSaveChunk')?.addEventListener('click',()=>{
    const title=els.briefChunkPreview.querySelector('#landingChunkTitle')?.value.trim()||`Chunk ${pendingBriefChunks.findIndex(c=>c.id===pendingActiveChunkId)+1}`;
    const text=normaliseBrief(els.briefChunkPreview.querySelector('#landingChunkText')?.value||'');
    if(!text){toast('Add some source text to this chunk first.');return;}
    pendingBriefChunks=pendingBriefChunks.map(c=>c.id===pendingActiveChunkId?{...c,title,text,manual:true}:c);
    const composed=composeBriefChunks(pendingBriefChunks);
    pendingBriefChunks=composed.chunks;
    els.briefLanding.value=composed.brief;
    updateLandingChunkPreview();
  });
  els.briefChunkPreview.querySelector('#landingRemoveChunk')?.addEventListener('click',()=>{
    pendingBriefChunks=pendingBriefChunks.filter(c=>c.id!==pendingActiveChunkId);
    pendingActiveChunkId=pendingBriefChunks[0]?.id||null;
    const composed=composeBriefChunks(pendingBriefChunks);
    pendingBriefChunks=composed.chunks;
    els.briefLanding.value=composed.brief;
    updateLandingChunkPreview();
  });
}

async function startFromBrief(raw,{mode=landingBriefMode,fileName=pendingBriefFileName,projectName='',chunks=null}={}){
  const provided=mode==='document' && Array.isArray(chunks) && chunks.some(c=>normaliseBrief(c?.text||''));
  const composed=provided?composeBriefChunks(chunks):null;
  const brief=normaliseBrief(composed?.brief||raw);
  if(!brief){toast('Paste, upload, or add at least one source chunk first.');return;}
  const useChunks=mode==='document' || brief.length>2600;
  const sourceChunks=useChunks?(provided?composed.chunks:chunkBrief(brief)):[];
  const detected=await detectHotspots(brief);
  const hotspots=attachChunksToHotspots(detected,sourceChunks);
  resetState();
  patchState({
    brief,
    briefMode:useChunks?'document':'quick',
    briefChunks:sourceChunks,
    activeBriefChunkId:sourceChunks[0]?.id||null,
    sourceFileName:fileName||'',
    hotspots,
    // Only NEW traces begin without an imposed taxonomy. Previously saved maps are unchanged.
    frameworkId:'freeform',
    frameworkLocked:false,
    projectName:projectName.trim()||projectNameFromBrief(brief)
  });
  logEvent('Brief analysed',`${hotspots.length} interpretive hotspots surfaced${sourceChunks.length>1?` across ${sourceChunks.length} sections`:''}`);
  enterApp(true);
}

function enterApp(autoSelect=true){
  canvasZoom=1; selectedEdgeId=null; selectedNodeIds.clear(); traceIssueNodeIds.clear(); focusPathRootId=null; workspaceMapMode='focus'; focusArrangeMode=false; lastActiveBuildingId=getState().activeBuildingId||null; mapWorkspaceViews={focus:null,workspace:null,aggregate:null}; scopedMapViews={}; viewportRestorePending=null; aggregateArrangeSession=null; aggregateArrangeBlend=0; resetAggregateFilters({render:false}); undoStack.length=0; updateUndoButton(); updateZoomLabel();
  const entering=getState();
  if(entering.brief && entering.hotspots?.length){
    // E4.4: D3.1 and Site Analysis use DIFFERENT source texts. Never repair
    // site-brief hotspot offsets against the Building Design brief, or touch
    // independent site-information hotspots that were not selected from a brief.
    const building=entering.hotspots.filter(h=>h.projectWorkspace!=='site');
    const siteBrief=entering.hotspots.filter(h=>h.projectWorkspace==='site'&&h.siteBriefSource);
    const repairedBuilding=attachChunksToHotspots(repairHotspotRanges(entering.brief,building),entering.briefChunks||[]);
    const isSharedDoc=entering.briefMode==='document' && !entering.siteBrief;
    const siteSource=(entering.sharedQuickBrief && entering.briefMode==='quick') || isSharedDoc
      ?entering.brief
      :entering.siteBrief;
    const siteChunks=(entering.sharedQuickBrief && entering.briefMode==='quick')
      ?[]
      :(isSharedDoc?(entering.briefChunks||[]):(entering.siteBriefChunks||[]));
    const repairedSite=siteSource
      ?attachChunksToHotspots(repairHotspotRanges(siteSource,siteBrief),siteChunks):siteBrief;
    const byId=new Map([...repairedBuilding,...repairedSite].map(h=>[h.id,h]));
    const repaired=entering.hotspots.map(h=>byId.get(h.id)||h);
    const changed=repaired.some((h,i)=>h.start!==entering.hotspots[i]?.start || h.end!==entering.hotspots[i]?.end || h.text!==entering.hotspots[i]?.text || h.chunkId!==entering.hotspots[i]?.chunkId);
    if(changed) patchState({hotspots:repaired},{silent:true});
  }
  const returning=restoreSavedViewport(getState());
  showNodeTypes=getState().frameworkId!=='freeform';
  if(!returning)els.graphViewport.dataset.needsInitialPosition='1';else delete els.graphViewport.dataset.needsInitialPosition;
  els.landing.classList.add('hidden'); els.app.classList.remove('hidden');
  applyPanelVisibility();
  showView('workspace');
  renderWorkspace();
  if(autoSelect && !returning && getState().hotspots.length) selectHotspot(getState().hotspots[0].id);
}

function showLanding(){
  closeActiveTutorial();
  flushProjectSave({withViewport:true,silentStatus:true});
  rememberCurrentView('landing','');
  closeNodeContext(); document.getElementById('traceCheckPopover')?.remove(); document.getElementById('nodeSearchPopover')?.remove(); document.getElementById('nodeStatusMenu')?.remove(); document.getElementById('nodeTypeMenu')?.remove(); traceIssueNodeIds.clear(); focusPathRootId=null; workspaceMapMode='focus';
  els.app.classList.add('hidden'); els.landing.classList.remove('hidden'); renderProjectShelf();
  updateManualSaveButton();
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view==='workspace'));
  maybeOpenFirstVisitTutorial('welcome',{guard:()=>!els.landing.classList.contains('hidden')});
}


function chooseProjectOrCreate(){
  const projects=listProjects();
  const savedOptions=projects.map(p=>`<button class="secondary-button tw-choose-project-option" type="button" data-choose-project="${escapeHtml(p.projectId)}"><span>${escapeHtml(shelfName(p))}</span><small>Open →</small></button>`).join('');
  openModal(`<div class="tw-project-choice-dialog"><h2 id="modalTitle">Open or create a project</h2><p>Choose a saved project to continue, or create a new one. Nothing will be changed until you open it.</p>${projects.length?`<div class="tw-project-choice-list" aria-label="Saved projects">${savedOptions}</div>`:'<p class="prop-disclosure">No saved projects in this browser yet.</p>'}<div class="modal-actions"><button class="secondary-button" data-close-modal type="button">Cancel</button><button class="primary-button compact" id="createProjectFromNav" type="button">Create new project</button></div></div>`,{
    onOpen:modal=>{
      modal.querySelectorAll('[data-choose-project]').forEach(b=>b.onclick=()=>{
        const id=b.dataset.chooseProject;
        closeModal();
        openSavedProject(id);
      });
      modal.querySelector('#createProjectFromNav').onclick=()=>{
        closeModal();showLanding();
        els.projectNameLanding?.focus();
      };
    }
  });
}

function showView(view){
  const allowed=new Set(['workspace','pathways','trace','discussion']);
  if(!allowed.has(view)) view='workspace';
  const hasProject=Boolean(getState().brief);

  // E1.4: Project is not a second Home button. With no currently open trace,
  // ask explicitly which saved project to open or whether to start a new one.
  if(view==='workspace' && !hasProject){ chooseProjectOrCreate(); return; }
  closeActiveTutorial();

  els.landing.classList.add('hidden');
  els.app.classList.remove('hidden');
  patchState({view},{silent:true});
  rememberCurrentView(view,hasProject?getState().projectId:'');
  updateManualSaveButton();
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));

  const viewEls={
    workspace:document.getElementById('workspaceView'),
    pathways:document.getElementById('pathwaysView'),
    trace:document.getElementById('traceView'),
    discussion:document.getElementById('discussionView')
  };
  Object.entries(viewEls).forEach(([name,el])=>{
    if(!el)return;
    const visible=name===view;
    el.classList.toggle('hidden',!visible);
    el.hidden=!visible;
  });

  if(view==='workspace') renderWorkspace();
  else if(view==='pathways') hasProject?renderPathwayCards($('#pathwaySearch')?.value||''):renderPathwayBlank();
  else if(view==='trace') hasProject?refreshTraceDashboard():renderSavedTraceLibrary();
  else if(view==='discussion') hasProject?renderDiscussion():renderDiscussionBlank();

  // These actions require an open project. Import remains accessible in
  // My Trace even if all projects have been deleted or the browser is new.
  document.querySelectorAll('[data-requires-project]').forEach(button=>{
    button.classList.toggle('hidden',!hasProject);
    button.disabled=!hasProject;
  });
  const composer=$('#discussionComposerCard');
  if(composer)composer.classList.toggle('hidden',!hasProject);
  window.scrollTo({top:0,behavior:'auto'});
  if(view==='workspace' && hasProject){
    maybeOpenFirstVisitTutorial('workspace',{guard:()=>!els.app.classList.contains('hidden') && !document.getElementById('workspaceView')?.classList.contains('hidden')});
  }else if(view==='trace' && hasProject){
    maybeOpenFirstVisitTutorial('trace',{guard:()=>!els.app.classList.contains('hidden') && !document.getElementById('traceView')?.classList.contains('hidden')});
  }
}

function renderReferenceInspector(node){
  const panel=document.getElementById('inspectorContent');
  if(!panel)return;
  // Reference cards are records of an image, not freeform text classification.
  const origin=String(node.meta?.sourceLabel||'designer');
  const readable=origin.charAt(0).toUpperCase()+origin.slice(1).replaceAll('-', ' ');
  const stageId=node.meta?.drawingStageId;
  if(stageId){
    const list=Array.isArray(getState().drawingSequence)?getState().drawingSequence:[];
    const idx=list.findIndex(d=>d.id===stageId);
    const stage=idx>=0?list[idx]:null;
    const prevStage=idx>0?list[idx-1]:null;
    const changeSummary=String(stage?.changeSummary||'').trim();
    const changeReasoning=String(stage?.changeReasoning||'').trim();
    const canOverlay=Boolean(stage?.overlayData||list.length>=2);
    panel.dataset.inspectorKey=`drawing-stage:${node.id}:${stage?.updatedAt||node.updatedAt||''}`;
    panel.innerHTML=`<div class="inspector-head"><span class="inspector-type is-drawing-stage">Drawing Stage${idx>=0?` · Stage ${idx+1} of ${list.length}`:''}</span><h3>${escapeHtml(node.label)}</h3><p>Source: ${escapeHtml(readable)}. Drawing and reasoning remain separately attributable.</p></div>
      <div class="inspector-section"><h4>Drawing changes</h4>${prevStage?`<p class="inspector-muted">Comparing against Stage ${idx}: ${escapeHtml(prevStage.title||`Untitled drawing ${idx}`)}</p>`:''}${changeSummary||changeReasoning?`<div class="inspector-drawing-change">${changeSummary?`<p><strong>What changed:</strong> ${escapeHtml(changeSummary)}</p>`:''}${changeReasoning?`<p><strong>Reasoning:</strong> ${escapeHtml(changeReasoning)}</p>`:''}</div>`:`<p>No drawing change or reasoning recorded yet.</p>`}<div class="inspector-actions"><button type="button" class="primary-button compact" id="editSelectedDrawingStage">Edit drawing stage</button>${canOverlay?`<button type="button" class="secondary-button" id="compareSelectedDrawingOverlay">Compare overlay</button>`:''}<button type="button" class="secondary-button" id="openSelectedReference">Preview</button><button type="button" class="secondary-button" id="addAnotherDrawingStage">Add another drawing</button></div></div>
      <div class="inspector-section"><h4>Reference information</h4><p>${escapeHtml(node.meta?.sourceReference||'No citation or source details recorded yet.')}</p></div>`;
    panel.querySelector('#editSelectedDrawingStage').onclick=()=>openDrawingStageModal({editId:stageId,focusChange:true});
    const ovBtn=panel.querySelector('#compareSelectedDrawingOverlay');
    if(ovBtn)ovBtn.onclick=()=>openDrawingOverlayModal(stageId);
    panel.querySelector('#openSelectedReference').onclick=()=>openSavedArtifact(node);
    panel.querySelector('#addAnotherDrawingStage').onclick=()=>openDrawingStageModal();
    return;
  }
  panel.dataset.inspectorKey=`image-reference:${node.id}:${node.updatedAt||''}`;
  panel.innerHTML=`<div class="inspector-head"><span class="inspector-type">Image / Reference</span><h3>${escapeHtml(node.label)}</h3><p>Source: ${escapeHtml(readable)}. Image and reasoning remain separately attributable.</p></div>
    <div class="inspector-section"><h4>Reference information</h4><p>${escapeHtml(node.meta?.sourceReference||'No citation or source details recorded yet.')}</p><div class="inspector-actions"><button type="button" class="primary-button compact" id="editSelectedReference">Edit reference</button><button type="button" class="secondary-button" id="openSelectedReference">Preview</button><button type="button" class="secondary-button" id="addLinkedReference">Add another image</button></div></div>`;
  panel.querySelector('#editSelectedReference').onclick=()=>openImageReferenceUploader({editNodeId:node.id});
  panel.querySelector('#openSelectedReference').onclick=()=>openSavedArtifact(node);
  panel.querySelector('#addLinkedReference').onclick=()=>openImageReferenceUploader();
}

function effectiveProjectWorkspace(state){
  if(state?.projectWorkspace==='site')return 'site';
  if(state?.projectWorkspace==='building')return 'building';
  return state?.brief?'building':'';
}

// E4: Site Analysis adds source-linked reasoning without migrating any D3.1
// brief, hotspot or node. All existing nodes without a site marker are Building Design.
const SITE_FIELD_LABELS={observations:'Site observations',planningConstraints:'Planning constraints',sourceReferences:'Source references',interpretations:'Interpretations'};
const siteHotspots=state=>(state.hotspots||[]).filter(h=>h.projectWorkspace==='site');
function isSiteNode(state,node){
  if(!node)return false;
  if(node.meta?.projectWorkspace==='site')return true;
  const hotId=node.meta?.hotspotId;
  if(hotId && siteHotspots(state).some(h=>h.id===hotId))return true;
  if(String(node.branchId||'').startsWith('trace-site-hotspot-'))return true;
  return false;
}
function activeBuildingIdForWorkspace(state){
  if(effectiveProjectWorkspace(state)!=='building')return null;
  return activeBuilding(state)?.id||null;
}
function workspaceSelectionKey(state){
  const choice=effectiveProjectWorkspace(state);
  if(choice==='site')return 'site';
  if(choice==='building'){
    const bid=activeBuilding(state)?.id||null;
    return bid?`building:${bid}`:'building';
  }
  return '';
}
function isNodeInSelectedWorkspace(state,node){
  const choice=effectiveProjectWorkspace(state);
  if(choice==='site')return isSiteNode(state,node);
  if(isSiteNode(state,node))return false;
  const buildingId=activeBuildingIdForWorkspace(state);
  const nodeBuildingId=node?.meta?.buildingId||null;
  return buildingId ? nodeBuildingId===buildingId : !nodeBuildingId;
}
function isNodeInActiveWorkspaceField(state,node){
  return effectiveProjectWorkspace(state)==='site' ? isSiteNode(state,node) : !isSiteNode(state,node);
}
function nodesForCurrentOverviewMode(state,mode=workspaceMapMode){
  if(mode==='aggregate')return state.nodes||[];
  if(mode==='workspace')return (state.nodes||[]).filter(n=>isNodeInActiveWorkspaceField(state,n));
  return (state.nodes||[]).filter(n=>isNodeInSelectedWorkspace(state,n));
}
function scopeBandKey(state,node){
  if(isSiteNode(state,node))return 'site';
  const bid=node?.meta?.buildingId||null;
  return bid?`building:${bid}`:'unassigned';
}
function scopeBandOrder(state,nodes){
  const present=new Set((nodes||[]).map(n=>scopeBandKey(state,n)));
  const ordered=[];
  if(present.has('site')){ordered.push('site');present.delete('site');}
  projectBuildings(state).forEach(b=>{
    const key=`building:${b.id}`;
    if(present.has(key)){ordered.push(key);present.delete(key);}
  });
  for(const key of present){
    if(key!=='unassigned')ordered.push(key);
  }
  if(present.has('unassigned'))ordered.push('unassigned');
  return ordered;
}
function matchesAggregateScopeFilter(state,node,filterValue=aggregateScopeFilter){
  if(!filterValue||filterValue==='all')return true;
  if(filterValue==='site')return isSiteNode(state,node);
  if(filterValue==='all-buildings')return !isSiteNode(state,node);
  if(filterValue==='unassigned')return !isSiteNode(state,node)&&!node.meta?.buildingId;
  if(filterValue.startsWith('building:')){
    const targetId=filterValue.slice('building:'.length);
    return !isSiteNode(state,node)&&(node.meta?.buildingId||null)===targetId;
  }
  if(filterValue.startsWith('combined:')){
    const targetId=filterValue.slice('combined:'.length);
    return isSiteNode(state,node)||(!isSiteNode(state,node)&&(node.meta?.buildingId||null)===targetId);
  }
  return true;
}
function nodesForActiveAggregateScope(state){
  const all=nodesForCurrentOverviewMode(state);
  if(workspaceMapMode!=='aggregate')return all;
  return all.filter(n=>matchesAggregateScopeFilter(state,n));
}
function buildScopeZoneMeta(state,visibleNodes,visibleEdges){
  const meta={};
  const nodeById=new Map((visibleNodes||[]).map(n=>[n.id,n]));
  const buildingById=new Map(projectBuildings(state).map(b=>[b.id,b]));
  const siteName=String(state.siteProject?.name||'').trim();
  const ensure=key=>{
    if(meta[key])return meta[key];
    if(key==='site'){
      meta[key]={title:'Site Analysis',subtitle:siteName,kind:'site',crossLinkCount:0};
    }else if(key==='unassigned'){
      meta[key]={title:'Unassigned',subtitle:'Building Design',kind:'unassigned',crossLinkCount:0};
    }else{
      const bid=key.slice('building:'.length);
      meta[key]={title:buildingById.get(bid)?.name||'Building',subtitle:'',kind:'building',crossLinkCount:0};
    }
    return meta[key];
  };
  (visibleNodes||[]).forEach(n=>ensure(scopeBandKey(state,n)));
  (visibleEdges||[]).forEach(e=>{
    if(!crossMapEdgeInfo(state,e))return;
    const src=nodeById.get(e.source),tgt=nodeById.get(e.target);
    if(!src||!tgt)return;
    const sk=scopeBandKey(state,src),tk=scopeBandKey(state,tgt);
    ensure(sk).crossLinkCount++;
    if(tk!==sk)ensure(tk).crossLinkCount++;
  });
  return meta;
}
function buildingToneSpec(idx,total){
  const count=Math.max(1,Number(total)||1);
  const t=count<=1?0:idx/(count-1);
  const minMix=count===2?58:36;
  const mixPct=Math.round(100-t*(100-minMix));
  const bgPct=+(8.5-t*6.5).toFixed(1);
  const borderPct=Math.round(46-t*28);
  const greyVal=Math.round(120+t*84);
  const greyHex=`#${greyVal.toString(16).padStart(2,'0')}${Math.min(255,greyVal+8).toString(16).padStart(2,'0')}${Math.min(255,greyVal+22).toString(16).padStart(2,'0')}`;
  const accentWidth=idx===0?4:3;
  const label=count===1?'mid':count===2?(idx===0?'mid':'light'):(idx===0?'tone 1 · mid':idx===count-1?`tone ${idx+1} · light`:`tone ${idx+1}`);
  return {mixPct,bgPct,borderPct,greyHex,accentWidth,label};
}
function hasUnassignedBuildingNodes(state){
  return (state.nodes||[]).some(n=>!isSiteNode(state,n)&&!n.meta?.buildingId);
}
function resolveDefaultBuildingId(state){
  const buildings=projectBuildings(state);
  if(!buildings.length)return null;
  if(lastActiveBuildingId&&buildings.some(b=>b.id===lastActiveBuildingId))return lastActiveBuildingId;
  const withNodes=buildings.find(b=>(state.nodes||[]).some(n=>!isSiteNode(state,n)&&n.meta?.buildingId===b.id));
  return withNodes?.id||buildings[0].id;
}
function firstHotspotForScope(state,workspace,buildingId=null){
  const scopedHotspots=(state.hotspots||[]).filter(h=>h&&!h.archived&&hotspotWorkspaceScope(state,h)===workspace);
  const matchesNode=n=>workspace==='site'
    ?isSiteNode(state,n)
    :(!isSiteNode(state,n)&&(buildingId?n.meta?.buildingId===buildingId:!n.meta?.buildingId));
  const withNodes=scopedHotspots.find(h=>(state.nodes||[]).some(n=>matchesNode(n)&&n.meta?.hotspotId===h.id));
  const chosen=withNodes||scopedHotspots[0]||null;
  const resolvedChunkId=chosen?.chunkId
    ||(chosen && Array.isArray(state.briefChunks)
      ?(state.briefChunks.find(c=>Number(chosen.start)>=Number(c.start)&&Number(chosen.start)<Number(c.end))?.id||null)
      :null);
  return {hotspotId:chosen?.id||null,chunkId:resolvedChunkId};
}
function preferredHotspotForScope(state,workspace,buildingId=null){
  const key=workspace==='site'?'site':(buildingId?`building:${buildingId}`:'building');
  const rememberedId=state?.workspaceSelectedHotspots?.[key];
  if(rememberedId){
    const match=(state.hotspots||[]).find(h=>h&&h.id===rememberedId&&!h.archived&&hotspotWorkspaceScope(state,h)===workspace);
    if(match){
      const resolvedChunkId=match.chunkId
        ||(Array.isArray(state.briefChunks)
          ?(state.briefChunks.find(c=>Number(match.start)>=Number(c.start)&&Number(match.start)<Number(c.end))?.id||null)
          :null);
      return {hotspotId:match.id,chunkId:resolvedChunkId};
    }
  }
  return firstHotspotForScope(state,workspace,buildingId);
}
function nodeRenderScope(state,node){
  if(isSiteNode(state,node))return {isSite:true,tone:'site',label:'Site',buildingId:''};
  const buildingId=node?.meta?.buildingId||'';
  const buildings=projectBuildings(state);
  const idx=buildingId?buildings.findIndex(b=>b.id===buildingId):-1;
  if(idx>=0){
    return {isSite:false,tone:'building',...buildingToneSpec(idx,buildings.length),label:buildings[idx].name,buildingId};
  }
  return {isSite:false,tone:'unassigned',label:'Unassigned',buildingId:''};
}
function nodeScopeLabel(state,node){
  if(!node)return '';
  if(isSiteNode(state,node))return 'Site Analysis';
  const buildingId=node.meta?.buildingId||'';
  if(buildingId){
    const match=projectBuildings(state).find(b=>b.id===buildingId);
    if(match)return match.name;
  }
  return 'Building Design (Unassigned)';
}
function provenanceDisplayName(node){
  if(!node)return '';
  const id=inferLegacyProvenance(node);
  const base=provenanceOptions.find(p=>p.id===id)?.label
    ||(id==='brief'?'Source brief':id==='precedent'?'Pathway / Precedent':'Designer');
  const named=String(node.meta?.attributionName||'').trim();
  return named?`${base} · ${named}`:base;
}
function resolveSiteNodeProvenance(state,siteNode){
  if(!state||!siteNode){
    return {
      sourceText:'',sourceOrigin:'',sourceReference:'',recordTitle:'',attribution:'',
      interpretationText:'',interpretationNodeId:null,
      siteNodeId:'',siteNodeType:'',siteNodeLabel:'',siteName:'',siteLocation:''
    };
  }
  const nodes=state.nodes||[];
  const edges=state.edges||[];
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const visited=new Set([siteNode.id]);
  const queue=[siteNode];
  let sourceNode=siteNode.type==='input'?siteNode:null;
  let interpretationNode=siteNode.type==='interpretation'?siteNode:null;
  while(queue.length&&(!sourceNode||!interpretationNode)){
    const cur=queue.shift();
    for(const e of edges){
      if(e.target!==cur.id)continue;
      if(visited.has(e.source))continue;
      const src=byId.get(e.source);
      if(!src||!isSiteNode(state,src))continue;
      visited.add(src.id);
      if(!sourceNode&&src.type==='input')sourceNode=src;
      if(!interpretationNode&&src.type==='interpretation')interpretationNode=src;
      queue.push(src);
    }
  }
  const hotspotId=sourceNode?.meta?.hotspotId||siteNode.meta?.hotspotId||null;
  const hotspot=hotspotId?(state.hotspots||[]).find(h=>h&&h.id===hotspotId):null;
  let sourceOrigin='';
  if(hotspot?.siteField&&SITE_FIELD_LABELS[hotspot.siteField]){
    sourceOrigin=SITE_FIELD_LABELS[hotspot.siteField];
  }else if(hotspot?.chunkId&&Array.isArray(state.briefChunks)){
    const chunk=state.briefChunks.find(c=>c.id===hotspot.chunkId);
    sourceOrigin=chunk?.title?`Brief · ${chunk.title}`:'Brief';
  }else if(hotspot||sourceNode?.meta?.source==='brief'){
    sourceOrigin='Brief';
  }else if(siteNode.meta?.recordTitle){
    sourceOrigin='Supporting record';
  }
  const sourceText=String(hotspot?.text||sourceNode?.label||siteNode.meta?.sourceText||'').trim();
  const sourceReference=String(siteNode.meta?.sourceReference||sourceNode?.meta?.sourceReference||hotspot?.sourceReference||state.siteInformation?.sourceReferences||'').trim();
  const recordTitle=String(siteNode.meta?.recordTitle||sourceNode?.meta?.recordTitle||hotspot?.sourceFileName||'').trim();
  const attribution=provenanceDisplayName(siteNode);
  const interpretationText=String(interpretationNode?.label||'').trim();
  return {
    sourceText,
    sourceOrigin,
    sourceReference,
    recordTitle,
    attribution,
    interpretationText,
    interpretationNodeId:interpretationNode?.id||null,
    siteNodeId:siteNode.id,
    siteNodeType:siteNode.type,
    siteNodeLabel:siteNode.label,
    siteName:String(state.siteName||'').trim(),
    siteLocation:String(state.siteLocation||'').trim()
  };
}
function preservedCrossMapData(state,edge,info){
  const live=resolveSiteNodeProvenance(state,info.siteNode);
  const snap=edge?.meta?.preservedSource||null;
  return {
    hasSnapshot:Boolean(snap),
    capturedAt:snap?.capturedAt||'',
    sourceText:snap?.sourceText||live.sourceText,
    sourceOrigin:snap?.sourceOrigin||live.sourceOrigin,
    sourceReference:snap?.sourceReference||live.sourceReference,
    recordTitle:snap?.recordTitle||live.recordTitle,
    attribution:snap?.attribution||live.attribution,
    interpretationText:snap?.interpretationText||live.interpretationText,
    siteNodeLabelAtLink:snap?.siteNodeLabel||info.siteNode.label,
    siteEditedSinceLink:Boolean(snap?.siteNodeLabel&&snap.siteNodeLabel.trim()!==String(info.siteNode.label||'').trim()),
    sourceEditedSinceLink:Boolean(snap?.sourceText&&live.sourceText&&snap.sourceText.trim()!==live.sourceText.trim()),
    interpretationEditedSinceLink:Boolean(snap?.interpretationText&&live.interpretationText&&snap.interpretationText.trim()!==live.interpretationText.trim()),
    siteName:snap?.siteName||live.siteName,
    siteLocation:snap?.siteLocation||live.siteLocation
  };
}
function siteProvenancePreviewHtml(prov){
  if(!prov)return '';
  const hasAny=Boolean(prov.sourceText||prov.sourceReference||prov.interpretationText);
  if(!hasAny){
    return `<div class="link-provenance-preview"><span class="cross-map-prov-label">Preserved on link</span><p class="cross-map-prov-empty">No brief/site source attached yet — node text and attribution will be preserved.</p></div>`;
  }
  const originBadge=prov.sourceOrigin?` <span class="cross-map-origin-badge">${escapeHtml(prov.sourceOrigin)}</span>`:'';
  const rows=[];
  if(prov.sourceText){
    rows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Original source</span>${originBadge} <span>“${escapeHtml(prov.sourceText)}”</span></div>`);
  }
  if(prov.sourceReference){
    rows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Source ref</span> <span>${escapeHtml(prov.sourceReference)}</span></div>`);
  }
  if(prov.interpretationText&&prov.interpretationText!==prov.siteNodeLabel){
    rows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Site interpretation</span> <span>“${escapeHtml(prov.interpretationText)}”</span></div>`);
  }
  return `<div class="link-provenance-preview">${rows.join('')}</div>`;
}
function updateCrossMapRelationNote(edgeId,nextNote){
  const state=getState();
  const edge=(state.edges||[]).find(e=>e.id===edgeId);
  if(!edge)return;
  const trimmed=String(nextNote||'').trim();
  const prev=String(edge.meta?.relationNote||'').trim();
  if(trimmed===prev)return;
  checkpoint('edit cross-map relationship note');
  updateState(s=>{
    const e=s.edges.find(x=>x.id===edgeId);
    if(!e)return;
    const nextMeta={...(e.meta||{})};
    if(trimmed)nextMeta.relationNote=trimmed;
    else delete nextMeta.relationNote;
    e.meta=nextMeta;
  });
  logEvent('Cross-map relationship note updated',trimmed||'Note cleared');
  flushProjectSave({withViewport:false});
  renderWorkspace();
  toast(trimmed?'Relationship note saved.':'Relationship note cleared.');
}
function openEditRelationNoteModal(edgeId){
  const state=getState();
  const edge=(state.edges||[]).find(e=>e.id===edgeId);
  if(!edge)return;
  const cross=crossMapEdgeInfo(state,edge);
  if(!cross)return;
  const currentNote=edge.meta?.relationNote||'';
  openModal(`<div class="link-guide-modal"><h2 id="modalTitle">Edit relationship note</h2>
    <p>Update the brief explanation of how these Site Analysis and Building Design nodes connect.</p>
    <div class="link-endpoint"><span>FROM · <em class="link-scope-pill ${isSiteNode(state,cross.source)?'is-site':'is-building'}">${escapeHtml(cross.sourceScope)}</em></span><strong>${escapeHtml(cross.source.label)}</strong><small>${escapeHtml(nodeFrameworkRoleInfo(state,cross.source).label)}</small></div>
    <div class="link-direction-symbol">↓ develops or informs ↓</div>
    <div class="link-endpoint"><span>TO · <em class="link-scope-pill ${isSiteNode(state,cross.target)?'is-site':'is-building'}">${escapeHtml(cross.targetScope)}</em></span><strong>${escapeHtml(cross.target.label)}</strong><small>${escapeHtml(nodeFrameworkRoleInfo(state,cross.target).label)}</small></div>
    <label class="field-label" for="editCrossMapRelationNote">Relationship note <span>optional</span></label>
    <input class="field-input field-input-note" id="editCrossMapRelationNote" type="text" maxlength="140" value="${escapeHtml(currentNote)}" placeholder="Optional: e.g. constrains west facade, informs circulation">
    <div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="primary-button compact" id="saveCrossMapRelationNote">Save note</button></div></div>`,{onOpen:modal=>{
    const input=modal.querySelector('#editCrossMapRelationNote');
    setTimeout(()=>input?.focus(),20);
    modal.querySelector('#saveCrossMapRelationNote').onclick=()=>{
      const val=input?.value||'';
      closeModal();
      updateCrossMapRelationNote(edgeId,val);
    };
  }});
}
function crossMapEdgeInfo(state,edge){
  if(!state||!edge)return null;
  const source=(state.nodes||[]).find(n=>n.id===edge.source);
  const target=(state.nodes||[]).find(n=>n.id===edge.target);
  if(!source||!target)return null;
  const srcSite=isSiteNode(state,source);
  const tgtSite=isSiteNode(state,target);
  if(srcSite===tgtSite)return null;
  const baseInfo={
    isCrossMap:true,
    direction:srcSite?'site-to-building':'building-to-site',
    source,
    target,
    siteNode:srcSite?source:target,
    buildingNode:srcSite?target:source,
    sourceScope:nodeScopeLabel(state,source),
    targetScope:nodeScopeLabel(state,target),
    relationNote:edge.meta?.relationNote||''
  };
  return {...baseInfo,preserved:preservedCrossMapData(state,edge,baseInfo)};
}
function crossMapLinksForNode(state,node){
  if(!state||!node)return [];
  const out=[];
  for(const edge of (state.edges||[])){
    if(edge.source!==node.id&&edge.target!==node.id)continue;
    const info=crossMapEdgeInfo(state,edge);
    if(!info)continue;
    const direction=edge.source===node.id?'out':'in';
    const other=direction==='out'?info.target:info.source;
    out.push({
      edge,
      other,
      direction,
      crossMapDirection:info.direction,
      siteNode:info.siteNode,
      buildingNode:info.buildingNode,
      otherScopeLabel:nodeScopeLabel(state,other),
      relationNote:info.relationNote,
      preserved:info.preserved
    });
  }
  return out;
}
function jumpToLinkedNode(targetNodeId){
  const previous=getState();
  const target=(previous.nodes||[]).find(n=>n.id===targetNodeId);
  if(!target)return;
  rememberActiveMapView();
  const fromKey=workspaceSelectionKey(previous);
  const remembered={...(previous.workspaceSelectedHotspots||{})};
  if(fromKey)remembered[fromKey]=previous.selectedHotspotId||null;
  const targetWorkspace=isSiteNode(previous,target)?'site':'building';
  const targetBuildingId=targetWorkspace==='building'?(target.meta?.buildingId||null):null;
  const candidateHotspotId=target.meta?.hotspotId||null;
  const matchedHotspot=candidateHotspotId
    ?(previous.hotspots||[]).find(h=>h&&h.id===candidateHotspotId&&!h.archived&&hotspotWorkspaceScope(previous,h)===targetWorkspace)
    :null;
  const targetHotspotId=matchedHotspot?.id||null;
  const targetChunkId=matchedHotspot?.chunkId
    ||(matchedHotspot&&Array.isArray(previous.briefChunks)
      ?(previous.briefChunks.find(c=>Number(matchedHotspot.start)>=Number(c.start)&&Number(matchedHotspot.start)<Number(c.end))?.id||null)
      :null);
  workspaceMapMode=targetHotspotId?'focus':'workspace';
  if(targetBuildingId)lastActiveBuildingId=targetBuildingId;
  const nextPatch={
    projectWorkspace:targetWorkspace,
    projectWorkspaceChoiceMade:true,
    workspaceSelectedHotspots:remembered,
    activeNodeId:target.id
  };
  if(targetWorkspace==='building')nextPatch.activeBuildingId=targetBuildingId;
  if(targetHotspotId)nextPatch.selectedHotspotId=targetHotspotId;
  if(previous.briefMode==='document'&&targetChunkId)nextPatch.activeBriefChunkId=targetChunkId;
  patchState(nextPatch);
  selectedEdgeId=null;
  focusPathRootId=null;
  selectedNodeIds.clear();
  selectedNodeIds.add(target.id);
  traceIssueNodeIds.clear();
  aggregateArrangeSession=null;
  aggregateArrangeBlend=0;
  focusArrangeMode=false;
  resetAggregateFilters({render:false});
  toggleBriefEditor(false,workspaceBriefState(getState()));
  renderWorkspace();
  setTimeout(()=>{
    canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);
    updateZoomLabel();
    queueViewportSave();
  },40);
  toast(`Switched to ${nodeScopeLabel(getState(),target)}.`);
}
const CANONICAL_ROLE_ORDER=['input','interpretation','grounding','consequence','evaluation','goal','note'];
function shortNodeSnippet(text,max=38){
  const clean=String(text||'').replace(/\s+/g,' ').trim();
  return clean.length>max?`${clean.slice(0,max-1).trimEnd()}…`:clean;
}
function nodeFrameworkRoleInfo(state,node){
  if(!node)return {id:'other',label:'Node',order:900};
  if(node.meta?.artifactKind)return {id:'__artifact__',label:'Visual / Reference',order:999};
  const frameworkId=state?.frameworkId||'tracework';
  if(frameworkId==='tracework'||frameworkId==='freeform'){
    const idx=CANONICAL_ROLE_ORDER.indexOf(node.type);
    const label=node.type==='note'?'Unclassified Note':(typeLabels[node.type]||node.type||'Node');
    return {id:node.type||'note',label,order:idx>=0?idx:900};
  }
  const categories=frameworkCategories(frameworkId);
  const role=frameworkRoleForNode(node,frameworkId);
  const idx=role?categories.findIndex(c=>c.id===role.id):-1;
  if(idx>=0)return {id:role.id,label:role.label,order:idx};
  if(node.type==='note')return {id:'note',label:'Unclassified Note',order:categories.length};
  return {id:node.type||'other',label:typeLabels[node.type]||node.type||'Node',order:categories.length+1};
}
function sortNodesByFrameworkRole(state,nodes){
  return nodes
    .map((node,index)=>({node,index,role:nodeFrameworkRoleInfo(state,node)}))
    .sort((a,b)=>a.role.order-b.role.order||a.index-b.index)
    .map(entry=>entry.node);
}
function groupedRoleOptionsHtml(state,nodes,{suffixFn=null}={}){
  const sorted=sortNodesByFrameworkRole(state,nodes);
  const groups=new Map();
  for(const n of sorted){
    const info=nodeFrameworkRoleInfo(state,n);
    if(!groups.has(info.id))groups.set(info.id,{label:info.label,items:[]});
    groups.get(info.id).items.push(n);
  }
  return [...groups.values()].map(group=>`<optgroup label="${escapeHtml(group.label)}">${group.items.map(n=>{
    const suffix=suffixFn?suffixFn(n):'';
    return `<option value="${escapeHtml(n.id)}">${escapeHtml((n.label||'').slice(0,100))}${suffix?escapeHtml(suffix):''}</option>`;
  }).join('')}</optgroup>`).join('');
}
function openSiteLinkModal(buildingNodeId){
  const state=getState();
  const buildingNode=(state.nodes||[]).find(n=>n.id===buildingNodeId);
  if(!buildingNode||isSiteNode(state,buildingNode))return;
  const siteNodes=(state.nodes||[]).filter(n=>isSiteNode(state,n));
  if(!siteNodes.length){toast('Add at least one node in Site Analysis first.');return;}
  const existingPairs=new Set((state.edges||[]).flatMap(e=>[`${e.source}->${e.target}`,`${e.target}->${e.source}`]));
  const optionHtml=groupedRoleOptionsHtml(state,siteNodes,{
    suffixFn:n=>(existingPairs.has(`${n.id}->${buildingNode.id}`)||existingPairs.has(`${buildingNode.id}->${n.id}`))?' (already linked)':''
  });
  const buildingScope=nodeScopeLabel(state,buildingNode);
  const buildingRoleLabel=nodeFrameworkRoleInfo(state,buildingNode).label;
  openModal(`<div class="link-guide-modal"><h2 id="modalTitle">Link to Site Analysis node</h2>
    <p>Connect a documented site condition or reasoning node directly to this building decision. Both nodes stay inside their own workspaces and keep their original sources.</p>
    <div class="link-endpoint"><span>TOP NODE (BUILDING) · <em class="link-scope-pill is-building">${escapeHtml(buildingScope)}</em></span><strong>${escapeHtml(buildingNode.label)}</strong><small>${escapeHtml(buildingRoleLabel)}</small></div>
    <div class="link-direction-symbol is-cross" id="siteLinkArrow">↑ Bottom (Site) informs Top (Building) ↑</div>
    <label class="field-label" for="siteLinkTarget">BOTTOM NODE (SITE ANALYSIS)</label>
    <select class="field-input" id="siteLinkTarget">${optionHtml}</select>
    <div class="link-endpoint link-target-preview" id="siteLinkTargetPreview"></div>
    <label class="field-label" for="siteLinkDirection">Connection direction</label>
    <select class="field-input" id="siteLinkDirection">
      <option value="in" selected>Bottom ↑ Top (Site informs Building)</option>
      <option value="out">Top ↓ Bottom (Building responds to Site)</option>
    </select>
    <label class="field-label" for="siteLinkRelationNote">Relationship note <span>optional</span></label>
    <input class="field-input field-input-note" id="siteLinkRelationNote" type="text" maxlength="140" placeholder="Optional: e.g. constrains west facade, informs circulation">
    <p class="guided-validation" id="siteLinkValidation" role="status"></p>
    <div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="primary-button compact" id="confirmSiteLink">Link to site node →</button></div></div>`,{onOpen:modal=>{
    const picker=modal.querySelector('#siteLinkTarget');
    const preview=modal.querySelector('#siteLinkTargetPreview');
    const arrowEl=modal.querySelector('#siteLinkArrow');
    const direction=modal.querySelector('#siteLinkDirection');
    const noteInput=modal.querySelector('#siteLinkRelationNote');
    const updatePreview=()=>{
      const liveState=getState();
      const siteNode=liveState.nodes.find(n=>n.id===picker.value);
      if(!siteNode)return;
      const bSnip=shortNodeSnippet(buildingNode.label,34);
      const sSnip=shortNodeSnippet(siteNode.label,34);
      const inOpt=direction.querySelector('option[value="in"]');
      const outOpt=direction.querySelector('option[value="out"]');
      if(inOpt)inOpt.textContent=`Bottom ↑ Top (Site informs Building) — “${sSnip}” → “${bSnip}”`;
      if(outOpt)outOpt.textContent=`Top ↓ Bottom (Building responds to Site) — “${bSnip}” → “${sSnip}”`;
      if(arrowEl){
        arrowEl.textContent=direction.value==='out'
          ?'↓ Top (Building) responds to Bottom (Site) ↓'
          :'↑ Bottom (Site) informs Top (Building) ↑';
      }
      const siteProv=resolveSiteNodeProvenance(liveState,siteNode);
      preview.innerHTML=`<span>BOTTOM NODE · <em class="link-scope-pill is-site">Site Analysis</em></span><strong>${escapeHtml(siteNode.label)}</strong><small>${escapeHtml(nodeFrameworkRoleInfo(liveState,siteNode).label)}</small>${siteProvenancePreviewHtml(siteProv)}`;
      const from=direction.value==='out'?buildingNode:siteNode;
      const to=direction.value==='out'?siteNode:buildingNode;
      const result=connectionCheck(from,to,liveState.edges,pilotEvidence,{frameworkId:liveState.frameworkId||'tracework'});
      const provenanceGap=provenanceConnectionCheck(from,to);
      const valEl=modal.querySelector('#siteLinkValidation');
      valEl.textContent=(result.ok?`${result.gap?'Gap in Reasoning: '+result.gap.reason+' '+result.gap.next+' | ':''}Cross-map link ready: ${result.reason} ${result.detail||''}`:`Cannot connect: ${result.reason} ${result.detail||''}`)+(provenanceGap.flagged?` | Provenance Gap: ${provenanceGap.reason} ${provenanceGap.next}`:'');
      valEl.classList.toggle('provenance-review',provenanceGap.flagged);
      modal.querySelector('#confirmSiteLink').disabled=!result.ok;
    };
    picker.onchange=updatePreview;
    direction.onchange=updatePreview;
    updatePreview();
    modal.querySelector('#confirmSiteLink').onclick=()=>{
      const siteNode=getState().nodes.find(n=>n.id===picker.value);
      if(!siteNode)return;
      const from=direction.value==='out'?buildingNode:siteNode;
      const to=direction.value==='out'?siteNode:buildingNode;
      const result=connectionCheck(from,to,getState().edges,pilotEvidence,{frameworkId:getState().frameworkId||'tracework'});
      if(!result.ok){modal.querySelector('#siteLinkValidation').textContent=result.reason;return;}
      const relationNote=(noteInput?.value||'').trim();
      closeModal();
      connectNodes(from,to,result,{relationNote});
    };
  }});
}
function assignNodeBuilding(nodeId,nextBuildingId){
  const state=getState();
  const node=(state.nodes||[]).find(n=>n.id===nodeId);
  if(!node||isSiteNode(state,node))return;
  const normalized=nextBuildingId||null;
  if((node.meta?.buildingId||null)===normalized)return;
  const targetBldg=normalized?projectBuildings(state).find(b=>b.id===normalized):null;
  checkpoint('assign node building');
  updateState(s=>{
    const n=s.nodes.find(x=>x.id===nodeId);if(!n)return;
    const nextMeta={...(n.meta||{})};
    if(normalized)nextMeta.buildingId=normalized;
    else delete nextMeta.buildingId;
    n.meta=nextMeta;
    n.updatedAt=new Date().toISOString();
    if(workspaceMapMode==='focus'){
      const activeId=activeBuildingIdForWorkspace(s);
      const stillVisible=activeId?normalized===activeId:!normalized;
      if(!stillVisible && s.activeNodeId===nodeId)s.activeNodeId=null;
    }
  });
  logEvent('Building assigned',`${targetBldg?targetBldg.name:'Unassigned'} · ${node.label||typeLabels[node.type]||node.type}`);
  renderWorkspace();
  const activeId=activeBuildingIdForWorkspace(getState());
  const movedOut=workspaceMapMode==='focus' && (activeId?normalized!==activeId:Boolean(normalized));
  const destLabel=targetBldg?`“${targetBldg.name}”`:'Unassigned';
  toast(movedOut?`Moved to ${destLabel}. Switch Building or open Field map to view it.`:`Assigned to ${destLabel}.`);
}
function selectedWorkspaceHotspots(state){
  const choice=effectiveProjectWorkspace(state);
  if(!choice)return [];
  return (state.hotspots||[]).filter(h=>h&&!h.archived&&hotspotWorkspaceScope(state,h)===choice);
}
// Existing reasoning actions (including grounding/consequence modules) can add
// nodes with no hotspot metadata. Tag only NEW nodes created while Site or an
// active Building is selected. Never relabel or migrate pre-existing nodes.
function updateState(mutator){
  const before=getState();
  const siteActive=effectiveProjectWorkspace(before)==='site';
  const buildingId=activeBuildingIdForWorkspace(before);
  const projectId=before.projectId;
  return updateBaseState(next=>{
    const existing=(siteActive||buildingId)?new Set((next.nodes||[]).map(n=>n.id)):null;
    mutator(next);
    if(existing && next.projectId===projectId){
      for(const n of next.nodes||[]){
        if(!existing.has(n.id)){
          if(siteActive)n.meta={...(n.meta||{}),projectWorkspace:'site'};
          else if(buildingId && n.meta?.projectWorkspace!=='site')n.meta={...(n.meta||{}),buildingId};
        }
      }
    }
  });
}
function createNode(options){
  const node=createRawNode(options);
  const state=getState();
  if(effectiveProjectWorkspace(state)==='site')node.meta={...(node.meta||{}),projectWorkspace:'site'};
  else{
    const buildingId=activeBuildingIdForWorkspace(state);
    if(buildingId && node.meta?.projectWorkspace!=='site')node.meta={...(node.meta||{}),buildingId};
  }
  return node;
}
// E4.2: D3.1's brief, chunk, automatic/manual hotspot and reasoning tools work
// in BOTH workspaces. Site owns independent brief fields. We never migrate,
// rewrite or replace any old Building Design document or hotspot.
function isSiteBriefMode(){return effectiveProjectWorkspace(getState())==='site';}
function siteBriefHotspots(state){return siteHotspots(state).filter(h=>h.siteBriefSource && !h.archived);}
function archivedSiteBriefHotspots(state){return siteHotspots(state).filter(h=>h.siteBriefSource && h.archived);}
function hotspotWorkspaceScope(state,hotspot){
  if(!hotspot)return 'building';
  if(state?.briefMode==='document')return resolveDocumentHotspotWorkspace(state,hotspot);
  return hotspot.projectWorkspace==='site'?'site':'building';
}
function workspaceBriefState(state){
  const scope=effectiveProjectWorkspace(state);
  // E4.7: ALL Quick Brief projects now display a SINGLE shared source.
  // E4.9: ALL Long Brief projects also share one filing system across both workspaces.
  // View-only anchoring leaves original D3.1 records, prior Site-brief text,
  // hotspots, node IDs and relationships untouched in browser storage.
  let view;
  if(state.briefMode==='quick')view=quickWorkspaceView(state,scope);
  else if(state.briefMode==='document')view=longWorkspaceView(state,scope);
  else if(scope==='')view={...state,hotspots:[],selectedHotspotId:null};
  else if(scope!=='site')view={...state,hotspots:(state.hotspots||[]).filter(h=>h.projectWorkspace!=='site')};
  else view={...state,brief:state.siteBrief||'',briefMode:'document',
    briefChunks:state.siteBriefChunks||[],
    activeBriefChunkId:state.siteActiveBriefChunkId||null,
    sourceFileName:state.siteSourceFileName||'',hotspots:siteBriefHotspots(state),
    selectedHotspotId:siteBriefHotspots(state).some(h=>h.id===state.selectedHotspotId)?state.selectedHotspotId:null};
  return isAllWorkspacesView()?{...view,selectedHotspotId:null}:view;
}
function makeSiteBriefHotspots(detected,previous=[],sourceFileName=''){
  const available=[...previous];
  return detected.map(h=>{
    const matchIndex=available.findIndex(old=>old.text===h.text&&old.start===h.start&&old.end===h.end&&!old.archived);
    const prior=matchIndex>=0?available.splice(matchIndex,1)[0]:null;
    return {...h,id:prior?.id||`site-brief-hotspot-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
      projectWorkspace:'site',siteBriefSource:true,source:prior?.source||'site brief',
      sourceFileName:sourceFileName||'',sourceSnapshot:prior?.sourceSnapshot||'',
      selectedByDesigner:prior?.selectedByDesigner||false};
  });
}
async function saveSiteBrief(text,{mode=null,fileName=null}={}){
  const current=getState();
  const brief=normaliseBrief(text||'');
  if(!brief){toast('Paste or upload a site brief first.');return false;}
  // Never allow a workspace to switch the brief type selected for the project.
  const nextMode=current.briefMode==='document'?'document':'quick';
  const chunks=nextMode==='document'?chunkBrief(brief):[];
  const detected=attachChunksToHotspots(await detectHotspots(brief),chunks);
  if(getState().projectId!==current.projectId || !isSiteBriefMode())return false;
  const old=siteBriefHotspots(current);
  const fresh=makeSiteBriefHotspots(detected,old,fileName||current.siteSourceFileName||'');
  const kept=new Set(fresh.map(h=>h.id));
  checkpoint('edit site brief');
  updateState(s=>{
    const archived=siteHotspots(s).filter(h=>h.siteBriefSource && !kept.has(h.id)).map(h=>({...h,archived:true}));
    s.siteBrief=brief;s.siteBriefMode=nextMode;s.siteBriefChunks=chunks;
    s.siteActiveBriefChunkId=chunks[0]?.id||null;s.siteSourceFileName=fileName??(s.siteSourceFileName||'');
    s.hotspots=[...(s.hotspots||[]).filter(h=>!h.siteBriefSource),...archivedSiteBriefHotspots(s),...archived,...fresh];
    s.selectedHotspotId=null;s.activeNodeId=null;
  });
  selectedNodeIds.clear();selectedEdgeId=null;focusPathRootId=null;
  toggleBriefEditor(false,workspaceBriefState(getState()));
  renderWorkspace();
  toast(`${nextMode==='document'?'Long site brief':'Site brief'} saved · ${fresh.length} hotspots detected.`);
  return true;
}
async function uploadSiteBrief(){
  const file=els.siteBriefFileInput?.files?.[0];if(!file)return;
  // As in original D3.1, document upload is an option for Long Brief projects.
  if(!isSiteBriefMode()||getState().briefMode!=='document'){
    if(els.siteBriefFileInput)els.siteBriefFileInput.value='';
    toast('Document upload is available in Long Brief projects.');return;
  }
  const projectId=getState().projectId;
  const old=String(getState().siteBrief||'').trim();
  if(old&&!window.confirm('Replace the current site brief with this file? Existing authored reasoning stays saved as history.')){
    els.siteBriefFileInput.value='';return;
  }
  if(els.siteBriefFileStatus)els.siteBriefFileStatus.textContent=`Reading ${file.name}…`;
  try{
    const text=normaliseBrief(await readBriefFile(file));
    if(!text)throw new Error('No readable text found');
    if(getState().projectId!==projectId||!isSiteBriefMode())return;
    const saved=await saveSiteBrief(text,{mode:'document',fileName:file.name});
    if(saved&&els.siteBriefFileStatus)els.siteBriefFileStatus.textContent=`${file.name} · imported locally`;
  }catch(err){
    if(els.siteBriefFileStatus)els.siteBriefFileStatus.textContent=`Could not read ${file.name}. Paste its text using ✎ instead.`;
    toast('Could not read that file. Existing data was kept.');
  }finally{els.siteBriefFileInput.value='';}
}
function renderWorkspaceBriefTools(state){
  const site=effectiveProjectWorkspace(state)==='site' && !isAllWorkspacesView();
  const longBrief=state.briefMode==='document';
  // Restore D3.1's single project-level mode: show document upload only in
  // Long Brief projects when the shared brief is still empty. When a shared
  // brief exists, keep the full filing system visible in every workspace.
  els.siteBriefTools?.classList.toggle('hidden',!site||!longBrief||Boolean(state.brief));
  els.siteBriefHint?.classList.toggle('hidden',!site||!longBrief||Boolean(state.brief));
}

function renderSiteSource(state){
  if(!els.siteSourcePanel)return;
  const site=effectiveProjectWorkspace(state)==='site' && !isAllWorkspacesView();
  els.workspace?.classList.toggle('tw-site-view',site);
  els.siteSourcePanel.classList.toggle('hidden',!site);
  if(els.sourcePanelTitle)els.sourcePanelTitle.textContent='Your brief';
  if(!site)return;
  const info=state.siteInformation||{};
  const sources=Object.entries(SITE_FIELD_LABELS).filter(([key])=>String(info[key]||'').trim());
  els.siteSourceEntries.innerHTML=sources.length?sources.map(([key,title])=>
    `<div class="tw-site-source-entry"><span class="tw-site-source-label">${title}</span>`+
    `<p>${escapeHtml(info[key])}</p><button type="button" class="secondary-button compact" data-trace-site-field="${key}">Select wording to trace</button></div>`).join(''):
    '<p class="tw-site-source-empty">Open <strong>Site information</strong> above and enter an observation, constraint or source reference to begin.</p>';
  els.siteSourceEntries.querySelectorAll('[data-trace-site-field]').forEach(btn=>btn.onclick=()=>openSitePhraseSelection(btn.dataset.traceSiteField));
  const recorded=siteHotspots(state).filter(h=>Boolean(h.siteField) && !h.siteBriefSource);
  els.siteHotspotList.innerHTML=recorded.length?recorded.map(h=>
    `<button class="tw-site-hotspot ${h.id===state.selectedHotspotId?'active':''}" type="button" data-site-hotspot="${escapeHtml(h.id)}" title="${escapeHtml(SITE_FIELD_LABELS[h.siteField]||'Site information')}">${escapeHtml(h.text)}</button>`).join(''):
    '<span class="tw-site-source-empty">No site hotspots yet. Select wording above to start a trace.</span>';
  els.siteHotspotList.querySelectorAll('[data-site-hotspot]').forEach(btn=>btn.onclick=()=>selectHotspot(btn.dataset.siteHotspot));
}
function openSitePhraseSelection(key){
  const info=getState().siteInformation||{};
  const source=String(info[key]||'').trim();
  if(!SITE_FIELD_LABELS[key]||!source){toast('Enter site information first.');return;}
  openModal(`<h2 id="modalTitle">Select site wording</h2><p>${escapeHtml(SITE_FIELD_LABELS[key])}. Choose the entire entry, or drag across a precise phrase to trace.</p>
    <div class="selection-brief" id="sitePhraseSource">${escapeHtml(source)}</div>
    <div class="selection-readout"><span>Selected</span><strong id="sitePhrasePreview">Entire entry</strong></div>
    <div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="secondary-button" id="sitePhraseWhole">Use full entry</button><button class="primary-button compact" id="sitePhrasePicked" disabled>Trace selected words</button></div>`,{
    onOpen:m=>{
      const box=m.querySelector('#sitePhraseSource'),preview=m.querySelector('#sitePhrasePreview'),pickBtn=m.querySelector('#sitePhrasePicked');
      let picked=null;
      const read=()=>{
        const sel=window.getSelection();
        if(!sel||sel.isCollapsed||!sel.rangeCount||!box.contains(sel.getRangeAt(0).commonAncestorContainer)){
          picked=null;pickBtn.disabled=true;preview.textContent='Entire entry';return;
        }
        const r=sel.getRangeAt(0);
        const start=textOffsetWithin(box,r.startContainer,r.startOffset),end=textOffsetWithin(box,r.endContainer,r.endOffset);
        const result=normaliseHotspotSelection(source,Math.min(start,end),Math.max(start,end));
        picked=result.text?result:null;
        pickBtn.disabled=!picked;
        preview.textContent=picked?`“${picked.text}”`:'Entire entry';
      };
      box.addEventListener('mouseup',()=>setTimeout(read,0));
      m.addEventListener('mouseup',()=>setTimeout(read,0));
      box.addEventListener('keyup',()=>setTimeout(read,0));
      m.querySelector('#sitePhraseWhole').onclick=()=>addSitePhrase(key,source,{text:source,start:0,end:source.length});
      pickBtn.onclick=()=>{if(picked)addSitePhrase(key,source,picked);};
    }
  });
}
function addSitePhrase(key,original,selected){
  const state=getState();
  const exact=String(selected.text||'').trim();
  if(effectiveProjectWorkspace(state)!=='site'||!exact)return;
  const found=siteHotspots(state).find(h=>h.siteField===key&&h.text===exact&&h.sourceSnapshot===original);
  if(found){closeModal();selectHotspot(found.id);toast('Opening the existing site hotspot.');return;}
  const hotspot={id:`site-hotspot-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,
    text:exact,start:selected.start,end:selected.end,siteField:key,sourceSnapshot:original,
    sourceReference:String(state.siteInformation?.sourceReferences||''),
    projectWorkspace:'site',kind:/\s/.test(exact)?'phrase':'word',concept:'custom',source:'designer',
    reason:`Selected from ${SITE_FIELD_LABELS[key]}`};
  checkpoint('add site hotspot');
  updateState(s=>{s.hotspots=[...(s.hotspots||[]),hotspot];});
  closeModal();selectHotspot(hotspot.id);
}

function renderProjectWorkspaceSelection(){
  if(!els.projectWorkspaceSelect)return;
  const state=getState();
  const selected=effectiveProjectWorkspace(state);
  const locked=Boolean(state.projectWorkspaceLocked)&&!!selected;
  const showingAllWorkspaces=isAllWorkspacesView();
  const allOpt=els.projectWorkspaceSelect.querySelector('option[value="all"]');
  if(allOpt)allOpt.disabled=!(state.nodes||[]).length;
  els.projectWorkspaceSelect.value=showingAllWorkspaces?'all':(selected||'building');
  els.projectWorkspaceSelect.disabled=locked;
  els.projectWorkspaceSelect.setAttribute('aria-disabled',String(locked));
  const button=els.projectWorkspaceLockButton;
  if(button){
    button.disabled=!selected;
    button.classList.toggle('locked',locked);
    button.setAttribute('aria-pressed',String(locked));
    button.setAttribute('aria-label',locked?'Unlock workspace':'Lock workspace');
    button.title=locked?'Unlock workspace selection':'Lock workspace selection';
  }
  const note=document.getElementById('projectWorkspaceNote');
  // E3.2: no development-stage notes in the public workspace. Keep selection
  // guidance only when the user has not selected a workspace yet.
  if(note)note.textContent=!selected?'Select a workspace to continue.':'';
  // E2: Site name and location belong to the project, not to its existing D3.1 brief.
  // Merely displaying older projects never creates or changes their site details.
  const showSiteDetails=selected==='site' && !showingAllWorkspaces;
  els.siteProjectDetails?.classList.toggle('hidden',!showSiteDetails);
  if(els.siteProjectName && document.activeElement!==els.siteProjectName){
    els.siteProjectName.value=state.siteName||'';
  }
  if(els.siteProjectLocation && document.activeElement!==els.siteProjectLocation){
    els.siteProjectLocation.value=state.siteLocation||'';
  }
  // E3: These notes remain independent from the inherited D3.1 brief/hotspots.
  // Reading an existing project never mutates its saved record.
  els.siteInformationDetails?.classList.toggle('hidden',!showSiteDetails);
  for(const [element,key] of [
    [els.siteObservations,'observations'],
    [els.sitePlanningConstraints,'planningConstraints'],
    [els.siteSourceReferences,'sourceReferences']
  ]){
    if(element && document.activeElement!==element){
      element.value=String(state.siteInformation?.[key]||'');
    }
  }
  // A blank selection dims and deactivates only project editing, not the
  // selector, navigation or saved traces. Nothing is deleted or overwritten.
  els.workspace?.classList.toggle('tw-workspace-unselected',!selected);
  els.workspace?.classList.toggle('tw-all-workspaces-view',showingAllWorkspaces);
  const editBriefBtn=$('#editBriefButton');
  if(editBriefBtn){
    editBriefBtn.classList.toggle('hidden',showingAllWorkspaces);
    editBriefBtn.disabled=showingAllWorkspaces;
  }
  if(showingAllWorkspaces && !document.getElementById('briefEditorWrap')?.classList.contains('hidden')){
    toggleBriefEditor(false,workspaceBriefState(state));
  }
  const addPhraseBtn=$('#addPhraseButton');
  if(addPhraseBtn){
    addPhraseBtn.disabled=showingAllWorkspaces;
    addPhraseBtn.title=showingAllWorkspaces?'Switch Workspace to Site Analysis or Building Design to add a hotspot':'Select text from the brief to add a hotspot';
  }
  renderProjectBuildingSelection(state);
}

// E5: Building Selection — create, name, rename/remove and select individual
// buildings within the project. Never mutates existing hotspots, nodes or legacy records.
function projectBuildings(state){
  return Array.isArray(state?.buildings)?state.buildings:[];
}
function activeBuilding(state){
  return projectBuildings(state).find(b=>b.id===state?.activeBuildingId)||null;
}
function applyBuildingSwitch(nextBuildingId,extraPatch={},{switchToFocus=false}={}){
  const previous=getState();
  rememberActiveMapView();
  if(nextBuildingId)lastActiveBuildingId=nextBuildingId;
  if(switchToFocus && nextBuildingId){
    workspaceMapMode='focus';
  }
  const fromKey=workspaceSelectionKey(previous);
  const remembered={...(previous.workspaceSelectedHotspots||{})};
  if(fromKey)remembered[fromKey]=previous.selectedHotspotId||null;
  const previewState={...previous,...extraPatch,activeBuildingId:nextBuildingId||null};
  const targetPick=preferredHotspotForScope(previewState,'building',nextBuildingId||null);
  const nextPatch={
    ...extraPatch,
    activeBuildingId:nextBuildingId||null,
    workspaceSelectedHotspots:remembered,
    selectedHotspotId:targetPick.hotspotId||null,
    activeNodeId:null
  };
  if(previewState.briefMode==='document' && targetPick.chunkId)nextPatch.activeBriefChunkId=targetPick.chunkId;
  patchState(nextPatch);
  selectedNodeIds.clear();selectedEdgeId=null;focusPathRootId=null;traceIssueNodeIds.clear();
  aggregateArrangeSession=null;aggregateArrangeBlend=0;focusArrangeMode=false;
  resetAggregateFilters({render:false});
  if(workspaceMapMode==='workspace' && !(getState().nodes||[]).some(n=>isNodeInActiveWorkspaceField(getState(),n))){
    workspaceMapMode='focus';
  }else if(workspaceMapMode==='aggregate' && !(getState().nodes||[]).length){
    workspaceMapMode='focus';
  }
  if(workspaceMapMode==='focus'){
    const destSaved=savedMapViewFor(getState(),'focus');
    focusArrangeMode=Boolean(destSaved?.arranged);
    if(!applySavedMapView(destSaved)){
      canvasZoom=1;
      updateZoomLabel();
      if(els.graphViewport)els.graphViewport.dataset.needsInitialPosition='1';
    }
  }
}
function renderProjectBuildingSelection(state){
  const inBuilding=effectiveProjectWorkspace(state)==='building' && !(workspaceMapMode==='aggregate' && aggregateScopeFilter==='all');
  els.buildingSelectorGroup?.classList.toggle('hidden',!inBuilding);
  if(!inBuilding||!els.projectBuildingSelect)return;
  const buildings=projectBuildings(state);
  const current=activeBuilding(state);
  const placeholder=`<option value="">${buildings.length?'Select building':'No buildings yet'}</option>`;
  els.projectBuildingSelect.innerHTML=placeholder+buildings.map(b=>
    `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)}</option>`).join('');
  els.projectBuildingSelect.value=current?current.id:'';
  if(els.renameBuildingButton)els.renameBuildingButton.disabled=!current;
}
function openAddBuildingModal(){
  if(effectiveProjectWorkspace(getState())!=='building')return;
  openModal(`<h2 id="modalTitle">Add building</h2><p>Create and name an individual building within this site project.</p>
    <label for="newBuildingNameInput" style="display:block;font-size:12px;font-weight:600;margin:10px 0 4px">Building name</label>
    <input id="newBuildingNameInput" type="text" maxlength="80" placeholder="e.g. Building A, Acute Care Tower" autocomplete="off" style="width:100%">
    <p id="buildingModalError" class="tw-site-source-empty hidden" style="color:#b42318;margin:6px 0 0"></p>
    <div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Cancel</button><button type="button" class="primary-button compact" id="confirmAddBuildingButton">Add building</button></div>`,{
    onOpen:m=>{
      const input=m.querySelector('#newBuildingNameInput');
      const err=m.querySelector('#buildingModalError');
      const submit=()=>{
        const name=input.value.trim();
        if(!name){err.textContent='Enter a building name.';err.classList.remove('hidden');input.focus();return;}
        const existing=projectBuildings(getState());
        if(existing.some(b=>b.name.toLocaleLowerCase()===name.toLocaleLowerCase())){
          err.textContent='A building with that name already exists in this project.';err.classList.remove('hidden');input.focus();return;
        }
        const created={id:`bldg-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,name,createdAt:new Date().toISOString()};
        applyBuildingSwitch(created.id,{buildings:[...existing,created]},{switchToFocus:true});
        closeModal();
        renderWorkspace();
        toast(`Building “${name}” added and selected.`);
      };
      m.querySelector('#confirmAddBuildingButton').onclick=submit;
      input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit();}});
      input.focus();
    }
  });
}
function openEditBuildingModal(){
  const current=activeBuilding(getState());
  if(!current)return;
  openModal(`<h2 id="modalTitle">Edit building</h2><p>Rename or remove <strong>${escapeHtml(current.name)}</strong>. Existing hotspots and reasoning nodes are kept intact.</p>
    <label for="editBuildingNameInput" style="display:block;font-size:12px;font-weight:600;margin:10px 0 4px">Building name</label>
    <input id="editBuildingNameInput" type="text" maxlength="80" value="${escapeHtml(current.name)}" autocomplete="off" style="width:100%">
    <p id="buildingModalError" class="tw-site-source-empty hidden" style="color:#b42318;margin:6px 0 0"></p>
    <div class="modal-actions"><button type="button" class="secondary-button" id="removeBuildingButton" style="margin-right:auto">Remove building</button><button type="button" class="secondary-button" data-close-modal>Cancel</button><button type="button" class="primary-button compact" id="saveBuildingNameButton">Save name</button></div>`,{
    onOpen:m=>{
      const input=m.querySelector('#editBuildingNameInput');
      const err=m.querySelector('#buildingModalError');
      const save=()=>{
        const name=input.value.trim();
        if(!name){err.textContent='Enter a building name.';err.classList.remove('hidden');input.focus();return;}
        const existing=projectBuildings(getState());
        if(existing.some(b=>b.id!==current.id && b.name.toLocaleLowerCase()===name.toLocaleLowerCase())){
          err.textContent='Another building with that name already exists in this project.';err.classList.remove('hidden');input.focus();return;
        }
        patchState({buildings:existing.map(b=>b.id===current.id?{...b,name}:b)});
        closeModal();
        renderWorkspace();
        toast(`Building renamed to “${name}”.`);
      };
      m.querySelector('#saveBuildingNameButton').onclick=save;
      m.querySelector('#removeBuildingButton').onclick=()=>{
        if(!window.confirm(`Remove “${current.name}” from this project's building list? Existing hotspots and reasoning nodes will be preserved.`))return;
        const remaining=projectBuildings(getState()).filter(b=>b.id!==current.id);
        applyBuildingSwitch(null,{buildings:remaining});
        closeModal();
        renderWorkspace();
        toast('Building removed.');
      };
      input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();save();}});
      input.focus();
      input.select();
    }
  });
}

function renderWorkspace(){
  const state=getState();
  renderProjectWorkspaceSelection();
  // Both workspaces use the FULL D3.1 document/hotspot renderer, with their
  // respective stored brief/chunks and manual/automatic hotspots.
  renderBrief(workspaceBriefState(state),{onHotspot:selectHotspot,onEditHotspot:editHotspot,onDeleteHotspot:deleteHotspot,onChunk:selectBriefChunk,onAddChunk:addBriefChunk,onEditChunk:editBriefChunk},{showSuggestions:showHotspotSuggestions,hotspotFilter:hotspotViewMode,hotspotsDisabled:isAllWorkspacesView()});
  renderSiteSource(state);
  renderWorkspaceBriefTools(state);
  updateMapModeControls(state);
  updateFrameworkControls(state);
  if(isMultiHotspotMode()) updateAggregateControls({...state,
    nodes:nodesForCurrentOverviewMode(state),
    hotspots:workspaceMapMode==='aggregate'?(state.hotspots||[]):selectedWorkspaceHotspots(state)});

  const visibleTrace=workspaceTrace(state);
  const hasNodes=visibleTrace.nodes.length>0;
  const emptyTitle=els.canvasEmpty?.querySelector('h3');
  const emptyBody=els.canvasEmpty?.querySelector('p');
  if(emptyTitle && emptyBody){
    if(isMultiHotspotMode() && !hasNodes){
      if(aggregateHotspotFilter!=='all'){
        const selectedSpot=(state.hotspots||[]).find(h=>h.id===aggregateHotspotFilter);
        emptyTitle.textContent=`No nodes in this view for “${selectedSpot?.text||'this hotspot'}”.`;
        emptyBody.textContent='Switch to Focus map to start tracing this phrase, or choose All hotspots / Reset filters.';
      }else{
        emptyTitle.textContent='No nodes match the current filters.';
        emptyBody.textContent='Choose All hotspots, adjust the filter dropdowns, or click Reset filters.';
      }
    }else{
      emptyTitle.textContent='Choose a phrase to begin.';
      emptyBody.textContent='TRACEWORK will help you make the reasoning between language and spatial consequence visible.';
    }
  }
  els.canvasEmpty.classList.toggle('hidden',hasNodes);
  els.graphViewport.classList.toggle('hidden',!hasNodes);

  const scopedBranches=currentBranches(state);
  if(isMultiHotspotMode()){
    const mapCount=new Set(visibleTrace.nodes.map(n=>n.meta?.hotspotId).filter(Boolean)).size;
    if(workspaceMapMode==='aggregate'){
      const crossEdgeCount=visibleTrace.edges.filter(e=>Boolean(crossMapEdgeInfo(state,e))).length;
      $('#branchCount').textContent=`${visibleTrace.nodes.length} nodes · ${mapCount} ${mapCount===1?'map':'maps'}${crossEdgeCount?` · ⇄ ${crossEdgeCount} cross-map`:''}`;
      const buildings=projectBuildings(state);
      const selectedBuilding=aggregateScopeFilter.startsWith('building:')
        ? buildings.find(b=>b.id===aggregateScopeFilter.slice('building:'.length))
        : null;
      const combinedBuilding=aggregateScopeFilter.startsWith('combined:')
        ? buildings.find(b=>b.id===aggregateScopeFilter.slice('combined:'.length))
        : null;
      let aggregateTitle='Project — Combined map';
      if(aggregateScopeFilter==='site')aggregateTitle='Site Analysis — Site Only';
      else if(selectedBuilding)aggregateTitle=`${selectedBuilding.name} — Selected Building`;
      else if(aggregateScopeFilter==='all-buildings'||aggregateScopeFilter==='unassigned')aggregateTitle='Buildings — Selected Building';
      else if(combinedBuilding)aggregateTitle=`Site + ${combinedBuilding.name} — Combined map`;
      $('#canvasTitle').textContent=aggregateTitle;
    }else{
      $('#branchCount').textContent=`${visibleTrace.nodes.length} nodes · ${mapCount} ${mapCount===1?'map':'maps'}`;
      $('#canvasTitle').textContent=effectiveProjectWorkspace(state)==='site'
        ?'Site Analysis — Field map'
        :'Building Design — Field map';
    }
  }else{
    $('#branchCount').textContent=`${scopedBranches.length || 1} ${(scopedBranches.length || 1)===1?'path':'paths'}`;
    $('#canvasTitle').textContent=state.selectedHotspotId ? `Tracing “${state.hotspots.find(h=>h.id===state.selectedHotspotId)?.text || 'language'}”` : (effectiveProjectWorkspace(state)==='site'?'Site reasoning map':(activeBuilding(state)?`${activeBuilding(state).name} — Building trace`:'Your trace'));
  }

  updateTraceCheck();
  if(hasNodes)renderGraphState();
  const activeCandidate=state.nodes.find(n=>n.id===state.activeNodeId);
  const active=activeCandidate && visibleTrace.nodes.some(n=>n.id===activeCandidate.id)?activeCandidate:null;
  $('#branchButton').disabled=isMultiHotspotMode() || !active || active.type==='goal' || active.type==='note' || active.status==='rejected';
  $('#compareButton').disabled=isMultiHotspotMode() || scopedBranches.length<2;
  if(els.focusPathButton){
    const base=workspaceTrace(state);
    const focusAvailable=Boolean(active && base.nodes.some(n=>n.id===active.id));
    els.focusPathButton.disabled=!focusPathRootId && !focusAvailable;
    els.focusPathButton.textContent=focusPathRootId?'◎ Show all':'◎ Focus path';
    els.focusPathButton.classList.toggle('active',Boolean(focusPathRootId));
    els.focusPathButton.title=focusPathRootId?'Restore the full visible reasoning field':'Isolate the ancestors and descendants of the selected node';
  }
  const thoughtDockAvailable=isMultiHotspotMode() || Boolean(state.selectedHotspotId);
  els.thoughtDock.classList.toggle('hidden',!thoughtDockAvailable);
  if(thoughtDockAvailable) updateThoughtSuggestion();
  const wireLegend=document.getElementById('wireLegend');
  if(wireLegend){wireLegend.hidden=!selectedEdgeId;if(!selectedEdgeId)wireLegend.open=false;}
  if(selectedEdgeId) renderConnectionInspector(selectedEdgeId);
  else if(active?.meta?.artifactKind==='image-reference')renderReferenceInspector(active);
  else if(active) renderNodeInspector(active,state,nodeHandlers());
  else if(workspaceMapMode==='focus' && state.selectedHotspotId){ const h=state.hotspots.find(x=>x.id===state.selectedHotspotId); if(h)renderHotspotInspector(h,state,hotspotHandlers()); }
  else renderEmptyInspector();
}

function renderGraphState(){
  const state=getState();
  const baseScoped=workspaceTrace(state);
  if(focusPathRootId && !baseScoped.nodes.some(n=>n.id===focusPathRootId)) focusPathRootId=null;
  const pathScoped=focusPathRootId?focusTraceAround(baseScoped,focusPathRootId):baseScoped;
  const scoped=workspaceMapMode==='focus'&&focusPathRootId?focusArrangedTrace(state,pathScoped):pathScoped;
  els.graphSurface?.classList.toggle('aggregate-map',isMultiHotspotMode());
  const sizeScope=isMultiHotspotMode()?(aggregateArrangeBlend===100?'aggregate-arranged:'+state.frameworkId:'aggregate-original'):
    (focusArrangeMode?'focus-arranged:'+focusArrangementKey(state):'focus-original');
  const sizedNodes=scoped.nodes.map(n=>{
    const dims=n.meta?.nodeSizes?.[sizeScope]||n.meta?.nodeSizes?.original||null;
    const renderScope=nodeRenderScope(state,n);
    const crossLinks=crossMapLinksForNode(state,n);
    const crossSummary=crossLinks.map(l=>{
      const parts=[`${l.otherScopeLabel}: ${l.other.label}`];
      if(l.preserved?.sourceText&&l.preserved.sourceText!==l.other.label)parts.push(`Source: "${l.preserved.sourceText.slice(0,60)}"`);
      if(l.relationNote)parts.push(`Relation: ${l.relationNote}`);
      return parts.join(' · ');
    }).join(' | ');
    const base=dims?{...n,_renderScope:renderScope,meta:{...n.meta,cardWidth:dims.width,cardHeight:dims.height}}:{...n,_renderScope:renderScope};
    return {...base,_crossMapCount:crossLinks.length,_crossMapSummary:crossSummary};
  });
  renderGraph({...state,nodes:sizedNodes,edges:scoped.edges},{surface:els.graphSurface,svg:els.graphEdges,nodes:els.graphNodes},{
    onNodeClick:(id,e)=>selectNode(id,e),
    onNodeDoubleClick:id=>{ const node=getState().nodes.find(n=>n.id===id); if(node?.meta?.artifactKind==='image-reference'&&node.meta?.drawingStageId)openDrawingStageModal({editId:node.meta.drawingStageId});else if(node?.meta?.artifactKind==='image-reference')openImageReferenceUploader({editNodeId:id});else if(node?.meta?.artifactKind)openSavedArtifact(node);else if(node)editNode(node); },
    onNodePreviewToggle:id=>{const node=getState().nodes.find(n=>n.id===id);if(node?.meta?.artifactKind)openSavedArtifact(node);else showSpatialReadForNode(id);},
    onNodeQuickLink:id=>openNodeQuickLink(id),
    onNodeCaseStudy:id=>showNodeCaseStudy(id),
    onNodeCrossMapClick:id=>{
      selectedEdgeId=null;
      selectedNodeIds.clear();
      selectedNodeIds.add(id);
      patchState({activeNodeId:id},{silent:true});
      ensureInspectorOpen();
      renderWorkspace();
      requestAnimationFrame(()=>{
        document.querySelector('#inspectorContent .cross-map-section')?.scrollIntoView({behavior:'smooth',block:'nearest'});
      });
    },
    onNodeBuildingChange:(id,bid)=>assignNodeBuilding(id,bid),
    onEdgeClick:(id,opts)=>selectEdge(id,opts),
    onEdgeQuickDisconnect:id=>disconnectEdge(id),
    onNodeContext:(id,e)=>openNodeContext(id,e.clientX,e.clientY),
    onNodeStatusClick:(id,e)=>openNodeStatusMenu(id,e.clientX,e.clientY),
    onNodeTypeClick:(id,e)=>openNodeTypeMenu(id,e.clientX,e.clientY),
    onConnect:(source,target,result)=>connectNodes(source,target,result),
    canConnect:(source,target,edges)=>({...connectionCheck(source,target,edges,pilotEvidence,{frameworkId:getState().frameworkId}),provenanceGap:provenanceConnectionCheck(source,target)}),
    onNodeDragStart:ids=>{
      // Capture the snapshot before any pointer movement mutates the rendered
      // positions. One drag gesture = one undo step, including groups/selections.
      checkpoint((ids||[]).length>1?'move selected reasoning nodes':'move reasoning node');
    },
    onNodeResize:(id,width,height)=>{
      const w=Math.max(195,Math.min(900,Math.round(width)));
      const h=Math.max(100,Math.min(800,Math.round(height)));
      checkpoint('resize reasoning or visual node');
      updateState(st=>{
        const n=st.nodes.find(x=>x.id===id);if(!n)return;
        n.meta={...(n.meta||{}),nodeSizes:{...(n.meta?.nodeSizes||{}),[sizeScope]:{width:w,height:h}}};
      });
      queueViewportSave();
    },
    onNodeMove:(id,x,y)=>{
      // Stage C: Source positions travel FORWARD into Arrange, never backwards.
      // Edits in Arrange are presentation-only and cannot change Original or Focus.
      const state=getState();
      const node=state.nodes.find(n=>n.id===id);
      if(!node)return;
      const isFocusArranged=workspaceMapMode==='focus' && focusArrangeMode;
      const isArranged=isMultiHotspotMode() && aggregateArrangeBlend===100;
      const current=isFocusArranged ? ((focusPathRootId?focusArrangedTrace(state,focusTraceAround(workspaceTrace(state),focusPathRootId)):workspaceTrace(state)).nodes.find(n=>n.id===id)||node)
        : isArranged
        ? aggregateArrangeSession?.target.get(id)||frameworkAggregateLayout(state,state.frameworkId||'tracework').get(id)
        : isMultiHotspotMode()
          ? aggregateOriginalPositions(state).get(id)
          : {x:Number(node.x)||0,y:Number(node.y)||0};
      if(!current)return;
      const dx=x-current.x,dy=y-current.y;
      if(!Number.isFinite(dx)||!Number.isFinite(dy)||(!dx&&!dy))return;
      if(isFocusArranged){
        const key=focusArrangementKey(state);
        const target={x:current.x+dx,y:current.y+dy};
        updateState(st=>{const n=st.nodes.find(item=>item.id===id);if(!n)return;
          n.meta={...(n.meta||{}),focusArrangedPositions:{...(n.meta?.focusArrangedPositions||{}),[key]:target}};
        });
        return;
      }
      if(isArranged){
        const frameworkId=state.frameworkId||'tracework';
        const storeKey=aggregateArrangeStoreKey(state,frameworkId);
        const target={x:current.x+dx,y:current.y+dy};
        // Persist independently of Original and Focus; survives refresh/framework switching.
        updateState(st=>{
          const n=st.nodes.find(item=>item.id===id);if(!n)return;
          n.meta={...(n.meta||{}),aggregateArrangedPositions:{...(n.meta?.aggregateArrangedPositions||{}),[storeKey]:target}};
        });
        if(aggregateArrangeSession)aggregateArrangeSession.target.set(id,target);
        return;
      }
      if(isMultiBandAggregate(state)){
        const frameworkId=state.frameworkId||'tracework';
        const arrangeKey=aggregateArrangeStoreKey(state,frameworkId);
        const scopeKey=aggregateScopeFilter;
        const target={x:current.x+dx,y:current.y+dy};
        updateState(st=>{
          const n=st.nodes.find(item=>item.id===id);if(!n)return;
          const meta=n.meta={...(n.meta||{})};
          meta.aggregateBandOriginalPositions={...(meta.aggregateBandOriginalPositions||{}),[scopeKey]:target};
          const existingArr=meta.aggregateArrangedPositions?.[arrangeKey];
          if(existingArr&&Number.isFinite(Number(existingArr.x))&&Number.isFinite(Number(existingArr.y))){
            meta.aggregateArrangedPositions={...meta.aggregateArrangedPositions,[arrangeKey]:{x:Number(existingArr.x)+dx,y:Number(existingArr.y)+dy}};
          }
        });
        if(aggregateArrangeSession){
          for(const map of [aggregateArrangeSession.before,aggregateArrangeSession.target]){
            const p=map.get(id);if(p)map.set(id,{x:p.x+dx,y:p.y+dy});
          }
        }
        return;
      }
      const original=aggregateOriginalPositions(state).get(id)||{x:Number(node.x)||0,y:Number(node.y)||0};
      updateState(st=>{
        const n=st.nodes.find(item=>item.id===id);if(!n)return;
        n.x=(Number(n.x)||0)+dx;n.y=(Number(n.y)||0)+dy;
        const meta=n.meta={...(n.meta||{})};
        meta.aggregateOriginalPosition={x:original.x+dx,y:original.y+dy};
        // Existing user-arranged layouts follow a source edit by the same displacement.
        // A subsequent Arrange operation may still use the active framework's layout.
        if(meta.aggregateArrangedPositions){
          const updated={...meta.aggregateArrangedPositions};
          Object.entries(updated).forEach(([framework,pos])=>{
            if(pos&&Number.isFinite(Number(pos.x))&&Number.isFinite(Number(pos.y)))
              updated[framework]={x:Number(pos.x)+dx,y:Number(pos.y)+dy};
          });
          meta.aggregateArrangedPositions=updated;
        }
      });
      if(aggregateArrangeSession){
        for(const map of [aggregateArrangeSession.before,aggregateArrangeSession.target]){
          const p=map.get(id);if(p)map.set(id,{x:p.x+dx,y:p.y+dy});
        }
      }
    },
    getScale:()=>canvasZoom,
    selectedEdgeId,
    selectedNodeIds:[...selectedNodeIds],
    issueNodeIds:[...traceIssueNodeIds],
    showNodeTypes,
    showWireSignals,
    pilotEvidence,
    frameworkId:state.frameworkId||'tracework',
    buildings:projectBuildings(state),
    showScopeZones:workspaceMapMode==='aggregate',
    scopeZoneMeta:workspaceMapMode==='aggregate'?buildScopeZoneMeta(state,scoped.nodes,scoped.edges):{}
  });
  applyZoom(els.graphViewport,els.graphStage,els.graphSurface,canvasZoom,{preserveCenter:false});
  if(viewportRestorePending){
    const v=viewportRestorePending;viewportRestorePending=null;
    requestAnimationFrame(()=>{els.graphViewport.scrollLeft=v.left;els.graphViewport.scrollTop=v.top;});
  }
  if(els.graphViewport.dataset.needsInitialPosition==='1'){
    delete els.graphViewport.dataset.needsInitialPosition;
    requestAnimationFrame(()=>{
      const ox=Number(els.graphSurface.dataset.originX||0),oy=Number(els.graphSurface.dataset.originY||0);
      els.graphViewport.scrollLeft=Math.max(0,(ox-90)*canvasZoom);
      els.graphViewport.scrollTop=Math.max(0,(oy-120)*canvasZoom);
    });
  }

  if(lastAddedNodeId){
    const id=lastAddedNodeId;
    lastAddedNodeId=null;
    requestAnimationFrame(()=>{
      const el=document.querySelector(`[data-id="${id}"]`);
      if(!el)return;
      el.classList.add('just-added');
      focusNode(els.graphViewport,el,canvasZoom);
      setTimeout(()=>el.classList.remove('just-added'),1800);
    });
  }
}

function selectBriefChunk(id){
  const state=getState();
  const chunks=state.briefChunks?.length?state.briefChunks:(state.briefMode==='document'&&state.brief?chunkBrief(state.brief):[]);
  if(!chunks.some(c=>c.id===id))return;
  patchState({...(state.briefChunks?.length?{}:{briefChunks:chunks}),activeBriefChunkId:id,selectedHotspotId:null,activeNodeId:null},{silent:true});
  selectedNodeIds.clear(); selectedEdgeId=null; traceIssueNodeIds.clear(); focusPathRootId=null;
  renderWorkspace();
}

async function addBriefChunk({title,text}={}){
  if(isAllWorkspacesView()){
    toast('Switch Workspace to Site Analysis or Building Design to edit the brief.');
    return;
  }
  const value=normaliseBrief(text||'');
  if(!value){ toast('Write or paste something into the new chunk first.'); return; }
  const state=getState();
  const activeScope=effectiveProjectWorkspace(state);
  const existingChunks=state.briefChunks?.length?state.briefChunks:(state.brief?chunkBrief(state.brief):[]);
  const chunkTitle=String(title||'').trim()||`Chunk ${existingChunks.length+1}`;
  const separator=state.brief?'\n\n':'';
  const start=(state.brief||'').length+separator.length;
  const id=`brief-chunk-manual-${Date.now()}`;
  const chunk={id,index:existingChunks.length,title:chunkTitle,start,end:start+value.length,text:value,manual:true};
  const nextBrief=`${state.brief||''}${separator}${value}`;
  const nextChunks=[...existingChunks,chunk];
  const detected=await detectHotspots(value);
  const hotspots=detected.map((h,i)=>{
    const offsetStart=start+(h.start||0);
    const offsetEnd=start+(h.end||0);
    const scope=activeScope==='site'||activeScope==='building'
      ? activeScope
      : resolveDocumentHotspotWorkspace({brief:nextBrief,briefChunks:nextChunks},{...h,start:offsetStart,end:offsetEnd,chunkId:id});
    return {...h,id:`${h.id||'hotspot'}-manual-${Date.now()}-${i}-${Math.random().toString(36).slice(2,5)}`,
      start:offsetStart,end:offsetEnd,chunkId:id,
      projectWorkspace:scope,siteBriefSource:scope==='site'};
  });
  checkpoint('add source chunk');
  updateState(s=>{
    s.brief=nextBrief;
    s.briefMode='document';
    s.briefChunks=nextChunks;
    s.activeBriefChunkId=id;
    s.hotspots=[...(s.hotspots||[]),...hotspots];
    s.selectedHotspotId=null;
    s.activeNodeId=null;
  });
  selectedNodeIds.clear(); selectedEdgeId=null; traceIssueNodeIds.clear();
  logEvent('Source chunk added',`${chunkTitle} · ${hotspots.length} hotspots`);
  renderWorkspace();
  toast(`Added “${chunkTitle}” as a new brief chunk.`);
}

async function editBriefChunk({id,title,text}={}){
  if(isAllWorkspacesView()){
    toast('Switch Workspace to Site Analysis or Building Design to edit the brief.');
    return;
  }
  const state=getState();
  const existingChunks=state.briefChunks?.length?state.briefChunks:(state.brief?chunkBrief(state.brief):[]);
  const target=existingChunks.find(c=>c.id===id); if(!target)return;
  const value=normaliseBrief(text||'');
  if(!value){ toast('A source chunk cannot be empty.'); return; }
  const revised=existingChunks.map(c=>c.id===id?{...c,title:String(title||c.title||'Section').trim(),text:value,manual:true}:{...c});
  const composed=composeBriefChunks(revised);
  const detected=attachChunksToHotspots(await detectHotspots(composed.brief),composed.chunks);
  if(getState().projectId!==state.projectId)return;
  const prior=(state.hotspots||[]).filter(h=>!h.siteField);
  const editedSpan=computeEditedBriefSpan(state.brief||'',composed.brief);
  const activeScope=effectiveProjectWorkspace(state)==='site'?'site':'building';
  const preserved=prior.map(h=>{
    if(h.archived)return h;
    const match=findNearestBriefOffset(composed.brief,h.text,h.start);
    if(match<0)return {...h,archived:true};
    const chunk=composed.chunks.find(c=>match>=c.start&&match<c.end)||composed.chunks[composed.chunks.length-1];
    return {...h,start:match,end:match+String(h.text||'').length,chunkId:chunk?.id||null,archived:false};
  });
  const additions=detected.filter(h=>
    editedSpan.end>editedSpan.start && h.start<editedSpan.end && h.end>editedSpan.start &&
    !preserved.some(old=>!old.archived&&old.start<h.end&&old.end>h.start))
    .map((h,i)=>({...h,id:`shared-doc-hotspot-${Date.now()}-${i}`,projectWorkspace:activeScope,siteBriefSource:activeScope==='site'}));
  checkpoint('edit source chunk');
  updateState(s=>{
    s.brief=composed.brief;
    s.briefChunks=composed.chunks;
    s.activeBriefChunkId=id;
    s.hotspots=[...(s.hotspots||[]).filter(h=>h.siteField),...preserved,...additions];
    s.selectedHotspotId=null;
  });
  selectedEdgeId=null; selectedNodeIds.clear(); traceIssueNodeIds.clear(); focusPathRootId=null;
  logEvent('Source chunk revised',composed.chunks.find(c=>c.id===id)?.title||'Brief section');
  renderWorkspace();
  toast('Chunk updated across both workspaces. Existing reasoning nodes remain as trace history.');
}

async function selectHotspot(id){
  if(isAllWorkspacesView()){
    toast('Switch Workspace to Site Analysis or Building Design to select a hotspot.');
    return;
  }
  if(workspaceMapMode!=='focus')rememberActiveMapView();
  workspaceMapMode='focus';
  focusPathRootId=null;
  let state=getState(), hotspot=state.hotspots.find(h=>h.id===id); if(!hotspot)return;
  const scope=hotspotWorkspaceScope(state,hotspot);
  if((scope==='site')!==(effectiveProjectWorkspace(state)==='site'))return;
  // E6.3: Clicking a hotspot from Building Design Field map (where dropdown was reset to
  // "Select building") resolves the right building instead of creating a stray unassigned duplicate.
  if(scope==='building' && !activeBuildingIdForWorkspace(state) && projectBuildings(state).length>0){
    const buildings=projectBuildings(state);
    const matchesHotspot=(bid)=>(state.nodes||[]).some(n=>!isSiteNode(state,n)&&n.meta?.buildingId===bid&&n.meta?.hotspotId===id);
    const picked=
      (lastActiveBuildingId&&buildings.some(b=>b.id===lastActiveBuildingId)&&matchesHotspot(lastActiveBuildingId)?lastActiveBuildingId:null)
      ||buildings.find(b=>matchesHotspot(b.id))?.id
      ||(lastActiveBuildingId&&buildings.some(b=>b.id===lastActiveBuildingId)?lastActiveBuildingId:null)
      ||(!hasUnassignedBuildingNodes(state)?buildings[0].id:null);
    if(picked){
      lastActiveBuildingId=picked;
      patchState({activeBuildingId:picked},{silent:true});
      state=getState();
    }
  }
  focusArrangeMode=Boolean(savedMapViewFor(getState(),'focus')?.arranged);
  const buildingId=scope==='site'?null:activeBuildingIdForWorkspace(state);
  let input=state.nodes.find(n=>n.type==='input'&&n.meta?.hotspotId===id&&isNodeInSelectedWorkspace(state,n));
  updateState(s=>{
    const item=s.hotspots.find(h=>h.id===id);
    if(item && item.projectWorkspace!==scope){
      item.projectWorkspace=scope;
      item.siteBriefSource=scope==='site';
    }
    const key=workspaceSelectionKey(s)||scope;
    s.selectedHotspotId=id;
    s.workspaceSelectedHotspots={...(s.workspaceSelectedHotspots||{}),[key]:id};
    if(hotspot.chunkId) s.activeBriefChunkId=hotspot.chunkId;
    if(!input){
      const branchId=scope==='site'?`trace-${id}`:(buildingId?`trace-${buildingId}-${id}`:`trace-${id}`);
      input=createNode({type:'input',label:hotspot.text,branchId,
        meta:scope==='site'
          ?{hotspotId:id,source:hotspot.siteBriefSource||state.briefMode==='document'?'site brief':'site information',projectWorkspace:'site',
             siteBriefSource:Boolean(hotspot.siteBriefSource||state.briefMode==='document'),siteField:hotspot.siteField||null,
             sourceSnapshot:hotspot.sourceSnapshot||'',sourceReference:hotspot.sourceReference||'',
             provenance:hotspot.siteBriefSource||state.briefMode==='document'?'brief':'designer',
             evidenceKind:hotspot.siteField==='observations'?'observation':hotspot.siteField==='interpretations'?'inference':'designer',
             generationActivity:'authored'}
          :{hotspotId:id,source:'brief',provenance:'brief',...(buildingId?{buildingId}:{}),...(state.briefMode==='quick'?{sourceSnapshot:sharedQuickSource(state)}:{})}});
      s.nodes.push(input); s.activeBranchId=input.branchId;
    }
    s.activeNodeId=input.id;
  });
  logEvent('Language selected',hotspot.text);
  renderWorkspace();
  const latest=getState().nodes.find(n=>n.type==='input'&&n.meta?.hotspotId===id&&isNodeInSelectedWorkspace(getState(),n));
  await renderHotspotInspector(hotspot,getState(),hotspotHandlers(latest?.id));
  setTimeout(()=>focusNode(els.graphViewport,document.querySelector(`[data-id="${latest?.id}"]`),canvasZoom),80);
}


// B2.1 · edit the actual source selection, without resetting its reasoning map.
// A hotspot remains an exact quotation from the brief; arbitrary renames would
// create a highlight that cannot be anchored to the source.
function editHotspot(id){
  const state=getState(),hotspot=state.hotspots.find(h=>h.id===id);
  if(!hotspot)return;
  const scope=hotspotWorkspaceScope(state,hotspot);
  if(hotspot.projectWorkspace==='site'&&!hotspot.siteBriefSource&&state.briefMode!=='document'){
    toast('To change this source, edit Site information and select wording again. Existing reasoning remains recorded.');
    return;
  }
  const briefState=(state.briefMode==='quick'||state.briefMode==='document')?workspaceBriefState(state):hotspot.siteBriefSource?workspaceBriefState({...state,projectWorkspace:'site'}):state;
  const chunk=briefState.briefChunks?.find(c=>c.id===hotspot.chunkId) ||
    briefState.briefChunks?.find(c=>Number(hotspot.start)>=Number(c.start)&&Number(hotspot.start)<Number(c.end)) || null;
  const source=chunk?.text||briefState.brief||'';
  const baseOffset=chunk ? (()=>{
    const hint=Number(chunk.start)||0;
    const match=briefState.brief.indexOf(chunk.text,Math.max(0,hint-16));
    return match>=0 ? match : hint;
  })() : 0;
  const original=String(hotspot.text||'');
  const idx=source.toLocaleLowerCase().indexOf(original.toLocaleLowerCase());
  const canReassign=state.briefMode==='quick'||state.briefMode==='document';
  openModal(`<h2 id="modalTitle">Edit hotspot</h2>
    <p>Edit the wording or <strong>drag to select words in the passage below</strong>. The revised hotspot must quote the source brief (not invent new wording). Your linked reasoning stays attached.</p>
    <label class="hotspot-edit-label" for="hotspotEditInput">Selected phrase</label>
    <input class="field-input" id="hotspotEditInput" value="${escapeHtml(original)}" autocomplete="off" spellcheck="false">
    <div class="hotspot-edit-feedback" id="hotspotEditFeedback" role="status">The phrase must appear in the current brief section.</div>
    <div class="hotspot-edit-source-caption">Or drag over the exact words below, then press Save:</div>
    <div class="selection-brief hotspot-edit-source" id="hotspotEditSource" tabindex="0" aria-label="Drag to select alternative words in the brief">${escapeHtml(source)}</div>
    <div class="modal-actions"><button type="button" class="secondary-button" id="cancelHotspotEdit" data-close-modal>Cancel</button>${canReassign?`<button type="button" class="secondary-button" id="reassignQuickHotspot">Move to ${scope==='site'?'Building Design':'Site Analysis'}</button>`:''}<button type="button" class="primary-button compact" id="saveHotspotEdit">Save selection</button></div>`,{
      onOpen:m=>{
        const move=m.querySelector('#reassignQuickHotspot');
        if(move)move.onclick=()=>{
          if(getState().nodes.some(n=>n.meta?.hotspotId===id)){
            toast('This hotspot already has reasoning. Its workspace cannot be changed without moving that reasoning.');return;
          }
          const destination=scope==='site'?'building':'site';
          checkpoint('assign shared brief hotspot to workspace');
          updateState(s=>{const item=s.hotspots.find(h=>h.id===id);if(item){
            item.projectWorkspace=destination;item.siteBriefSource=destination==='site';
            if(s.briefMode==='quick')item.sharedBriefSource=true;
            item.identificationReason='Assigned by designer';item.identificationAmbiguous=false;
          }s.selectedHotspotId=null;});
          closeModal();renderWorkspace();toast(`Hotspot moved to ${destination==='site'?'Site Analysis':'Building Design'}.`);
        };
        const input=m.querySelector('#hotspotEditInput'), feedback=m.querySelector('#hotspotEditFeedback');
        const passage=m.querySelector('#hotspotEditSource'), save=m.querySelector('#saveHotspotEdit');
        // Offset anchoring handles repeated words by preferring the previous position.
        // B2.2: match words across source line breaks / repeated spaces.
        const locate=()=>{
          const wanted=input.value.trim().replace(/\s+/g,' ');
          if(!wanted)return null;
          const escaped=wanted.split(' ').map(token=>token.replace(/[-/\\^$*+?.()|[\]{}]/g,'\\$&')).join('\\s+');
          let matcher;
          try{matcher=new RegExp(escaped,'giu');}catch{return null;}
          const hits=[],expected=Math.max(0,(Number(hotspot.start)||0)-baseOffset);
          for(const match of source.matchAll(matcher)){
            if(match.index==null || !match[0])continue;
            const snapped=normaliseHotspotSelection(source,match.index,match.index+match[0].length);
            if(snapped.text)hits.push(snapped);
          }
          return hits.sort((a,b)=>Math.abs(a.start-expected)-Math.abs(b.start-expected))[0]||null;
        };
        const check=()=>{
          const found=locate();
          const duplicate=found && getState().hotspots.some(h=>h.id!==id && !h.archived &&
            hotspotWorkspaceScope(getState(),h)===scope &&
            (Number(h.start)||0)===baseOffset+found.start && (Number(h.end)||0)===baseOffset+found.end);
          save.disabled=!found||Boolean(duplicate);
          feedback.textContent=duplicate?'Already selected elsewhere. Choose different words or edit that hotspot.':
            found?'Ready to save · '+found.text+' · linked reasoning stays attached.':
            'Cannot save yet: select words from the passage or type wording found in this section. Spaces and line breaks are accepted.';
          return found;
        };
        input.addEventListener('input',check);
        const readSelection=()=>{
          const sel=window.getSelection();
          if(!sel || sel.rangeCount===0 || sel.isCollapsed)return;
          const range=sel.getRangeAt(0);
          if(!passage.contains(range.commonAncestorContainer))return;
          const start=textOffsetWithin(passage,range.startContainer,range.startOffset);
          const end=textOffsetWithin(passage,range.endContainer,range.endOffset);
          const snapped=normaliseHotspotSelection(source,start,end);
          if(snapped.text){input.value=snapped.text;check();}
        };
        passage.addEventListener('mouseup',()=>setTimeout(readSelection,0));
        m.addEventListener('mouseup',()=>setTimeout(readSelection,0));
        passage.addEventListener('keyup',()=>setTimeout(readSelection,0));
        save.onclick=()=>{
          const found=check();if(!found)return;
          const editedText=found.text;
          if(editedText===hotspot.text && baseOffset+found.start===hotspot.start){closeModal();return;}
          checkpoint('edit hotspot selection');
          updateState(s=>{
            const target=s.hotspots.find(h=>h.id===id);
            if(!target)return;
            Object.assign(target,{text:editedText,start:baseOffset+found.start,end:baseOffset+found.end,
              chunkId:chunk?.id||target.chunkId||null,
              kind:/\s/.test(editedText)?'phrase':'word',edited:true,concept:'custom',source:'designer',
              reason:'Source selection revised by designer'});
            // Keep the same source node ID, wires, interpretations and branches.
            s.nodes.filter(n=>n.type==='input'&&n.meta?.hotspotId===id).forEach(n=>n.label=editedText);
          });
          logEvent('Hotspot selection revised',`${original} → ${editedText}`);
          closeModal();renderWorkspace();toast('Hotspot updated. Linked reasoning preserved; press Ctrl+Z or use Undo to restore the previous phrase.');
        };
        check();input.focus();input.select();
      }
    });
}

function deleteHotspot(id){
  const state=getState(),hotspot=state.hotspots.find(h=>h.id===id);
  if(!hotspot)return;
  const inputs=state.nodes.filter(n=>n.type==='input'&&n.meta?.hotspotId===id);
  const downstream=state.edges.filter(e=>inputs.some(n=>n.id===e.source||n.id===e.target)).length;
  if(!window.confirm(`Delete hotspot “${hotspot.text}”?${inputs.length?` Its ${inputs.length} source node(s) will also be removed.`:''}${downstream?' Connected reasoning nodes will remain, but their wires to this source will be disconnected.':''} You can undo this with Ctrl+Z.`))return;
  checkpoint('delete hotspot');
  const removed=new Set(inputs.map(n=>n.id));
  updateState(s=>{
    s.hotspots=s.hotspots.filter(h=>h.id!==id);
    s.nodes=s.nodes.filter(n=>!removed.has(n.id));
    s.edges=s.edges.filter(e=>!removed.has(e.source)&&!removed.has(e.target));
    if(s.selectedHotspotId===id)s.selectedHotspotId=null;
    if(removed.has(s.activeNodeId))s.activeNodeId=null;
  });
  selectedNodeIds.clear();selectedEdgeId=null;
  renderWorkspace();toast('Hotspot deleted. Ctrl+Z restores it.');
}

function hotspotHandlers(inputNodeId=null){
  const resolveInput=()=>inputNodeId || getState().activeNodeId || getState().nodes.find(n=>n.type==='input'&&n.meta?.hotspotId===getState().selectedHotspotId&&isNodeInSelectedWorkspace(getState(),n))?.id || null;
  return {
    onEditHotspot:id=>editHotspot(id),
    onInterpretation:(text,prompt)=>addHotspotInterpretation(text,prompt,resolveInput()),
    onFrameworkNext:(text,roleId,extra)=>addFrameworkGuidedStep(resolveInput(),text,roleId,extra),
    onRelatedPath:id=>inspectPathway(pathways.find(p=>p.id===id)),
    onCaseStudy:id=>inspectCaseStudy(id)
  };
}

function addHotspotInterpretation(text,prompt,inputNodeId){
  const value=String(text||'').trim();
  if(!value)return;
  checkpoint('add guided interpretation');
  let created=null;
  const fallback=visibleCanvasPlacement(getState().nodes.length+1);
  updateState(s=>{
    const input=s.nodes.find(n=>n.id===inputNodeId);
    const baseX=Number.isFinite(Number(input?.x))?Number(input.x):fallback.x;
    const baseY=Number.isFinite(Number(input?.y))?Number(input.y):fallback.y;
    created=createNode({type:'interpretation',label:value,branchId:input?.branchId||s.activeBranchId,x:baseX+270,y:baseY,meta:{guided:true,sourcePrompt:prompt?.question||'',provenance:'designer',hotspotId:input?.meta?.hotspotId||s.selectedHotspotId}});
    s.nodes.push(created);
    // Guided source responses are intentionally left unwired. The designer decides
    // whether the source language should connect to this reading.
    if(input?.id) s.edges=s.edges.filter(e=>!((e.source===input.id&&e.target===created.id)||(e.target===input.id&&e.source===created.id)));
    s.activeNodeId=created.id;
    s.activeBranchId=created.branchId;
  });
  lastAddedNodeId=created?.id||null;
  if(created?.id){selectedNodeIds.clear();selectedNodeIds.add(created.id);selectedEdgeId=null;}
  logEvent('Interpretation added',value);
  renderWorkspace();
  if(created)toast('Interpretation added beside the source. Connect it manually when that relationship is intentional.');
}

function addFrameworkGuidedStep(parentId,text,roleId,extra={}){
  const value=String(text||'').trim();
  if(!value||!parentId)return;
  const frameworkId=getState().frameworkId||'tracework';
  const framework=getFramework(frameworkId);
  if(framework.id==='tracework'||framework.id==='freeform')return;
  const role=getFrameworkCategory(frameworkId,roleId);
  if(!role)return;
  checkpoint(`add ${framework.shortLabel} guided step`);
  let created=null;
  let autoLinked=false;
  const fallback=visibleCanvasPlacement(getState().nodes.length+1);
  updateState(s=>{
    const parent=s.nodes.find(n=>n.id===parentId);
    if(!parent)return;
    const type=canonicalTypeForFrameworkRole(frameworkId,roleId,'interpretation');
    const baseX=Number.isFinite(Number(parent.x))?Number(parent.x):fallback.x;
    const baseY=Number.isFinite(Number(parent.y))?Number(parent.y):fallback.y;
    const direction=extra?.direction==='backward'?-1:1;
    created=createNode({type,label:value,branchId:parent.branchId||s.activeBranchId,x:baseX+(285*direction),y:baseY+18,meta:{guided:true,frameworkGuided:true,hotspotId:parent.meta?.hotspotId||s.selectedHotspotId,provenance:'designer',sourcePrompt:extra?.question||'',promptDirection:extra?.direction||'forward',frameworkRoles:{[frameworkId]:roleId}}});
    s.nodes.push(created);
    const sourceLike=parent.type==='input'||parent.meta?.source==='brief';
    if(!sourceLike){
      const sourceId=extra?.direction==='backward'?created.id:parent.id;
      const targetId=extra?.direction==='backward'?parent.id:created.id;
      s.edges.push(createEdge(sourceId,targetId));
      autoLinked=true;
    }else{
      // Source / hotspot responses must never be wired automatically. This is
      // deliberately defensive so legacy helpers cannot recreate the edge.
      s.edges=s.edges.filter(e=>!((e.source===parent.id&&e.target===created.id)||(e.target===parent.id&&e.source===created.id)));
    }
    s.activeNodeId=created.id;
    s.activeBranchId=created.branchId;
  });
  lastAddedNodeId=created?.id||null;
  if(created?.id){selectedNodeIds.clear();selectedNodeIds.add(created.id);selectedEdgeId=null;}
  logEvent(`${framework.shortLabel} guided step`,`${role.label} · ${value}`);
  renderWorkspace();
  if(created)toast(autoLinked?`${role.label} added through ${framework.shortLabel}.`:`${role.label} added beside the source. Connect it manually if that relationship is intended.`);
}

function selectNode(id,event){
  clearNewNodeHalo(); selectedEdgeId=null;
  if(event?.shiftKey){
    if(selectedNodeIds.has(id)) selectedNodeIds.delete(id); else selectedNodeIds.add(id);
    const active=selectedNodeIds.has(id)?id:([...[...selectedNodeIds]].pop()||null);
    patchState({activeNodeId:active},{silent:true});
  }else{
    selectedNodeIds.clear(); selectedNodeIds.add(id);
    patchState({activeNodeId:id},{silent:true});
  }
  renderWorkspace();
}
function selectEdge(id,{forceOpen=false}={}){
  // Selection is non-modal: let the designer inspect a relationship while
  // keeping the entire reasoning map visible and interactive.
  clearNewNodeHalo();
  if(selectedEdgeId===id && !forceOpen && panelVisibility.inspector){
    selectedEdgeId=null;
  }else{
    selectedEdgeId=id;
    selectedNodeIds.clear();
    ensureInspectorOpen();
  }
  renderWorkspace();
  if(selectedEdgeId===id){
    requestAnimationFrame(()=>{
      (document.querySelector('#inspectorContent .cross-map-provenance')||document.querySelector('#inspectorContent .inspector-head'))?.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  }
}

function renderConnectionInspector(id){
  const state=getState();
  const edge=state.edges.find(item=>item.id===id);
  const source=edge&&state.nodes.find(n=>n.id===edge.source);
  const target=edge&&state.nodes.find(n=>n.id===edge.target);
  if(!edge||!source||!target){selectedEdgeId=null;renderEmptyInspector();return;}
  // Cancel outstanding async node/precedent renders before replacing the inspector.
  renderEmptyInspector();
  const explanation=explainConnectionPair(source,target);
  const provenanceGap=provenanceConnectionCheck(source,target);
  const provenanceMarkup=provenanceGap.flagged
    ? `<details class="inspector-section provenance-gap-guidance" open><summary>⚠ Provenance Gap · Verify the source</summary><p>${escapeHtml(provenanceGap.reason)}</p><p><strong>What to check:</strong> ${escapeHtml(provenanceGap.next)}</p><small>This is an attribution warning, not a rejection of the reasoning connection. Review node provenance, evidence type and source citations using Edit.</small></details>`
    : `<details class="inspector-section provenance-gap-guidance"><summary>Provenance Check · No mismatch detected</summary><p>${escapeHtml(provenanceGap.reason)}</p><small>A valid source attribution does not prove the reasoning claim. Record evidence for consequential decisions when available.</small></details>`;
  const status=(edge.status==='rejected'||source.status==='rejected'||target.status==='rejected')?'Rejected':
    (edge.status==='provisional'||source.meta?.provisional||target.meta?.provisional)?'Provisional':'Active';
  const cross=crossMapEdgeInfo(state,edge);
  const srcScope=nodeScopeLabel(state,source);
  const tgtScope=nodeScopeLabel(state,target);
  const relationNoteBlock=edge.meta?.relationNote
    ? `<div class="cross-map-inspector-note"><strong>Relationship note:</strong> ${escapeHtml(edge.meta.relationNote)}</div>`
    : '';
  let preservedSection='';
  if(cross){
    const p=cross.preserved||{};
    const provRows=[];
    if(p.sourceText){
      provRows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Original source</span>${p.sourceOrigin?` <span class="cross-map-origin-badge">${escapeHtml(p.sourceOrigin)}</span>`:''} <span>“${escapeHtml(p.sourceText)}”</span></div>`);
    }
    if(p.sourceReference){
      provRows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Source ref</span> <span>${escapeHtml(p.sourceReference)}</span></div>`);
    }
    if(p.recordTitle){
      provRows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Record</span> <span>${escapeHtml(p.recordTitle)}</span></div>`);
    }
    if(p.attribution){
      provRows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Attribution</span> <span>${escapeHtml(p.attribution)}</span></div>`);
    }
    if(p.interpretationText){
      provRows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Site interpretation</span> <span>“${escapeHtml(p.interpretationText)}”</span></div>`);
    }
    if(!provRows.length){
      provRows.push(`<p class="cross-map-prov-empty">No brief/site source attached yet — node text and attribution stay preserved.</p>`);
    }
    const driftBlock=p.siteEditedSinceLink
      ? `<div class="cross-map-drift-note">Original site wording when linked: “${escapeHtml(p.siteNodeLabelAtLink)}”</div>`
      : '';
    const buildingScope=nodeScopeLabel(state,cross.buildingNode);
    preservedSection=`<section class="inspector-section cross-map-provenance-section" aria-label="Preserved Site Provenance">
      <h4>Preserved Site Provenance</h4>
      <div class="cross-map-provenance">${provRows.join('')}${driftBlock}</div>
      <div class="cross-map-note-editor">
        <label class="field-label" for="wireRelationNoteInput">Relationship note</label>
        <div class="cross-map-note-editor-row">
          <input class="field-input field-input-note" id="wireRelationNoteInput" type="text" maxlength="140" value="${escapeHtml(edge.meta?.relationNote||'')}" placeholder="Optional: e.g. constrains west facade">
          <button type="button" class="secondary-button compact" id="saveWireRelationNote">Save note</button>
        </div>
      </div>
      <div class="cross-map-link-actions">
        <button type="button" class="secondary-button compact" id="jumpWireSite">View in Site</button>
        <button type="button" class="secondary-button compact" id="jumpWireBuilding">View in ${escapeHtml(buildingScope)}</button>
      </div>
    </section>`;
  }
  const root=document.getElementById('inspectorContent');
  root.dataset.inspectorKey=`wire:${id}`;
  root.innerHTML=`<div class="inspector-head connection-inspector-head"><span class="inspector-type">${cross?'Cross-Map Connection':'Selected Connection'} · ${escapeHtml(status)}</span><h3>Reasoning Relationship</h3><p>Click another node or wire to continue tracing. No pop-up interrupts the map.</p></div>
    <div class="inspector-section connection-ends"><span class="field-label">FROM · ${escapeHtml(srcScope)} · ${escapeHtml(nodeFrameworkRoleInfo(state,source).label)}</span><p>${escapeHtml(source.label)}</p><span class="connection-arrow" aria-hidden="true">↓ develops or informs ↓</span><span class="field-label">TO · ${escapeHtml(tgtScope)} · ${escapeHtml(nodeFrameworkRoleInfo(state,target).label)}</span><p>${escapeHtml(target.label)}</p>${relationNoteBlock}</div>
    ${preservedSection}
    <details class="inspector-section connection-inspector-guidance"><summary>Explain This · Why might these thoughts connect?</summary><p>${escapeHtml(explanation.reason)}</p><p><strong>What could be tested next?</strong> ${escapeHtml(explanation.next)}</p><small>This is a context-sensitive question about the actual node text, not proof that the connection is correct or that any omitted reasoning occurred.</small></details>
    ${provenanceMarkup}
    <div class="inspector-section"><p class="trace-provenance-note">${escapeHtml(status)} relationship. ${showWireSignals?'Wire strength is a visual summary of prior category patterns, not evidence this particular link is correct.':'Wire styling is hidden; the map uses neutral solid connections.'}</p><button type="button" class="secondary-button compact" id="clearSelectedConnection">Deselect Connection</button><button type="button" class="secondary-button compact danger-subtle" id="deleteSelectedConnection">Disconnect Wire</button></div>`;
  if(cross){
    root.querySelector('#saveWireRelationNote')?.addEventListener('click',()=>{
      const input=root.querySelector('#wireRelationNoteInput');
      updateCrossMapRelationNote(id,input?.value||'');
      selectedEdgeId=id;
      renderConnectionInspector(id);
    });
    root.querySelector('#jumpWireSite')?.addEventListener('click',()=>jumpToLinkedNode(cross.siteNode.id));
    root.querySelector('#jumpWireBuilding')?.addEventListener('click',()=>jumpToLinkedNode(cross.buildingNode.id));
  }
  root.querySelector('#clearSelectedConnection').onclick=()=>{selectedEdgeId=null;renderWorkspace();};
  root.querySelector('#deleteSelectedConnection').onclick=()=>{
    if(window.confirm('Disconnect this reasoning relationship? The nodes remain in your project, and Ctrl+Z can restore the wire.'))disconnectEdge(id);
  };
}


function nodeHandlers(){
  return {
    onNext:(node,text,extra)=>{
      checkpoint('add guided reasoning step');
      let created=null;
      const fallback=visibleCanvasPlacement(getState().nodes.length+1);
      updateState(s=>{
        if(node.type==='input') {
          created=createNode({type:'interpretation',label:text,branchId:node.branchId||s.activeBranchId,meta:{guided:true,sourcePrompt:'Input-node guidance',provenance:'designer',hotspotId:node.meta?.hotspotId||s.selectedHotspotId}});
          s.nodes.push(created);
          // Input guidance creates a nearby node only. Wiring is always a
          // deliberate canvas action by the designer.
          s.edges=s.edges.filter(e=>!((e.source===node.id&&e.target===created.id)||(e.target===node.id&&e.source===created.id)));
        }
        else if(node.type==='interpretation') created=addGrounding(s,node.id,text,extra.sourceKind||'Designer rationale',node.branchId);
        else if(node.type==='grounding') created=addConsequence(s,node.id,text,node.branchId,extra.tags||[]);
        else if(node.type==='consequence') created=addEvaluation(s,node.id,text,node.branchId,extra.tags||[]);
        else if(node.type==='evaluation') created=addGoal(s,node.id,text,node.branchId);
        if(created){
          const baseX=Number.isFinite(Number(node.x))?Number(node.x):fallback.x;
          const baseY=Number.isFinite(Number(node.y))?Number(node.y):fallback.y;
          created.x=baseX+270;
          created.y=baseY;
          created.meta={...(created.meta||{}),guided:true,hotspotId:node.meta?.hotspotId||s.selectedHotspotId,provenance:'designer'};
          s.activeNodeId=created.id;
        }
      });
      lastAddedNodeId=created?.id||null;
      if(created?.id){selectedNodeIds.clear();selectedNodeIds.add(created.id);selectedEdgeId=null;}
      const labels={input:'Interpretation added',interpretation:'Grounding added',grounding:'Spatial consequence added',consequence:'Evaluation added',evaluation:'Goal added'};
      logEvent(labels[node.type]||'Reasoning added',text); renderWorkspace();
      if(created) toast(node.type==='input'?`${typeLabels[created.type]||created.type} added beside the source. Connect it manually when intended.`:`${typeLabels[created.type]||created.type} added and linked.`);
    },
    onFrameworkNext:(node,text,roleId,extra)=>addFrameworkGuidedStep(node.id,text,roleId,extra),
    onBranch:id=>branchFrom(id),
    onFork:id=>forkFrom(id),
    onEdit:node=>editNode(node),
    onEditHotspot:id=>editHotspot(id),
    onReject:(branchId,node)=>confirmRejectBranch(branchId,node),
    onRestore:(branchId,node)=>{
      updateState(s=>restoreBranch(s,branchId));
      logEvent('Path restored',node?.label||'Rejected reasoning restored');
      renderWorkspace(); toast('Path restored.');
    },
    onConvertNote:(node,type)=>convertNote(node,type),
    onCaseStudy:id=>inspectCaseStudy(id),
    isSiteNode:(st,n)=>isSiteNode(st,n),
    hasSiteNodes:st=>(st.nodes||[]).some(n=>isSiteNode(st,n)),
    getCrossMapLinks:(n,st)=>crossMapLinksForNode(st,n),
    onOpenSiteLink:id=>openSiteLinkModal(id),
    onJumpToNode:id=>jumpToLinkedNode(id),
    onEditCrossMapNote:id=>openEditRelationNoteModal(id),
    onDisconnectEdge:id=>disconnectEdge(id)
  };
}

function forkActive(){ const n=getState().nodes.find(x=>x.id===getState().activeNodeId); if(n && n.type!=='goal')forkFrom(n.id); }
function forkFrom(id){
  const origin=getState().nodes.find(n=>n.id===id); if(!origin)return;
  const type=nextNodeType(origin.type); if(!type)return;
  const labels={interpretation:'interpretation',grounding:'grounding',consequence:'spatial consequence',evaluation:'evaluation',goal:'goal'};
  openModal(`<h2 id="modalTitle">Fork the reasoning here.</h2><p>Create another ${labels[type]||type} from this same point. The existing route stays intact.</p><label class="field-label">${labels[type]||type}</label><textarea class="field-textarea" id="forkText" placeholder="Describe another plausible next move…"></textarea><div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="primary-button compact" id="confirmFork">Create fork →</button></div>`,{
    onOpen:m=>m.querySelector('#confirmFork').onclick=()=>{ const val=m.querySelector('#forkText').value.trim(); if(!val)return; checkpoint('fork reasoning'); let created=null; updateState(s=>{created=forkNext(s,id,val);}); lastAddedNodeId=created?.id||null; logEvent('Reasoning fork created',val); closeModal(); renderWorkspace(); }
  });
}
function branchFrom(id){
  const origin=getState().nodes.find(n=>n.id===id); if(!origin)return;
  openModal(`<h2 id="modalTitle">Branch this interpretation.</h2><p>Keep the existing reading and create another possible meaning alongside it.</p><label class="field-label">Alternative interpretation</label><textarea class="field-textarea" id="branchText" placeholder="Describe another plausible reading of this language…"></textarea><div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="primary-button compact" id="confirmBranch">Create branch →</button></div>`,{
    onOpen:m=>m.querySelector('#confirmBranch').onclick=()=>{ const val=m.querySelector('#branchText').value.trim(); if(!val)return; checkpoint('branch interpretation'); let created=null; updateState(s=>{created=createBranch(s,id,val);}); lastAddedNodeId=created?.id||null; logEvent('Alternative branch created',val); closeModal(); renderWorkspace(); }
  });
}

function editNode(node){
  const sourceInput=node.type==='input' && node.meta?.source==='brief';
  const editingFramework=getFramework(getState().frameworkId||'tracework');
  const activeFrameworkReading=!['tracework','freeform'].includes(editingFramework.id) && !sourceInput && node.type!=='note';
  const currentFrameworkRole=activeFrameworkReading?frameworkRoleForNode(node,editingFramework.id):null;
  const frameworkRoleOptions=activeFrameworkReading?frameworkCategories(editingFramework.id).map(c=>`<option value="${escapeHtml(c.id)}" ${c.id===currentFrameworkRole?.id?'selected':''}>${escapeHtml(c.label)}</option>`).join(''):'';
  const editableTypes=['input','interpretation','grounding','consequence','evaluation','goal','note'];
  const typeOptions=editableTypes.map(t=>`<option value="${t}" ${node.type===t?'selected':''}>${escapeHtml(typeLabels[t]||t)}</option>`).join('');
  const currentProvenance=sourceInput?'brief':inferLegacyProvenance(node);
  const provenanceChoices=provenanceOptions.some(p=>p.id===currentProvenance)?provenanceOptions:[...provenanceOptions,{id:currentProvenance,label:'Imported Attribution (Review Required)'}];
  const provenanceOptionsMarkup=provenanceChoices.map(p=>`<option value="${p.id}" ${currentProvenance===p.id?'selected':''}>${escapeHtml(p.label)}</option>`).join('');
  const legacyEvidence=['participant','transcript'].includes(node.meta?.evidenceKind);
  // Unsupported legacy evidence names remain unmodified in storage and require review.
  const selectedEvidence=legacyEvidence?'unspecified':inferredEvidenceKind(node);
  const evidenceMarkup=evidenceKinds.map(item=>`<option value="${item.id}" ${selectedEvidence===item.id?'selected':''}>${escapeHtml(item.label)}</option>`).join('');
  const currentActivity=node.meta?.generationActivity||'unspecified';
  const activityMarkup=generationActivities.map(a=>`<option value="${a.id}" ${currentActivity===a.id?'selected':''}>${escapeHtml(a.label)}</option>`).join('');
  const recognition=activeFrameworkReading?classifyFrameworkThought(node.label,editingFramework.id,{canonicalType:node.type}):classifyThought(node.label,{provenance:currentProvenance});
  const matchingRole=activeFrameworkReading?currentFrameworkRole?.id:node.type;
  const match=recognition.matches?.find(item=>(activeFrameworkReading?item.role:item.type)===matchingRole);
  const matchingPercent=Number.isFinite(Number(match?.strength))?Math.round(Number(match.strength)):0;
  const matchingLabel=activeFrameworkReading?(currentFrameworkRole?.label||editingFramework.shortLabel):(typeLabels[node.type]||node.type);
  const isSite=isSiteNode(getState(),node);
  const projectBldgs=!isSite?projectBuildings(getState()):[];
  const tip=(description)=>`<button type="button" class="metadata-help" data-help="${escapeHtml(description)}" aria-label="Explain this field">?</button>`;
  const buildingSelectRow=projectBldgs.length?`<div class="node-type-edit-row"><label for="editNodeBuilding">Building ${tip("Assign this Building Design node to a specific building or leave it unassigned.")}</label><select id="editNodeBuilding"><option value="" ${!node.meta?.buildingId?'selected':''}>Unassigned</option>${projectBldgs.map(b=>`<option value="${escapeHtml(b.id)}" ${b.id===node.meta?.buildingId?'selected':''}>${escapeHtml(b.name)}</option>`).join('')}</select></div>`:'';
  openModal(`<div class="reasoning-edit-dialog"><h2 id="modalTitle">Edit ${escapeHtml(activeFrameworkReading?matchingLabel:(node.type==='note'?'Note':typeLabels[node.type]||node.type))}</h2><p>Revise the wording, reasoning role or attribution of this thought${sourceInput?' while keeping it anchored to the brief.':'.'}</p><label class="field-label" for="editNodeText">Thought Statement ${tip("The exact wording of this thought. Changing the text may change its suggested reasoning role.")}</label><textarea class="field-textarea" id="editNodeText">${escapeHtml(node.label)}</textarea>${buildingSelectRow}${sourceInput?'<div class="guided-help-note">This statement remains linked to the original brief, so its source and reasoning role stay fixed. No author is assumed.</div>':`${activeFrameworkReading?`<div class="node-type-edit-row active-framework-role-editor"><label for="editFrameworkRole">${escapeHtml(editingFramework.shortLabel)} Reading ${tip("This is the active framework's analytical role, which can be revised without changing the original TRACEWORK category or past evidence.")}</label><select id="editFrameworkRole">${frameworkRoleOptions}</select><p class="d2-role-editor-note">This reading belongs to ${escapeHtml(editingFramework.label)}. Changing it does not rewrite the recorded TRACEWORK category.</p></div><details class="underlying-role-editor"><summary>Underlying TRACEWORK category · ${escapeHtml(typeLabels[node.type]||node.type)}</summary><div class="node-type-edit-row"><label for="editNodeType">Recorded Category ${tip("Change the underlying TRACEWORK category only if the original classification itself needs correction.")}</label><select id="editNodeType">${typeOptions}</select></div></details>`:`<div class="node-type-edit-row"><label for="editNodeType">Node Type ${tip("Choose the reasoning role this statement performs; you can revise this without deleting links.")}</label><select id="editNodeType">${typeOptions}</select></div>`}<div class="node-type-edit-row"><label for="editNodeProvenance">${`Attribution ${tip("Who or what is responsible for this thought? It might be the designer, another collaborator, a document or software. This does not prove the claim.")}`}</label><select id="editNodeProvenance">${provenanceOptionsMarkup}</select></div>`}<div class="node-type-edit-row"><label for="editAttributionName">Named Contributor ${tip("Optional name of a person, collaborator, reviewer, organisation or software tool responsible for the thought.")}</label><input class="field-input" id="editAttributionName" maxlength="120" value="${escapeHtml(node.meta?.attributionName||'')}" placeholder="Person, collaborator, reviewer, software…"></div><div class="node-type-edit-row"><label for="editGenerationActivity">${`Generation Activity ${tip("How was this thought produced: authored, interpreted, observed, revised, generated by software or imported?")}`}</label><select id="editGenerationActivity">${activityMarkup}</select></div><div class="node-type-edit-row"><label for="editActivityDetails">Activity Details ${tip("Optional detail about how this was generated, tested or edited.")}</label><input class="field-input" id="editActivityDetails" maxlength="180" value="${escapeHtml(node.meta?.activityDetails||'')}" placeholder="Optional process, method or event"></div><div class="node-type-edit-row"><label for="editEvidenceKind">${`Supporting Record ${tip("What separate document, observation, drawing, measurement or note supports this thought, if any? Sources are not automatically verified.")}`}</label><select id="editEvidenceKind">${evidenceMarkup}</select></div><div class="node-type-edit-row"><label for="editRecordTitle">Record Title ${tip("Optional title or identifier of the supporting record.")}</label><input class="field-input" id="editRecordTitle" maxlength="180" value="${escapeHtml(node.meta?.recordTitle||'')}" placeholder="Optional drawing, document or observation name"></div>${legacyEvidence?'<p class="metadata-review-note">An older evidence category needs review. Select the supporting record, if one exists.</p>':''}<label class="field-label" for="editSourceReference">Source or Citation ${tip("Optional precise reference, page, URL, event or drawing where the supporting record can be checked.")}</label><input class="field-input" id="editSourceReference" maxlength="500" value="${escapeHtml(node.meta?.sourceReference||'')}" placeholder="Source title, document location, URL, or drawing reference…"><div class="recognition-readout" title="Textual cue matching only; not a certainty score or an assessment of design quality.">${escapeHtml(editingFramework.shortLabel)} wording recognition · ${matchingPercent?`${matchingPercent}% match for ${escapeHtml(matchingLabel)}`:`No wording cue found for ${escapeHtml(matchingLabel)}`}. This is a textual cue fit, not design correctness.</div><div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="primary-button compact" id="saveNodeEdit">Save Changes</button></div></div>`,{allowBackdropDismiss:true,
    onOpen:m=>{
      const refreshScore=()=>{
        const text=m.querySelector('#editNodeText')?.value||'';
        const role=sourceInput?node.type:(m.querySelector('#editNodeType')?.value||node.type);
        const lensRole=activeFrameworkReading?m.querySelector('#editFrameworkRole')?.value:null;
        const classifier=activeFrameworkReading?classifyFrameworkThought(text,editingFramework.id,{canonicalType:role}):classifyThought(text,{provenance:m.querySelector('#editNodeProvenance')?.value||currentProvenance});
        const match=classifier.matches?.find(item=>activeFrameworkReading?item.role===lensRole:item.type===role);
        const percent=Number.isFinite(Number(match?.strength))?Math.round(Number(match.strength)):0;
        const label=activeFrameworkReading?(getFrameworkCategory(editingFramework.id,lensRole)?.label||lensRole):(typeLabels[role]||role);
        const el=m.querySelector('.recognition-readout');if(el)el.textContent=`${editingFramework.shortLabel} wording recognition · ${percent?`${percent}% match for ${label}`:`No wording cue found for ${label}`}. This is a textual cue fit, not design correctness.`;
      };
      m.querySelector('#editNodeText')?.addEventListener('input',refreshScore);
      m.querySelector('#editNodeType')?.addEventListener('change',refreshScore);
      m.querySelector('#editFrameworkRole')?.addEventListener('change',refreshScore);
      m.querySelector('#editNodeProvenance')?.addEventListener('change',refreshScore);
      m.querySelector('#saveNodeEdit').onclick=()=>{
      const val=m.querySelector('#editNodeText').value.trim(); if(!val)return;
      const nextType=sourceInput?node.type:(m.querySelector('#editNodeType')?.value||node.type);
      const nextFrameworkRole=activeFrameworkReading?m.querySelector('#editFrameworkRole')?.value:null;
      const frameworkRoleChanged=activeFrameworkReading&&nextFrameworkRole!==currentFrameworkRole?.id;
      const nextProvenance=sourceInput?'brief':(m.querySelector('#editNodeProvenance')?.value||currentProvenance);
      const changedType=nextType!==node.type;
      const evidenceKind=m.querySelector('#editEvidenceKind')?.value||'unspecified';
      const generationActivity=m.querySelector('#editGenerationActivity')?.value||'unspecified';
      const sourceReference=m.querySelector('#editSourceReference')?.value.trim()||'';
      const attributionName=m.querySelector('#editAttributionName')?.value.trim()||'';
      const activityDetails=m.querySelector('#editActivityDetails')?.value.trim()||'';
      const recordTitle=m.querySelector('#editRecordTitle')?.value.trim()||'';
      const nextBuildingEl=m.querySelector('#editNodeBuilding');
      const nextBuildingId=nextBuildingEl?(nextBuildingEl.value||null):(node.meta?.buildingId||null);
      const previousNode={...node,meta:{...(node.meta||{})}};
      const oldEdges=getState().edges.filter(e=>e.source===node.id||e.target===node.id);
      checkpoint('edit reasoning and provenance');
      updateState(s=>{
        const n=s.nodes.find(x=>x.id===node.id); if(!n)return;
        n.label=val; n.type=nextType; n.updatedAt=new Date().toISOString();
        if(nextType==='note'){
          const c=classifyThought(val,{provenance:nextProvenance});
          n.meta={...n.meta,suggestedType:c.type||'interpretation',classificationReason:c.reason,classificationConfidence:c.confidence,provenance:nextProvenance};
        }else{
          n.meta={...n.meta,typeEdited:changedType||n.meta?.typeEdited,provenance:nextProvenance};
          delete n.meta.suggestedType;
        }
        n.meta={...(n.meta||{}),evidenceKind,sourceReference,generationActivity,attributionName,activityDetails,recordTitle};
        if(nextBuildingEl && !isSite){
          if(nextBuildingId)n.meta.buildingId=nextBuildingId;
          else delete n.meta.buildingId;
        }
        if(activeFrameworkReading&&nextFrameworkRole){n.meta.frameworkRoles={...(n.meta.frameworkRoles||{}),[editingFramework.id]:nextFrameworkRole};}
        if(changedType){
          s.edges.filter(e=>e.source===n.id||e.target===n.id).forEach(e=>{e.meta={...(e.meta||{}),typeEdited:true};});
        }
      });
      logEvent(frameworkRoleChanged?'Framework reading revised':changedType?'Reasoning type revised':'Reasoning revised',frameworkRoleChanged?`${editingFramework.shortLabel} · ${getFrameworkCategory(editingFramework.id,nextFrameworkRole)?.label||nextFrameworkRole} · ${val}`:changedType?`${typeLabels[node.type]||node.type} → ${typeLabels[nextType]||nextType} · ${val}`:val);
      closeModal(); renderWorkspace();
      // Recheck connected relationships when wording, type or attribution changes.
      // Notify only on newly introduced concerns; do not claim every cross-source link is invalid.
      const current=getState();
      const updated=current.nodes.find(n=>n.id===node.id);
      let provenanceConcern=null,reasoningConcern=null;
      for(const edge of oldEdges){
        const other=current.nodes.find(n=>n.id===(edge.source===node.id?edge.target:edge.source));
        if(!other||!updated)continue;
        const start=edge.source===node.id?updated:other,end=edge.target===node.id?updated:other;
        const beforeStart=edge.source===node.id?previousNode:other,beforeEnd=edge.target===node.id?previousNode:other;
        const nowProv=provenanceConnectionCheck(start,end),beforeProv=provenanceConnectionCheck(beforeStart,beforeEnd);
        if(nowProv.flagged&&(!beforeProv.flagged||nowProv.reason!==beforeProv.reason))provenanceConcern=nowProv;
        const nowLink=connectionCheck(start,end),oldLink=connectionCheck(beforeStart,beforeEnd);
        if(nowLink.gap&&(!oldLink.gap||nowLink.gap.reason!==oldLink.gap.reason))reasoningConcern=nowLink.gap;
      }
      if(reasoningConcern)coach('Gap in Reasoning',`${reasoningConcern.reason} ${reasoningConcern.next||''}`,{pinnable:true,duration:9500});
      if(provenanceConcern)coach('Provenance Gap',`${provenanceConcern.reason} ${provenanceConcern.next||''}`,{pinnable:true,duration:9500});
      if(changedType)toast(`Changed to ${typeLabels[nextType]||nextType}. Existing wires were kept for review.`);
    };
    }
  });
}


function findNearestBriefOffset(brief,text,expectedStart=0){
  const source=String(brief||'').toLocaleLowerCase();
  const needle=String(text||'').trim().toLocaleLowerCase();
  if(!source||!needle)return -1;
  const positions=[];
  let cursor=0;
  while((cursor=source.indexOf(needle,cursor))!==-1){
    positions.push(cursor);
    cursor+=Math.max(1,needle.length);
  }
  if(!positions.length)return -1;
  const expected=Number(expectedStart)||0;
  return positions.reduce((a,b)=>Math.abs(b-expected)<Math.abs(a-expected)?b:a);
}
function computeEditedBriefSpan(oldText,newText){
  const a=String(oldText||''), b=String(newText||'');
  if(a===b)return {start:0,end:0};
  let prefix=0;
  const minLen=Math.min(a.length,b.length);
  while(prefix<minLen && a[prefix]===b[prefix])prefix++;
  let suffix=0;
  while(suffix<minLen-prefix && a[a.length-1-suffix]===b[b.length-1-suffix])suffix++;
  return {start:prefix,end:Math.max(prefix,b.length-suffix)};
}
async function saveSharedQuickBrief(text){
  const current=getState(),brief=normaliseBrief(text||'');
  if(!brief){toast('Enter a brief first.');return;}
  const originalSource=sharedQuickSource(current);
  const editedSpan=computeEditedBriefSpan(originalSource,brief);
  const activeScope=effectiveProjectWorkspace(current)==='site'?'site':'building';
  // Keep IDs and authored nodes; unmatched selections are archived, not deleted.
  const prior=(current.hotspots||[]).filter(h=>!h.siteField);
  const next=prior.map(h=>{
    if(h.archived)return h;
    const index=findNearestBriefOffset(brief,h.text,h.start);
    if(index<0)return {...h,archived:true};
    return {...h,start:index,end:index+String(h.text||'').length,archived:false,
      sourceSnapshot:h.sourceSnapshot||originalSource};
  });
  const suggestions=await detectHotspots(brief);
  if(getState().projectId!==current.projectId)return;
  const additions=suggestions.filter(h=>
    editedSpan.end>editedSpan.start && h.start<editedSpan.end && h.end>editedSpan.start &&
    !next.some(old=>!old.archived && old.start<h.end && old.end>h.start))
    .map((h,i)=>({...h,id:`shared-brief-hotspot-${Date.now()}-${i}`,sharedBriefSource:true,
      siteBriefSource:activeScope==='site',projectWorkspace:activeScope,
      sourceSnapshot:brief,identificationReason:'Detected in edited brief section',identificationAmbiguous:false}));
  checkpoint('edit shared quick brief');
  updateState(s=>{s.brief=brief;s.sharedQuickBrief=true;
    s.hotspots=[...(s.hotspots||[]).filter(h=>h.siteField),...next,...additions];
    s.selectedHotspotId=null;s.activeNodeId=null;});
  toggleBriefEditor(false,workspaceBriefState(getState()));
  renderWorkspace();toast('Brief saved for both workspaces. Site and Building hotspots remain separate.');
}
async function saveSharedLongBrief(text){
  const current=getState(),brief=normaliseBrief(text||'');
  if(!brief){toast('Enter a brief first.');return;}
  const chunks=chunkBrief(brief);
  const detected=attachChunksToHotspots(await detectHotspots(brief),chunks);
  if(getState().projectId!==current.projectId)return;
  const editedSpan=computeEditedBriefSpan(current.brief||'',brief);
  const activeScope=effectiveProjectWorkspace(current)==='site'?'site':'building';
  const prior=(current.hotspots||[]).filter(h=>!h.siteField);
  const next=prior.map(h=>{
    if(h.archived)return h;
    const index=findNearestBriefOffset(brief,h.text,h.start);
    if(index<0)return {...h,archived:true};
    const chunk=chunks.find(c=>index>=c.start&&index<c.end)||chunks[chunks.length-1];
    return {...h,start:index,end:index+String(h.text||'').length,chunkId:chunk?.id||null,archived:false};
  });
  const additions=detected.filter(h=>
    editedSpan.end>editedSpan.start && h.start<editedSpan.end && h.end>editedSpan.start &&
    !next.some(old=>!old.archived&&old.start<h.end&&old.end>h.start))
    .map((h,i)=>({...h,id:`shared-doc-hotspot-${Date.now()}-${i}`,projectWorkspace:activeScope,siteBriefSource:activeScope==='site'}));
  checkpoint('edit shared long brief');
  updateState(s=>{
    s.brief=brief;s.briefMode='document';s.briefChunks=chunks;
    s.activeBriefChunkId=chunks.some(c=>c.id===s.activeBriefChunkId)?s.activeBriefChunkId:(chunks[0]?.id||null);
    s.hotspots=[...(s.hotspots||[]).filter(h=>h.siteField),...next,...additions];
    s.selectedHotspotId=null;s.activeNodeId=null;
  });
  toggleBriefEditor(false,workspaceBriefState(getState()));
  renderWorkspace();toast('Long brief saved for both workspaces. Site and Building hotspots remain separate.');
}
async function applyEditedBrief(){
  if(isAllWorkspacesView()){
    toast('Switch Workspace to Site Analysis or Building Design to edit the brief.');
    return;
  }
  const brief=normaliseBrief(els.briefEditor.value); if(!brief)return;
  const state=getState();
  if(state.briefMode==='quick'){
    await saveSharedQuickBrief(brief);
    return;
  }
  if(state.briefMode==='document'){
    await saveSharedLongBrief(brief);
    return;
  }
  if(isSiteBriefMode()){
    await saveSiteBrief(brief);
    return;
  }
  const useChunks=state.briefMode==='document' || brief.length>2600;
  const chunks=useChunks?chunkBrief(brief):[];
  const hotspots=attachChunksToHotspots(await detectHotspots(brief),chunks);
  updateState(s=>{
    const keepSiteIds=new Set((s.nodes||[]).filter(n=>isSiteNode(s,n)).map(n=>n.id));
    const keepSiteNodes=(s.nodes||[]).filter(n=>keepSiteIds.has(n.id));
    const keepSiteEdges=(s.edges||[]).filter(e=>keepSiteIds.has(e.source)&&keepSiteIds.has(e.target));
    const keepSiteHotspots=siteHotspots(s);
    s.brief=brief;s.briefChunks=chunks;s.activeBriefChunkId=chunks[0]?.id||null;
    s.hotspots=[...hotspots,...keepSiteHotspots];s.selectedHotspotId=null;
    s.nodes=keepSiteNodes;s.edges=keepSiteEdges;s.activeNodeId=null;s.activeBranchId='branch-1';
  });
  logEvent('Brief revised',`Existing reasoning reset to avoid false links${chunks.length>1?` · ${chunks.length} sections`:''}`); toggleBriefEditor(false,getState()); renderWorkspace(); toast('Brief re-analysed.');
}

function manualPhrase(){
  if(isAllWorkspacesView()){
    toast('Switch Workspace to Site Analysis or Building Design to add a hotspot.');
    return;
  }
  const state=getState();
  const site=isSiteBriefMode();
  const visible=workspaceBriefState(state);
  const chunk=visible.briefChunks?.find(c=>c.id===visible.activeBriefChunkId)||null;
  const brief=chunk?.text||visible.brief;
  if(!brief){toast('Use ✎ to enter a brief or upload a document first.');return;}
  const baseOffset=chunk?(()=>{
    const hint=Number(chunk.start)||0;
    const match=String(visible.brief||'').indexOf(chunk.text,Math.max(0,hint-16));
    return match>=0?match:hint;
  })():0;
  openModal(`<h2 id="modalTitle">Select text from the brief.</h2><p>Drag across any word or phrase below. TRACEWORK will preserve the exact wording as an Input hotspot${chunk?' inside this brief section':''}.</p>
    <div class="selection-brief" id="phraseSelectionText">${escapeHtml(brief)}</div>
    <div class="selection-readout"><span>Selected</span><strong id="phraseSelectionPreview">Nothing selected yet</strong></div>
    <div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="primary-button compact" id="confirmPhrase" disabled>Add selected text</button></div>`,{
    onOpen:m=>{
      const box=m.querySelector('#phraseSelectionText'), preview=m.querySelector('#phraseSelectionPreview'), confirm=m.querySelector('#confirmPhrase');
      let picked=null;
      const readSelection=()=>{
        const sel=window.getSelection();
        if(!sel || sel.rangeCount===0 || sel.isCollapsed){ picked=null; preview.textContent='Nothing selected yet'; confirm.disabled=true; return; }
        const range=sel.getRangeAt(0);
        if(!box.contains(range.commonAncestorContainer)){ picked=null; preview.textContent='Nothing selected yet'; confirm.disabled=true; return; }
        const start=textOffsetWithin(box,range.startContainer,range.startOffset);
        const end=textOffsetWithin(box,range.endContainer,range.endOffset);
        const a=Math.max(0,Math.min(start,end)), b=Math.min(brief.length,Math.max(start,end));
        const snapped=normaliseHotspotSelection(brief,a,b);
        const text=snapped.text;
        if(!text){ picked=null; preview.textContent='Nothing selected yet'; confirm.disabled=true; return; }
        picked={text,start:baseOffset+snapped.start,end:baseOffset+snapped.end};
        preview.textContent=`“${text}”`;
        confirm.disabled=false;
      };
      box.addEventListener('mouseup',()=>setTimeout(readSelection,0));
      m.addEventListener('mouseup',()=>setTimeout(readSelection,0));
      box.addEventListener('keyup',()=>setTimeout(readSelection,0));
      confirm.onclick=()=>{
        if(!picked)return;
        const targetScope=site?'site':'building';
        const duplicate=getState().hotspots.some(h=>!h.archived &&
          hotspotWorkspaceScope(getState(),h)===targetScope &&
          h.start===picked.start && h.end===picked.end);
        if(duplicate){toast('That exact word or phrase is already a hotspot.');return;}
        const h={id:`hotspot-manual-${Date.now()}`,text:picked.text,concept:'custom',source:'designer',start:picked.start,end:picked.end,reason:'Selected by designer for interpretation',kind:/\s/.test(picked.text)?'phrase':'word',chunkId:chunk?.id||null,
          projectWorkspace:targetScope,siteBriefSource:site,
          ...(site||state.briefMode==='quick'?{sourceSnapshot:visible.brief}:{}),
          ...(state.briefMode==='quick'?{sharedBriefSource:true}:{})};
        checkpoint('add hotspot');
        updateState(s=>{s.hotspots.push(h);s.hotspots.sort((a,b)=>a.start-b.start);});
        if(hotspotViewMode==='suggested'){hotspotViewMode='all';if(els.hotspotViewSelect)els.hotspotViewSelect.value='all';}
        closeModal(); showHotspotSuggestions=true; els.toggleHotspotsButton.textContent='Hide suggestions'; renderWorkspace(); selectHotspot(h.id);
      };
    }
  });
}
function textOffsetWithin(root,node,offset){
  try{
    const range=document.createRange();
    range.setStart(root,0);
    range.setEnd(node,offset);
    return range.toString().length;
  }catch{
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let total=0,current;
    while((current=walker.nextNode())){
      if(current===node) return total+offset;
      total+=current.textContent.length;
    }
    return total;
  }
}

// Clear empty states keep every top-ribbon destination usable before a
// trace is opened. The navigation must never appear broken or do nothing.
function emptySubview(title,description,action='Go to Workspace'){
  return `<div class="trace-empty-view"><span class="trace-empty-symbol" aria-hidden="true">◇</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p><button type="button" class="secondary-button empty-go-workspace">${escapeHtml(action)} →</button></div>`;
}
function wireEmptyStateActions(root){
  root?.querySelectorAll('.empty-go-workspace').forEach(button=>button.onclick=()=>showView('workspace'));
}
function renderPathwayBlank(){
  const root=$('#pathwayGrid');
  if(!root)return;
  const search=$('#pathwaySearch');
  if(search){search.value='';search.disabled=true;search.placeholder='Open a trace to search its pathways';search.closest('.search-field')?.classList.add('hidden');}
  const bar=$('#pathwayModuleBar');
  if(bar){bar.classList.add('hidden');bar.innerHTML='';}
  const context=$('#pathwayContextNote');if(context){context.classList.remove('hidden');context.textContent='Open a project with its own brief to explore and insert illustrative reasoning routes.';}
  root.innerHTML=emptySubview('Open a design brief first','The Pathway Bank belongs to the active workspace. Open a project to see examples in relation to its brief.');
  wireEmptyStateActions(root);
}

function renderSavedTraceLibrary(){
  const root=$('#traceDashboard'); if(!root)return;
  const projects=listProjects();
  if(!projects.length){
    root.innerHTML=emptySubview('No traces saved yet','Your reasoning maps and project history will appear here once you start a trace. You can also import a previously exported project using Import saved JSON above.');
    wireEmptyStateActions(root);return;
  }
  root.innerHTML=`<section class="saved-trace-library">${projects.map(p=>{
    const wsMeta=projectWorkspaceSummary(p);
    return `<article class="project-card"><div><span class="project-card-label">${String(p.projectId||'').startsWith('tracework-test-')?'TEST PROJECT':'SAVED TRACE'}</span><h3>${escapeHtml(shelfName(p))}</h3><p>${escapeHtml((p.brief||'').slice(0,105))}${(p.brief||'').length>105?'…':''}</p>${wsMeta?`<div class="project-workspace-meta">${escapeHtml(wsMeta)}</div>`:''}</div><div class="project-card-actions"><button class="secondary-button compact-project" data-open-library-project="${escapeHtml(p.projectId)}">Open</button><button class="project-delete-button" data-delete-library-project="${escapeHtml(p.projectId)}" title="Delete trace">×</button></div></article>`;
  }).join('')}</section>`;
  root.querySelectorAll('[data-open-library-project]').forEach(b=>b.onclick=()=>openSavedProject(b.dataset.openLibraryProject));
  root.querySelectorAll('[data-delete-library-project]').forEach(b=>b.onclick=()=>confirmDeleteSavedProject(b.dataset.deleteLibraryProject));
}

function renderDiscussionBlank(){
  const list=$('#discussionList'),scope=$('#discussionScope'),text=$('#discussionText'),button=$('#addDiscussionButton'),preview=$('#discussionAnchorPreview');
  if(list){
    list.innerHTML=emptySubview('No project discussion yet','Discussion is available here even before you open a project. Open or start a trace to add a comment, critique or rationale linked to that project or a specific node. Notes stay in this browser.');
    wireEmptyStateActions(list);
  }
  // There is no global discussion backend; hide the inactive composer instead
  // of showing controls that appear interactive but cannot submit.
  if(scope){scope.innerHTML='<option value="project">Whole project</option>';scope.disabled=true;}
  if(text){text.value='';text.disabled=true;}
  if(button)button.disabled=true;
  if(preview){preview.classList.add('hidden');preview.innerHTML='';}
}

const MODULE_DISPLAY_LABELS={M1:'Urban',M2:'Regulatory',M3:'Estate',M4:'Building',M5:'Empirical'};
const moduleDisplayLabel=mod=>MODULE_DISPLAY_LABELS[mod]||mod||'Starter';
const formatModuleBadge=(mod,scale)=>{
  if(!mod)return 'Starter';
  const label=moduleDisplayLabel(mod);
  if(!scale||scale.toLowerCase()===label.toLowerCase())return label;
  return `${label} · ${scale}`;
};

async function renderPathwayCards(query=''){
  const state=getState();
  const bar=$('#pathwayModuleBar');
  if(!state.brief){renderPathwayBlank();return;}
  if(pathwayBankProjectId!==state.projectId){pathwayBankProjectId=state.projectId;pathwayBankShowAll=false;pathwayBankModule='matched';const field=$('#pathwaySearch');if(field)field.value='';query='';}
  const search=$('#pathwaySearch');
  if(search){search.disabled=false;search.placeholder='Search examples in this project…';search.closest('.search-field')?.classList.remove('hidden');}
  const info=$('#pathwayContextNote');
  if(info){info.textContent='';info.classList.add('hidden');}
  const searchText=String(query||'').trim();
  const matches=await searchPathways(searchText);
  const ranked=rankPathwaysForBrief(matches,state);
  const relevant=ranked.filter(item=>item.score>0);
  const root=$('#pathwayGrid'); if(!root)return;
  if(!getState().brief || getState().projectId!==state.projectId)return; // Skip stale async response after switching projects.

  const isStarter=p=>!p.module;
  const countMod=mod=>matches.filter(p=>mod==='starter'?isStarter(p):p.module===mod).length;
  const chips=[];
  if(!searchText && relevant.length>0)chips.push({id:'matched',label:'Matched to brief',count:relevant.length});
  chips.push(
    {id:'all',label:'All',count:ranked.length},
    {id:'starter',label:'Starter',count:countMod('starter')},
    {id:'M1',label:moduleDisplayLabel('M1'),count:countMod('M1')},
    {id:'M2',label:moduleDisplayLabel('M2'),count:countMod('M2')},
    {id:'M3',label:moduleDisplayLabel('M3'),count:countMod('M3')},
    {id:'M4',label:moduleDisplayLabel('M4'),count:countMod('M4')},
    {id:'M5',label:moduleDisplayLabel('M5'),count:countMod('M5')}
  );
  if(searchText && pathwayBankModule==='matched')pathwayBankModule='all';
  if(!searchText && pathwayBankModule==='matched' && !relevant.length)pathwayBankModule='all';
  if(bar){
    bar.classList.remove('hidden');
    bar.innerHTML=chips.map(c=>`<button type="button" class="pathway-filter-chip ${pathwayBankModule===c.id?'active':''}" data-pathway-module="${c.id}" role="tab" aria-selected="${pathwayBankModule===c.id}">${escapeHtml(c.label)} <span>${c.count}</span></button>`).join('');
    bar.querySelectorAll('[data-pathway-module]').forEach(btn=>btn.onclick=()=>{
      pathwayBankModule=btn.dataset.pathwayModule||'all';
      pathwayBankShowAll=(pathwayBankModule==='all');
      renderPathwayCards(search?.value||'');
    });
  }

  let display;
  if(pathwayBankModule==='matched' && !searchText && relevant.length){
    display=pathwayBankShowAll?ranked:relevant;
  }else if(pathwayBankModule==='starter'){
    display=ranked.filter(item=>isStarter(item.pathway));
  }else if(['M1','M2','M3','M4','M5'].includes(pathwayBankModule)){
    display=ranked.filter(item=>item.pathway.module===pathwayBankModule);
  }else{
    display=ranked;
  }

  root.innerHTML=display.length
    ? display.map(item=>pathCard(item.pathway,item.label)).join('')
    : `<div class="empty-state-card">${searchText?'No pathways match this search. Try flexibility, privacy, community, shelter, threshold, POPS, LUSH, GFA, MRT, setback, or Pilot 01.':'No pathways in this module filter. Choose All to inspect all pathways.'}</div>`;
  if(!searchText && pathwayBankModule==='matched' && relevant.length && relevant.length<ranked.length){
    const more=document.createElement('div');more.style.gridColumn='1 / -1';more.style.textAlign='center';
    const button=document.createElement('button');button.type='button';button.className='secondary-button';
    button.textContent=pathwayBankShowAll?'Show related pathways only':`Browse all ${ranked.length} pathways (${ranked.length-relevant.length} beyond brief cues)`;
    button.addEventListener('click',()=>{pathwayBankModule='all';pathwayBankShowAll=true;renderPathwayCards(search?.value||'');});
    more.appendChild(button);root.appendChild(more);
  }
  root.querySelectorAll('[data-inspect-path]').forEach(b=>b.onclick=()=>inspectPathway(display.find(item=>item.pathway.id===b.dataset.inspectPath)?.pathway));
  root.querySelectorAll('[data-use-path]').forEach(b=>b.onclick=()=>usePathway(display.find(item=>item.pathway.id===b.dataset.usePath)?.pathway));
}

function pathCard(p,relevance='Explore another interpretation'){
  const color=t=>`var(--${t})`;
  const metaBadge=formatModuleBadge(p.module,p.scale);
  return `<article class="pathway-card"><div class="pathway-card-head"><span class="pathway-source">${escapeHtml(metaBadge)} · ${escapeHtml(relevance)}</span><span class="status-chip">${escapeHtml(p.status)}</span></div><h3>${escapeHtml(p.concept)}</h3><div class="pathway-mini">${p.steps.slice(0,4).map(s=>`<div class="pathway-step" style="--step-color:${color(s.type)}"><i></i><div><strong>${escapeHtml(s.type)}</strong><span>${escapeHtml(s.text)}</span></div></div>`).join('')}</div><div class="pathway-card-actions"><button class="secondary-button" data-inspect-path="${p.id}">Inspect</button><button class="primary-button compact" data-use-path="${p.id}">Use as starting point</button></div></article>`;
}

function inspectPathway(p){
  if(!p)return;
  const safeUrl=/^https:\/\//i.test(p.sourceUrl||'')?p.sourceUrl:'';
  const extra=p.clause||p.input||p.interpretiveDemand||safeUrl
    ? `<div class="pathway-meta-detail" style="margin:10px 0 14px;padding:10px 12px;border-radius:10px;background:#f4f7f6;font-size:12px;line-height:1.5;color:#334155">${p.module?`<strong>${escapeHtml(formatModuleBadge(p.module,p.scale))}</strong><br>`:''}${p.input?`<div><b>Input:</b> ${escapeHtml(p.input)}</div>`:''}${p.interpretiveDemand?`<div><b>Interpretive demand:</b> ${escapeHtml(p.interpretiveDemand)}</div>`:''}${safeUrl?`<div style="margin-top:4px"><a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">Official source ↗</a></div>`:''}</div>`
    : '';
  openModal(`<h2 id="modalTitle">${escapeHtml(p.concept)}</h2><p>${escapeHtml(p.source)} · ${escapeHtml(p.status)}. This is a reasoning precedent, not a prescribed solution.</p>${extra}${p.steps.map(s=>`<div class="pathway-step" style="--step-color:var(--${s.type});margin:12px 0"><i></i><div><strong>${escapeHtml(s.type)}</strong><span>${escapeHtml(s.text)}</span></div></div>`).join('')}<div class="modal-actions"><button class="secondary-button" data-close-modal>Close</button><button class="primary-button compact" id="modalUsePath">Use as starting point</button></div>`,{onOpen:m=>m.querySelector('#modalUsePath').onclick=()=>{closeModal();usePathway(p);}});
}

function usePathway(p){
  const state=getState(), hotspot=state.hotspots.find(h=>h.id===state.selectedHotspotId);
  if(!hotspot){toast('Choose a phrase in your brief first.');showView('workspace');return;}
  const input=state.nodes.find(n=>n.type==='input'&&n.meta?.hotspotId===hotspot.id&&isNodeInSelectedWorkspace(state,n));
  if(!input){toast('Open the selected phrase in the workspace first.');return;}
  const scoped=scopedTrace(state);
  const occupied=scoped.nodes.filter(n=>n.type!=='input').map(n=>Number(n.y)||120);
  const laneY=Math.max(120,...occupied)+260;
  const xByType={interpretation:335,grounding:600,consequence:865,evaluation:1130,goal:1395};
  const addedIds=[];
  updateState(s=>{
    const branchId=`branch-${Date.now().toString().slice(-5)}`; let source=input.id;
    p.steps.forEach(step=>{
      const n=createNode({type:step.type,label:step.text,branchId,x:xByType[step.type]??335,y:laneY,meta:{sourcePathway:p.id,sourceLabel:p.source,sourceStatus:p.status,sourceReference:p.clause||p.sourceUrl||'',provisional:true,provenance:'precedent'}});
      s.nodes.push(n); s.edges.push(createEdge(source,n.id,{status:'provisional'})); source=n.id; addedIds.push(n.id);
    });
    s.activeNodeId=source;s.activeBranchId=branchId;
  });
  logEvent('Starter pathway added',`${p.concept} · ${p.source}`); toast('Added as a provisional branch.'); showView('workspace');
  setTimeout(()=>{ const el=document.querySelector(`[data-id="${addedIds[0]}"]`); if(el)focusNode(els.graphViewport,el,canvasZoom); },90);
}

function openCompare(){
  const state=getState(); const summaries=currentBranches(state); if(summaries.length<2){toast('Create a second branch first.');return;}
  const options=summaries.map((b,i)=>`<option value="${escapeHtml(b.branchId)}">Path ${i+1} · ${escapeHtml(b.status)} · ${escapeHtml((b.label||'').slice(0,42))}</option>`).join('');
  openModal(`<h2 id="modalTitle">Compare pathways.</h2><p>Choose two reasoning routes. TRACEWORK aligns their inherited reasoning, consequences and trade-offs without selecting a winner.</p>
    <div class="compare-picker"><label>Path A<select class="field-input" id="compareA">${options}</select></label><label>Path B<select class="field-input" id="compareB">${options}</select></label></div>
    <div id="comparePreview"></div><div class="modal-actions"><button class="secondary-button" data-close-modal>Close</button></div>`,{
      onOpen:m=>{
        const a=m.querySelector('#compareA'),b=m.querySelector('#compareB'); if(summaries[1])b.value=summaries[1].branchId;
        const draw=()=>{
          if(a.value===b.value){ m.querySelector('#comparePreview').innerHTML='<p style="color:var(--danger);font-size:12px">Choose two different paths.</p>'; return; }
          const A=summaries.find(x=>x.branchId===a.value),B=summaries.find(x=>x.branchId===b.value),rows=compareBranches(getState(),a.value,b.value);
          m.querySelector('#comparePreview').innerHTML=`<div class="compare-table"><strong></strong><div class="compare-head"><strong>Path A</strong><span class="path-status ${A.status.toLowerCase()}">${A.status}</span></div><div class="compare-head"><strong>Path B</strong><span class="path-status ${B.status.toLowerCase()}">${B.status}</span></div>${rows.map(r=>`<span style="color:var(--muted);text-transform:capitalize">${escapeHtml(r.type)}</span><div>${r.a?escapeHtml(r.a.label):'<span style="color:var(--muted-2)">Not developed</span>'}</div><div>${r.b?escapeHtml(r.b.label):'<span style="color:var(--muted-2)">Not developed</span>'}</div>`).join('')}</div>`;
        };
        a.onchange=draw;b.onchange=draw;draw();
      }
    });
}

// D2 — user-driven reasoning aids, reading lenses and evidence-aware decision digest.
// Opening these tools never mutates nodes, edges, framework selections or author attribution.
function openReasoningTools(initialTab=null){
  if(!getState().brief){toast('Open a project to use reasoning tools.');return;}
  let tab=initialTab;
  const currentState=()=>getState();
  // Selecting a source hotspot automatically selects its Input node. That is still
  // a brief-first context: Start Me Off must remain accessible until a developed
  // reasoning node (not the automatically selected Input) is chosen.
  const activeNode=()=>currentState().nodes.find(n=>n.id===currentState().activeNodeId && n.type!=='input')||null;
  const selectedHotspot=()=>currentState().hotspots?.find(h=>h.id===currentState().selectedHotspotId)||null;
  // The selected node defines the next-step mode; no selected node means brief-first guidance.
  tab=activeNode()?'next':'start';
  const options=()=>['tracework','freeform','requirements','fivewhys','laddering','framing','reflective','semantics'].map(id=>`<option value="${id}">${escapeHtml(getFramework(id).label)}</option>`).join('');
  const header=()=>`<div class="d2-tabs" role="tablist" aria-label="Reasoning tools">${[['start','Start Me Off'],['next','What Next'],['structure','Compare Structure'],['digest','Reasoning Summary']].map(([id,label])=>{const disabled=(id==='start'&&activeNode())||(id==='next'&&!activeNode());return `<button type="button" class="d2-tab ${tab===id?'active':''}" data-d2-tab="${id}" role="tab" aria-selected="${tab===id}" ${disabled?'disabled':''} title="${id==='start'?'Available when no thought is selected':id==='next'?'Select a thought to develop it':'Compare or summarise recorded reasoning'}">${label}</button>`;}).join('')}</div><div class="d2-mode-note">${activeNode()?'A thought is selected. What Next develops that specific thought; deselect it on the canvas to use Start Me Off.':'No thought selected. Start Me Off reads the brief; select a node to use What Next.'}</div><div id="d2Content" class="d2-content"></div>`;
  openModal(`<div class="d2-dialog"><h2 id="modalTitle">Reasoning Tools</h2><p>Optional prompts and analytical readings. Your recorded trace stays unchanged until you explicitly add or edit something.</p>${header()}<div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Close</button></div></div>`,{
    onOpen:m=>{
      const content=m.querySelector('#d2Content');
      const bindTabs=()=>m.querySelectorAll('[data-d2-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.d2Tab; m.querySelectorAll('[data-d2-tab]').forEach(x=>{x.classList.toggle('active',x.dataset.d2Tab===tab);x.setAttribute('aria-selected',String(x.dataset.d2Tab===tab));});draw();});
      const draftToComposer=(draft,role)=>{
        if(!draft){closeModal();els.freeThoughtInput.focus();toast('Write your own thought in the command line; no node was added.');return;}
        els.freeThoughtInput.value=draft;
        const f=getFramework(currentState().frameworkId||'tracework');
        const cRole=f.id==='tracework'||f.id==='freeform'?role:null;
        els.thoughtTypeSelect.dataset.manual='';
        if(cRole && [...els.thoughtTypeSelect.options].some(o=>o.value===cRole)){
          els.thoughtTypeSelect.value=cRole;
          if(f.id==='freeform')els.thoughtTypeSelect.dataset.manual='1';
        }
        closeModal();
        updateThoughtSuggestion();
        els.freeThoughtInput.focus();
        toast('Draft added to the command line. Revise it before saving; no node was created.');
      };
      const makePrompts=(items)=>`<div class="d2-prompt-list">${items.map((item,i)=>`<article class="d2-prompt-card"><div class="d2-prompt-top"><strong>${i+1}. ${escapeHtml(item.heading)}</strong><span>${escapeHtml(typeLabels[item.role]||item.role||'Freeform')}</span></div><p class="d2-question">${escapeHtml(item.question)}</p><div class="d2-draft-label">Complete example · editable</div><p class="d2-example">${escapeHtml(item.draft)}</p><div class="d2-why">${escapeHtml(item.why)}</div><button type="button" class="secondary-button compact" data-d2-draft="${i}">Use this editable sentence →</button></article>`).join('')}</div>`;
      function draw(){
        const state=currentState(),node=activeNode();
        if(tab==='start'||tab==='next'){
          const start=tab==='start';const items=start?startSuggestions(state,selectedHotspot()):nextSuggestions(state,node,selectedHotspot());
          const context=node&&!start?`Selected thought: <strong>${escapeHtml(node.label)}</strong>`:`Selected brief language: <strong>${escapeHtml(selectedHotspot()?.text||state.brief?.slice(0,90)||'Project brief')}</strong>`;
          content.innerHTML=`<p class="d2-context">${context}</p><p class="d2-intro">${start?'Start with the selected brief language.':'Develop or test this selected thought.'} The complete example sentence is an editable proposal, not an answer or a verified fact. Selecting it does not save a node.</p>${makePrompts(items)}`;
          content.querySelectorAll('[data-d2-draft]').forEach(b=>b.onclick=()=>{const item=items[Number(b.dataset.d2Draft)];draftToComposer(item?.draft,item?.role);});
          return;
        }
        if(tab==='structure'){
          content.innerHTML=`<p class="d2-intro">Compare two interpretive lenses against exactly the same recorded thoughts. “Inferred” means the lens suggests a reading; it is <strong>not</strong> evidence of the method originally used.</p><div class="d2-framework-choice"><label>First lens<select id="d2FrameworkA">${options()}</select></label><label>Second lens<select id="d2FrameworkB">${options()}</select></label></div><div id="d2StructureResult"></div>`;
          const a=content.querySelector('#d2FrameworkA'),b=content.querySelector('#d2FrameworkB'),target=content.querySelector('#d2StructureResult');
          a.value=state.frameworkId||'tracework'; b.value=a.value==='requirements'?'reflective':'requirements';
          function refresh(){
            if(a.value===b.value){target.innerHTML='<p class="d2-intro">Choose two different lenses to compare their interpretations.</p>';return;}
            const ids=new Set(workspaceTrace(currentState()).nodes.map(n=>n.id));
            const r=compareFrameworkReadings(currentState(),a.value,b.value,ids);
            const shown=r.rows.slice(0,45);
            target.innerHTML=`<p class="d2-summary">${r.rows.length} visible thoughts · ${r.differences} differently labelled readings. ${r.rows.length>45?'Showing the first 45; use a focus map to narrow your comparison.':''}</p><div class="d2-compare-scroll"><table class="d2-compare-table"><thead><tr><th>Recorded statement</th><th>${escapeHtml(r.a.shortLabel)}</th><th>${escapeHtml(r.b.shortLabel)}</th></tr></thead><tbody>${shown.map(row=>`<tr><td><strong>${escapeHtml(row.label)}</strong><small>Recorded ${escapeHtml(typeLabels[row.type]||row.type)} · Source: ${escapeHtml(row.origin)}</small></td><td>${escapeHtml(row.a.label)}<small>${row.a.kind==='open'?'No imposed category':row.a.kind==='inferred'?'Inferred analytical reading':'Recorded role'}</small></td><td>${escapeHtml(row.b.label)}<small>${row.b.kind==='open'?'No imposed category':row.b.kind==='inferred'?'Inferred analytical reading':'Recorded role'}</small></td></tr>`).join('')}</tbody></table></div><p class="d2-footnote">Comparison never changes saved node roles, sources, positions or connections. To change the active framework, use the existing Framework selector after closing this view.</p>`;
          }
          a.onchange=refresh;b.onchange=refresh;refresh();return;
        }
        const brief=decisionBrief(state),digest=brief.digest;
        content.innerHTML=`<p class="d2-intro">A readable, print-ready takeaway from the <strong>recorded</strong> trace. This is a snapshot, not an automatic design verdict. Rejected paths are retained and clearly labelled.</p>${brief.html}<div class="d2-export-row"><button type="button" class="primary-button compact" id="d2PrintBrief">Print or Save PDF</button><button type="button" class="secondary-button compact" id="d2CopyBrief">Copy Summary</button></div><details class="d2-advanced-export"><summary>Additional export: Markdown</summary><p>Download structured text for your notes or report draft.</p><button type="button" class="secondary-button compact" id="d2DownloadDigest">Download Markdown</button></details>`;
        content.querySelector('#d2CopyBrief').onclick=async()=>{try{await navigator.clipboard.writeText(brief.plainText);toast('Reasoning Summary copied.');}catch(_){const ta=document.createElement('textarea');ta.value=brief.plainText;document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();toast(ok?'Reasoning Summary copied.':'Copy unavailable; use Print or Save PDF.');}};
        content.querySelector('#d2PrintBrief').onclick=()=>{
          const windowRef=window.open('','_blank');
          if(!windowRef){toast('Browser blocked the print tab. Allow pop-ups for this site and try again.');return;}
          const sheetCSS=Array.from(document.styleSheets).find(s=>s.href?.includes('components.css'));
          const style=`body{margin:0;background:#f2f3f7;font:14px/1.5 system-ui,sans-serif;color:#161923}.decision-brief-sheet{max-width:850px;margin:24px auto;padding:32px;background:white;box-shadow:0 5px 30px #0001}.db-kicker{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#625cc1}.db-project{font-size:16px;font-weight:700}.db-caution{color:#636778}.db-stats{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0}.db-stats span{border:1px solid #ddd;padding:8px;border-radius:7px}.db-stats b{font-size:18px}.db-columns{display:grid;grid-template-columns:1fr 1fr;gap:18px}.db-section{break-inside:avoid}.db-section h3{font-size:13px;border-bottom:1px solid #ddd;padding-bottom:5px}.db-section ol{padding-left:20px}.db-section li{margin:8px 0}.db-section li small{display:block;color:#767987}.db-review{margin-top:20px}.print-button{display:block;margin:18px auto;padding:12px 20px;border:0;border-radius:8px;background:#5751bf;color:white;cursor:pointer}@page{size:A4;margin:15mm}@media print{body{background:white}.print-button{display:none}.decision-brief-sheet{margin:0;padding:0;box-shadow:none;max-width:none}}@media(max-width:650px){.db-columns{grid-template-columns:1fr}}`;
          windowRef.document.write(`<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>TRACEWORK — Reasoning Summary</title><style>${style}</style></head><body><button class="print-button" onclick="window.print()">Print or Save PDF</button>${brief.html}</body></html>`);
          windowRef.document.close();windowRef.focus();
        };
        content.querySelector('#d2DownloadDigest').onclick=()=>{const blob=new Blob([consultationMarkdown(state,digest.markdown,{nodes:state.nodes||[],edges:state.edges||[]})],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='TRACEWORK-Decision-Digest.md';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);};
      }
      bindTabs();draw();
    }
  });
}


// D2.2 architectural payoff — optional visual propositions grounded in selected reasoning.
// This is parametric architectural axonometry, not a model-rendering API or certified design.
function propositionContext(){
  const state=getState();
  const base=workspaceTrace(state);
  const visible=focusPathRootId?focusTraceAround(base,focusPathRootId):base;
  const mode=isMultiHotspotMode()?'aggregate':focusPathRootId?'focus-path':'focus-map';
  return {state,visible,mode};
}
function fileDownload(text,name,mime){
  const blob=new Blob([text],{type:mime}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function scopedDigest(ctx){
  const nodes=ctx.visible.nodes.filter(n=>!n.meta?.artifactKind),edges=ctx.visible.edges;
  const ids=new Set(nodes.map(n=>n.id));
  const typeGroup={input:'Source language',interpretation:'Interpretations',grounding:'Reasoning and evidence',consequence:'Spatial propositions',evaluation:'Evaluation and trade-offs',goal:'Goals',note:'Unclassified thoughts'};
  let out=`# TRACEWORK — ${ctx.mode.replaceAll('-',' ')} reasoning digest\n\nProject: ${ctx.state.projectName||'Untitled'}\nFramework: ${getFramework(ctx.state.frameworkId||'tracework').label}\n\nThis is a snapshot of recorded reasoning. Framework interpretations and unresolved questions are not verified design claims.\n\n`;
  for(const [type,heading] of Object.entries(typeGroup)){
    const rows=nodes.filter(n=>n.type===type);if(!rows.length)continue;
    out+=`## ${heading}\n${rows.map(n=>`- ${n.status==='rejected'?'[Rejected] ':n.meta?.provisional?'[Provisional] ':''}${n.label} (ID: ${n.id}; attribution: ${n.meta?.provenance||'unspecified'})`).join('\n')}\n\n`;
  }
  out+=`## Recorded connections\n${edges.filter(e=>ids.has(e.source)&&ids.has(e.target)).map(e=>{
    const a=nodes.find(n=>n.id===e.source),b=nodes.find(n=>n.id===e.target);
    return `- ${a?.label||e.source} → ${b?.label||e.target} [${e.status||'active'}]`;
  }).join('\n')||'None'}\n\n## Limitations\nNo architectural merit or validity is inferred from the presence of a connection.\n`;
  return out;
}
function safeSvgPreview(svg){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);}
async function pngForVisual(svg,{compact=false}={}){
  // Raster thumbnail is embedded into project JSON, so the output survives reopening
  // and the existing vector-map export can include it without network requests.
  const blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob);
  try{
    const img=new Image();
    await new Promise((yes,no)=>{img.onload=yes;img.onerror=()=>no(Error('Proposition could not be rendered.'));img.src=url;});
    // Preserve the original proportions of Focus and taller Aggregate plates.
    const canvas=document.createElement('canvas');
    const width=compact?560:840;
    const ratio=(img.naturalHeight&&img.naturalWidth)?img.naturalHeight/img.naturalWidth:(790/1180);
    canvas.width=width;canvas.height=Math.max(1,Math.round(width*ratio));
    const ctx=canvas.getContext('2d');if(!ctx)throw Error('No canvas context.');
    ctx.fillStyle='#f5f7f7';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    let data=canvas.toDataURL('image/jpeg',.76);
    if(data.length>800000)data=canvas.toDataURL('image/jpeg',.53);
    if(data.length>800000)throw Error('Image too large for safe project storage. Please export the sheet instead.');
    return data;
  } finally{URL.revokeObjectURL(url);}
}
function nearVisiblePlacement(){
  const visible=propositionContext().visible.nodes;
  const right=Math.max(70,...visible.map(n=>(Number(n.x)||0)+260));
  const minY=Math.min(150,...visible.map(n=>Number(n.y)||150));
  return {x:Math.max(120,right+115),y:Math.max(70,minY)};
}
async function insertOutputNode(kind,{spec=null,markdown='',svg='',title=null}={}){
  const ctx=propositionContext();
  const sourceIds=kind==='architectural-proposition'?spec.sourceIds:ctx.visible.nodes.filter(n=>!n.meta?.artifactKind).map(n=>n.id);
  const label=title||spec?.title||`${ctx.mode.replaceAll('-',' ')} · Reasoning Digest`;
  let png=null;
  if(svg){try{png=await pngForVisual(svg);}catch(e){toast('Cannot embed visual: '+e.message);return;}}
  const point=nearVisiblePlacement();
  const matchingSources=ctx.state.nodes.filter(n=>sourceIds.includes(n.id));
  const src=matchingSources.find(n=>n.type==='consequence')||matchingSources[matchingSources.length-1];
  // Preflight browser-local storage capacity before we touch a real project.
  const newNode=createNode({type:'note',label,branchId:src?.branchId||ctx.state.activeBranchId,
    x:point.x,y:point.y,meta:{artifactKind:kind,sourceMode:ctx.mode,sourceNodeIds:sourceIds,
      imagePng:png,visualSvg:svg||null,propositionSpec:spec||null,markdownDigest:markdown,
      provenance:'system',generationActivity:'generated',evidenceKind:'suggestion',
      hotspotId:ctx.state.selectedHotspotId,outputCreatedAt:new Date().toISOString()}});
  let proposed;
  try{proposed=structuredClone(ctx.state);proposed.nodes.push(newNode);
    if(src){const edge=createEdge(src.id,newNode.id,{status:'provisional'});edge.meta={artifact:true,relation:kind==='architectural-proposition'?'visualises':'summarises'};proposed.edges.push(edge);}
    const oldBank=localStorage.getItem('tracework.projects.v3')||'';
    const bank=JSON.parse(oldBank||'{}');bank[ctx.state.projectId]=proposed;
    const serialized=JSON.stringify(bank);
    if(serialized.length>3800000)throw Error('Project storage is nearing its browser limit. Export a JSON backup before adding further images.');
    const key='tracework-proposition-write-check';localStorage.setItem(key,serialized.slice(0,1000));localStorage.removeItem(key);
  }catch(e){toast('Output not inserted: '+e.message);return;}
  checkpoint('insert reasoning output');
  updateState(st=>{st.nodes.push(newNode);if(src){const edge=createEdge(src.id,newNode.id,{status:'provisional'});edge.meta={artifact:true,relation:kind==='architectural-proposition'?'visualises':'summarises'};st.edges.push(edge);}st.activeNodeId=newNode.id;});
  focusPathRootId=null;
  // An output has no user interpretation provenance; the visual link is a generated relation.
  closeModal();renderWorkspace();
  setTimeout(()=>{const element=els.graphNodes.querySelector(`[data-id="${CSS.escape(newNode.id)}"]`);if(element)focusNode(els.graphViewport,element,canvasZoom);},100);
  toast(kind==='reasoning-digest'?'Digest inserted into the workspace.':'Architectural proposition inserted into the workspace.');
}
// D2.4: Board comparison is a saved layout of independently inspectable,
// source-linked images. It does NOT duplicate or alter participant-authored thoughts.
async function placePropositionBoard(choices,modeName){
  if(!choices.length)return;
  const ctx=propositionContext(),point=nearVisiblePlacement(),nodes=[],edges=[];
  const collectionId=`${ctx.state.projectId}-comparison-${Date.now()}`;
  try{
    for(const [i,{spec,svg}] of choices.entries()){
      const imagePng=await pngForVisual(svg,{compact:true});
      const sourceIds=spec.sourceIds||[];
      const src=ctx.state.nodes.find(n=>sourceIds.includes(n.id)&&n.type==='consequence')||ctx.state.nodes.find(n=>sourceIds.includes(n.id)&&n.type!=='input');
      const node=createNode({type:'note',label:spec.title,branchId:src?.branchId||ctx.state.activeBranchId,
        x:point.x+(i%3)*395,y:point.y+Math.floor(i/3)*390,
        meta:{artifactKind:'architectural-proposition',sourceMode:ctx.mode,sourceNodeIds:sourceIds,
          imagePng,visualSvg:svg,propositionSpec:spec,markdownDigest:propositionMarkdown(spec)+consultationActions(spec),
          provenance:'system',generationActivity:'generated',evidenceKind:'suggestion',
          hotspotId:ctx.mode==='aggregate'?src?.meta?.hotspotId||ctx.state.selectedHotspotId:ctx.state.selectedHotspotId,
          outputCreatedAt:new Date().toISOString(),comparisonCollection:collectionId}});
      nodes.push(node);
      if(src){const link=createEdge(src.id,node.id,{status:'provisional'});link.meta={artifact:true,relation:'visualises'};edges.push(link);}
    }
    const bank=JSON.parse(localStorage.getItem('tracework.projects.v3')||'{}');
    const proposed=structuredClone(ctx.state);
    proposed.nodes.push(...nodes);proposed.edges.push(...edges);
    bank[ctx.state.projectId]=proposed;
    if(JSON.stringify(bank).length>3800000)throw Error('The local project store is close to its limit. Export individual SVG sheets or back up your project instead.');
    const test='tracework-board-preflight';localStorage.setItem(test,JSON.stringify({bytes:JSON.stringify(bank).length,nodes:nodes.length}));localStorage.removeItem(test);
  }catch(e){toast('Comparison was not inserted: '+e.message);return;}
  checkpoint('place architectural comparison board');
  updateState(st=>{st.nodes.push(...nodes);st.edges.push(...edges);st.activeNodeId=nodes[0].id;});
  focusPathRootId=null;closeModal();renderWorkspace();
  toast(`${nodes.length} ${modeName.toLowerCase()} study images placed side by side on the map. Double-click any image to inspect or export it.`);
}
function openSavedArtifact(node){
  if(!node?.meta?.artifactKind)return;
  if(node.meta.artifactKind==='image-reference'){
    const data=node.meta.imagePng||node.meta.imageData||'';
    const stageId=node.meta.drawingStageId;
    if(stageId){
      const list=Array.isArray(getState().drawingSequence)?getState().drawingSequence:[];
      const idx=list.findIndex(d=>d.id===stageId);
      const stage=idx>=0?list[idx]:null;
      const prevStage=idx>0?list[idx-1]:null;
      const changeSummary=String(stage?.changeSummary||'').trim();
      const changeReasoning=String(stage?.changeReasoning||'').trim();
      const canOverlay=Boolean(stage?.overlayData||list.length>=2);
      openModal(`<div class="prop-modal drawing-stage-modal"><h2 id="modalTitle">${escapeHtml(node.label)}</h2><p class="prop-disclosure">Drawing Stage${idx>=0?` · Stage ${idx+1} of ${list.length}`:''} · ${escapeHtml((node.meta.sourceLabel||'Designer').replace(/^./,c=>c.toUpperCase()))}</p><div class="reference-large-preview"><img src="${data}" alt="${escapeHtml(node.label)}"></div>${changeSummary||changeReasoning?`<div class="inspector-drawing-change">${prevStage?`<p><strong>Comparing against Stage ${idx}:</strong> ${escapeHtml(prevStage.title||`Untitled drawing ${idx}`)}</p>`:''}${changeSummary?`<p><strong>What changed:</strong> ${escapeHtml(changeSummary)}</p>`:''}${changeReasoning?`<p><strong>Reasoning:</strong> ${escapeHtml(changeReasoning)}</p>`:''}</div>`:''}<p>${escapeHtml(node.meta.sourceReference||'No source description supplied')}</p><div class="modal-actions">${canOverlay?`<button type="button" class="secondary-button" id="compareOverlayFromPreview">Compare overlay</button>`:''}<button type="button" class="primary-button compact" id="editDrawingFromPreview">Edit drawing stage</button><button class="secondary-button" data-close-modal>Close</button></div></div>`,{onOpen:m=>{
        m.querySelector('#editDrawingFromPreview').onclick=()=>{closeModal();openDrawingStageModal({editId:stageId});};
        const ovBtn=m.querySelector('#compareOverlayFromPreview');
        if(ovBtn)ovBtn.onclick=()=>{closeModal();openDrawingOverlayModal(stageId);};
      }});
      return;
    }
    openModal(`<div class="prop-modal image-ref-modal"><h2 id="modalTitle">${escapeHtml(node.label)}</h2><p class="prop-disclosure">${escapeHtml((node.meta.sourceLabel||'Designer').replace(/^./,c=>c.toUpperCase()))} · Reference material; not a system-generated design.</p><div class="reference-large-preview"><img src="${data}" alt="${escapeHtml(node.label)}"></div><p>${escapeHtml(node.meta.sourceReference||'No source description supplied')}</p><div class="modal-actions"><button type="button" class="primary-button compact" id="editReferenceFromPreview">Edit reference</button><button class="secondary-button" data-close-modal>Close</button></div></div>`,{onOpen:m=>{
      m.querySelector('#editReferenceFromPreview').onclick=()=>{closeModal();openImageReferenceUploader({editNodeId:node.id});};
    }});
    return;
  }
  if(node.meta.artifactKind==='reasoning-digest'){
    const md=node.meta.markdownDigest||'';
    openModal(`<div class="prop-modal"><h2 id="modalTitle">${escapeHtml(node.label)}</h2><div class="prop-markdown">${escapeHtml(md)}</div><div class="modal-actions"><button type="button" class="secondary-button" id="artifactMdExport">Download Markdown</button><button type="button" class="secondary-button" data-close-modal>Close</button></div></div>`,{onOpen:m=>m.querySelector('#artifactMdExport').onclick=()=>fileDownload(md,'TRACEWORK-Reasoning-Digest.md','text/markdown')});return;
  }
  const svg=node.meta.visualSvg||'';
  const spec=node.meta.propositionSpec;
  openPropositionPreview(spec,svg,{saved:true});
}
function propositionPrintSheet(spec,svg){
  const win=window.open('','_blank');if(!win){toast('Allow pop-ups to print the proposition sheet.');return;}
  const annotations=(spec.annotations||[]).map(a=>`<li><strong>${escapeHtml(a.heading)}</strong> — ${escapeHtml(a.form)}<br><small>${a.grounded?'Recorded thought: '+escapeHtml(a.sourceText):'Visual assumption — not directly stated'}</small></li>`).join('');
  const doc=`<!doctype html><html><head><meta charset="utf-8"><title>TRACEWORK — Architectural Proposition Sheet</title><style>@page{size:A3 landscape;margin:12mm}body{font:14px/1.5 Arial,sans-serif;color:#23394b;margin:20px;background:#fff}header{display:flex;justify-content:space-between;border-bottom:1px solid #cdd8dc;margin-bottom:12px}h1{font-size:23px;margin:3px 0}main{display:grid;grid-template-columns:1.55fr 1fr;gap:20px}main svg{width:100%;height:auto}ol{padding-left:20px}li{margin:12px 0}small{color:#677581}.sub{color:#526d7d}button{padding:10px 15px;background:#23445a;border:none;color:#fff}@media print{button{display:none}body{margin:0}}@media(max-width:700px){main{display:block}}</style></head><body><header><div><p class="sub">TRACEWORK · ARCHITECTURAL PROPOSITION SHEET</p><h1>${escapeHtml(spec.title)}</h1></div><button onclick="print()">Print / Save PDF</button></header><main><div>${svg}</div><div><h2>Reasoning-to-form annotations</h2><ol>${annotations}</ol><p class="sub">${escapeHtml(spec.note)}</p><p class="sub">TRACEWORK produces an illustrative architectural interpretation, not a verified design or original participant drawing.</p></div></main></body></html>`;
  win.document.write(doc);win.document.close();win.focus();
}
function openPropositionPreview(spec,svg,{saved=false}={}){
  if(!spec||!svg){toast('This output has no visual data.');return;}
  const sourceInfo=`${spec.recordedClaims} linked feature${spec.recordedClaims===1?'':'s'} · ${spec.assumptions.length} disclosed visual assumption${spec.assumptions.length===1?'':'s'}`;
  openModal(`<div class="prop-modal"><h2 id="modalTitle">${escapeHtml(spec.title)}</h2><p class="prop-disclosure">${escapeHtml(sourceInfo)} · Exploratory axonometric, not to scale or structurally verified.</p><div class="prop-render" id="propRender"></div><div class="prop-annotation-list">${spec.annotations.map(a=>`<p><strong>${escapeHtml(a.heading)}:</strong> ${escapeHtml(a.grounded?a.sourceText:'Added as a visual assumption — '+a.form)}</p>`).join('')}</div><div class="modal-actions"><button type="button" class="secondary-button" id="propSaveSvg">Save SVG</button><button type="button" class="secondary-button" id="propPrint">Print rationale sheet</button><button type="button" class="secondary-button" id="propMarkdown">Markdown</button>${saved?'':`<button type="button" class="primary-button compact" id="propInsert">Insert as image node</button>`}<button type="button" class="secondary-button" data-close-modal>Close</button></div></div>`,{onOpen:m=>{
    m.querySelector('#propRender').innerHTML=svg;
    m.querySelector('#propSaveSvg').onclick=()=>fileDownload(svg,'TRACEWORK-Architectural-Proposition.svg','image/svg+xml;charset=utf-8');
    m.querySelector('#propPrint').onclick=()=>propositionPrintSheet(spec,svg);
    m.querySelector('#propMarkdown').onclick=()=>fileDownload(propositionMarkdown(spec)+consultationActions(spec),'TRACEWORK-Proposition-Rationale.md','text/markdown');
    const insert=m.querySelector('#propInsert');if(insert)insert.onclick=()=>insertOutputNode('architectural-proposition',{spec,svg,markdown:propositionMarkdown(spec)+consultationActions(spec)});
  }});
}
function propositionComparisonSheet(choices,scopeName){
  const win=window.open('','_blank');if(!win){toast('Please allow pop-ups to print the comparison.');return;}
  const cards=choices.map(({spec,svg},i)=>`<article><h2>${i+1}. ${escapeHtml(spec.title)}</h2><p>${escapeHtml(spec.layout)}</p>${svg}<p><strong>Source move:</strong> ${escapeHtml(spec.sourceStatement||'Not recorded')}</p><p>Documentary support: ${spec.documentedScore} points. Concept only; validation required.</p></article>`).join('');
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>TRACEWORK — Architectural Pathway Comparison</title><style>@page{size:A3 landscape;margin:10mm}body{font:12px Arial;color:#304851;margin:20px}header{display:flex;justify-content:space-between;align-items:center}h1{font-size:24px}main{display:grid;grid-template-columns:repeat(${Math.min(choices.length,3)},minmax(0,1fr));gap:12px}article{break-inside:avoid;border:1px solid #cad6d3;padding:8px}article svg{width:100%;height:auto}h2{font-size:15px}p{font-size:11px;line-height:1.4}button{background:#244858;color:white;border:0;padding:10px}@media print{button{display:none}body{margin:0}main{grid-template-columns:repeat(${Math.min(choices.length,3)},minmax(0,1fr))}}</style></head><body><header><h1>TRACEWORK — ${escapeHtml(scopeName)} · Pathway Comparison</h1><button onclick="print()">Print / Save PDF</button></header><p>Focus: complete pathway-specific design studies. Aggregate: conceptual architectural form translations. A geometric alternative may come from the same recorded path and is a system hypothesis. Documentary scores are not architectural quality. No output is a participant drawing.</p><main>${cards}</main></body></html>`);
  win.document.close();win.focus();
}
// D2 Visual: reference images are independently attributed, editable in size and exportable.
// G1: Drawing / Event Sequence (stored separately on state.drawingSequence; no new ontology node type).
function refreshTraceDashboard(){
  renderTraceDashboard(getState());
  bindTraceDrawingActions();
}
function bindTraceDrawingActions(){
  const root=document.getElementById('traceDashboard');
  if(!root)return;
  root.querySelector('#traceAddDrawingStageButton')?.addEventListener('click',()=>openDrawingStageModal());
  root.querySelector('#traceOpenOverlayCompareButton')?.addEventListener('click',()=>{
    const list=Array.isArray(getState().drawingSequence)?getState().drawingSequence:[];
    const target=list.length>=2?list[list.length-1]:list[0];
    if(target)openDrawingOverlayModal(target.id);
  });
  root.querySelectorAll('[data-overlay-drawing]').forEach(btn=>{
    btn.onclick=()=>openDrawingOverlayModal(btn.dataset.overlayDrawing);
  });
  root.querySelectorAll('[data-edit-drawing]').forEach(btn=>{
    btn.onclick=()=>openDrawingStageModal({editId:btn.dataset.editDrawing});
  });
  root.querySelectorAll('[data-record-change]').forEach(btn=>{
    btn.onclick=()=>openDrawingStageModal({editId:btn.dataset.recordChange,focusChange:true});
  });
  root.querySelectorAll('[data-move-drawing]').forEach(btn=>{
    btn.onclick=()=>moveDrawingStage(btn.dataset.moveDrawing,Number(btn.dataset.moveDir));
  });
  root.querySelectorAll('[data-delete-drawing]').forEach(btn=>{
    btn.onclick=()=>deleteDrawingStage(btn.dataset.deleteDrawing);
  });
  root.querySelectorAll('[data-export-site-map]').forEach(btn=>{
    btn.onclick=()=>openMapExport({initialScope:'site'});
  });
  root.querySelectorAll('[data-export-building-map]').forEach(btn=>{
    btn.onclick=()=>openMapExport({initialScope:'building',initialBuildingId:btn.dataset.exportBuildingMap});
  });
  root.querySelectorAll('[data-export-all-buildings-map]').forEach(btn=>{
    btn.onclick=()=>openMapExport({initialScope:'building',initialBuildingId:'__all__'});
  });
  root.querySelectorAll('[data-export-combined-map]').forEach(btn=>{
    btn.onclick=()=>openMapExport({initialScope:'combined'});
  });
}
function moveDrawingStage(id,dir){
  const list=Array.isArray(getState().drawingSequence)?getState().drawingSequence:[];
  const idx=list.findIndex(d=>d.id===id);
  const target=idx+dir;
  if(idx<0||target<0||target>=list.length)return;
  updateState(st=>{
    const arr=Array.isArray(st.drawingSequence)?[...st.drawingSequence]:[];
    const [moved]=arr.splice(idx,1);
    arr.splice(target,0,moved);
    st.drawingSequence=arr;
  });
  logEvent('Drawing stage moved',`Stage ${idx+1} → Stage ${target+1}`);
  flushProjectSave({withViewport:false});
  refreshTraceDashboard();
}
function deleteDrawingStage(id){
  const existing=(Array.isArray(getState().drawingSequence)?getState().drawingSequence:[]).find(d=>d.id===id);
  if(!existing)return;
  openModal(`<h2 id="modalTitle">Delete drawing stage?</h2><p>Remove <strong>${escapeHtml(existing.title||'this drawing stage')}</strong> from the Drawing / Event Sequence? Your reasoning nodes and connections stay untouched.</p><div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Cancel</button><button type="button" class="primary-button compact" id="confirmDeleteDrawingStage">Delete stage</button></div>`,{
    onOpen:m=>m.querySelector('#confirmDeleteDrawingStage').onclick=()=>{
      updateState(st=>{
        st.drawingSequence=(Array.isArray(st.drawingSequence)?st.drawingSequence:[]).filter(d=>d.id!==id);
      });
      logEvent('Drawing stage deleted',existing.title||'Untitled drawing');
      flushProjectSave({withViewport:false});
      closeModal();
      refreshTraceDashboard();
      toast('Drawing stage removed.');
    }
  });
}
// G3.1: Drawing Overlay Resize & Alignment — compare stages or inspect uploaded overlays with PowerPoint-style drag & corner resize.
function normalizeOverlayTransform(t){
  const clamp=(v,min,max,fb)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):fb;
  return {
    cx:clamp(Number(t?.cx),-0.5,1.5,0.5),
    cy:clamp(Number(t?.cy),-0.5,1.5,0.5),
    scale:clamp(Number(t?.scale),0.15,4.0,1)
  };
}
function roundOverlayTransform(t){
  const n=normalizeOverlayTransform(t);
  return {
    cx:Math.round(n.cx*10000)/10000,
    cy:Math.round(n.cy*10000)/10000,
    scale:Math.round(n.scale*10000)/10000
  };
}
function openDrawingOverlayModal(stageId=null){
  const list=Array.isArray(getState().drawingSequence)?getState().drawingSequence:[];
  if(!list.length){toast('Add a drawing stage first.');return;}
  let topIdx=stageId?list.findIndex(d=>d.id===stageId):list.length-1;
  if(topIdx<0)topIdx=list.length-1;
  let activeTop=list[topIdx];
  const hasOverlayLayer=()=>Boolean(activeTop?.overlayData);
  const canCompareStages=list.length>=2;
  if(!hasOverlayLayer()&&!canCompareStages){toast('Add a second drawing stage or attach a transparent overlay image to compare.');return;}
  let viewMode=hasOverlayLayer()?'layer':'stage';
  const defaultBaseId=()=>{
    if(activeTop?.overlayBaseId && list.some(d=>d.id===activeTop.overlayBaseId && d.id!==activeTop.id))return activeTop.overlayBaseId;
    if(topIdx>0)return list[topIdx-1].id;
    const other=list.find(d=>d.id!==activeTop.id);
    return other?other.id:'';
  };
  let baseId=defaultBaseId();
  let opacity=Number.isFinite(Number(activeTop?.overlayOpacity))?Math.max(0,Math.min(100,Number(activeTop.overlayOpacity))):50;
  let blendMode=activeTop?.overlayBlendMode==='normal'?'normal':'multiply';
  let baseTransform=normalizeOverlayTransform(activeTop?.overlayBaseTransform);
  let topTransform=normalizeOverlayTransform(activeTop?.overlayTopTransform);
  let selectedLayer='top';
  const optionsHtml=selectedId=>list.map((d,i)=>`<option value="${escapeHtml(d.id)}" ${d.id===selectedId?'selected':''}>Stage ${i+1}: ${escapeHtml((d.title||`Untitled drawing ${i+1}`).slice(0,48))}</option>`).join('');
  openModal(`<div class="prop-modal drawing-stage-modal drawing-overlay-modal">
    <h2 id="modalTitle">Drawing overlay viewer</h2>
    <p class="prop-disclosure">Inspect successive drawings transparently with adjustable opacity, blend mode, and corner-handle resize. Stage comparisons reuse existing images with zero extra storage.</p>
    <div class="drawing-overlay-mode-bar" id="overlayModeBar">
      <button type="button" class="drawing-overlay-mode-btn ${viewMode==='stage'?'active':''}" id="overlayModeStage" ${canCompareStages?'':'disabled'}>Stage comparison</button>
      <button type="button" class="drawing-overlay-mode-btn ${viewMode==='layer'?'active':''}" id="overlayModeLayer" ${hasOverlayLayer()?'':'disabled'}>Uploaded overlay layer</button>
    </div>
    <div class="drawing-overlay-controls">
      <label id="overlayBaseWrap">Base drawing (bottom)
        <select id="overlayBaseSelect">${optionsHtml(baseId)}</select>
      </label>
      <label>Active drawing (top)
        <select id="overlayTopSelect">${optionsHtml(activeTop.id)}</select>
      </label>
      <label>Overlay opacity
        <div class="drawing-overlay-slider-wrap">
          <input type="range" id="overlayOpacityRange" min="0" max="100" step="1" value="${opacity}">
          <span class="drawing-overlay-opacity-val" id="overlayOpacityVal">${opacity}%</span>
        </div>
      </label>
      <label>Blend mode
        <select id="overlayBlendSelect">
          <option value="multiply" ${blendMode==='multiply'?'selected':''}>Multiply (linework)</option>
          <option value="normal" ${blendMode==='normal'?'selected':''}>Normal (fade)</option>
        </select>
      </label>
    </div>
    <div class="drawing-overlay-transform-bar" id="overlayTransformBar">
      <button type="button" class="drawing-overlay-layer-btn active" id="overlayEditTopBtn">Adjust Top</button>
      <button type="button" class="drawing-overlay-layer-btn is-base" id="overlayEditBaseBtn">Adjust Base</button>
      <button type="button" class="drawing-overlay-layer-btn is-neutral" id="overlayHideFrameBtn">Hide frame</button>
      <button type="button" class="drawing-overlay-reset-btn" id="overlayResetFitBtn">Reset fit</button>
      <span class="drawing-overlay-transform-hint">Drag inside box to move · drag corners to resize</span>
    </div>
    <div class="drawing-overlay-viewport" id="overlayViewport">
      <img class="drawing-overlay-img is-base" id="overlayBaseImg" alt="Base drawing">
      <img class="drawing-overlay-img is-top" id="overlayTopImg" alt="Overlay drawing">
      <div class="drawing-overlay-selection" id="overlaySelectionBox">
        <span class="drawing-overlay-selection-tag" id="overlaySelectionTag">Top · 100%</span>
        <span class="drawing-overlay-handle is-nw" data-handle="nw" title="Resize from top-left"></span>
        <span class="drawing-overlay-handle is-ne" data-handle="ne" title="Resize from top-right"></span>
        <span class="drawing-overlay-handle is-sw" data-handle="sw" title="Resize from bottom-left"></span>
        <span class="drawing-overlay-handle is-se" data-handle="se" title="Resize from bottom-right"></span>
      </div>
    </div>
    <div class="drawing-overlay-legend" id="overlayLegend"></div>
    <div class="inspector-drawing-change" id="overlayNotes"></div>
    <div class="modal-actions">
      <button type="button" class="secondary-button" id="overlaySwapBtn" ${canCompareStages?'':'disabled'}>Swap base / top</button>
      <button type="button" class="secondary-button" id="overlayEditStageBtn">Edit drawing / attach overlay</button>
      <button type="button" class="primary-button compact" id="overlaySaveBtn">Save overlay settings</button>
      <button type="button" class="secondary-button" data-close-modal>Close</button>
    </div>
  </div>`,{onOpen:m=>{
    const viewport=m.querySelector('#overlayViewport');
    const baseSelect=m.querySelector('#overlayBaseSelect');
    const topSelect=m.querySelector('#overlayTopSelect');
    const baseWrap=m.querySelector('#overlayBaseWrap');
    const opacityRange=m.querySelector('#overlayOpacityRange');
    const opacityVal=m.querySelector('#overlayOpacityVal');
    const blendSelect=m.querySelector('#overlayBlendSelect');
    const baseImg=m.querySelector('#overlayBaseImg');
    const topImg=m.querySelector('#overlayTopImg');
    const selectionBox=m.querySelector('#overlaySelectionBox');
    const selectionTag=m.querySelector('#overlaySelectionTag');
    const editTopBtn=m.querySelector('#overlayEditTopBtn');
    const editBaseBtn=m.querySelector('#overlayEditBaseBtn');
    const hideFrameBtn=m.querySelector('#overlayHideFrameBtn');
    const resetFitBtn=m.querySelector('#overlayResetFitBtn');
    const legend=m.querySelector('#overlayLegend');
    const notes=m.querySelector('#overlayNotes');
    const modeStageBtn=m.querySelector('#overlayModeStage');
    const modeLayerBtn=m.querySelector('#overlayModeLayer');
    const swapBtn=m.querySelector('#overlaySwapBtn');
    const clampVal=(v,min,max)=>Math.max(min,Math.min(max,v));
    const getImageBox=(img,transform)=>{
      const vpW=viewport.clientWidth||1;
      const vpH=viewport.clientHeight||1;
      const nw=img?.naturalWidth||vpW;
      const nh=img?.naturalHeight||vpH;
      const fitRatio=Math.min(vpW/nw,vpH/nh);
      const fitW=nw*fitRatio;
      const fitH=nh*fitRatio;
      const w=fitW*transform.scale;
      const h=fitH*transform.scale;
      const left=transform.cx*vpW-w/2;
      const top=transform.cy*vpH-h/2;
      return {left,top,w,h,fitW,fitH,vpW,vpH};
    };
    const applyImgBox=(img,box)=>{
      img.style.left=`${box.left}px`;
      img.style.top=`${box.top}px`;
      img.style.width=`${box.w}px`;
      img.style.height=`${box.h}px`;
    };
    const layoutImages=()=>{
      const baseBox=getImageBox(baseImg,baseTransform);
      const topBox=getImageBox(topImg,topTransform);
      applyImgBox(baseImg,baseBox);
      applyImgBox(topImg,topBox);
      editTopBtn.classList.toggle('active',selectedLayer==='top');
      editBaseBtn.classList.toggle('active',selectedLayer==='base');
      hideFrameBtn.classList.toggle('active',selectedLayer==='none');
      if(selectedLayer==='none'){
        selectionBox.classList.add('is-hidden');
        selectionBox.classList.remove('is-base');
      }else{
        const isBase=selectedLayer==='base';
        const box=isBase?baseBox:topBox;
        const pct=Math.round((isBase?baseTransform.scale:topTransform.scale)*100);
        selectionBox.classList.remove('is-hidden');
        selectionBox.classList.toggle('is-base',isBase);
        selectionBox.style.left=`${box.left}px`;
        selectionBox.style.top=`${box.top}px`;
        selectionBox.style.width=`${box.w}px`;
        selectionBox.style.height=`${box.h}px`;
        selectionTag.textContent=`${isBase?'Base':'Top'} · ${pct}%`;
      }
    };
    const onResize=()=>{
      if(!viewport.isConnected){window.removeEventListener('resize',onResize);return;}
      layoutImages();
    };
    window.addEventListener('resize',onResize);
    baseImg.onload=layoutImages;
    topImg.onload=layoutImages;
    let drag=null;
    selectionBox.addEventListener('pointerdown',e=>{
      if(selectedLayer==='none'||e.button!==0)return;
      e.preventDefault();
      const handleEl=e.target.closest('.drawing-overlay-handle');
      const handle=handleEl?.dataset.handle||'move';
      const targetTransform=selectedLayer==='base'?baseTransform:topTransform;
      const targetImg=selectedLayer==='base'?baseImg:topImg;
      const box=getImageBox(targetImg,targetTransform);
      const vpRect=viewport.getBoundingClientRect();
      const cornerMap={
        se:{ax:box.left,ay:box.top,sx:1,sy:1},
        sw:{ax:box.left+box.w,ay:box.top,sx:-1,sy:1},
        ne:{ax:box.left,ay:box.top+box.h,sx:1,sy:-1},
        nw:{ax:box.left+box.w,ay:box.top+box.h,sx:-1,sy:-1}
      };
      drag={
        pointerId:e.pointerId,
        handle,
        layer:selectedLayer,
        startX:e.clientX,
        startY:e.clientY,
        startCx:targetTransform.cx,
        startCy:targetTransform.cy,
        vpRect,
        box,
        corner:cornerMap[handle]||null
      };
      try{selectionBox.setPointerCapture(e.pointerId);}catch(_){}
    });
    selectionBox.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.pointerId)return;
      const tObj=drag.layer==='base'?baseTransform:topTransform;
      const {vpW,vpH,fitW,fitH}=drag.box;
      if(drag.handle==='move'){
        tObj.cx=clampVal(drag.startCx+(e.clientX-drag.startX)/vpW,-0.5,1.5);
        tObj.cy=clampVal(drag.startCy+(e.clientY-drag.startY)/vpH,-0.5,1.5);
      }else if(drag.corner){
        const {ax,ay,sx,sy}=drag.corner;
        const px=e.clientX-drag.vpRect.left;
        const py=e.clientY-drag.vpRect.top;
        const denom=fitW*fitW+fitH*fitH||1;
        const proj=((px-ax)*sx*fitW+(py-ay)*sy*fitH)/denom;
        const newScale=clampVal(proj,0.15,4.0);
        const newW=newScale*fitW;
        const newH=newScale*fitH;
        tObj.scale=newScale;
        tObj.cx=clampVal((ax+sx*newW/2)/vpW,-0.5,1.5);
        tObj.cy=clampVal((ay+sy*newH/2)/vpH,-0.5,1.5);
      }
      layoutImages();
    });
    const endDrag=e=>{
      if(!drag||e.pointerId!==drag.pointerId)return;
      try{selectionBox.releasePointerCapture(e.pointerId);}catch(_){}
      drag=null;
    };
    selectionBox.addEventListener('pointerup',endDrag);
    selectionBox.addEventListener('pointercancel',endDrag);
    editTopBtn.onclick=()=>{selectedLayer='top';layoutImages();};
    editBaseBtn.onclick=()=>{selectedLayer='base';layoutImages();};
    hideFrameBtn.onclick=()=>{selectedLayer='none';layoutImages();};
    resetFitBtn.onclick=()=>{
      baseTransform={cx:0.5,cy:0.5,scale:1};
      topTransform={cx:0.5,cy:0.5,scale:1};
      layoutImages();
    };
    const render=()=>{
      const curList=Array.isArray(getState().drawingSequence)?getState().drawingSequence:[];
      const tIdx=curList.findIndex(d=>d.id===activeTop.id);
      const tStage=tIdx>=0?curList[tIdx]:activeTop;
      activeTop=tStage;
      const bIdx=curList.findIndex(d=>d.id===baseId);
      const bStage=bIdx>=0?curList[bIdx]:null;
      const stageHasOverlay=Boolean(tStage?.overlayData);
      modeStageBtn.disabled=!canCompareStages;
      modeLayerBtn.disabled=!stageHasOverlay;
      modeStageBtn.title=canCompareStages?'Stack two drawing stages from this sequence':'Add a second drawing stage to compare stages';
      modeLayerBtn.title=stageHasOverlay?'Stack this drawing beneath its uploaded transparent overlay PNG':'Locked: upload a transparent overlay PNG via Edit drawing / attach overlay first';
      if(viewMode==='layer'&&!stageHasOverlay&&canCompareStages)viewMode='stage';
      modeStageBtn.classList.toggle('active',viewMode==='stage');
      modeLayerBtn.classList.toggle('active',viewMode==='layer');
      baseWrap.style.display=viewMode==='stage'?'flex':'none';
      swapBtn.disabled=viewMode!=='stage'||!canCompareStages;
      if(viewMode==='layer'){
        baseImg.src=tStage?.imageData||'';
        topImg.src=tStage?.overlayData||'';
        legend.innerHTML=`<span>Base: Stage ${tIdx+1} · ${escapeHtml(tStage?.title||'Drawing')}</span><span>Top: Uploaded transparent overlay · ${opacity}% (${blendMode})</span>`;
      }else{
        baseImg.src=bStage?.imageData||'';
        topImg.src=tStage?.imageData||'';
        legend.innerHTML=`<span>Base: Stage ${bIdx+1} · ${escapeHtml(bStage?.title||'Base')}</span><span>Top: Stage ${tIdx+1} · ${escapeHtml(tStage?.title||'Overlay')} · ${opacity}% (${blendMode})</span>`;
      }
      topImg.style.opacity=(opacity/100).toFixed(2);
      topImg.style.mixBlendMode=blendMode;
      opacityVal.textContent=`${opacity}%`;
      const sum=String(tStage?.changeSummary||'').trim();
      const rsn=String(tStage?.changeReasoning||'').trim();
      if(sum||rsn){
        notes.style.display='block';
        notes.innerHTML=`${sum?`<p><strong>What changed (Stage ${tIdx+1}):</strong> ${escapeHtml(sum)}</p>`:''}${rsn?`<p><strong>Reasoning:</strong> ${escapeHtml(rsn)}</p>`:''}`;
      }else{
        notes.style.display='block';
        notes.innerHTML=`<p>No drawing change or reasoning recorded for Stage ${tIdx+1} yet.</p>`;
      }
      layoutImages();
    };
    modeStageBtn.onclick=()=>{if(!canCompareStages)return;viewMode='stage';render();};
    modeLayerBtn.onclick=()=>{if(!activeTop?.overlayData)return;viewMode='layer';render();};
    topSelect.onchange=()=>{
      const next=list.find(d=>d.id===topSelect.value);
      if(!next)return;
      activeTop=next;
      if(baseId===activeTop.id){
        const fallback=list.find(d=>d.id!==activeTop.id);
        baseId=fallback?fallback.id:'';
        baseSelect.value=baseId;
      }
      if(Number.isFinite(Number(next.overlayOpacity))){opacity=Math.max(0,Math.min(100,Number(next.overlayOpacity)));opacityRange.value=String(opacity);}
      if(next.overlayBlendMode==='normal'||next.overlayBlendMode==='multiply'){blendMode=next.overlayBlendMode;blendSelect.value=blendMode;}
      baseTransform=normalizeOverlayTransform(next.overlayBaseTransform);
      topTransform=normalizeOverlayTransform(next.overlayTopTransform);
      render();
    };
    baseSelect.onchange=()=>{baseId=baseSelect.value;render();};
    opacityRange.oninput=()=>{opacity=Number(opacityRange.value);render();};
    blendSelect.onchange=()=>{blendMode=blendSelect.value==='normal'?'normal':'multiply';render();};
    swapBtn.onclick=()=>{
      if(viewMode!=='stage'||!baseId||baseId===activeTop.id)return;
      const oldTopId=activeTop.id;
      const nextTop=list.find(d=>d.id===baseId);
      if(!nextTop)return;
      activeTop=nextTop;
      baseId=oldTopId;
      const prevBaseT=baseTransform;
      baseTransform=topTransform;
      topTransform=prevBaseT;
      topSelect.value=activeTop.id;
      baseSelect.value=baseId;
      render();
    };
    m.querySelector('#overlayEditStageBtn').onclick=()=>{closeModal();openDrawingStageModal({editId:activeTop.id});};
    m.querySelector('#overlaySaveBtn').onclick=()=>{
      updateState(draft=>{
        const arr=Array.isArray(draft.drawingSequence)?[...draft.drawingSequence]:[];
        const idx=arr.findIndex(d=>d.id===activeTop.id);
        if(idx>=0){
          arr[idx]={
            ...arr[idx],
            overlayBaseId:viewMode==='stage'?baseId:(arr[idx].overlayBaseId||''),
            overlayOpacity:opacity,
            overlayBlendMode:blendMode,
            overlayBaseTransform:roundOverlayTransform(baseTransform),
            overlayTopTransform:roundOverlayTransform(topTransform),
            updatedAt:new Date().toISOString()
          };
          draft.drawingSequence=arr;
        }
      });
      logEvent('Drawing overlay updated',`${activeTop.title||'Drawing'} · ${opacity}% ${blendMode}`);
      flushProjectSave({withViewport:false});
      refreshTraceDashboard();
      toast('Overlay settings saved.');
    };
    render();
    requestAnimationFrame(layoutImages);
  }});
}
function openDrawingStageModal({editId=null,focusChange=false}={}){
  const state=getState();
  if(!state.brief){toast('Open a project first.');return;}
  const list=Array.isArray(state.drawingSequence)?state.drawingSequence:[];
  const existingIdx=editId?list.findIndex(d=>d.id===editId):-1;
  const existing=existingIdx>=0?list[existingIdx]:null;
  const prevIdx=existing?existingIdx-1:list.length-1;
  const prevStage=prevIdx>=0?list[prevIdx]:null;
  const selected=(!existing&&state.activeNodeId)?state.nodes.find(n=>n.id===state.activeNodeId&&!n.meta?.artifactKind):null;
  const defaultScope=existing?.scope||(effectiveProjectWorkspace(state)==='site'?'site':(state.activeBuildingId?`building:${state.activeBuildingId}`:'project'));
  const defaultStage=existing?.reasoningStage||'consequence';
  const defaultLinkedNodeId=existing?.linkedNodeId||(selected?selected.id:'');
  const existingCanvasNode=existing?(state.nodes||[]).find(n=>n.id===existing.canvasNodeId||n.meta?.drawingStageId===existing.id):null;
  const compareHint=prevStage?`<p class="drawing-compare-hint">Comparing against <strong>Stage ${prevIdx+1}: ${escapeHtml(prevStage.title||`Untitled drawing ${prevIdx+1}`)}</strong></p>`:'';
  const changePlaceholder=prevStage?'e.g. Shifted courtyard entrance south to widen the shaded drop-off; optional':'No previous drawing yet — record the initial design move; optional';
  openModal(`<div class="prop-modal drawing-stage-modal"><h2 id="modalTitle">${existing?'Edit drawing stage':'Add drawing stage'}</h2><p class="prop-disclosure">Add a drawing stage (PNG, JPEG or WebP) to your Workspace and Drawing / Event Sequence. This is a visual source node, not an AI-generated proposition.</p>
  <div class="ref-upload-drop is-drawing-stage" id="drawingStageDrop" tabindex="0">${existing?'Keep the current drawing or choose a replacement. ':''}Drop an image here, paste from clipboard, or choose a PNG / JPEG / WebP file.<input type="file" id="drawingStageInput" accept="image/png,image/jpeg,image/webp"></div>
  <div class="ref-preview" id="drawingStagePreview"></div>
  <label>Node title <input id="drawingStageTitle" placeholder="e.g. Ground floor massing v1" maxlength="180"></label>
  <label>Origin <select id="drawingStageOrigin"><option value="designer">Designer work</option><option value="participant">Participant-supplied (with permission)</option><option value="tutor">Tutor / reviewer</option><option value="precedent">Published precedent</option><option value="observation">Observation</option><option value="other">Other recorded source</option></select></label>
  <label>Attribution or reference <textarea id="drawingStageSource" rows="2" placeholder="Author, context, date, source; optional"></textarea></label>
  ${compareHint}
  <label>What changed from previous drawing <textarea id="drawingStageChangeSummary" rows="2" placeholder="${changePlaceholder}"></textarea></label>
  <label>Reasoning behind this change <textarea id="drawingStageChangeReasoning" rows="2" placeholder="Why this change was made, linked constraint or evaluation; optional"></textarea></label>
  <details class="drawing-overlay-section" ${existing?.overlayData?'open':''}>
    <summary>Transparent overlay layer (optional)</summary>
    <p class="drawing-overlay-section-hint">Attach a transparent PNG/WebP trace or markup layer to stack directly over this drawing in the overlay viewer. Leave blank to compare stages directly.</p>
    <div class="drawing-overlay-drop" id="drawingOverlayDrop">
      <span>Choose or drop an optional overlay image (PNG / WebP / JPEG).</span>
      <input type="file" id="drawingOverlayInput" accept="image/png,image/webp,image/jpeg">
    </div>
    <div class="drawing-overlay-preview-row" id="drawingOverlayPreviewRow" style="display:none">
      <img class="drawing-overlay-preview-thumb" id="drawingOverlayPreviewImg" alt="Overlay layer preview">
      <button type="button" class="trace-drawing-btn is-danger" id="drawingOverlayRemoveBtn">Remove overlay</button>
    </div>
    <div class="drawing-overlay-defaults">
      <label>Default overlay opacity
        <div class="drawing-overlay-slider-wrap">
          <input type="range" id="drawingOverlayOpacity" min="0" max="100" step="1" value="${Number.isFinite(Number(existing?.overlayOpacity))?Math.max(0,Math.min(100,Number(existing.overlayOpacity))):50}">
          <span class="drawing-overlay-opacity-val" id="drawingOverlayOpacityVal">${Number.isFinite(Number(existing?.overlayOpacity))?Math.max(0,Math.min(100,Number(existing.overlayOpacity))):50}%</span>
        </div>
      </label>
      <label>Default blend mode
        <select id="drawingOverlayBlend">
          <option value="multiply" ${existing?.overlayBlendMode==='normal'?'':'selected'}>Multiply (linework)</option>
          <option value="normal" ${existing?.overlayBlendMode==='normal'?'selected':''}>Normal (fade)</option>
        </select>
      </label>
    </div>
  </details>
  <div class="modal-actions"><button type="button" class="primary-button" id="drawingStageSave" ${existing?.imageData?'':'disabled'}>${existing?'Save changes':'Add drawing stage'}</button><button type="button" class="secondary-button" data-close-modal>Cancel</button></div></div>`,{
    onOpen:m=>{
      let data=existing?.imageData||null;
      let overlayData=existing?.overlayData||'';
      const drop=m.querySelector('#drawingStageDrop'),fileInput=m.querySelector('#drawingStageInput'),preview=m.querySelector('#drawingStagePreview'),save=m.querySelector('#drawingStageSave');
      const overlayDrop=m.querySelector('#drawingOverlayDrop'),overlayInput=m.querySelector('#drawingOverlayInput'),overlayRow=m.querySelector('#drawingOverlayPreviewRow'),overlayImg=m.querySelector('#drawingOverlayPreviewImg'),overlayRemove=m.querySelector('#drawingOverlayRemoveBtn');
      const overlayOpacityInput=m.querySelector('#drawingOverlayOpacity'),overlayOpacityVal=m.querySelector('#drawingOverlayOpacityVal'),overlayBlendSelect=m.querySelector('#drawingOverlayBlend');
      const syncOverlayPreview=()=>{
        if(overlayData){overlayImg.src=overlayData;overlayRow.style.display='flex';}
        else{overlayImg.removeAttribute('src');overlayRow.style.display='none';}
      };
      overlayOpacityInput.oninput=()=>{overlayOpacityVal.textContent=`${overlayOpacityInput.value}%`;};
      overlayRemove.onclick=()=>{overlayData='';overlayInput.value='';syncOverlayPreview();};
      const processOverlayFile=file=>{
        if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)){toast('Please choose a PNG, WebP or JPEG overlay image.');return;}
        if(file.size>10_000_000){toast('Overlay image is too large (maximum 10 MB).');return;}
        const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{
          const canvas=document.createElement('canvas');const k=Math.min(1,900/Math.max(img.width,img.height));canvas.width=Math.max(1,Math.round(img.width*k));canvas.height=Math.max(1,Math.round(img.height*k));
          const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);
          let encoded=canvas.toDataURL('image/png');
          if(encoded.length>360000){encoded=canvas.toDataURL('image/webp',0.78);}
          if(encoded.length>360000){encoded=canvas.toDataURL('image/webp',0.5);}
          if(encoded.length>360000){toast('Overlay image is too large for reliable local storage. Export a smaller transparent PNG.');return;}
          overlayData=encoded;syncOverlayPreview();
        };img.onerror=()=>{URL.revokeObjectURL(url);toast('Overlay image could not be decoded.');};img.src=url;
      };
      overlayInput.onchange=()=>processOverlayFile(overlayInput.files[0]);
      overlayDrop.ondragover=e=>{e.preventDefault();overlayDrop.classList.add('dragover');};
      overlayDrop.ondragleave=()=>overlayDrop.classList.remove('dragover');
      overlayDrop.ondrop=e=>{e.preventDefault();overlayDrop.classList.remove('dragover');processOverlayFile(e.dataTransfer.files[0]);};
      if(existing){
        if(data){const img=document.createElement('img');img.src=data;img.alt='Current drawing stage';preview.append(img);}
        m.querySelector('#drawingStageTitle').value=existing.title||'';
        m.querySelector('#drawingStageOrigin').value=existing.origin||existingCanvasNode?.meta?.sourceLabel||'designer';
        m.querySelector('#drawingStageSource').value=existing.sourceReference||'';
        m.querySelector('#drawingStageChangeSummary').value=existing.changeSummary||'';
        m.querySelector('#drawingStageChangeReasoning').value=existing.changeReasoning||'';
      }
      syncOverlayPreview();
      if(focusChange){setTimeout(()=>m.querySelector('#drawingStageChangeSummary')?.focus(),30);}
      const processFile=file=>{
        if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)){toast('Please choose a PNG, JPEG or WebP image.');return;}
        if(file.size>15_000_000){toast('Image is too large (maximum 15 MB).');return;}
        const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{
          const canvas=document.createElement('canvas');const k=Math.min(1,900/Math.max(img.width,img.height));canvas.width=Math.max(1,Math.round(img.width*k));canvas.height=Math.max(1,Math.round(img.height*k));
          const context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);
          data=canvas.toDataURL('image/jpeg',.72);if(data.length>760000){data=canvas.toDataURL('image/jpeg',.48);}
          if(data.length>760000){toast('Image is too large for reliable local storage. Try a smaller image.');data=null;return;}
          preview.innerHTML='';const display=document.createElement('img');display.src=data;display.alt='Selected drawing preview';preview.append(display);
          if(!m.querySelector('#drawingStageTitle').value.trim())m.querySelector('#drawingStageTitle').value=file.name.replace(/\.[^.]+$/,'');
          save.disabled=false;
        };img.onerror=()=>{URL.revokeObjectURL(url);toast('Image could not be decoded.');};img.src=url;
      };
      fileInput.onchange=()=>processFile(fileInput.files[0]);
      drop.ondragover=e=>{e.preventDefault();drop.classList.add('dragover');};
      drop.ondragleave=()=>drop.classList.remove('dragover');
      drop.ondrop=e=>{e.preventDefault();drop.classList.remove('dragover');processFile(e.dataTransfer.files[0]);};
      m.addEventListener('paste',e=>{const file=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'))?.getAsFile();if(file){e.preventDefault();processFile(file);}});
      save.onclick=()=>{
        if(!data)return;
        const st=getState();
        const title=m.querySelector('#drawingStageTitle').value.trim()||`Drawing stage ${list.length+1}`;
        const origin=m.querySelector('#drawingStageOrigin').value||'designer';
        const sourceReference=m.querySelector('#drawingStageSource').value.trim();
        const changeSummary=m.querySelector('#drawingStageChangeSummary').value.trim();
        const changeReasoning=m.querySelector('#drawingStageChangeReasoning').value.trim();
        const stageId=existing?.id||`drw-${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
        const linkedNode=defaultLinkedNodeId?st.nodes.find(n=>n.id===defaultLinkedNodeId&&!n.meta?.artifactKind):null;
        const canvasMeta={
          artifactKind:'image-reference',
          drawingStageId:stageId,
          imagePng:data,
          sourceMode:workspaceMapMode,
          sourceNodeIds:linkedNode?[linkedNode.id]:[],
          sourceLabel:origin,
          sourceReference,
          provenance:origin==='precedent'?'other':origin==='participant'?'other':origin==='observation'?'designer':origin,
          evidenceKind:origin==='precedent'?'precedent':origin==='observation'?'observation':'drawing',
          generationActivity:'imported',
          hotspotId:st.selectedHotspotId,
          outputCreatedAt:existingCanvasNode?.meta?.outputCreatedAt||new Date().toISOString(),
          nodeSizes:existingCanvasNode?.meta?.nodeSizes||{original:{width:340,height:320}}
        };
        let canvasNode=null;
        if(!existingCanvasNode){
          const point=nearVisiblePlacement();
          canvasNode=createNode({type:'note',label:title,x:point.x,y:point.y,branchId:linkedNode?.branchId||st.activeBranchId,meta:canvasMeta});
        }
        const record={
          id:stageId,
          title,
          scope:defaultScope,
          reasoningStage:defaultStage,
          linkedNodeId:defaultLinkedNodeId,
          canvasNodeId:existingCanvasNode?.id||canvasNode?.id||'',
          origin,
          note:existing?.note||'',
          changeSummary,
          changeReasoning,
          overlayData,
          overlayBaseId:existing?.overlayBaseId||'',
          overlayOpacity:Math.max(0,Math.min(100,Number(overlayOpacityInput?.value??50))),
          overlayBlendMode:overlayBlendSelect?.value==='normal'?'normal':'multiply',
          sourceReference,
          imageData:data,
          createdAt:existing?.createdAt||new Date().toISOString(),
          updatedAt:new Date().toISOString()
        };
        try{
          const staged=structuredClone(st);
          const arr=Array.isArray(staged.drawingSequence)?[...staged.drawingSequence]:[];
          if(existing){const i=arr.findIndex(d=>d.id===existing.id);if(i>=0)arr[i]=record;}else arr.push(record);
          staged.drawingSequence=arr;
          if(existingCanvasNode){
            const idx=staged.nodes.findIndex(n=>n.id===existingCanvasNode.id);
            if(idx>=0)staged.nodes[idx]={...staged.nodes[idx],label:title,meta:{...staged.nodes[idx].meta,...canvasMeta}};
          }else if(canvasNode){
            staged.nodes.push(canvasNode);
          }
          if(JSON.stringify(staged).length>maxProjectStorageBytes())throw Error('Project would exceed the safe browser storage budget. Export JSON and use smaller images.');
        }catch(err){toast('Drawing stage not saved: '+err.message);return;}
        checkpoint(existing?'edit drawing stage':'add drawing stage');
        updateState(draft=>{
          const arr=Array.isArray(draft.drawingSequence)?[...draft.drawingSequence]:[];
          if(existing){const i=arr.findIndex(d=>d.id===existing.id);if(i>=0)arr[i]=record;}else arr.push(record);
          draft.drawingSequence=arr;
          if(existingCanvasNode){
            const target=draft.nodes.find(n=>n.id===existingCanvasNode.id);
            if(target){target.label=title;target.meta={...target.meta,...canvasMeta};draft.activeNodeId=target.id;}
          }else if(canvasNode){
            draft.nodes.push(canvasNode);
            draft.activeNodeId=canvasNode.id;
            if(linkedNode){const edge=createEdge(linkedNode.id,canvasNode.id,{status:'provisional'});edge.meta={artifact:true,relation:'references'};draft.edges.push(edge);}
          }
        });
        logEvent(existing?'Drawing stage updated':'Drawing stage added',title);
        focusPathRootId=null;
        flushProjectSave({withViewport:false});
        closeModal();
        renderWorkspace();
        refreshTraceDashboard();
        toast(existing?'Drawing stage updated.':'Drawing stage added to Workspace and sequence.');
      };
    }
  });
}
function openImageReferenceUploader({initialFile=null,linkedSourceId=null,replaceNodeId=null,editNodeId=null}={}){
 if(!getState().brief){toast('Open a project first.');return;}
 openModal(`<div class="prop-modal image-ref-modal"><h2 id="modalTitle">${editNodeId?'Edit Image / Reference':replaceNodeId?'Replace Image / Reference':'Add Image / Reference'}</h2><p class="prop-disclosure">Add a sketch, drawing, precedent, observation or your own photograph. This is a source node, not an AI-generated proposition.</p>
 <div class="ref-upload-drop is-image-ref" id="refUploadDrop" tabindex="0">${editNodeId?'Keep the current image or choose a replacement. ':''}Drop an image here, paste from clipboard, or choose a PNG / JPEG / WebP file.<input type="file" id="refUploadInput" accept="image/png,image/jpeg,image/webp"></div>
 <div class="ref-preview" id="refUploadPreview"></div>
 <label>Node title <input id="refUploadTitle" placeholder="e.g. Sketch of a sheltered threshold" maxlength="180"></label>
 <label>Origin <select id="refUploadSource"><option value="designer">Designer work</option><option value="participant">Participant-supplied (with permission)</option><option value="tutor">Tutor / reviewer</option><option value="precedent">Published precedent</option><option value="observation">Observation</option><option value="other">Other recorded source</option></select></label>
 <label>Attribution or reference <textarea id="refUploadCitation" rows="2" placeholder="Author, context, date, source; optional"></textarea></label>
 <div class="modal-actions"><button type="button" class="primary-button" id="refUploadSave" disabled>Add reference node</button><button type="button" class="secondary-button" data-close-modal>Cancel</button></div></div>`,{onOpen:m=>{
   let data=null;const drop=m.querySelector('#refUploadDrop'),fileInput=m.querySelector('#refUploadInput'),preview=m.querySelector('#refUploadPreview'),save=m.querySelector('#refUploadSave');
   const processFile=file=>{
     if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)){toast('Please choose a PNG, JPEG or WebP image.');return;}
     if(file.size>15_000_000){toast('Image is too large (maximum 15 MB).');return;}
     const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{
       const canvas=document.createElement('canvas');const k=Math.min(1,900/Math.max(img.width,img.height));canvas.width=Math.max(1,Math.round(img.width*k));canvas.height=Math.max(1,Math.round(img.height*k));
       const context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);
       data=canvas.toDataURL('image/jpeg',.72);if(data.length>760000){data=canvas.toDataURL('image/jpeg',.48);}
       if(data.length>760000){toast('Image is too large for reliable local storage. Try a smaller image.');data=null;return;}
       preview.innerHTML='';const display=document.createElement('img');display.src=data;display.alt='Selected reference preview';preview.append(display);
       if(!m.querySelector('#refUploadTitle').value.trim())m.querySelector('#refUploadTitle').value=file.name.replace(/\.[^.]+$/,'');
       save.disabled=false;
     };img.onerror=()=>{URL.revokeObjectURL(url);toast('Image could not be decoded.');};img.src=url;
   };
   fileInput.onchange=()=>processFile(fileInput.files[0]);
   drop.ondragover=e=>{e.preventDefault();drop.classList.add('dragover');};
   drop.ondragleave=()=>drop.classList.remove('dragover');
   drop.ondrop=e=>{e.preventDefault();drop.classList.remove('dragover');processFile(e.dataTransfer.files[0]);};
   const onPaste=e=>{const file=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'))?.getAsFile();if(file){e.preventDefault();processFile(file);}};
   m.addEventListener('paste',onPaste);
   // Dropping or pasting directly on the workspace opens this same review dialog.
   // Attribution stays user-controlled; no file is inserted without confirmation.
   if(initialFile)processFile(initialFile);
   const originalReference=(replaceNodeId||editNodeId)?getState().nodes.find(n=>n.id===(replaceNodeId||editNodeId)&&n.meta?.artifactKind==='image-reference'):null;
   if(originalReference){
     if(editNodeId){
       // Keep the existing binary image until the user explicitly replaces it.
       data=originalReference.meta?.imagePng||originalReference.meta?.imageData||null;
       if(data){const img=document.createElement('img');img.src=data;img.alt='Current reference';preview.append(img);save.disabled=false;}
     }
     m.querySelector('#refUploadTitle').value=originalReference.label;
     m.querySelector('#refUploadSource').value=originalReference.meta?.sourceLabel||'designer';
     m.querySelector('#refUploadCitation').value=originalReference.meta?.sourceReference||'';
     save.textContent=editNodeId?'Save reference changes':'Replace reference image';
   }
   save.onclick=()=>{ 
     if(!data)return;
     const state=getState(),point=nearVisiblePlacement(),selected=state.nodes.find(n=>n.id===(linkedSourceId||state.activeNodeId)&&!n.meta?.artifactKind);
     const provenance=m.querySelector('#refUploadSource').value,citation=m.querySelector('#refUploadCitation').value.trim(),label=m.querySelector('#refUploadTitle').value.trim()||'Untitled image / reference';
     const node=createNode({type:'note',label,x:point.x,y:point.y,branchId:selected?.branchId||state.activeBranchId,
       meta:{artifactKind:'image-reference',imagePng:data,sourceMode:workspaceMapMode,sourceNodeIds:selected?[selected.id]:[],sourceLabel:provenance,sourceReference:citation,
       provenance:provenance==='precedent'?'other':provenance==='participant'?'other':provenance==='observation'?'designer':provenance,
       evidenceKind:provenance==='precedent'?'precedent':provenance==='observation'?'observation':'drawing',generationActivity:'imported',hotspotId:state.selectedHotspotId,
       outputCreatedAt:new Date().toISOString(),nodeSizes:{original:{width:340,height:320}}}});
     // Verify browser storage capacity before adding a binary record or replacing one.
     try{const staged=structuredClone(state);if(originalReference){const idx=staged.nodes.findIndex(n=>n.id===originalReference.id);if(idx>=0)staged.nodes[idx]={...staged.nodes[idx],label,meta:{...staged.nodes[idx].meta,imagePng:data,sourceLabel:provenance,sourceReference:citation}};}else staged.nodes.push(node);if(JSON.stringify(staged).length>maxProjectStorageBytes())throw Error('Project would exceed the safe browser storage budget. Export JSON and use smaller images.');}
     catch(e){toast('Reference not inserted: '+e.message);return;}
     checkpoint(originalReference?'replace image or reference':'add image or reference');
     updateState(st=>{
       if(originalReference){const existing=st.nodes.find(n=>n.id===originalReference.id);if(existing){existing.label=label;existing.meta={...existing.meta,imagePng:data,sourceLabel:provenance,sourceReference:citation};st.activeNodeId=existing.id;}return;}
       st.nodes.push(node);st.activeNodeId=node.id;
       if(selected){const edge=createEdge(selected.id,node.id,{status:'provisional'});edge.meta={artifact:true,relation:'references'};st.edges.push(edge);}
     });focusPathRootId=null;closeModal();renderWorkspace();toast(originalReference?'Reference updated. Existing connections preserved.':'Image / Reference added. Drag the lower-right corner to resize it.');
   };
 }});
}
function openArchitecturalPropositions({startTab='digest'}={}){
  if(!getState().brief){toast('Open a project first.');return;}
  const ctx=propositionContext(),modeName=ctx.mode==='focus-path'?'Focus Path':ctx.mode==='focus-map'?'Focus Map':'Aggregate Map';
  const showAggregate=ctx.mode==='aggregate';
  // Aggregate translates the WHOLE project. Presentation-only hotspot/chunk/status
  // filters must not silently turn a multi-path project into one isolated form.
  const propositionEvidence=showAggregate?aggregateTrace(ctx.state,{ignoreFilters:true}):ctx.visible;
  const count=propositionEvidence.nodes.filter(n=>!n.meta?.artifactKind).length;
  if(!count){toast('Select and develop a reasoning trace before generating an architectural proposition.');return;}
  const all=showAggregate
    ?aggregateFormOptions(ctx.state,propositionEvidence,{min:3,max:5})
    :supportedOptions(ctx.state,propositionEvidence,36,{selectedRootId:ctx.mode==='focus-path'?focusPathRootId:null});
  let layout='all',showCount=showAggregate?Math.min(5,all.length):all.length,selected=0;
  const scopeExplain=ctx.mode==='focus-path'
    ?'Focus Path: choose one recorded reasoning chain and develop a coordinated spatial scheme from its documented moves. A shared Input does not merge different designs.'
    :ctx.mode==='focus-map'
    ?'Focus Map: each reasoning pathway develops into a complete design study with relevant spatial decisions brought together. Compare the alternatives directly or place them side by side on the map.'
    :'Aggregate Map: explore 3–5 spatial propositions drawn from project-wide reasoning. Each is an interpretive form study rather than a verified design. Alternatives and assumptions are clearly labelled.';
  openModal(`<div class="prop-modal"><h2 id="modalTitle">Architectural Propositions · ${modeName}</h2><p class="prop-disclosure">${escapeHtml(scopeExplain)}</p><div class="prop-inline-actions" style="margin:8px 0"><button type="button" class="secondary-button compact" id="configureImageModel">Connect image model (optional)</button><span class="prop-disclosure">Offline studies are procedural; unique AI images require a separately configured model service.</span></div>${!showAggregate && ctx.state.nodes.filter(n=>n.type==='consequence'&&n.status!=='rejected').length>1?`<div class="prop-aggregate-invite"><span>Currently showing ${escapeHtml(modeName)} pathways.</span><button type="button" class="secondary-button compact" id="propOpenAggregate">Compare 3–5 Aggregate forms →</button></div>`:''}<div class="prop-view-switch" role="tablist" aria-label="Architectural propositions output"><button type="button" class="prop-view-tab active" data-prop-tab="digest" role="tab" aria-selected="true">Reasoning Summary</button><button type="button" class="prop-view-tab" data-prop-tab="visual" role="tab" aria-selected="false">Design Studies</button></div><div id="propOutput" class="prop-option-list" role="tabpanel" aria-live="polite"></div><div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Close</button></div></div>`,{onOpen:m=>{
    const output=m.querySelector('#propOutput');let choices=[];
    const jumpToAggregate=m.querySelector('#propOpenAggregate');
    if(jumpToAggregate)jumpToAggregate.onclick=()=>{closeModal();setWorkspaceMapMode('aggregate');openArchitecturalPropositions({startTab:'visual'});};
    const configure=m.querySelector('#configureImageModel');
    configure.onclick=()=>{
      const endpoint=window.prompt('Enter your deployed HTTPS Cloudflare Worker URL ending /generate. Do NOT enter an OpenAI API key. Leave blank for offline drawings.',sessionStorage.getItem('tracework.model.endpoint')||'');
      if(endpoint===null)return;
      if(endpoint.trim()&&!/^https:\/\/[^\s]+\/generate\/?$/i.test(endpoint.trim())){toast('Enter an HTTPS Worker endpoint ending /generate. Never paste an API key.');return;}
      if(endpoint.trim()){
        const token=window.prompt('Enter the personal access token configured on your model backend. It stays in this browser session, not your project JSON.','');
        if(token===null)return;
        sessionStorage.setItem('tracework.model.endpoint',endpoint.trim());sessionStorage.setItem('tracework.model.token',token);
        toast('Image service endpoint saved for this browser session. Generate one study explicitly to control costs.');
      }else{sessionStorage.removeItem('tracework.model.endpoint');sessionStorage.removeItem('tracework.model.token');toast('Offline diagram mode enabled.');}
    };
    const showMarkdown=()=>{
      const markdown=consultationMarkdown(ctx.state,scopedDigest(ctx),ctx.visible);
      output.innerHTML=`<section class="prop-digest-preview"><div class="prop-digest-heading"><h3>${escapeHtml(modeName)} · Reasoning Summary</h3><span>Based on the current recorded trace</span></div><div class="prop-markdown">${escapeHtml(markdown)}</div><div class="prop-inline-actions"><button type="button" class="secondary-button compact" id="propMdSave">Download Markdown</button><button type="button" class="primary-button compact" id="propMdInsert">Place summary on map</button></div></section>`;
      output.querySelector('#propMdSave').onclick=()=>fileDownload(markdown,`TRACEWORK-${ctx.mode}-Summary.md`,'text/markdown');
      output.querySelector('#propMdInsert').onclick=()=>insertOutputNode('reasoning-digest',{markdown,title:`${modeName} · Reasoning Summary`});
    };
    const showDetail=i=>{
      selected=i;const {spec,svg}=choices[i];
      output.innerHTML=`<div class="prop-comparison-tools"><button type="button" class="secondary-button compact" id="propBackToAll">← Back to all ${choices.length} options</button>${choices.length>1?`<label class="prop-choose-label">Pathway <select id="propChoosePath">${choices.map((x,j)=>`<option value="${j}" ${j===i?'selected':''}>${j+1} · ${escapeHtml(x.spec.concept)}</option>`).join('')}</select></label>`:''}</div><h3>${escapeHtml(spec.title)}</h3><p class="prop-disclosure">${escapeHtml(spec.architecture||'Architectural Project')} · ${(spec.isCompleteScheme??spec.fullPavilion)?'Complete design study from one pathway':'Exploratory massing study from project reasoning'}: ${escapeHtml(spec.layout)}. ${spec.translation==='speculative'?'This geometry is a system-proposed alternative. ':''}Documented support ${spec.documentedScore} points; not structurally, climatically or spatially verified.</p><div class="prop-render" id="propDetailRender"></div><div class="prop-annotation-list">${spec.annotations.map(a=>`<p><strong>${escapeHtml(a.heading)}:</strong> ${escapeHtml(a.form)}<br><em>${escapeHtml(a.grounded?'Recorded source: '+a.sourceText:'System assumption — needs designer review')}</em></p>`).join('')}</div><div class="prop-inline-actions"><button type="button" class="secondary-button compact" id="propSaveSingleSvg">Save SVG</button><button type="button" class="secondary-button compact" id="propPrintSingle">Print rationale sheet</button><button type="button" class="secondary-button compact" id="propMdSingle">Markdown rationale</button><button type="button" class="secondary-button compact" id="propCopyPrompt">Copy full-trace image prompt</button><button type="button" class="primary-button compact" id="propGenerateModel">Generate with image model</button><button type="button" class="primary-button compact" id="propInsertSingle">Insert image node</button></div>`;
      output.querySelector('#propDetailRender').innerHTML=svg;
      output.querySelector('#propCopyPrompt').onclick=async()=>{
        const prompt=traceImagePrompt(ctx.state,spec);
        try{await navigator.clipboard.writeText(prompt);toast('Full reasoning prompt copied.');}
        catch{window.prompt('Copy this full-trace prompt:',prompt);}
      };
      output.querySelector('#propGenerateModel').onclick=async()=>{
        const endpoint=sessionStorage.getItem('tracework.model.endpoint');
        if(!endpoint){toast('Connect an image model first, or copy the generated prompt.');return;}
        if(!window.confirm('Generate a model image? This sends the current brief and selected reasoning text to your configured external model service. Only proceed with material you are permitted to share, especially participant records. Model usage may incur costs.'))return;
        const button=output.querySelector('#propGenerateModel');button.disabled=true;button.textContent='Generating new image…';
        try{
          const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','X-Tracework-Token':sessionStorage.getItem('tracework.model.token')||''},body:JSON.stringify({prompt:traceImagePrompt(ctx.state,spec)})});
          const data=await res.json();if(!res.ok||!data.image)throw new Error(data.error||'Image request failed');
          if(!/^data:image\/(png|jpeg|webp);base64,/.test(data.image))throw Error('Image response was invalid');
          // Reduce network-generated rasters before embedding them in project JSON.
          const image=await new Promise((resolve,reject)=>{
            const img=new Image();img.onload=()=>{
              const c=document.createElement('canvas'),k=Math.min(1,1100/Math.max(img.width,img.height));
              c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
              c.getContext('2d').drawImage(img,0,0,c.width,c.height);
              resolve(c.toDataURL('image/jpeg',.66));
            };img.onerror=()=>reject(Error('The model image could not be decoded.'));img.src=data.image;
          });
          const newSvg=generatedImagePlate(spec,image);
          choices[i].svg=newSvg;choices[i].modelGenerated=true;
          showDetail(i);toast('New model-generated architectural image ready. Review assumptions before using.');
        }catch(e){button.disabled=false;button.textContent='Generate with image model';toast('Generation unavailable: '+e.message);}
      };
      output.querySelector('#propBackToAll').onclick=()=>renderComparison();
      const chooser=output.querySelector('#propChoosePath');if(chooser)chooser.onchange=()=>showDetail(Number(chooser.value));
      output.querySelector('#propSaveSingleSvg').onclick=()=>fileDownload(choices[i].svg,`TRACEWORK-${spec.strategy}-Proposition.svg`,'image/svg+xml;charset=utf-8');
      output.querySelector('#propPrintSingle').onclick=()=>propositionPrintSheet(spec,choices[i].svg);
      output.querySelector('#propMdSingle').onclick=()=>fileDownload(propositionMarkdown(spec)+consultationActions(spec),`TRACEWORK-${spec.strategy}-Rationale.md`,'text/markdown');
      output.querySelector('#propInsertSingle').onclick=()=>insertOutputNode('architectural-proposition',{spec,svg:choices[i].svg,markdown:propositionMarkdown(spec)+consultationActions(spec)});
    };
    const renderComparison=()=>{
      const view=choices.slice(0,showCount);
      if(!view.length){output.innerHTML='<p class="prop-disclosure">This trace does not yet contain a documented spatial move. Add a Spatial Consequence to generate a source-led proposal rather than an arbitrary building.</p>';return;}
      const tied=showAggregate?all.filter(x=>x.score===view.at(-1)?.spec.documentedScore).length:0;
      output.innerHTML=`<div class="prop-comparison-tools"><div><strong>${view.length} ${showAggregate?'distinct architectural massing studies':'complete pathway design studies'}</strong><p class="prop-disclosure">${showAggregate?`Three to five differentiated massing studies from project reasoning. The system may suggest alternative geometry from the same original thought; those options are not new participant records.`:`Each selectable path produces one complete design study, combining documented secondary moves rather than showing disconnected gestures.`}</p></div><div class="prop-inline-actions"><button type="button" class="secondary-button compact ${layout==='all'?'prop-active-layout':''}" id="propAllLayout">Compare side by side</button><button type="button" class="secondary-button compact ${layout==='single'?'prop-active-layout':''}" id="propSingleLayout">One at a time</button>${showAggregate&&all.length>3?`<button type="button" class="secondary-button compact" id="propToggleAll">${showCount===3?'Show up to 5':'Show 3'}</button>`:''}<button type="button" class="secondary-button compact" id="propPrintCompare">Print comparison</button><button type="button" class="primary-button compact" id="propPlaceBoard">Place design studies on map ↗</button></div></div><div class="prop-grid ${layout==='single'?'prop-grid-single':'prop-grid-compare'}">${(layout==='single'?view.slice(selected,selected+1):view).map((x,index)=>{const i=layout==='single'?selected:index;return `<article class="prop-option"><div class="prop-option-heading"><strong>${showAggregate?'MASSING STUDY '+(i+1):'PATHWAY STUDY '+(i+1)}</strong><span>${x.spec.translation==='speculative'?'System alternative':`${x.spec.documentedScore} trace points`}</span></div><div class="prop-thumb" data-visual-index="${i}"></div><h3>${escapeHtml(x.spec.concept)}</h3><p class="prop-source-line"><b>Spatial move:</b> ${escapeHtml(x.spec.sourceStatement||'No recorded spatial move')}</p><p class="prop-disclosure">${escapeHtml(x.spec.architecture||'Architectural Project')} · ${x.spec.recordedClaims} sourced features · ${x.spec.assumptions.length} stated assumptions ${(x.spec.isCompleteScheme??x.spec.fullPavilion)?`· ${(x.spec.secondaryMoves||[]).length} other spatial move(s)`:''}</p><div class="prop-inline-actions"><button type="button" class="primary-button compact" data-prop-index="${i}">Inspect, export or insert →</button></div></article>`;}).join('')}</div>${layout==='single'&&view.length>1?`<div class="prop-inline-actions"><button type="button" id="propPrevSingle" class="secondary-button compact">← Previous</button><button type="button" id="propNextSingle" class="secondary-button compact">Next →</button></div>`:''}<p class="prop-disclosure">Trace scores describe documentary completeness, never design merit. Drawings are source-linked design studies, not replicas of participant work or validated built projects.</p>`;
      output.querySelector('#propAllLayout').onclick=()=>{layout='all';renderComparison();};
      output.querySelector('#propSingleLayout').onclick=()=>{layout='single';selected=Math.min(selected,view.length-1);renderComparison();};
      const toggler=output.querySelector('#propToggleAll');if(toggler)toggler.onclick=()=>{showCount=showCount===3?Math.min(5,all.length):3;selected=0;renderComparison();};
      output.querySelector('#propPrintCompare').onclick=()=>propositionComparisonSheet(view,modeName);
      output.querySelector('#propPlaceBoard').onclick=()=>placePropositionBoard(view,modeName);
      if(layout==='single'&&view.length>1){output.querySelector('#propPrevSingle').onclick=()=>{selected=(selected-1+view.length)%view.length;renderComparison();};output.querySelector('#propNextSingle').onclick=()=>{selected=(selected+1)%view.length;renderComparison();};}
      output.querySelectorAll('[data-visual-index]').forEach(el=>{
        el.innerHTML=choices[Number(el.dataset.visualIndex)].svg;
        // Keep the ENTIRE plate in previews. Previous viewBox cropping concealed
        // almost half the diagram, especially on smaller laptop displays.
        const drawing=el.querySelector('svg');
        if(drawing){drawing.setAttribute('preserveAspectRatio','xMidYMid meet');drawing.setAttribute('aria-label','Complete conceptual design study; open for the full-size sheet');}
      });
      output.querySelectorAll('[data-prop-index]').forEach(button=>button.onclick=()=>showDetail(Number(button.dataset.propIndex)));
    };
    const showVisual=()=>{
      if(!all.length){output.innerHTML='<p class="prop-disclosure">No documented spatial consequence is available yet. Record a spatial move to produce a source-linked design study.</p>';return;}
      if(!choices.length)choices=all.map((opt,i)=>{const spec=makePropositionSpec({state:ctx.state,scoped:propositionEvidence,mode:ctx.mode,option:opt,ordinal:i+1});return {spec,svg:renderPropositionSVG(spec)};});
      renderComparison();
    };
    const switchView=view=>{
      m.querySelectorAll('[data-prop-tab]').forEach(button=>{
        const active=button.dataset.propTab===view;
        button.classList.toggle('active',active);
        button.setAttribute('aria-selected',String(active));
      });
      if(view==='digest')showMarkdown();else showVisual();
    };
    m.querySelectorAll('[data-prop-tab]').forEach(button=>button.onclick=()=>switchView(button.dataset.propTab));
    switchView(startTab==='visual'?'visual':'digest');
  }});
}

function confirmRejectBranch(branchId,node){
  openModal(`<h2 id="modalTitle">Reject this path?</h2><p>The path will stay visible in the reasoning history and can be restored later. Shared source language and other branches will remain active.</p><div class="modal-actions"><button class="secondary-button" data-close-modal>Keep path</button><button class="danger-button" id="confirmRejectPath">Reject path</button></div>`,{onOpen:m=>m.querySelector('#confirmRejectPath').onclick=()=>{
    updateState(s=>rejectBranch(s,branchId)); logEvent('Path rejected',node?.label||'Retained in project history'); closeModal(); renderWorkspace(); toast('Path rejected — select it to restore.');
  }});
}

function confirmReturnHome(){
  flushProjectSave({withViewport:true});
  openModal(`<h2 id="modalTitle">Return to home?</h2><p>Your current trace is saved in this browser. Going home closes the active workspace session. Pathway Bank, My Trace and Discussion stay accessible, and the project can be reopened from Your traces.</p><div class="modal-actions"><button class="secondary-button" data-close-modal>Stay here</button><button class="primary-button compact" id="confirmHome">Go home</button></div>`,{onOpen:m=>m.querySelector('#confirmHome').onclick=()=>{closeModal();resetState();selectedEdgeId=null;selectedNodeIds.clear();traceIssueNodeIds.clear();showLanding();}});
}

function confirmLeaveForAbout(){
  flushProjectSave({withViewport:true});
  openModal(`<h2 id="modalTitle">Open About?</h2><p>Your current trace is saved locally before you leave the workspace.</p><div class="modal-actions"><button class="secondary-button" data-close-modal>Stay here</button><button class="primary-button compact" id="confirmAbout">Open About</button></div>`,{onOpen:m=>m.querySelector('#confirmAbout').onclick=()=>{window.location.href='about.html';}});
}

function confirmResetLocalData(){
  openModal(`<h2 id="modalTitle">Reset local TRACEWORK data?</h2><p>This removes traces saved in this browser and clears the current workspace. This cannot be undone. It also resets tutorial progress on this browser. Examples will not be restored automatically, but the Short and Long buttons can add them later. Export any original traces to JSON before resetting.</p><div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="danger-button" id="confirmResetData">Reset local data</button></div>`,{onOpen:m=>m.querySelector('#confirmResetData').onclick=()=>{
    const ok=clearAllProjects();
    if(!ok){toast('Could not clear local data.');return;}
    resetTutorialProgress();
    resetState();
    closeModal();
    els.briefLanding.value='';
    if(els.projectNameLanding)els.projectNameLanding.value='';
    setSaveStatus('Local data reset',false);
    renderProjectShelf();
    updateStorageReadout();
    showLanding();
    toast('Local TRACEWORK data cleared.');
  }});
}

function mapFileSlug(text,fallback='map',max=32){
  const slug=String(text||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,max).replace(/-+$/g,'');
  return slug||fallback;
}
function currentViewTrace(state){
  const baseScoped=workspaceTrace(state);
  const rootId=focusPathRootId && baseScoped.nodes.some(n=>n.id===focusPathRootId)?focusPathRootId:null;
  const pathScoped=rootId?focusTraceAround(baseScoped,rootId):baseScoped;
  return workspaceMapMode==='focus'&&rootId?focusArrangedTrace(state,pathScoped):pathScoped;
}
function buildingExportTargets(state){
  const allNodes=Array.isArray(state.nodes)?state.nodes:[];
  const buildings=projectBuildings(state);
  const assignedIds=new Set(buildings.map(b=>b.id));
  const targets=buildings.map(b=>({
    id:b.id,
    name:b.name||'Untitled building',
    isUnassigned:false,
    nodes:allNodes.filter(n=>!isSiteNode(state,n)&&n.meta?.buildingId===b.id)
  }));
  const unassigned=allNodes.filter(n=>!isSiteNode(state,n)&&(!n.meta?.buildingId||!assignedIds.has(n.meta.buildingId)));
  if(unassigned.length){
    targets.push({id:'__unassigned__',name:'Unassigned (Building Design)',isUnassigned:true,nodes:unassigned});
  }
  return targets;
}
function buildingFileSuffix(target){
  if(!target||target.isUnassigned)return 'building-unassigned-map';
  const slug=mapFileSlug(target.name,'building',32);
  return slug.startsWith('building')?`${slug}-map`:`building-${slug}-map`;
}
function buildingLabelForNode(state,node){
  if(!node||isSiteNode(state,node))return '';
  const bid=node?.meta?.buildingId||'';
  if(!bid)return 'Unassigned';
  const match=projectBuildings(state).find(b=>b.id===bid);
  return match?.name||'Unassigned';
}
function buildingSelectionFileSuffix(targets,isAll=false){
  const list=Array.isArray(targets)?targets.filter(Boolean):[];
  if(!list.length)return 'building-map';
  if(isAll && list.length>1)return 'all-buildings-map';
  if(list.length===1)return buildingFileSuffix(list[0]);
  return 'selected-buildings-map';
}
function buildScopedJsonExport(liveState,{scope,buildingTarget=null,buildingTargets=null,isAllBuildings=false,viewLabel='',omitRejected=true,nodeIds=[],edgeIds=[],fileSuffix='map'}={}){
  const cloned=structuredClone(liveState);
  if(scope==='full' && !omitRejected)return cloned;
  const nodeIdSet=new Set(nodeIds);
  const edgeIdSet=new Set(edgeIds);
  const rawNodes=Array.isArray(cloned.nodes)?cloned.nodes:[];
  const rawEdges=Array.isArray(cloned.edges)?cloned.edges:[];
  const exportedNodes=rawNodes.filter(n=>nodeIdSet.has(n.id));
  const exportedEdges=rawEdges.filter(e=>edgeIdSet.has(e.id)&&nodeIdSet.has(e.source)&&nodeIdSet.has(e.target));
  const hasSite=exportedNodes.some(n=>isSiteNode(cloned,n));
  const hasBuilding=exportedNodes.some(n=>!isSiteNode(cloned,n));
  const referencedHotspotIds=new Set(exportedNodes.map(n=>n.meta?.hotspotId).filter(Boolean));
  const referencedDrawingStageIds=new Set(exportedNodes.map(n=>n.meta?.drawingStageId).filter(Boolean));
  const rawHotspots=Array.isArray(cloned.hotspots)?cloned.hotspots:[];
  const exportedHotspots=scope==='full'
    ?rawHotspots
    :rawHotspots.filter(h=>{
      if(!h)return false;
      if(scope==='site')return h.projectWorkspace==='site'||referencedHotspotIds.has(h.id);
      if(scope==='building')return h.projectWorkspace!=='site'||referencedHotspotIds.has(h.id);
      if(scope==='combined')return referencedHotspotIds.has(h.id)||h.projectWorkspace==='site'||(hasBuilding&&h.projectWorkspace!=='site');
      return referencedHotspotIds.has(h.id)||(hasSite&&h.projectWorkspace==='site')||(hasBuilding&&h.projectWorkspace!=='site');
    });
  const originalSiteName=String(liveState.siteName||'').trim();
  const originalSiteLocation=String(liveState.siteLocation||'').trim();
  const clearSiteFields=()=>{
    cloned.siteName='';
    cloned.siteLocation='';
    cloned.siteInformation={observations:'',planningConstraints:'',sourceReferences:''};
  };
  let scopeLabel=viewLabel||'Current view';
  let scopeSuffixLabel=viewLabel||'Current view';
  let exportedBuildingId=null;
  let exportedBuildingName='';
  let exportedBuildingIds=[];
  let exportedBuildingNames=[];
  let namedBuildingIds=new Set();
  const isAllFlag=Boolean(scope==='building' && isAllBuildings && ((Array.isArray(buildingTargets)?buildingTargets.length:0)>1));
  if(scope==='full'){
    scopeLabel='Full project (rejected hidden)';
    scopeSuffixLabel='Full project';
  }else if(scope==='combined'){
    const targets=Array.isArray(buildingTargets)&&buildingTargets.length?buildingTargets:(buildingTarget?[buildingTarget]:[]);
    namedBuildingIds=new Set(targets.filter(t=>t&&!t.isUnassigned).map(t=>t.id));
    const keptBuildings=(Array.isArray(cloned.buildings)?cloned.buildings:[]).filter(b=>namedBuildingIds.has(b.id));
    cloned.buildings=keptBuildings;
    cloned.projectWorkspace=keptBuildings.length?'building':'site';
    cloned.activeBuildingId=keptBuildings.some(b=>b.id===liveState.activeBuildingId)?liveState.activeBuildingId:(keptBuildings[0]?.id||null);
    exportedBuildingIds=keptBuildings.map(b=>b.id);
    exportedBuildingNames=targets.map(t=>t?.name||'Building Design');
    if(targets.length===1){
      const single=targets[0];
      exportedBuildingId=single&&!single.isUnassigned?single.id:null;
      exportedBuildingName=single?.name||'Building Design';
      scopeLabel=viewLabel||`Site + ${exportedBuildingName} — Combined map`;
      scopeSuffixLabel=`Site + ${exportedBuildingName}`;
    }else{
      exportedBuildingName=exportedBuildingNames.join(' + ');
      scopeLabel=viewLabel||'Combined Project map';
      scopeSuffixLabel='Combined map';
    }
  }else if(scope==='site'){
    cloned.projectWorkspace='site';
    cloned.buildings=[];
    cloned.activeBuildingId=null;
    scopeLabel='Site Analysis map';
    scopeSuffixLabel='Site Analysis';
  }else if(scope==='building'){
    const targets=Array.isArray(buildingTargets)&&buildingTargets.length?buildingTargets:(buildingTarget?[buildingTarget]:[]);
    namedBuildingIds=new Set(targets.filter(t=>t&&!t.isUnassigned).map(t=>t.id));
    const keptBuildings=(Array.isArray(cloned.buildings)?cloned.buildings:[]).filter(b=>namedBuildingIds.has(b.id));
    cloned.projectWorkspace='building';
    cloned.buildings=keptBuildings;
    cloned.activeBuildingId=keptBuildings.some(b=>b.id===liveState.activeBuildingId)?liveState.activeBuildingId:(keptBuildings[0]?.id||null);
    exportedBuildingIds=keptBuildings.map(b=>b.id);
    exportedBuildingNames=targets.map(t=>t?.name||'Building Design');
    if(targets.length===1){
      const single=targets[0];
      exportedBuildingId=single&&!single.isUnassigned?single.id:null;
      exportedBuildingName=single?.name||'Building Design';
      scopeLabel=`${exportedBuildingName} — Building Design map`;
      scopeSuffixLabel=exportedBuildingName;
    }else if(isAllFlag){
      exportedBuildingName='All buildings';
      scopeLabel='All buildings — Building Design map';
      scopeSuffixLabel='All buildings';
    }else{
      exportedBuildingName=exportedBuildingNames.join(' + ');
      scopeLabel=`${exportedBuildingName||'Selected buildings'} — Building Design map`;
      scopeSuffixLabel='Selected buildings';
    }
    clearSiteFields();
  }else{
    const exportedBuildingIdsSet=new Set(exportedNodes.filter(n=>!isSiteNode(cloned,n)&&n.meta?.buildingId).map(n=>n.meta.buildingId));
    const keptBuildings=(Array.isArray(cloned.buildings)?cloned.buildings:[]).filter(b=>exportedBuildingIdsSet.has(b.id));
    cloned.buildings=keptBuildings;
    cloned.projectWorkspace=hasSite&&!hasBuilding?'site':'building';
    cloned.activeBuildingId=keptBuildings.some(b=>b.id===liveState.activeBuildingId)?liveState.activeBuildingId:(keptBuildings[0]?.id||null);
    if(!hasSite)clearSiteFields();
    scopeLabel=viewLabel||'Current view';
    scopeSuffixLabel=viewLabel||'Current view';
  }
  const rawDrawings=Array.isArray(cloned.drawingSequence)?cloned.drawingSequence:[];
  const filteredDrawings=rawDrawings.filter(item=>{
    if(!item)return false;
    if(scope==='full')return true;
    if(referencedDrawingStageIds.has(item.id))return true;
    if(item.linkedNodeId&&nodeIdSet.has(item.linkedNodeId))return true;
    const dScope=String(item.scope||'project');
    if(scope==='site')return dScope==='site';
    if(scope==='building')return dScope.startsWith('building:')&&namedBuildingIds.has(dScope.slice('building:'.length));
    if(scope==='combined')return dScope==='site'||dScope==='project'||(dScope.startsWith('building:')&&namedBuildingIds.has(dScope.slice('building:'.length)));
    return (hasSite&&dScope==='site')||(hasBuilding&&dScope.startsWith('building:')&&(cloned.buildings||[]).some(b=>dScope===`building:${b.id}`));
  });
  const exportedDrawingIds=new Set(filteredDrawings.map(d=>d.id).filter(Boolean));
  const exportedDrawings=filteredDrawings.map(item=>{
    let updated=item;
    if(item.linkedNodeId&&!nodeIdSet.has(item.linkedNodeId))updated={...updated,linkedNodeId:null};
    if(item.canvasNodeId&&!nodeIdSet.has(item.canvasNodeId))updated={...updated,canvasNodeId:null};
    if(item.overlayBaseId&&!exportedDrawingIds.has(item.overlayBaseId))updated={...updated,overlayBaseId:null};
    return updated;
  });
  const rawComments=Array.isArray(cloned.comments)?cloned.comments:[];
  const exportedComments=rawComments.filter(c=>!c?.nodeId||nodeIdSet.has(c.nodeId));
  const exportedAt=new Date().toISOString();
  const nextHotspotId=exportedHotspots.some(h=>h.id===liveState.selectedHotspotId)
    ?liveState.selectedHotspotId
    :(exportedHotspots.find(h=>referencedHotspotIds.has(h.id))?.id||exportedHotspots[0]?.id||null);
  cloned.projectId=`${liveState.projectId||'tw'}-${fileSuffix}`;
  cloned.projectName=`${liveState.projectName||'TRACEWORK'} — ${scopeSuffixLabel}`;
  cloned.nodes=exportedNodes;
  cloned.edges=exportedEdges;
  cloned.hotspots=exportedHotspots;
  cloned.drawingSequence=exportedDrawings;
  cloned.comments=exportedComments;
  cloned.selectedHotspotId=nextHotspotId;
  cloned.activeNodeId=nodeIdSet.has(liveState.activeNodeId)?liveState.activeNodeId:null;
  delete cloned.uiViewport;
  cloned.updatedAt=exportedAt;
  cloned.history=[{
    id:`event-${Date.now()}-exp`,
    action:'Scoped map exported',
    detail:`${scopeLabel} (${exportedNodes.length} nodes, ${exportedEdges.length} connections${omitRejected?', rejected hidden':''})`,
    time:exportedAt
  }];
  cloned.exportMeta={
    kind:'scoped-map-export',
    scope,
    scopeLabel,
    buildingId:exportedBuildingId,
    buildingName:exportedBuildingName,
    buildingIds:exportedBuildingIds,
    buildingNames:exportedBuildingNames,
    allBuildings:isAllFlag,
    viewLabel:viewLabel||scopeLabel,
    omitRejected:Boolean(omitRejected),
    exportedAt,
    sourceProjectId:liveState.projectId||'',
    sourceProjectName:liveState.projectName||'TRACEWORK',
    siteName:originalSiteName,
    siteLocation:originalSiteLocation,
    counts:{
      nodes:exportedNodes.length,
      edges:exportedEdges.length,
      crossMapEdges:exportedEdges.filter(e=>{
        const src=exportedNodes.find(n=>n.id===e.source);
        const tgt=exportedNodes.find(n=>n.id===e.target);
        return Boolean(src&&tgt&&isSiteNode(cloned,src)!==isSiteNode(cloned,tgt));
      }).length,
      hotspots:exportedHotspots.length,
      drawingStages:exportedDrawings.length
    }
  };
  return cloned;
}
function openMapExport({initialScope=null,initialBuildingId=null}={}){
  const state=getState();
  if(!state.nodes?.length){toast('Add a reasoning node before exporting a map.');return;}
  const allNodes=Array.isArray(state.nodes)?state.nodes:[];
  const siteNodes=allNodes.filter(n=>isSiteNode(state,n));
  const buildingTargets=buildingExportTargets(state);
  const nonEmptyTargets=buildingTargets.filter(t=>t.nodes.length>0);
  const totalBuildingNodes=buildingTargets.reduce((sum,t)=>sum+t.nodes.length,0);
  const currentTrace=currentViewTrace(state);
  const hasCurrentNodes=currentTrace.nodes.length>0;
  const hasCombinedPairs=siteNodes.length>0 && nonEmptyTargets.length>=2;
  if(initialScope==='site' && !siteNodes.length){
    toast('Add at least one Site Analysis node before exporting a Site Analysis map.');
    return;
  }
  if(initialScope==='building' && !totalBuildingNodes){
    toast('Add at least one Building Design node before exporting a Building Design map.');
    return;
  }
  const currentLabel=workspaceMapMode==='aggregate'
    ?`Aggregate ${aggregateArrangeBlend===100?'Arrange':'Original'} Map`
    :workspaceMapMode==='workspace'
      ?`Field ${aggregateArrangeBlend===100?'Arrange':'Original'} Map`
      :`${focusPathRootId?'Focus Path':'Focus Map'} · ${focusArrangeMode?'Arrange':'Original'}`;
  let selectedBuildingId='';
  if(initialBuildingId==='__all__' && nonEmptyTargets.length>=2){
    selectedBuildingId='__all__';
  }else if(initialBuildingId && buildingTargets.some(t=>t.id===initialBuildingId)){
    selectedBuildingId=initialBuildingId;
  }else if(activeBuilding(state)?.id && buildingTargets.some(t=>t.id===activeBuilding(state).id && t.nodes.length>0)){
    selectedBuildingId=activeBuilding(state).id;
  }else{
    selectedBuildingId=(nonEmptyTargets[0]||buildingTargets[0])?.id||'';
  }
  let selectedCombinedKey='__full__';
  const multiSelectedIds=new Set(nonEmptyTargets.map(t=>t.id));
  let activeScope='current';
  if(initialScope==='combined'){
    activeScope='combined';
  }else if(initialScope==='site'){
    activeScope='site';
  }else if(initialScope==='building'){
    activeScope='building';
  }else if(workspaceMapMode==='aggregate' && hasCurrentNodes){
    activeScope='current';
  }else if(effectiveProjectWorkspace(state)==='site' && siteNodes.length>0){
    activeScope='site';
  }else if(effectiveProjectWorkspace(state)==='building' && totalBuildingNodes>0){
    activeScope='building';
  }else if(hasCurrentNodes){
    activeScope='current';
  }else if(siteNodes.length>0){
    activeScope='site';
  }else{
    activeScope='building';
  }
  const siteName=String(state.siteName||'').trim();
  const siteLocation=String(state.siteLocation||'').trim();
  const siteSubtitleParts=[siteName,siteLocation].filter(Boolean);
  const siteSubtitle=siteSubtitleParts.length?`Site: ${siteSubtitleParts.join(' · ')}`:'';
  const currentDisabledAttr=hasCurrentNodes?'':' disabled title="No nodes are currently visible in Workspace."';
  const siteDisabledAttr=siteNodes.length?'':' disabled title="Add Site Analysis nodes to export a Site Analysis map."';
  const buildingDisabledAttr=totalBuildingNodes?'':' disabled title="Add Building Design nodes to export a Building Design map."';
  const combinedOptionsHtml=hasCombinedPairs
    ?`<option value="__full__" selected>Full map — Site + all buildings (${allNodes.length} node${allNodes.length===1?'':'s'})</option>`
      +nonEmptyTargets.map(t=>`<option value="pair:${escapeHtml(t.id)}">Site + ${escapeHtml(t.name)} (${siteNodes.length+t.nodes.length} node${siteNodes.length+t.nodes.length===1?'':'s'})</option>`).join('')
    :'';
  const multiBuildingOptionsHtml=nonEmptyTargets.length>=2
    ?`<option value="__all__"${selectedBuildingId==='__all__'?' selected':''}>All buildings (${totalBuildingNodes} node${totalBuildingNodes===1?'':'s'})</option><option value="__multi__"${selectedBuildingId==='__multi__'?' selected':''}>Multiple buildings (choose)…</option>`
    :'';
  const buildingOptionsHtml=multiBuildingOptionsHtml+buildingTargets.map(t=>`<option value="${escapeHtml(t.id)}"${t.id===selectedBuildingId?' selected':''}>${escapeHtml(t.name)} (${t.nodes.length} node${t.nodes.length===1?'':'s'})</option>`).join('');
  const buildingChecklistHtml=buildingTargets.map(t=>`<label class="map-export-building-check-item${t.nodes.length?'':' is-empty'}"><input type="checkbox" data-building-check="${escapeHtml(t.id)}"${multiSelectedIds.has(t.id)?' checked':''}${t.nodes.length?'':' disabled'}><span>${escapeHtml(t.name)}</span><small>${t.nodes.length}</small></label>`).join('');
  // Preview uses a separate SVG snapshot; it does not change saved node positions,
  // map filters, branching history, or any existing workspace state.
  openModal(`<h2 id="modalTitle">Export reasoning map</h2>
    <div class="map-export-scope-bar" role="group" aria-label="Map export scope">
      <button type="button" class="map-export-scope-btn is-combined${activeScope==='combined'?' active':''}" data-export-scope="combined">Full / Combined map (${allNodes.length})</button>
      <button type="button" class="map-export-scope-btn${activeScope==='current'?' active':''}" data-export-scope="current"${currentDisabledAttr}>Current view</button>
      <button type="button" class="map-export-scope-btn is-site${activeScope==='site'?' active':''}" data-export-scope="site"${siteDisabledAttr}>Site Analysis map (${siteNodes.length})</button>
      <button type="button" class="map-export-scope-btn is-building${activeScope==='building'?' active':''}" data-export-scope="building"${buildingDisabledAttr}>Building map (${totalBuildingNodes})</button>
    </div>
    <div class="map-export-combined-row" id="exportCombinedRow"${activeScope==='combined'&&hasCombinedPairs?'':' hidden'}>
      <label for="exportCombinedSelect">Combined scope</label>
      <select id="exportCombinedSelect" aria-label="Select full or combined map scope">${combinedOptionsHtml}</select>
    </div>
    <div class="map-export-building-row" id="exportBuildingRow"${activeScope==='building'?'':' hidden'}>
      <label for="exportBuildingSelect">Building</label>
      <select id="exportBuildingSelect" aria-label="Select building or buildings to export">${buildingOptionsHtml}</select>
    </div>
    <div class="map-export-building-checklist" id="exportBuildingChecklist"${activeScope==='building'&&selectedBuildingId==='__multi__'?'':' hidden'}>
      <div class="map-export-building-check-head">
        <span>Choose buildings</span>
        <span class="map-export-building-check-actions">
          <button type="button" class="secondary-button compact" id="exportBuildingsSelectAll">Select all</button>
          <button type="button" class="secondary-button compact" id="exportBuildingsClear">Clear</button>
        </span>
      </div>
      <div class="map-export-building-check-grid">${buildingChecklistHtml}</div>
    </div>
    <p id="exportScopeDesc"></p>
    <div class="map-export-options">
      <label class="map-export-toggle"><input type="checkbox" id="exportHideRejected" checked><span><strong>Hide rejected pathways</strong><small>Leave rejected reasoning in the TRACEWORK project; exclude it from this export only.</small></span></label>
      <label class="map-export-toggle"><input type="checkbox" id="exportAutoArrange" checked><span><strong>Automatically arrange export</strong><small>Create a clean, connected presentation layout without moving your saved nodes.</small></span></label>
      <label class="map-export-toggle" id="exportIncludeMetaWrap"><input type="checkbox" id="exportIncludeMeta" checked><span><strong id="exportIncludeMetaTitle">Include site title banner &amp; legend</strong><small id="exportIncludeMetaDesc">Add a presentation title block${siteName||siteLocation?' (with Site name/location)':''} and ontology/wire legend for boards and slides.</small></span></label>
    </div>
    <div class="map-export-preview-actions"><button class="primary-button compact" id="exportPreviewButton" type="button">Preview map</button><span id="exportPreviewStatus" role="status">No preview generated yet.</span></div>
    <div class="map-export-preview" id="exportPreviewArea" hidden><div id="exportPreviewArtwork" class="map-export-preview-artwork"></div></div>
    <div class="export-map-choice-grid"><button type="button" class="secondary-button export-map-choice" data-map-format="svg" disabled><strong>SVG · Editable vector</strong><small>For Illustrator, Inkscape and large boards</small></button>
    <button type="button" class="secondary-button export-map-choice" data-map-format="png" disabled><strong>PNG · High-resolution image</strong><small>For presentations and documentation</small></button>
    <button type="button" class="secondary-button export-map-choice" data-map-format="pdf" disabled><strong>PDF · Vector print</strong><small>A3 landscape, choose Save as PDF in Chrome</small></button>
    <button type="button" class="secondary-button export-map-choice" data-map-format="json" disabled><strong>JSON · Scoped trace data</strong><small>Re-importable TRACEWORK data for this map/view only</small></button></div>
    <p class="export-map-note">The preview is the version that will be exported. Hidden branches and auto-arranged positions are <strong>not</strong> deleted or saved back to the project.</p>
    <div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Close</button></div>`,{onOpen:m=>{
    const scopeBtns=[...m.querySelectorAll('[data-export-scope]')];
    const combinedRow=m.querySelector('#exportCombinedRow');
    const combinedSelect=m.querySelector('#exportCombinedSelect');
    const buildingRow=m.querySelector('#exportBuildingRow');
    const buildingSelect=m.querySelector('#exportBuildingSelect');
    const buildingChecklist=m.querySelector('#exportBuildingChecklist');
    const buildingCheckInputs=[...m.querySelectorAll('[data-building-check]')];
    const selectAllBtn=m.querySelector('#exportBuildingsSelectAll');
    const clearBtn=m.querySelector('#exportBuildingsClear');
    const scopeDesc=m.querySelector('#exportScopeDesc');
    const hide=m.querySelector('#exportHideRejected'),arrange=m.querySelector('#exportAutoArrange');
    const includeMeta=m.querySelector('#exportIncludeMeta'),includeMetaWrap=m.querySelector('#exportIncludeMetaWrap');
    const includeMetaTitle=m.querySelector('#exportIncludeMetaTitle'),includeMetaDesc=m.querySelector('#exportIncludeMetaDesc');
    const area=m.querySelector('#exportPreviewArea'),artwork=m.querySelector('#exportPreviewArtwork');
    const status=m.querySelector('#exportPreviewStatus'),choices=[...m.querySelectorAll('[data-map-format]')];
    let preview=null;
    const resolveCombinedSelection=()=>{
      if(hasCombinedPairs && selectedCombinedKey.startsWith('pair:')){
        const bid=selectedCombinedKey.slice('pair:'.length);
        const target=nonEmptyTargets.find(t=>t.id===bid)||null;
        if(target){
          return {isFull:false,pairTarget:target,nodes:[...siteNodes,...target.nodes]};
        }
      }
      return {isFull:true,pairTarget:null,nodes:allNodes};
    };
    const countCrossEdges=(liveState,nodeList)=>{
      const ids=new Set(nodeList.map(n=>n.id));
      const byId=new Map(nodeList.map(n=>[n.id,n]));
      return (liveState.edges||[]).filter(e=>{
        if(!ids.has(e.source)||!ids.has(e.target))return false;
        const src=byId.get(e.source),tgt=byId.get(e.target);
        return Boolean(src&&tgt&&isSiteNode(liveState,src)!==isSiteNode(liveState,tgt));
      }).length;
    };
    const resolveChosenBuildingTargets=()=>{
      if(selectedBuildingId==='__all__'){
        return {targets:nonEmptyTargets,isAll:nonEmptyTargets.length>1,isMulti:false};
      }
      if(selectedBuildingId==='__multi__'){
        const chosen=buildingTargets.filter(t=>multiSelectedIds.has(t.id)&&t.nodes.length>0);
        return {targets:chosen,isAll:chosen.length>1&&chosen.length===nonEmptyTargets.length,isMulti:true};
      }
      const single=buildingTargets.find(t=>t.id===selectedBuildingId)||null;
      return {targets:single?[single]:[],isAll:false,isMulti:false};
    };
    const syncScopeUI=()=>{
      scopeBtns.forEach(btn=>{
        const isCurrent=btn.dataset.exportScope===activeScope;
        btn.classList.toggle('active',isCurrent);
        btn.setAttribute('aria-pressed',String(isCurrent));
      });
      if(combinedRow)combinedRow.hidden=!(activeScope==='combined'&&hasCombinedPairs);
      if(buildingRow)buildingRow.hidden=activeScope!=='building';
      if(buildingChecklist)buildingChecklist.hidden=!(activeScope==='building'&&selectedBuildingId==='__multi__');
      if(includeMetaWrap)includeMetaWrap.hidden=activeScope==='current';
      if(activeScope==='combined'){
        const combo=resolveCombinedSelection();
        if(includeMetaTitle)includeMetaTitle.textContent=combo.isFull?'Include full map title banner & legend':'Include combined title banner & legend';
        if(includeMetaDesc)includeMetaDesc.textContent='Add a presentation title block, swimlane bands, and ontology/wire/cross-map legend for boards and slides.';
      }else if(activeScope==='site'){
        if(includeMetaTitle)includeMetaTitle.textContent='Include site title banner & legend';
        if(includeMetaDesc)includeMetaDesc.textContent=`Add a presentation title block${siteName||siteLocation?' (with Site name/location)':''} and ontology/wire legend for boards and slides.`;
      }else if(activeScope==='building'){
        const chosen=resolveChosenBuildingTargets();
        if(includeMetaTitle)includeMetaTitle.textContent=chosen.targets.length>1?'Include all-buildings title banner & legend':'Include building title banner & legend';
        if(includeMetaDesc)includeMetaDesc.textContent=`Add a presentation title block${siteName?' (with Building and Site context)':''} and ontology/wire legend for boards and slides.`;
      }
      if(scopeDesc){
        if(activeScope==='combined'){
          const liveState=getState();
          const combo=resolveCombinedSelection();
          const crossCount=countCrossEdges(liveState,combo.nodes);
          const crossLine=crossCount?` with <strong>⇄ ${crossCount} cross-map link${crossCount===1?'':'s'}</strong>`:'';
          const siteLine=siteName?` (Site: <strong>${escapeHtml(siteName)}</strong>)`:'';
          if(combo.isFull){
            scopeDesc.innerHTML=`Exports the <strong>full project map</strong> (<strong>${combo.nodes.length} node${combo.nodes.length===1?'':'s'}</strong> across Site Analysis and all buildings)${crossLine}${siteLine} in stacked swimlane bands as SVG, PNG, PDF, or JSON.`;
          }else{
            scopeDesc.innerHTML=`Exports <strong>Site + ${escapeHtml(combo.pairTarget.name)}</strong> (<strong>${combo.nodes.length} node${combo.nodes.length===1?'':'s'}</strong>)${crossLine}${siteLine} in stacked swimlane bands as SVG, PNG, PDF, or scoped JSON.`;
          }
        }else if(activeScope==='site'){
          const metaLine=siteSubtitle?` (<strong>${escapeHtml(siteSubtitle)}</strong>)`:'';
          scopeDesc.innerHTML=`Exports all <strong>${siteNodes.length} Site Analysis node${siteNodes.length===1?'':'s'}</strong> and internal connections${metaLine} as SVG, PNG, PDF, or scoped JSON without changing your workspace.`;
        }else if(activeScope==='building'){
          const chosen=resolveChosenBuildingTargets();
          const bCount=chosen.targets.reduce((sum,t)=>sum+t.nodes.length,0);
          const siteLine=siteName?` (Site: <strong>${escapeHtml(siteName)}</strong>)`:'';
          if(!chosen.targets.length){
            scopeDesc.innerHTML=`Select at least one building above to export as SVG, PNG, PDF, or scoped JSON.`;
          }else if(chosen.isAll && chosen.targets.length>1){
            const names=chosen.targets.map(t=>t.name).join(', ');
            scopeDesc.innerHTML=`Exports all <strong>${bCount} Building Design node${bCount===1?'':'s'}</strong> across <strong>${chosen.targets.length} buildings</strong> (${escapeHtml(names)})${siteLine} with building tags on each card and internal connections only.`;
          }else if(chosen.targets.length>1){
            const names=chosen.targets.map(t=>t.name).join(', ');
            scopeDesc.innerHTML=`Exports <strong>${bCount} node${bCount===1?'':'s'}</strong> from <strong>${escapeHtml(names)}</strong>${siteLine} with building tags on each card and internal connections only.`;
          }else{
            const bName=chosen.targets[0]?.name||'Building Design';
            scopeDesc.innerHTML=`Exports all <strong>${bCount} ${escapeHtml(bName)} node${bCount===1?'':'s'}</strong> and internal connections${siteLine} as SVG, PNG, PDF, or scoped JSON without changing your workspace.`;
          }
        }else{
          scopeDesc.innerHTML=`Exports the <strong>${escapeHtml(currentLabel)}</strong> (${currentTrace.nodes.length} node${currentTrace.nodes.length===1?'':'s'}) as SVG, PNG, PDF, or scoped JSON. To export a different Workspace view, switch maps in Project first.`;
        }
      }
    };
    const buildPreview=()=>{
      try{
        const liveState=getState();
        const fwId=liveState.frameworkId||'tracework';
        const fwLabel=getFramework(fwId).label;
        const roleResolver=n=>frameworkRoleForNode(n,fwId)?.label||n.type||'Node';
        const signalResolver=(src,tgt)=>transitionEvidence(src.type,tgt.type,pilotEvidence);
        let snap;
        if(activeScope==='combined'){
          const combo=resolveCombinedSelection();
          const liveBuildings=projectBuildings(liveState);
          const buildingOrderMap=new Map(liveBuildings.map((b,idx)=>[b.id,idx]));
          const bandResolver=n=>{
            if(isSiteNode(liveState,n)){
              return {key:'site',label:siteName?`Site Analysis — ${siteName}`:'Site Analysis',kind:'site',order:0};
            }
            const bid=n?.meta?.buildingId||'';
            const match=bid?liveBuildings.find(b=>b.id===bid):null;
            if(match){
              return {key:`building:${match.id}`,label:match.name||'Untitled building',kind:'building',order:1+(buildingOrderMap.get(match.id)??0)};
            }
            return {key:'unassigned',label:'Unassigned (Building Design)',kind:'unassigned',order:999};
          };
          const combinedTagResolver=n=>isSiteNode(liveState,n)
            ?{label:'Site',color:'#0f5c60',darkColor:'#99f6e4'}
            :{label:buildingLabelForNode(liveState,n),color:'#5b46c4',darkColor:'#c4b5fd'};
          const crossMapResolver=(e,src,tgt)=>({
            isCrossMap:Boolean(src&&tgt&&isSiteNode(liveState,src)!==isSiteNode(liveState,tgt)),
            relationNote:String(e?.meta?.relationNote||'').trim()
          });
          const comboSubtitle=combo.isFull
            ?(siteSubtitleParts.length?`Site + all buildings · ${siteSubtitle}`:'Site Analysis + all buildings')
            :(siteName?`Site (${siteName}) + ${combo.pairTarget.name}`:`Site + ${combo.pairTarget.name}`);
          const comboFileSuffix=combo.isFull
            ?'full-map'
            :`combined-${buildingFileSuffix(combo.pairTarget).replace(/-map$/,'')}-map`;
          snap=createStateMapSnapshot({
            nodes:combo.nodes,
            edges:liveState.edges||[],
            projectName:liveState.projectName||'TRACEWORK',
            viewLabel:combo.isFull?'Full Project Map':`Site + ${combo.pairTarget.name} — Combined Project Map`,
            frameworkLabel:fwLabel,
            omitRejected:hide.checked,
            arrange:arrange.checked,
            scopeBadge:combo.isFull?'FULL PROJECT MAP':'COMBINED PROJECT MAP',
            scopeAccent:'#0f766e',
            scopeBadgeBg:'#e6f4f4',
            scopeBadgeText:'#0f5c60',
            subtitle:comboSubtitle,
            includeLegend:includeMeta.checked,
            fileSuffix:comboFileSuffix,
            emptyMessage:'No nodes remain with these export settings. Uncheck Hide rejected pathways.',
            roleResolver,
            scopeTagResolver:combinedTagResolver,
            bandResolver,
            crossMapResolver,
            signalResolver,
            showWireSignals
          });
        }else if(activeScope==='site'){
          snap=createStateMapSnapshot({
            nodes:siteNodes,
            edges:liveState.edges||[],
            projectName:liveState.projectName||'TRACEWORK',
            viewLabel:'Site Analysis Map',
            frameworkLabel:fwLabel,
            omitRejected:hide.checked,
            arrange:arrange.checked,
            scopeBadge:'SITE ANALYSIS MAP',
            subtitle:siteSubtitle,
            includeLegend:includeMeta.checked,
            fileSuffix:'site-map',
            emptyMessage:'No Site Analysis nodes remain with these export settings. Uncheck Hide rejected pathways.',
            roleResolver,
            signalResolver,
            showWireSignals
          });
        }else if(activeScope==='building'){
          const chosen=resolveChosenBuildingTargets();
          if(!chosen.targets.length)throw Error('Select at least one building to preview or export.');
          const chosenNodes=chosen.targets.flatMap(t=>t.nodes);
          if(!chosenNodes.length)throw Error('No nodes recorded for the selected building(s) yet.');
          const namesList=chosen.targets.map(t=>t.name).join(', ');
          const isGroup=chosen.targets.length>1;
          const badge=chosen.isAll && isGroup?'ALL BUILDINGS MAP':isGroup?'SELECTED BUILDINGS MAP':'BUILDING DESIGN MAP';
          const baseSub=chosen.isAll && isGroup
            ?`All buildings (${namesList})`
            :isGroup
              ?`Buildings: ${namesList}`
              :`Building: ${chosen.targets[0].name}`;
          const buildingSubtitle=siteName?`${baseSub} · Site: ${siteName}`:baseSub;
          const viewTitle=chosen.isAll && isGroup
            ?'All Buildings — Building Design Map'
            :isGroup
              ?`${chosen.targets.map(t=>t.name).join(' + ')} — Building Design Map`
              :`${chosen.targets[0].name} — Building Design Map`;
          snap=createStateMapSnapshot({
            nodes:chosenNodes,
            edges:liveState.edges||[],
            projectName:liveState.projectName||'TRACEWORK',
            viewLabel:viewTitle,
            frameworkLabel:fwLabel,
            omitRejected:hide.checked,
            arrange:arrange.checked,
            scopeBadge:badge,
            scopeAccent:'#6d4aff',
            scopeBadgeBg:'#f1edff',
            scopeBadgeText:'#4c33b8',
            subtitle:buildingSubtitle,
            includeLegend:includeMeta.checked,
            fileSuffix:buildingSelectionFileSuffix(chosen.targets,chosen.isAll),
            emptyMessage:`No ${isGroup?'selected building':chosen.targets[0].name} nodes remain with these export settings. Uncheck Hide rejected pathways.`,
            roleResolver,
            scopeTagResolver:isGroup?(n=>buildingLabelForNode(liveState,n)):null,
            signalResolver,
            showWireSignals
          });
        }else{
          const isWorkspaceVisible=Boolean(els.workspace&&!els.workspace.classList.contains('hidden')&&!els.workspace.hidden&&els.graphSurface&&els.graphSurface.querySelectorAll('.graph-node').length>0);
          snap=isWorkspaceVisible
            ?createMapSnapshot({
              surface:els.graphSurface,edges:els.graphEdges,projectEdges:liveState.edges||[],
              projectName:liveState.projectName,viewLabel:currentLabel,frameworkLabel:fwLabel,
              omitRejected:hide.checked,arrange:arrange.checked
            })
            :createStateMapSnapshot({
              nodes:currentViewTrace(liveState).nodes,
              edges:liveState.edges||[],
              projectName:liveState.projectName||'TRACEWORK',
              viewLabel:currentLabel,
              frameworkLabel:fwLabel,
              omitRejected:hide.checked,
              arrange:arrange.checked,
              includeLegend:false,
              fileSuffix:'map',
              emptyMessage:'No nodes remain in the current view with these export settings. Uncheck Hide rejected pathways.',
              roleResolver,
              signalResolver,
              showWireSignals
            });
        }
        // SVG content is generated from escaped node labels and trusted CSS colours.
        artwork.innerHTML=snap.svg;
        area.hidden=false;preview=snap;
        choices.forEach(button=>button.disabled=false);
        const chosenBuilding=activeScope==='building'?resolveChosenBuildingTargets():null;
        const comboPreview=activeScope==='combined'?resolveCombinedSelection():null;
        const scopeText=activeScope==='combined'
          ?(comboPreview?.isFull?'Full project preview':`Site + ${comboPreview?.pairTarget?.name||'Building'} preview`)
          :activeScope==='site'
          ?'Site Analysis preview'
          :activeScope==='building'
            ?(chosenBuilding?.isAll && chosenBuilding.targets.length>1
              ?'All buildings preview'
              :chosenBuilding?.targets.length>1
                ?`${chosenBuilding.targets.length} buildings preview`
                :`${chosenBuilding?.targets[0]?.name||'Building Design'} preview`)
            :'Preview';
        status.textContent=`${scopeText} ready: ${snap.count} nodes, ${snap.wireCount} connections${snap.hiddenCount?`, ${snap.hiddenCount} rejected nodes hidden`:''}.`;
      }catch(err){
        preview=null;artwork.innerHTML='';area.hidden=true;
        choices.forEach(button=>button.disabled=true);
        status.textContent=err.message||'Could not preview map.';
      }
    };
    scopeBtns.forEach(btn=>btn.onclick=()=>{
      if(btn.disabled)return;
      const next=btn.dataset.exportScope;
      if(next===activeScope)return;
      activeScope=next;
      syncScopeUI();
      if(preview)buildPreview();
      else{status.textContent='No preview generated yet.';}
    });
    if(combinedSelect)combinedSelect.onchange=()=>{
      selectedCombinedKey=combinedSelect.value;
      syncScopeUI();
      if(preview)buildPreview();
    };
    if(buildingSelect)buildingSelect.onchange=()=>{
      selectedBuildingId=buildingSelect.value;
      syncScopeUI();
      if(preview)buildPreview();
    };
    buildingCheckInputs.forEach(input=>input.onchange=()=>{
      const id=input.dataset.buildingCheck;
      if(input.checked)multiSelectedIds.add(id);
      else multiSelectedIds.delete(id);
      syncScopeUI();
      if(preview)buildPreview();
    });
    if(selectAllBtn)selectAllBtn.onclick=()=>{
      nonEmptyTargets.forEach(t=>multiSelectedIds.add(t.id));
      buildingCheckInputs.forEach(input=>{if(!input.disabled)input.checked=true;});
      syncScopeUI();
      if(preview)buildPreview();
    };
    if(clearBtn)clearBtn.onclick=()=>{
      multiSelectedIds.clear();
      buildingCheckInputs.forEach(input=>{input.checked=false;});
      syncScopeUI();
      if(preview)buildPreview();
    };
    m.querySelector('#exportPreviewButton').onclick=buildPreview;
    // A changed option never exports a stale preview.
    hide.onchange=()=>{if(preview)buildPreview();};
    arrange.onchange=()=>{if(preview)buildPreview();};
    if(includeMeta)includeMeta.onchange=()=>{if(preview)buildPreview();};
    choices.forEach(button=>button.onclick=async()=>{
      if(!preview)return;
      const fmt=button.dataset.mapFormat,snap=preview;
      if(fmt==='pdf'){try{exportMapPDF(snap);}catch(err){toast(err.message);}return;}
      button.disabled=true;
      const chosenBuilding=activeScope==='building'?resolveChosenBuildingTargets():null;
      const comboInfo=activeScope==='combined'?resolveCombinedSelection():null;
      const scopeLabelToast=activeScope==='combined'
        ?(comboInfo?.isFull?'Full project ':'Combined ')
        :activeScope==='site'
        ?'Site Analysis '
        :activeScope==='building'
          ?(chosenBuilding?.isAll && chosenBuilding.targets.length>1
            ?'All buildings '
            :chosenBuilding?.targets.length>1
              ?'Selected buildings '
              :`${chosenBuilding?.targets[0]?.name||'Building'} `)
          :'';
      try{
        if(fmt==='svg')exportMapSVG(snap);
        else if(fmt==='png')await exportMapPNG(snap,{scale:activeScope==='current'?2:3});
        else if(fmt==='json'){
          const liveState=getState();
          if(activeScope==='combined' && comboInfo?.isFull && !hide.checked){
            exportMapJSON(structuredClone(liveState),`${safeExportName(snap.title)}-${snap.fileSuffix||'full-map'}.json`);
          }else{
            const scoped=buildScopedJsonExport(liveState,{
              scope:activeScope==='combined'?(comboInfo?.isFull?'full':'combined'):activeScope,
              buildingTargets:activeScope==='building'?(chosenBuilding?.targets||[]):activeScope==='combined'&&!comboInfo?.isFull?[comboInfo.pairTarget]:null,
              isAllBuildings:Boolean(activeScope==='building'&&chosenBuilding?.isAll),
              viewLabel:snap.viewLabel||currentLabel,
              omitRejected:hide.checked,
              nodeIds:snap.nodeIds||[],
              edgeIds:snap.edgeIds||[],
              fileSuffix:snap.fileSuffix||'map'
            });
            exportMapJSON(scoped,`${safeExportName(snap.title)}-${snap.fileSuffix||'map'}.json`);
          }
        }
        toast(`${scopeLabelToast}${fmt.toUpperCase()} map exported.`);
      }catch(err){toast(`Map export failed: ${err.message}`);}
      finally{button.disabled=false;}
    });
    syncScopeUI();
    if(initialScope==='combined'||initialScope==='site'||initialScope==='building')buildPreview();
  }});
}
function openJsonExportModal(){
  const state=getState();
  if(!state.brief){toast('Open a trace before exporting JSON.');return;}
  const allNodes=Array.isArray(state.nodes)?state.nodes:[];
  const allEdges=Array.isArray(state.edges)?state.edges:[];
  const siteNodes=allNodes.filter(n=>isSiteNode(state,n));
  const buildingTargets=buildingExportTargets(state);
  const nonEmptyTargets=buildingTargets.filter(t=>t.nodes.length>0);
  const totalBuildingNodes=buildingTargets.reduce((sum,t)=>sum+t.nodes.length,0);
  const multiSelectedIds=new Set(nonEmptyTargets.map(t=>t.id));
  let jsonScope='full';
  const siteDisabledAttr=siteNodes.length?'':' disabled title="Add Site Analysis nodes to export Site Analysis JSON."';
  const buildingDisabledAttr=totalBuildingNodes?'':' disabled title="Add Building Design nodes to export Building JSON."';
  const checklistHtml=buildingTargets.length
    ?buildingTargets.map(t=>`<label class="map-export-building-check-item${t.nodes.length?'':' is-empty'}"><input type="checkbox" data-json-building-check="${escapeHtml(t.id)}"${multiSelectedIds.has(t.id)?' checked':''}${t.nodes.length?'':' disabled'}><span>${escapeHtml(t.name)}</span><small>${t.nodes.length}</small></label>`).join('')
    :'<p class="export-map-note" style="margin:0">No buildings recorded yet.</p>';
  openModal(`<h2 id="modalTitle">Export JSON data</h2>
    <div class="map-export-scope-bar" role="group" aria-label="JSON export scope">
      <button type="button" class="map-export-scope-btn active" data-json-scope="full">Full map / project (${allNodes.length})</button>
      <button type="button" class="map-export-scope-btn is-site" data-json-scope="site"${siteDisabledAttr}>Site Analysis (${siteNodes.length})</button>
      <button type="button" class="map-export-scope-btn is-building" data-json-scope="all-buildings"${buildingDisabledAttr}>All buildings (${totalBuildingNodes})</button>
      <button type="button" class="map-export-scope-btn is-building" data-json-scope="multi-building"${buildingDisabledAttr}>Select buildings</button>
    </div>
    <div class="map-export-building-checklist" id="jsonExportBuildingChecklist" hidden>
      <div class="map-export-building-check-head">
        <span>Choose buildings to include</span>
        <span class="map-export-building-check-actions">
          <button type="button" class="secondary-button compact" id="jsonBuildingsSelectAll">Select all</button>
          <button type="button" class="secondary-button compact" id="jsonBuildingsClear">Clear</button>
        </span>
      </div>
      <div class="map-export-building-check-grid">${checklistHtml}</div>
    </div>
    <p id="jsonExportDesc"></p>
    <div class="map-export-options">
      <label class="map-export-toggle"><input type="checkbox" id="jsonExportHideRejected"><span><strong>Hide rejected pathways</strong><small>Keep rejected reasoning in your saved project; exclude it from this JSON download only.</small></span></label>
    </div>
    <div class="json-export-summary" id="jsonExportSummary" role="status"></div>
    <p class="export-map-note">Scoped exports are re-importable via <strong>Import saved JSON</strong> without overwriting your existing project. Cross-map edges are only kept inside <strong>Full map / project</strong>.</p>
    <div class="modal-actions">
      <button type="button" class="secondary-button" data-close-modal>Cancel</button>
      <button type="button" class="primary-button compact" id="confirmJsonExportButton">Export JSON</button>
    </div>`,{onOpen:m=>{
    const scopeBtns=[...m.querySelectorAll('[data-json-scope]')];
    const checklist=m.querySelector('#jsonExportBuildingChecklist');
    const checkInputs=[...m.querySelectorAll('[data-json-building-check]')];
    const selectAllBtn=m.querySelector('#jsonBuildingsSelectAll');
    const clearBtn=m.querySelector('#jsonBuildingsClear');
    const hideRejected=m.querySelector('#jsonExportHideRejected');
    const desc=m.querySelector('#jsonExportDesc');
    const summary=m.querySelector('#jsonExportSummary');
    const exportBtn=m.querySelector('#confirmJsonExportButton');
    const computeSelection=liveState=>{
      const liveNodes=Array.isArray(liveState.nodes)?liveState.nodes:[];
      const liveEdges=Array.isArray(liveState.edges)?liveState.edges:[];
      const liveSiteNodes=liveNodes.filter(n=>isSiteNode(liveState,n));
      const liveTargets=buildingExportTargets(liveState);
      const liveNonEmpty=liveTargets.filter(t=>t.nodes.length>0);
      const omit=Boolean(hideRejected.checked);
      let rawNodes=[];
      let targets=[];
      let isAll=false;
      let scopeArg='full';
      let viewLabel='Full map / project';
      let fileSuffix='full-no-rejected-map';
      if(jsonScope==='full'){
        rawNodes=liveNodes;
        scopeArg='full';
        viewLabel=omit?'Full project (rejected hidden)':'Full map / project';
        fileSuffix='full-no-rejected-map';
      }else if(jsonScope==='site'){
        rawNodes=liveSiteNodes;
        scopeArg='site';
        viewLabel='Site Analysis map';
        fileSuffix='site-map';
      }else if(jsonScope==='all-buildings'){
        targets=liveNonEmpty;
        isAll=targets.length>1;
        rawNodes=targets.flatMap(t=>t.nodes);
        scopeArg='building';
        viewLabel=isAll?'All buildings — Building Design map':`${targets[0]?.name||'Building'} — Building Design map`;
        fileSuffix=buildingSelectionFileSuffix(targets,isAll);
      }else{
        targets=liveTargets.filter(t=>multiSelectedIds.has(t.id)&&t.nodes.length>0);
        isAll=targets.length>1&&targets.length===liveNonEmpty.length;
        rawNodes=targets.flatMap(t=>t.nodes);
        scopeArg='building';
        viewLabel=targets.length>1?`${targets.map(t=>t.name).join(' + ')} — Building Design map`:`${targets[0]?.name||'Selected buildings'} — Building Design map`;
        fileSuffix=buildingSelectionFileSuffix(targets,isAll);
      }
      const filteredNodes=omit?rawNodes.filter(n=>n.status!=='rejected'):rawNodes;
      const nodeIdSet=new Set(filteredNodes.map(n=>n.id));
      const filteredEdges=liveEdges.filter(e=>nodeIdSet.has(e.source)&&nodeIdSet.has(e.target)&&(!omit||e.status!=='rejected'));
      const filename=(jsonScope==='full'&&!omit)
        ?`tracework-${new Date().toISOString().slice(0,10)}.json`
        :`${safeExportName(liveState.projectName||'TRACEWORK')}-${fileSuffix}.json`;
      return {scopeArg,targets,isAll,omit,viewLabel,fileSuffix,filteredNodes,filteredEdges,rawCount:rawNodes.length,filename};
    };
    const syncUI=()=>{
      scopeBtns.forEach(btn=>{
        const active=btn.dataset.jsonScope===jsonScope;
        btn.classList.toggle('active',active);
        btn.setAttribute('aria-pressed',String(active));
      });
      if(checklist)checklist.hidden=jsonScope!=='multi-building';
      const liveState=getState();
      const sel=computeSelection(liveState);
      const hiddenCount=sel.rawCount-sel.filteredNodes.length;
      const isEmpty=jsonScope==='full'
        ?false
        :(jsonScope==='multi-building'&&!sel.targets.length)||sel.filteredNodes.length===0;
      if(exportBtn)exportBtn.disabled=isEmpty;
      if(desc){
        if(jsonScope==='full'){
          desc.innerHTML=sel.omit
            ?`Exports the full project (<strong>Site Analysis</strong> and <strong>all buildings</strong>) with rejected pathways excluded.`
            :`Exports the complete TRACEWORK project backup, including <strong>Site Analysis</strong>, <strong>all buildings</strong>, cross-map links, and drawing sequence.`;
        }else if(jsonScope==='site'){
          desc.innerHTML=`Exports only <strong>Site Analysis</strong> nodes, internal Site connections, Site info, and Site-scoped drawing stages.`;
        }else if(jsonScope==='all-buildings'){
          const names=sel.targets.map(t=>t.name).join(', ');
          desc.innerHTML=`Exports all <strong>Building Design</strong> nodes across <strong>${escapeHtml(names||'all buildings')}</strong> (internal building connections only; Site fields cleared from top level and stored in export metadata).`;
        }else{
          desc.innerHTML=sel.targets.length
            ?`Exports only the checked building${sel.targets.length===1?'':'s'}: <strong>${escapeHtml(sel.targets.map(t=>t.name).join(', '))}</strong> (internal connections only).`
            :`Check at least one building above to enable JSON export.`;
        }
      }
      if(summary){
        const pills=[];
        const rec=summarizeProjectRecovery(liveState);
        const nodeIdSet=new Set(sel.filteredNodes.map(n=>n.id));
        const refDrawIds=new Set(sel.filteredNodes.map(n=>n.meta?.drawingStageId).filter(Boolean));
        const namedBIds=new Set(sel.targets.filter(t=>t&&!t.isUnassigned).map(t=>t.id));
        const matchedDrawings=(jsonScope==='full')
          ?(Array.isArray(liveState.drawingSequence)?liveState.drawingSequence:[])
          :(Array.isArray(liveState.drawingSequence)?liveState.drawingSequence:[]).filter(item=>{
            if(!item)return false;
            if(refDrawIds.has(item.id))return true;
            if(item.linkedNodeId&&nodeIdSet.has(item.linkedNodeId))return true;
            const dScope=String(item.scope||'project');
            if(jsonScope==='site')return dScope==='site';
            return dScope.startsWith('building:')&&namedBIds.has(dScope.slice('building:'.length));
          });
        const matchedChanges=matchedDrawings.filter(d=>String(d?.changeSummary||'').trim()||String(d?.changeReasoning||'').trim()).length;
        const matchedOverlays=matchedDrawings.filter(d=>Boolean(d?.overlayData||d?.overlayBaseId)).length;
        const includeSite=jsonScope==='full'||jsonScope==='site';
        if(includeSite&&(rec.hasSiteInfo||rec.siteNodeCount>0)){
          const siteText=rec.siteFieldsFilled?`Site info (${rec.siteFieldsFilled}/3)`:(rec.siteName?'Site info':'Site Analysis');
          pills.push(`<span class="json-recovery-pill is-site">${escapeHtml(siteText)}</span>`);
        }
        if(jsonScope==='full'){
          if(rec.buildingCount>0)pills.push(`<span class="json-recovery-pill is-building">${rec.buildingCount} building${rec.buildingCount===1?'':'s'}</span>`);
          const crossCount=sel.filteredEdges.filter(e=>{
            const src=sel.filteredNodes.find(n=>n.id===e.source);
            const tgt=sel.filteredNodes.find(n=>n.id===e.target);
            return Boolean(src&&tgt&&isSiteNode(liveState,src)!==isSiteNode(liveState,tgt));
          }).length;
          if(crossCount>0)pills.push(`<span class="json-recovery-pill is-cross">⇄ ${crossCount} cross-map</span>`);
        }else if(jsonScope==='all-buildings'||jsonScope==='multi-building'){
          if(sel.targets.length>0)pills.push(`<span class="json-recovery-pill is-building">${sel.targets.length} building${sel.targets.length===1?'':'s'}</span>`);
        }
        if(matchedDrawings.length>0){
          const dParts=[`${matchedDrawings.length} drawing${matchedDrawings.length===1?'':'s'}`];
          if(matchedChanges)dParts.push(`${matchedChanges} change${matchedChanges===1?'':'s'}`);
          if(matchedOverlays)dParts.push(`${matchedOverlays} overlay${matchedOverlays===1?'':'s'}`);
          pills.push(`<span class="json-recovery-pill is-drawing">${escapeHtml(dParts.join(' · '))}</span>`);
        }
        const pillsHtml=pills.length?`<div class="json-recovery-pills">${pills.join('')}</div>`:'';
        summary.innerHTML=isEmpty
          ?`<span>No matching nodes to export. Select a building or uncheck <strong>Hide rejected pathways</strong>.</span>`
          :`<strong>${sel.filteredNodes.length}</strong> node${sel.filteredNodes.length===1?'':'s'} · <strong>${sel.filteredEdges.length}</strong> connection${sel.filteredEdges.length===1?'':'s'}${hiddenCount?` · ${hiddenCount} rejected hidden`:''}${pillsHtml}<br><small>File: <code>${escapeHtml(sel.filename)}</code></small>`;
      }
    };
    scopeBtns.forEach(btn=>btn.onclick=()=>{
      if(btn.disabled)return;
      jsonScope=btn.dataset.jsonScope;
      syncUI();
    });
    checkInputs.forEach(input=>input.onchange=()=>{
      const id=input.dataset.jsonBuildingCheck;
      if(input.checked)multiSelectedIds.add(id);
      else multiSelectedIds.delete(id);
      syncUI();
    });
    if(selectAllBtn)selectAllBtn.onclick=()=>{
      nonEmptyTargets.forEach(t=>multiSelectedIds.add(t.id));
      checkInputs.forEach(input=>{if(!input.disabled)input.checked=true;});
      syncUI();
    };
    if(clearBtn)clearBtn.onclick=()=>{
      multiSelectedIds.clear();
      checkInputs.forEach(input=>{input.checked=false;});
      syncUI();
    };
    hideRejected.onchange=syncUI;
    exportBtn.onclick=()=>{
      flushProjectSave({withViewport:true});
      const liveState=getState();
      const sel=computeSelection(liveState);
      if(jsonScope==='full'&&!sel.omit){
        exportProject(liveState);
        closeModal();
        toast('Full project JSON exported.');
        return;
      }
      if(jsonScope!=='full'&&!sel.filteredNodes.length){
        toast('No nodes remain with these JSON export settings.');
        return;
      }
      const scoped=buildScopedJsonExport(liveState,{
        scope:sel.scopeArg,
        buildingTargets:sel.scopeArg==='building'?sel.targets:null,
        isAllBuildings:Boolean(sel.scopeArg==='building'&&sel.isAll),
        viewLabel:sel.viewLabel,
        omitRejected:sel.omit,
        nodeIds:sel.filteredNodes.map(n=>n.id),
        edgeIds:sel.filteredEdges.map(e=>e.id),
        fileSuffix:sel.fileSuffix
      });
      exportMapJSON(scoped,sel.filename);
      closeModal();
      const labelToast=jsonScope==='full'?'Full project (rejected hidden)':jsonScope==='site'?'Site Analysis':sel.isAll&&sel.targets.length>1?'All buildings':sel.targets.length>1?'Selected buildings':(sel.targets[0]?.name||'Building');
      toast(`${labelToast} JSON exported.`);
    };
    syncUI();
  }});
}
function summarizeProjectRecovery(project={}){
  const nodes=Array.isArray(project.nodes)?project.nodes:[];
  const edges=Array.isArray(project.edges)?project.edges:[];
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const siteInfo=project.siteInformation||{};
  const siteName=String(project.siteName||'').trim();
  const siteLocation=String(project.siteLocation||'').trim();
  const siteFieldsFilled=['observations','planningConstraints','sourceReferences'].filter(k=>String(siteInfo[k]||'').trim()).length;
  const hasSiteInfo=Boolean(siteName||siteLocation||siteFieldsFilled||String(siteInfo.interpretations||'').trim());
  const siteNodes=nodes.filter(n=>isSiteNode(project,n));
  const buildingNodes=nodes.filter(n=>!isSiteNode(project,n));
  const buildings=Array.isArray(project.buildings)?project.buildings:[];
  const buildingNames=buildings.map(b=>String(b?.name||'Untitled building').trim()).filter(Boolean);
  const crossEdges=edges.filter(e=>{
    const src=byId.get(e.source);
    const tgt=byId.get(e.target);
    return Boolean(src&&tgt&&isSiteNode(project,src)!==isSiteNode(project,tgt));
  });
  const preservedSourceCount=crossEdges.filter(e=>String(e.meta?.preservedSource?.sourceText||'').trim()).length;
  const drawingSequence=Array.isArray(project.drawingSequence)?project.drawingSequence:[];
  const drawingChangeCount=drawingSequence.filter(d=>String(d?.changeSummary||'').trim()||String(d?.changeReasoning||'').trim()).length;
  const drawingOverlayCount=drawingSequence.filter(d=>Boolean(d?.overlayData||d?.overlayBaseId)).length;
  return {
    siteName,
    siteLocation,
    siteFieldsFilled,
    hasSiteInfo,
    siteNodeCount:siteNodes.length,
    buildingCount:buildings.length,
    buildingNames,
    buildingNodeCount:buildingNodes.length,
    nodeCount:nodes.length,
    edgeCount:edges.length,
    crossMapCount:crossEdges.length,
    preservedSourceCount,
    drawingCount:drawingSequence.length,
    drawingChangeCount,
    drawingOverlayCount,
    exportMeta:project.exportMeta||null
  };
}
function normalizeRecoveredProject(project){
  if(!project||typeof project!=='object')return project;
  if(project.buildings!==undefined&&!Array.isArray(project.buildings))project.buildings=[];
  if(project.drawingSequence!==undefined){
    const seq=Array.isArray(project.drawingSequence)?project.drawingSequence:[];
    project.drawingSequence=seq.map(item=>{
      if(!item||typeof item!=='object')return item;
      const next={...item};
      if(next.overlayBaseTransform!==undefined)next.overlayBaseTransform=normalizeOverlayTransform(next.overlayBaseTransform);
      if(next.overlayTopTransform!==undefined)next.overlayTopTransform=normalizeOverlayTransform(next.overlayTopTransform);
      if(next.overlayOpacity!==undefined){
        const op=Number(next.overlayOpacity);
        next.overlayOpacity=Number.isFinite(op)?Math.max(0,Math.min(100,op)):50;
      }
      if(next.overlayBlendMode!==undefined){
        next.overlayBlendMode=next.overlayBlendMode==='normal'?'normal':'multiply';
      }
      return next;
    });
  }
  normalizeCrossMapEdgesOnLoad(project);
  return project;
}
function openProjectAudit(){
  const a=auditProject(getState());
  const row=(items,type)=>items.length?items.map(v=>`<li>${escapeHtml(v)}</li>`).join(''):`<li>No ${type} identified.</li>`;
  const extraStats=[];
  if(a.stats.siteNodes>0||a.stats.hasSiteInfo)extraStats.push(`<span>${a.stats.siteNodes} site node${a.stats.siteNodes===1?'':'s'}</span>`);
  if(a.stats.hasSiteInfo)extraStats.push(`<span>Site info ✓ (${a.stats.siteFieldsFilled}/3)</span>`);
  if(a.stats.buildings>0||a.stats.buildingNodes>0)extraStats.push(`<span>${a.stats.buildings} building${a.stats.buildings===1?'':'s'} (${a.stats.buildingNodes} node${a.stats.buildingNodes===1?'':'s'})</span>`);
  if(a.stats.crossMapEdges>0)extraStats.push(`<span>⇄ ${a.stats.crossMapEdges} cross-map</span>`);
  if(a.stats.drawingStages>0)extraStats.push(`<span>${a.stats.drawingStages} drawing${a.stats.drawingStages===1?'':'s'}${a.stats.drawingOverlays?` · ${a.stats.drawingOverlays} overlay${a.stats.drawingOverlays===1?'':'s'}`:''}</span>`);
  openModal(`<h2 id="modalTitle">TRACEWORK project check</h2>
  <p>Checks recorded connections, source traceability and open pathways. This is <strong>not</strong> a judgement of architectural quality.</p>
  <div class="project-audit-stats"><span>${a.stats.nodes} nodes</span><span>${a.stats.edges} wires</span><span>${a.stats.hotspots} hotspots</span><span>${a.stats.branches} branches</span>${extraStats.join('')}</div>
  <h3>${a.technicallyConsistent?'✓ Structure consistent':'Structural issues to review'}</h3><ul>${row(a.problems,'structural errors')}</ul>
  <h3>Open reasoning opportunities</h3><ul>${row(a.warnings,'additional issues')}</ul>
  <p>Observed categories: ${a.stages.map(s=>`${escapeHtml(s.label)} ${s.recorded?'✓':'–'}`).join(' · ')}</p>
  <div class="modal-actions"><button class="secondary-button" data-close-modal>Close</button></div>`);
}
async function handleProjectImport(e){
  const input=e.currentTarget,file=input.files?.[0];input.value='';if(!file)return;
  if(file.size>12_000_000){toast('JSON backup is too large (12 MB maximum).');return;}
  let data;try{data=JSON.parse(await file.text());}catch{toast('This is not valid JSON.');return;}
  const candidate=data?.project?.brief?data.project:(data?.brief?data:null);
  if(!candidate || !Array.isArray(candidate.nodes)||!Array.isArray(candidate.edges)||!Array.isArray(candidate.hotspots)){
    toast('File is not a TRACEWORK project export.');return;
  }
  const audit=auditProject(candidate);
  if(audit.problems.length){toast('This project has structural errors and was not imported.');openModal(`<h2 id="modalTitle">Import blocked</h2><p>${audit.problems.map(x=>escapeHtml(x)).join('<br>')}</p><div class="modal-actions"><button class="secondary-button" data-close-modal>Close</button></div>`);return;}
  const existing=new Set(listProjects().map(x=>x.projectId));
  const project=structuredClone(candidate);
  if(!project.projectId||existing.has(project.projectId))project.projectId=`tw-import-${Date.now()}`;
  const prevName=String(project.projectName||'Recovered trace');
  project.projectName=existing.has(candidate.projectId)?`${prevName} (imported copy)`:prevName;
  project.updatedAt=new Date().toISOString();
  normalizeRecoveredProject(project);
  const rec=summarizeProjectRecovery(project);
  const scopeTag=rec.exportMeta?.kind==='scoped-map-export'
    ?`<div class="json-recovery-scope-tag">Scoped export · ${escapeHtml(rec.exportMeta.scopeLabel||rec.exportMeta.scope||'map')}</div>`
    :'';
  const siteSummary=rec.hasSiteInfo
    ?`${escapeHtml([rec.siteName,rec.siteLocation].filter(Boolean).join(' · ')||'Site fields saved')} (${rec.siteFieldsFilled}/3 fields · ${rec.siteNodeCount} node${rec.siteNodeCount===1?'':'s'})`
    :`No site fields (${rec.siteNodeCount} site node${rec.siteNodeCount===1?'':'s'})`;
  const listedNames=rec.buildingNames.slice(0,4).join(', ')+(rec.buildingNames.length>4?` +${rec.buildingNames.length-4} more`:'');
  const buildingSummary=rec.buildingCount
    ?`${rec.buildingCount} (${escapeHtml(listedNames)}) · ${rec.buildingNodeCount} node${rec.buildingNodeCount===1?'':'s'}`
    :`0 named buildings · ${rec.buildingNodeCount} node${rec.buildingNodeCount===1?'':'s'}`;
  const connSummary=`${rec.edgeCount} total${rec.crossMapCount?` · ⇄ ${rec.crossMapCount} cross-map`:''}${rec.preservedSourceCount?` (${rec.preservedSourceCount} with preserved source)`:''}`;
  const drawSummary=rec.drawingCount
    ?`${rec.drawingCount} stage${rec.drawingCount===1?'':'s'} · ${rec.drawingChangeCount} change${rec.drawingChangeCount===1?'':'s'} · ${rec.drawingOverlayCount} overlay${rec.drawingOverlayCount===1?'':'s'}`
    :'No drawing stages';
  const recoveryHtml=`<div class="json-recovery-card">
    ${scopeTag}
    <div class="json-recovery-row"><span>Site Analysis</span><strong>${siteSummary}</strong></div>
    <div class="json-recovery-row"><span>Buildings</span><strong>${buildingSummary}</strong></div>
    <div class="json-recovery-row"><span>Connections</span><strong>${connSummary}</strong></div>
    <div class="json-recovery-row"><span>Drawing / Event Sequence</span><strong>${drawSummary}</strong></div>
  </div>`;
  openModal(`<h2 id="modalTitle">Import TRACEWORK project?</h2><p><strong>${escapeHtml(project.projectName)}</strong> has ${rec.nodeCount} node${rec.nodeCount===1?'':'s'} and ${rec.edgeCount} connection${rec.edgeCount===1?'':'s'}. It will be saved as a separate local project; existing work is not overwritten.</p>
  ${recoveryHtml}
  ${audit.warnings.length?`<p>${audit.warnings.length} reasoning warning${audit.warnings.length===1?'':'s'} can be reviewed after import.</p>`:''}
  <div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="secondary-button" id="confirmProjectImport">Import copy</button><button class="primary-button compact" id="confirmProjectImportOpen">Import &amp; open</button></div>`,{onOpen:m=>{
    const failToast=()=>toast(rec.drawingCount>0?'Could not save imported project. Browser storage may be full (large drawing images). Remove an unused test copy or check available storage.':'Could not save imported project. Check available browser storage.');
    const copyBtn=m.querySelector('#confirmProjectImport');
    const openBtn=m.querySelector('#confirmProjectImportOpen');
    const runImport=async openAfter=>{
      if(copyBtn)copyBtn.disabled=true;
      if(openBtn)openBtn.disabled=true;
      const ok=await ensureProjectAsync(project);
      if(!ok){
        if(copyBtn)copyBtn.disabled=false;
        if(openBtn)openBtn.disabled=false;
        failToast();
        return;
      }
      closeModal();renderProjectShelf();updateStorageReadout();
      if(openAfter){
        openSavedProject(project.projectId);
        toast('Project imported and opened as a separate local trace.');
      }else{
        if(!getState().brief && els.trace && !els.trace.classList.contains('hidden')) renderSavedTraceLibrary();
        toast('Project imported as a new local trace.');
      }
    };
    copyBtn.onclick=()=>runImport(false);
    openBtn.onclick=()=>runImport(true);
  }});
}
function confirmNewProject(){ openModal(`<h2 id="modalTitle">Start a new trace?</h2><p>Your current trace stays saved in this browser. You can reopen it from the project shelf.</p><div class="modal-actions"><button class="secondary-button" data-close-modal>Keep working</button><button class="secondary-button" id="exportBeforeNew">Export first</button><button class="primary-button compact" id="confirmNew">Start new</button></div>`,{onOpen:m=>{m.querySelector('#exportBeforeNew').onclick=()=>{flushProjectSave({withViewport:true});exportProject(getState());};m.querySelector('#confirmNew').onclick=()=>{flushProjectSave({withViewport:true});resetState();closeModal();els.briefLanding.value='';if(els.projectNameLanding)els.projectNameLanding.value='';showLanding();};}}); }


// Deliberately user-invoked restoration. A previously deleted sample remains
// dismissed on page load, but can always be restored from the bundled fixtures.
// Existing sample edits and all other local projects are left untouched.
async function restoreTestExamples(){
  const button=$('#restoreTestExamplesButton');
  const files=['test-project.json','aggregate-test-project.json'];
  if(button){button.disabled=true;button.textContent='Restoring examples…';}
  try{
    const fixtures=await Promise.all(files.map(async name=>{
      const response=await fetch(`./data/${name}?v=c2.1`,{cache:'no-store'});
      if(!response.ok)throw new Error(`Cannot load ${name} (${response.status})`);
      const item=await response.json();
      if(!item.projectId||!item.brief||!Array.isArray(item.nodes))throw new Error(`Invalid example: ${name}`);
      return item;
    }));
    let added=0;
    for(const project of fixtures){
      if(ensureProject(project))added++;
      else if(!listProjects().some(p=>p.projectId===project.projectId))throw new Error('The browser could not save an example.');
    }
    // Reset dismissal markers only after both fixtures are confirmed saved.
    localStorage.removeItem('tracework.dismissedTestProject.v1');
    localStorage.removeItem('tracework.dismissedAggregateTestProject.v1');
    renderProjectShelf();
    const shelf=$('#projectShelfWrap');
    if(shelf&&!shelf.classList.contains('hidden'))shelf.scrollIntoView({behavior:'smooth',block:'start'});
    toast(added?`Restored ${added} test example${added===1?'':'s'}. Open them under Your traces.`:'Both examples are already saved. Open them under Your traces.');
  }catch(error){console.error('Example restoration failed',error);toast('Could not restore example traces. Existing projects were not changed.');}
  finally{if(button){button.disabled=false;button.textContent='Try long + short examples';}}
}

async function seedTestProject(){
  try{
    if(localStorage.getItem('tracework.dismissedTestProject.v1')==='1') return;
    const project=await (await fetch('./data/test-project.json')).json();
    ensureProject(project);
  }catch(err){ console.warn('TRACEWORK test project could not be seeded.',err); }
}

async function seedAggregateTestProject(){
  try{
    if(localStorage.getItem('tracework.dismissedAggregateTestProject.v1')==='1') return;
    const project=await (await fetch('./data/aggregate-test-project.json')).json();
    ensureProject(project);
  }catch(err){ console.warn('TRACEWORK aggregate test project could not be seeded.',err); }
}


// E1.2: This test project is generated only on request, as a separate record.
// Never edit or overwrite D3.1 projects or the existing canonical examples.
const WORKSPACE_TEST_ID='tracework-test-site-building-e1-2';
// E4.4: Test-only sample. This is NOT a real site and is never inserted into
// a personal project or either of the original D3.1 demo projects.
const QUICK_SITE_SAMPLE='A pedestrian route crosses the fictional learning site. Visitors need shaded access between a public forecourt and two learning buildings. Designers could interpret the route as a clear axis, a sequence of thresholds, or a shared sheltered space.';
function quickSiteSampleHotspots(){
  const cues=[['pedestrian route','movement'],['shaded access','shelter'],['public forecourt','publicness'],['clear axis','axis'],['thresholds','threshold']];
  return cues.map(([text,concept],i)=>{
    const start=QUICK_SITE_SAMPLE.indexOf(text);
    if(start<0)throw new Error('Invalid fictional test hotspot: '+text);
    return {id:`site-quick-test-hotspot-${i+1}`,text,concept,start,end:start+text.length,
      kind:/\s/.test(text)?'phrase':'word',source:'suggested',siteBriefSource:true,
      projectWorkspace:'site',sourceSnapshot:QUICK_SITE_SAMPLE};
  });
}
function prepareQuickSiteTestProject(project){
  // User's quick test may already exist from E1.2: add missing sample only
  // when NO site brief was authored. Preserve all existing notes, nodes, data.
  if(project?.projectId!==WORKSPACE_TEST_ID || project.briefMode!=='quick' || String(project.siteBrief||'').trim())return project;
  const existingIds=new Set((project.hotspots||[]).map(h=>h.id));
  const sample=quickSiteSampleHotspots().filter(h=>!existingIds.has(h.id));
  return {...project,siteBrief:QUICK_SITE_SAMPLE,siteBriefMode:'quick',
    siteBriefChunks:[],hotspots:[...(project.hotspots||[]),...sample]};
}
async function createSeparateWorkspaceTestProject(){
  const button=document.getElementById('createSiteBuildingTestButton');
  if(button)button.disabled=true;
  try{
    if(loadProject(WORKSPACE_TEST_ID)){
      renderProjectShelf();
      toast('The Site + Building test project already exists. Open it from Your traces.');
      return;
    }
    const brief='Fictional test site: explore a shaded pedestrian route and two possible learning buildings. Different interpretations can lead to different spatial consequences.';
    const hotspots=await detectHotspots(brief);
    const now=new Date().toISOString();
    const project={
      version:2,projectId:WORKSPACE_TEST_ID,projectName:'TRACEWORK — Site + Building Test Project',
      brief,briefMode:'quick',briefChunks:[],activeBriefChunkId:null,sourceFileName:'',
      frameworkId:'freeform',frameworkLocked:false,
      projectWorkspace:'',projectWorkspaceChoiceMade:true,projectWorkspaceLocked:false,
      isSiteBuildingTestProject:true,
      siteBrief:QUICK_SITE_SAMPLE,siteBriefMode:'quick',siteBriefChunks:[],
      hotspots:[...hotspots,...quickSiteSampleHotspots()],selectedHotspotId:null,nodes:[],edges:[],activeNodeId:null,activeBranchId:'branch-1',
      view:'workspace',history:[],comments:[],createdAt:now,updatedAt:now
    };
    if(!ensureProject(project))throw new Error('Unable to save new test project in browser storage');
    renderProjectShelf();
    toast('Separate test project created. Open it under Your traces.');
  }catch(error){
    console.error('Could not create test project',error);
    toast('Could not save test project. Existing projects were not changed.');
  }finally{if(button)button.disabled=false;}
}

// E6.2: A separately named, pre-populated TRACEWORK Grammar shared-brief test.
// Older test projects (including tracework-shared-quick-brief-e4-5) and all real
// saved projects remain completely untouched.
const SHARED_QUICK_TEST_ID='tracework-shared-quick-brief-e6-2';
async function createSharedQuickBriefTestProject(){
  const button=document.getElementById('createSharedQuickBriefTestButton');
  if(button)button.disabled=true;
  try{
    if(loadProject(SHARED_QUICK_TEST_ID)){
      openSavedProject(SHARED_QUICK_TEST_ID);toast('Shared Quick Brief Test (E6.2) opened.');return;
    }
    const now=new Date().toISOString();
    const mkNode=(id,type,label,branchId,hotspotId,x,y,scope={})=>{
      const safeType=Object.prototype.hasOwnProperty.call(typeLabels,type)?type:'note';
      const safeLabel=String(label??'');
      return {
        id,type:safeType,label:safeLabel,branchId,status:'active',x,y,
        meta:{hotspotId,provenance:safeType==='input'?'brief':'designer',...(safeType==='input'?{source:'brief'}:{}),...scope},
        createdAt:now,updatedAt:now
      };
    };
    const mkEdge=(id,source,target)=>({id,source,target,status:'active'});
    const siteScope={projectWorkspace:'site'};
    const baScope={buildingId:'bldg-test-a'};
    const bbScope={buildingId:'bldg-test-b'};
    const nodes=[
      // Site Analysis — pedestrian route (shared-quick-hotspot-1)
      mkNode('e62-site-in-1','input','pedestrian route','trace-site-hotspot-shared-quick-hotspot-1','shared-quick-hotspot-1',40,60,siteScope),
      mkNode('e62-site-int-1','interpretation','Continuous spine linking the forecourt to both learning buildings','trace-site-hotspot-shared-quick-hotspot-1','shared-quick-hotspot-1',330,60,siteScope),
      mkNode('e62-site-con-1','consequence','Maintain an unobstructed 4 m shaded walkway along the central axis','trace-site-hotspot-shared-quick-hotspot-1','shared-quick-hotspot-1',620,60,siteScope),
      // Site Analysis — afternoon shade (shared-quick-hotspot-4)
      mkNode('e62-site-in-2','input','afternoon shade','trace-site-hotspot-shared-quick-hotspot-4','shared-quick-hotspot-4',40,260,siteScope),
      mkNode('e62-site-grd-1','grounding','West-facing walkway receives intense low-angle sun after 14:00','trace-site-hotspot-shared-quick-hotspot-4','shared-quick-hotspot-4',330,260,siteScope),
      // Building A — flexible learning hall (shared-quick-hotspot-6)
      mkNode('e62-ba-in-1','input','flexible learning hall','trace-bldg-test-a-shared-quick-hotspot-6','shared-quick-hotspot-6',40,60,baScope),
      mkNode('e62-ba-int-1','interpretation','Single column-free hall supporting lectures, crits, and group studio','trace-bldg-test-a-shared-quick-hotspot-6','shared-quick-hotspot-6',330,60,baScope),
      mkNode('e62-ba-con-1','consequence','Span 12 m clear hall with acoustic folding partitions along the east bay','trace-bldg-test-a-shared-quick-hotspot-6','shared-quick-hotspot-6',620,60,baScope),
      mkNode('e62-ba-goal-1','goal','Enable rapid reconfiguration between 20-person seminar and 80-person crit','trace-bldg-test-a-shared-quick-hotspot-6','shared-quick-hotspot-6',910,60,baScope),
      // Building A — courtyard view (shared-quick-hotspot-7) — intentionally open at Interpretation for testing
      mkNode('e62-ba-in-2','input','courtyard view','trace-bldg-test-a-shared-quick-hotspot-7','shared-quick-hotspot-7',40,60,baScope),
      mkNode('e62-ba-int-2','interpretation','Visual link from the learning hall into the shaded central courtyard','trace-bldg-test-a-shared-quick-hotspot-7','shared-quick-hotspot-7',330,60,baScope),
      // Building B — quiet workshop (shared-quick-hotspot-8)
      mkNode('e62-bb-in-1','input','quiet workshop','trace-bldg-test-b-shared-quick-hotspot-8','shared-quick-hotspot-8',40,60,bbScope),
      mkNode('e62-bb-int-1','interpretation','Acoustic buffer separating fabrication noise from adjacent study bays','trace-bldg-test-b-shared-quick-hotspot-8','shared-quick-hotspot-8',330,60,bbScope),
      mkNode('e62-bb-eval-1','evaluation','Timber baffles reduce reverberation without blocking north clerestory daylight','trace-bldg-test-b-shared-quick-hotspot-8','shared-quick-hotspot-8',620,60,bbScope),
      // Building B — sheltered entrance (shared-quick-hotspot-10)
      mkNode('e62-bb-in-2','input','sheltered entrance','trace-bldg-test-b-shared-quick-hotspot-10','shared-quick-hotspot-10',40,60,bbScope),
      mkNode('e62-bb-con-1','consequence','Recessed 3 m canopy overhang aligned with the site pedestrian route','trace-bldg-test-b-shared-quick-hotspot-10','shared-quick-hotspot-10',330,60,bbScope)
    ];
    const edges=[
      mkEdge('e62-e-1','e62-site-in-1','e62-site-int-1'),
      mkEdge('e62-e-2','e62-site-int-1','e62-site-con-1'),
      mkEdge('e62-e-3','e62-site-in-2','e62-site-grd-1'),
      mkEdge('e62-e-4','e62-ba-in-1','e62-ba-int-1'),
      mkEdge('e62-e-5','e62-ba-int-1','e62-ba-con-1'),
      mkEdge('e62-e-6','e62-ba-con-1','e62-ba-goal-1'),
      mkEdge('e62-e-7','e62-ba-in-2','e62-ba-int-2'),
      mkEdge('e62-e-8','e62-bb-in-1','e62-bb-int-1'),
      mkEdge('e62-e-9','e62-bb-int-1','e62-bb-eval-1'),
      mkEdge('e62-e-10','e62-bb-in-2','e62-bb-con-1')
    ];
    const project={version:2,projectId:SHARED_QUICK_TEST_ID,
      projectName:'TRACEWORK — Shared Quick Brief Test (E6.2)',brief:SHARED_QUICK_TEST_BRIEF,
      briefMode:'quick',briefChunks:[],activeBriefChunkId:null,sourceFileName:'',
      sharedQuickBrief:true,isSiteBuildingTestProject:true,
      frameworkId:'tracework',frameworkLocked:false,
      projectWorkspace:'building',projectWorkspaceChoiceMade:true,projectWorkspaceLocked:false,
      buildings:[
        {id:'bldg-test-a',name:'Building A',createdAt:now},
        {id:'bldg-test-b',name:'Building B',createdAt:now}
      ],
      activeBuildingId:'bldg-test-a',
      hotspots:sharedQuickTestHotspots(),selectedHotspotId:'shared-quick-hotspot-6',
      nodes,edges,activeNodeId:'e62-ba-in-1',activeBranchId:'trace-bldg-test-a-shared-quick-hotspot-6',
      view:'workspace',history:[],comments:[],createdAt:now,updatedAt:now};
    if(!ensureProject(project))throw new Error('Browser storage did not save shared test');
    openSavedProject(SHARED_QUICK_TEST_ID);toast('Shared Quick Brief Test (E6.2) created and opened.');
  }catch(err){console.error('Shared Quick Brief test creation failed',err);
    toast('Could not save the new test project. Existing projects were not changed.');
  }finally{if(button)button.disabled=false;}
}

// E1.3: Long Brief test is a SECOND independent project. It never converts,
// overwrites, or writes to the E1.2 quick test or any existing D3.1 trace.
// E6.4: Long Brief test is a SECOND independent project with 4 buildings and
// pre-populated TRACEWORK Grammar reasoning across all 4 sections so multi-building
// tonal hierarchy and Field/Focus/Aggregate switching can be verified in one click.
// Older test projects (including E6.3 and E1.3) remain untouched.
const WORKSPACE_LONG_TEST_ID='tracework-test-site-building-long-e6-4';
async function createSeparateWorkspaceLongTestProject(){
  const button=document.getElementById('createSiteBuildingLongTestButton');
  if(button)button.disabled=true;
  try{
    if(loadProject(WORKSPACE_LONG_TEST_ID)){
      openSavedProject(WORKSPACE_LONG_TEST_ID);
      toast('Long Brief Test (E6.4) opened.');
      return;
    }
    // Fictional information for testing document sections, not evidence about a real site.
    const brief=normaliseBrief([
      '01. SITE CONDITIONS',
      'This fictional learning site contains a shaded pedestrian route between a public forecourt and four possible learning buildings. The route is used throughout the day, but its sheltered portions vary in width and visibility. Retain the existing mature trees as an observation to investigate rather than treating their exact positions as surveyed facts. Document how different site readings lead to different spatial consequences.',
      '02. MOVEMENT AND ACCESS',
      'The design should explore an unobstructed pedestrian route with clear thresholds between public circulation and building entrances. Consider how a covered walk could support movement at busy periods without assuming one single layout is correct. Identify relevant access constraints as questions for further site verification. Different designers may choose a central link, two alternative routes, or a series of smaller connections.',
      '03. PROGRAMME AND BUILDINGS',
      'Building A is a possible small learning hall for shared discussions, quiet work and temporary exhibits. Building B is a possible workshop building supporting individual and group activities. Building C is a possible media archive and reading pavilion overlooking the planted court. Building D is a possible community gallery and shaded café edge facing the forecourt. All four buildings are fictional placeholders for separate reasoning maps; their size, massing, orientation and programme remain open design questions.',
      '04. EVALUATION AND REVISION',
      'Record why an initial spatial proposal may change after reviewing access, shade, noise, privacy and buildability. Compare more than one interpretation of the same observations without erasing alternatives. When two drawings differ, describe what changed and which earlier observations or evaluation influenced that manoeuvre. All conditions and sources here are illustrative only and must not be mistaken for verified planning information.'
    ].join('\n\n'));
    const chunks=chunkBrief(brief);
    const rawHotspots=attachChunksToHotspots(await detectHotspots(brief),chunks);
    const hotspots=rawHotspots.map(h=>{
      const scope=resolveDocumentHotspotWorkspace({brief,briefChunks:chunks},h);
      return {...h,projectWorkspace:scope,siteBriefSource:scope==='site'};
    });
    const now=new Date().toISOString();
    const siteSpots=hotspots.filter(h=>h.projectWorkspace==='site');
    const bldgSpots=hotspots.filter(h=>h.projectWorkspace!=='site');
    const pickSpot=(list,idx,fallback)=>list[idx]||list[0]||fallback;
    const pickDistinctByChunk=(list,count,fallback)=>{
      const picked=[];
      const usedChunks=new Set();
      const usedIds=new Set();
      for(const h of list){
        if(picked.length>=count)break;
        if(h?.chunkId && !usedChunks.has(h.chunkId)){
          picked.push(h);
          usedChunks.add(h.chunkId);
          usedIds.add(h.id);
        }
      }
      for(const h of list){
        if(picked.length>=count)break;
        if(h && !usedIds.has(h.id)){
          picked.push(h);
          usedIds.add(h.id);
        }
      }
      while(picked.length<count)picked.push(list[picked.length]||list[0]||fallback);
      return picked;
    };
    const s1=pickSpot(siteSpots,0,hotspots[0]);
    const s2=pickSpot(siteSpots,1,s1);
    const [b1,b2,b3,b4]=pickDistinctByChunk(bldgSpots,4,hotspots[0]);
    const mkNode=(id,type,label,branchId,hotspotId,x,y,scope={})=>{
      const safeType=Object.prototype.hasOwnProperty.call(typeLabels,type)?type:'note';
      const safeLabel=String(label??'');
      return {
        id,type:safeType,label:safeLabel,branchId,status:'active',x,y,
        meta:{hotspotId,provenance:safeType==='input'?'brief':'designer',...(safeType==='input'?{source:'brief'}:{}),...scope},
        createdAt:now,updatedAt:now
      };
    };
    const mkEdge=(id,source,target)=>({id,source,target,status:'active'});
    const nodes=[];
    const edges=[];
    if(s1){
      nodes.push(
        mkNode('e64-s-in-1','input',s1.text,`trace-site-${s1.id}`,s1.id,40,60,{projectWorkspace:'site',siteBriefSource:true}),
        mkNode('e64-s-int-1','interpretation','Continuous shaded spine linking forecourt to all four buildings',`trace-site-${s1.id}`,s1.id,330,60,{projectWorkspace:'site'}),
        mkNode('e64-s-con-1','consequence','Preserve 4 m clear walkway aligned between existing mature trees',`trace-site-${s1.id}`,s1.id,620,60,{projectWorkspace:'site'})
      );
      edges.push(mkEdge('e64-e-1','e64-s-in-1','e64-s-int-1'),mkEdge('e64-e-2','e64-s-int-1','e64-s-con-1'));
    }
    if(s2 && s2.id!==s1?.id){
      nodes.push(
        mkNode('e64-s-in-2','input',s2.text,`trace-site-${s2.id}`,s2.id,40,260,{projectWorkspace:'site',siteBriefSource:true}),
        mkNode('e64-s-grd-1','grounding','Peak afternoon glare requires continuous overhead shelter along edge',`trace-site-${s2.id}`,s2.id,330,260,{projectWorkspace:'site'})
      );
      edges.push(mkEdge('e64-e-3','e64-s-in-2','e64-s-grd-1'));
    }
    const seedBuilding=(key,bId,spot,intText,extraType,extraText)=>{
      if(!spot)return;
      const br=`trace-${bId}-${spot.id}`;
      nodes.push(
        mkNode(`e64-${key}-in`,'input',spot.text,br,spot.id,40,60,{buildingId:bId}),
        mkNode(`e64-${key}-int`,'interpretation',intText,br,spot.id,330,60,{buildingId:bId}),
        mkNode(`e64-${key}-con`,extraType,extraText,br,spot.id,620,60,{buildingId:bId})
      );
      edges.push(mkEdge(`e64-${key}-e1`,`e64-${key}-in`,`e64-${key}-int`),mkEdge(`e64-${key}-e2`,`e64-${key}-int`,`e64-${key}-con`));
    };
    seedBuilding('ba','bldg-long-a',b1,'Flexible hall supporting seminars, crits, and quiet study','consequence','12 m clear bay with operable acoustic timber partitions');
    seedBuilding('bb','bldg-long-b',b2,'Workshop buffer isolating noise from adjacent quiet rooms','evaluation','Check clerestory glare and reverberation during group sessions');
    seedBuilding('bc','bldg-long-c',b3,'Reading pavilion visually linked to the planted central court','consequence','Deep shaded veranda along west facade for passive cooling');
    seedBuilding('bd','bldg-long-d',b4,'Public gallery edge activating the forecourt threshold','goal','Create porous shaded entry inviting pedestrian pass-through');
    const buildings=[
      {id:'bldg-long-a',name:'Building A',createdAt:now},
      {id:'bldg-long-b',name:'Building B',createdAt:now},
      {id:'bldg-long-c',name:'Building C',createdAt:now},
      {id:'bldg-long-d',name:'Building D',createdAt:now}
    ];
    const project={
      version:2,projectId:WORKSPACE_LONG_TEST_ID,
      projectName:'TRACEWORK — Site + Building Long Brief Test (E6.4)',
      brief,briefMode:'document',briefChunks:chunks,activeBriefChunkId:b1?.chunkId||chunks[0]?.id||null,sourceFileName:'',
      frameworkId:'tracework',frameworkLocked:false,
      projectWorkspace:'building',projectWorkspaceChoiceMade:true,projectWorkspaceLocked:false,
      buildings,activeBuildingId:'bldg-long-a',
      isSiteBuildingTestProject:true,
      hotspots,selectedHotspotId:b1?.id||null,nodes,edges,
      activeNodeId:b1?'e64-ba-in':null,activeBranchId:b1?`trace-bldg-long-a-${b1.id}`:'branch-1',
      view:'workspace',history:[],comments:[],createdAt:now,updatedAt:now
    };
    if(!ensureProject(project))throw new Error('Unable to save long-brief test project in browser storage');
    openSavedProject(WORKSPACE_LONG_TEST_ID);
    toast('Long Brief Test (E6.4) created and opened with 4 buildings.');
  }catch(error){
    console.error('Could not create long-brief test project',error);
    toast('Could not save long-brief test. Your existing projects were not changed.');
  }finally{if(button)button.disabled=false;}
}

// D3: optional examples remain in the final clean installation solely for
// deterministic regression tests. They never prepopulate a new browser.
const CANONICAL_EXAMPLES=Object.freeze({
  short:{file:'test-project.json',count:13,button:'restoreShortExampleButton',dismissKey:'tracework.dismissedTestProject.v1'},
  long:{file:'aggregate-test-project.json',count:42,button:'restoreLongExampleButton',dismissKey:'tracework.dismissedAggregateTestProject.v1'}
});
async function restoreCanonicalExample(kind){
  const config=CANONICAL_EXAMPLES[kind];if(!config)return;
  const button=document.getElementById(config.button);
  const originalLabel=button?.textContent||'';
  if(button){button.disabled=true;button.textContent='Opening example…';}
  try{
    const response=await fetch(`./data/${config.file}?v=d3-final-example`,{cache:'no-store'});
    if(!response.ok)throw new Error(`Example unavailable (${response.status})`);
    const candidate=await response.json();
    if(!candidate.projectId||!candidate.brief||!Array.isArray(candidate.nodes)||
       candidate.nodes.length!==config.count||!Array.isArray(candidate.edges)||!Array.isArray(candidate.hotspots))
      throw new Error('Incomplete example fixture');
    const existing=listProjects().some(project=>project.projectId===candidate.projectId);
    if(!existing&&!ensureProject(candidate))throw new Error('Browser could not save the example');
    localStorage.removeItem(config.dismissKey);
    renderProjectShelf();
    const shelf=document.getElementById('projectShelfWrap');
    if(shelf&&!shelf.classList.contains('hidden'))shelf.scrollIntoView({behavior:'smooth',block:'start'});
    toast(existing?'Example already in Your traces. Open it there.':
      `${kind==='short'?'Short':'Long'} example added to Your traces (${config.count} nodes).`);
  }catch(error){console.error('Example restoration failed',error);toast('Could not add this example. Your saved projects were not changed.');}
  finally{if(button){button.disabled=false;button.textContent=originalLabel;}}
}

function stripLegacyAggregateDemo(project){
  if(!project?.nodes?.length) return false;
  const demoIds=new Set(project.nodes.filter(n=>n?.meta?.aggregateDemoPreset).map(n=>n.id));
  if(!demoIds.size && !(project.edges||[]).some(e=>e?.aggregateDemoPreset)) return false;
  project.nodes=(project.nodes||[]).filter(n=>!demoIds.has(n.id));
  project.edges=(project.edges||[]).filter(e=>!e?.aggregateDemoPreset && !demoIds.has(e.source) && !demoIds.has(e.target));
  if(demoIds.has(project.activeNodeId)) project.activeNodeId=null;
  project.updatedAt=new Date().toISOString();
  return true;
}

// Two canonical test fixtures only. The browser may also contain older tests
// saved under unrelated generated IDs; those are retired only with confirmation.
const CANONICAL_TEST_IDS=new Set(['tracework-test-pavilion','tracework-test-aggregate-pavilion-v1']);
function isNamedTestProject(p){
  return Boolean(p && (
    String(p.projectId||'').startsWith('tracework-test-') ||
    /\b(?:test|testing)\b/i.test(String(p.projectName||''))
  ));
}
function shelfName(p){
  if(p?.projectId==='tracework-test-pavilion')return 'Short brief — Flexible Pavilion';
  if(p?.projectId==='tracework-test-aggregate-pavilion-v1')return 'Long brief — Flexible Pavilion';
  return p?.projectName||'Untitled trace';
}
function downloadRetiredTestBackup(projects){
  if(!projects.length)return;
  const content={exportedAt:new Date().toISOString(),purpose:'Retired TRACEWORK test projects',projects};
  const blob=new Blob([JSON.stringify(content,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=`tracework-retired-tests-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function confirmCleanTestProjects(){
  const retired=listProjects().filter(p=>isNamedTestProject(p) && !CANONICAL_TEST_IDS.has(p.projectId));
  if(!retired.length)return;
  const descriptions=retired.map(p=>`<li>${escapeHtml(shelfName(p))}</li>`).join('');
  openModal(`<h2 id="modalTitle">Keep only the two sample projects?</h2>
    <p>Retire ${retired.length} older test trace${retired.length===1?'':'s'} listed below. TRACEWORK downloads a JSON backup before removal. The long and short test projects, and any other saved work, will stay.</p>
    <ul>${descriptions}</ul>
    <div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="primary-button compact" id="confirmCleanTests">Back up and tidy tests</button></div>`,{
      onOpen:m=>m.querySelector('#confirmCleanTests').onclick=async()=>{
        // Preserve the user's modifications to canonical tests. Recreate them
        // only if missing, then retire only extra test-labelled traces.
        try{
          const names=['test-project.json','aggregate-test-project.json'];
          for(const name of names){
            const response=await fetch(`./data/${name}?v=b1.6`);
            if(response.ok)ensureProject(await response.json());
          }
          localStorage.removeItem('tracework.dismissedTestProject.v1');
          localStorage.removeItem('tracework.dismissedAggregateTestProject.v1');
          downloadRetiredTestBackup(retired);
          retired.forEach(p=>deleteProject(p.projectId));
          closeModal();renderProjectShelf();toast(`Tidied ${retired.length} older test traces. Backup downloaded.`);
        }catch(err){console.error(err);toast('Could not tidy tests. Your saved traces were not deleted.');}
      }
    });
}

function countCrossMapEdges(project){
  const nodes=Array.isArray(project?.nodes)?project.nodes:[];
  const edges=Array.isArray(project?.edges)?project.edges:[];
  if(!nodes.length||!edges.length)return 0;
  const byId=new Map(nodes.map(n=>[n.id,n]));
  let count=0;
  for(const e of edges){
    const src=byId.get(e.source);
    const tgt=byId.get(e.target);
    if(src&&tgt&&isSiteNode(project,src)!==isSiteNode(project,tgt))count++;
  }
  return count;
}
function normalizeCrossMapEdgesOnLoad(project){
  const nodes=Array.isArray(project?.nodes)?project.nodes:[];
  const edges=Array.isArray(project?.edges)?project.edges:[];
  if(!nodes.length||!edges.length)return false;
  const byId=new Map(nodes.map(n=>[n.id,n]));
  let changed=false;
  for(const edge of edges){
    const src=byId.get(edge.source);
    const tgt=byId.get(edge.target);
    if(!src||!tgt)continue;
    const srcSite=isSiteNode(project,src);
    const tgtSite=isSiteNode(project,tgt);
    if(srcSite===tgtSite)continue;
    if(!edge.meta||edge.meta.crossMap!==true||!edge.meta.crossMapDirection){
      edge.meta={
        ...(edge.meta||{}),
        crossMap:true,
        crossMapDirection:srcSite?'site-to-building':'building-to-site'
      };
      changed=true;
    }
  }
  return changed;
}
function projectWorkspaceSummary(p){
  const siteName=String(p?.siteName||'').trim();
  const siteLocation=String(p?.siteLocation||'').trim();
  const buildings=Array.isArray(p?.buildings)?p.buildings:[];
  const info=p?.siteInformation||{};
  const hasSiteInfo=Object.values(info).some(v=>String(v||'').trim());
  const nodes=Array.isArray(p?.nodes)?p.nodes:[];
  const hasSiteNodes=nodes.some(n=>isSiteNode(p,n));
  const crossCount=countCrossMapEdges(p);
  const drawingCount=Array.isArray(p?.drawingSequence)?p.drawingSequence.length:0;
  if(!siteName && !siteLocation && !buildings.length && !hasSiteInfo && !hasSiteNodes && !crossCount && !drawingCount)return '';
  const parts=[];
  if(siteName)parts.push(`Site: ${siteName}`);
  else if(siteLocation)parts.push(`Site: ${siteLocation}`);
  else if(hasSiteInfo||hasSiteNodes)parts.push('Site Analysis');
  if(buildings.length)parts.push(`${buildings.length} building${buildings.length===1?'':'s'}`);
  if(nodes.length)parts.push(`${nodes.length} node${nodes.length===1?'':'s'}`);
  if(crossCount)parts.push(`⇄ ${crossCount} cross-map`);
  if(drawingCount)parts.push(`${drawingCount} drawing${drawingCount===1?'':'s'}`);
  return parts.join(' · ');
}
function renderProjectShelf(){
  const wrap=$('#projectShelfWrap'),root=$('#projectShelf');
  if(!wrap||!root)return;
  const allProjects=listProjects();
  const projects=allProjects;
  wrap.classList.toggle('hidden',!projects.length);
  root.innerHTML=projects.map(p=>{
    const wsMeta=projectWorkspaceSummary(p);
    return `<article class="project-card"><label class="project-select-label"><input type="checkbox" data-merge-project="${escapeHtml(p.projectId)}" ${projectMergeSelection.has(p.projectId)?'checked':''} aria-label="Select ${escapeHtml(shelfName(p))} for combining"></label><div class="project-description"><span class="project-card-label">${String(p.projectId||'').startsWith('tracework-test-')?'TEST PROJECT':'SAVED TRACE'}</span><h3>${escapeHtml(shelfName(p))}</h3><p>${escapeHtml((p.brief||'').slice(0,105))}${(p.brief||'').length>105?'…':''}</p>${wsMeta?`<div class="project-workspace-meta">${escapeHtml(wsMeta)}</div>`:''}</div><div class="project-card-actions"><button class="secondary-button compact-project" data-open-project="${escapeHtml(p.projectId)}">Open</button><button class="project-delete-button" data-delete-project="${escapeHtml(p.projectId)}" aria-label="Delete ${escapeHtml(p.projectName||'trace')}" title="Delete trace">×</button></div></article>`;
  }).join('');
  const combineButton=$('#combineProjectsButton');
  if(combineButton){
    combineButton.disabled=projectMergeSelection.size<2;
    combineButton.textContent=projectMergeSelection.size>=2?`Combine ${projectMergeSelection.size} projects`:'Combine projects (select 2+)';
    combineButton.onclick=confirmCombineProjects;
  }
  root.querySelectorAll('[data-merge-project]').forEach(input=>input.onchange=()=>{
    if(input.checked)projectMergeSelection.add(input.dataset.mergeProject);
    else projectMergeSelection.delete(input.dataset.mergeProject);
    if(combineButton){combineButton.disabled=projectMergeSelection.size<2;combineButton.textContent=projectMergeSelection.size>=2?`Combine ${projectMergeSelection.size} projects`:'Combine projects (select 2+)';}
  });
  root.querySelectorAll('[data-open-project]').forEach(b=>b.onclick=()=>openSavedProject(b.dataset.openProject));
  root.querySelectorAll('[data-delete-project]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); confirmDeleteSavedProject(b.dataset.deleteProject); });
}

// Combines a COPY of the selected project briefs, their hotspots and their
// reasoning graphs. Original projects remain untouched in local storage.
function confirmCombineProjects(){
  const parts=listProjects().filter(p=>projectMergeSelection.has(p.projectId));
  if(parts.length<2){toast('Select at least two projects first.');return;}
  const summary=parts.map(p=>`<li>${escapeHtml(shelfName(p))}</li>`).join('');
  openModal(`<h2 id="modalTitle">Combine ${parts.length} projects?</h2><p>Creates a NEW project with each original brief kept as a separate source section. Hotspots, nodes and connections are copied into it. Your originals stay untouched.</p><ul>${summary}</ul><label class="combine-name-label">Name of combined project<input class="field-input" id="combinedProjectName" value="Combined trace" maxlength="80"></label><div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="primary-button compact" id="confirmCombineProjects">Create combined project</button></div>`,{
    onOpen:m=>{const btn=m.querySelector('#confirmCombineProjects');btn.onclick=async()=>{
      const title=m.querySelector('#combinedProjectName').value.trim()||'Combined trace';
      btn.disabled=true;
      try{
        const merged=combineProjectCopies(parts,title);
        if(!await saveProjectAsync(merged))throw new Error('Browser storage is full or unavailable');
        projectMergeSelection.clear();closeModal();replaceState(merged);enterApp(false);updateStorageReadout();
        toast(`Combined ${parts.length} projects into “${title}”. Originals were preserved.`);
      }catch(err){btn.disabled=false;console.error(err);toast('Could not save the combined project. Originals remain unchanged.');}
    };}
  });
}
function combineProjectCopies(parts,title){
  let brief='';
  const chunks=[],hotspots=[],nodes=[],edges=[],history=[],sourceProjects=[];
  for(const [idx,p] of parts.entries()){
    const prefix=`merged-${idx+1}-`;
    const source=String(p.brief||'');
    if(!source)continue;
    sourceProjects.push({id:p.projectId,name:shelfName(p),framework:p.frameworkId||'tracework',sourceFile:p.sourceFileName||null});
    if(brief)brief+='\n\n';
    const start=brief.length;
    brief+=source;
    const chunkId=`${prefix}source`;
    chunks.push({id:chunkId,index:chunks.length,title:shelfName(p),start,end:brief.length,text:source,manual:true});
    const sourceHotspots=repairHotspotRanges(source,p.hotspots||[]);
    for(const h of sourceHotspots){
      hotspots.push({...h,id:prefix+h.id,chunkId,start:start+h.start,end:start+h.end});
    }
    for(const node of p.nodes||[]){
      const meta={...(node.meta||{}),sourceProjectId:p.projectId,sourceProjectName:shelfName(p)};
      if(meta.hotspotId)meta.hotspotId=prefix+meta.hotspotId;
      if(meta.groupId)meta.groupId=prefix+meta.groupId;
      nodes.push({...structuredClone(node),id:prefix+node.id,branchId:prefix+(node.branchId||'branch-1'),meta,
        x:Number.isFinite(Number(node.x))?Number(node.x):null,
        y:Number.isFinite(Number(node.y))?Number(node.y)+(idx*230):null});
    }
    for(const edge of p.edges||[]){
      const clonedEdge=structuredClone(edge);
      if(clonedEdge.meta?.preservedSource){
        const ps={...clonedEdge.meta.preservedSource};
        if(ps.siteNodeId)ps.siteNodeId=prefix+ps.siteNodeId;
        if(ps.buildingNodeId)ps.buildingNodeId=prefix+ps.buildingNodeId;
        if(ps.interpretationNodeId)ps.interpretationNodeId=prefix+ps.interpretationNodeId;
        clonedEdge.meta={...clonedEdge.meta,preservedSource:ps};
      }
      edges.push({...clonedEdge,id:prefix+edge.id,source:prefix+edge.source,target:prefix+edge.target});
    }
    history.push({id:`${prefix}merge`,action:'Project included',detail:shelfName(p),time:new Date().toISOString()});
  }
  return {version:2,projectId:`tw-combined-${Date.now()}`,projectName:title,brief,briefMode:'document',briefChunks:chunks,
    activeBriefChunkId:chunks[0]?.id||null,sourceFileName:'Combined projects',frameworkId:parts[0]?.frameworkId||'tracework',
    frameworkLocked:false,hotspots,nodes,edges,selectedHotspotId:null,activeNodeId:null,activeBranchId:'branch-1',
    view:'workspace',history,sourceProjects,comments:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
}

function openSavedProject(id){
  if(getState().brief)flushProjectSave({withViewport:true,silentStatus:true});
  let project=loadProject(id);
  if(!project)return;
  // E4.4: only the dedicated fictional Quick Test gets its missing sample.
  // Existing user projects and the 13/42-node D3.1 examples remain untouched.
  const seeded=prepareQuickSiteTestProject(project);
  if(seeded!==project){
    if(saveProject(seeded))project=seeded;
    else toast('Could not save the Quick Test sample. No other projects were changed.');
  }
  repairSharedInputs(project);
  const stripped=stripLegacyAggregateDemo(project);
  const normalized=normalizeCrossMapEdgesOnLoad(project);
  if(stripped||normalized) saveProject(project);
  replaceState(project);
  enterApp(false);
  if(project.selectedHotspotId) renderWorkspace();
}

function confirmDeleteSavedProject(id){
  const project=loadProject(id);
  if(!project)return;
  openModal(`<h2 id="modalTitle">Delete this trace?</h2><p><strong>${escapeHtml(project.projectName||'Untitled trace')}</strong> will be removed from this browser. This cannot be undone unless you exported a copy.</p><div class="modal-actions"><button class="secondary-button" data-close-modal>Keep trace</button><button class="danger-button" id="confirmDeleteTrace">Delete trace</button></div>`,{
    onOpen:m=>m.querySelector('#confirmDeleteTrace').onclick=()=>{
      deleteProject(id);
      if(id==='tracework-test-pavilion') localStorage.setItem('tracework.dismissedTestProject.v1','1');
      if(id==='tracework-test-aggregate-pavilion-v1') localStorage.setItem('tracework.dismissedAggregateTestProject.v1','1');
      if(getState().projectId===id) resetState();
      closeModal();
      renderProjectShelf();
      updateStorageReadout();
      toast('Trace deleted from this browser.');
    }
  });
}

function renderDiscussion(){
  const state=getState(),list=$('#discussionList'),scope=$('#discussionScope'),preview=$('#discussionAnchorPreview');
  const text=$('#discussionText'),button=$('#addDiscussionButton'); if(text){text.disabled=false;text.placeholder='Question, critique, rationale or note for another designer…';} if(button)button.disabled=false; if(scope)scope.disabled=false;
  if(!list||!scope)return;

  const active=state.nodes.find(n=>n.id===state.activeNodeId && n.type!=='input');
  const attachable=state.nodes.filter(n=>n.type!=='input');
  const previous=scope.dataset.lastValue || scope.value || 'project';

  const options=['<option value="project">Whole project</option>'];
  if(attachable.length){
    options.push('<optgroup label="Reasoning moves">');
    for(const node of attachable){
      const type=typeLabels[node.type]||node.type;
      const label=(node.label||'Untitled reasoning move').replace(/\s+/g,' ').trim();
      const short=label.length>72?`${label.slice(0,69)}…`:label;
      options.push(`<option value="node:${escapeHtml(node.id)}">${escapeHtml(type)} — ${escapeHtml(short)}</option>`);
    }
    options.push('</optgroup>');
  }
  scope.innerHTML=options.join('');

  const validValues=new Set(['project',...attachable.map(n=>`node:${n.id}`)]);
  const preferred=active?`node:${active.id}`:previous;
  scope.value=validValues.has(preferred)?preferred:'project';
  scope.dataset.lastValue=scope.value;

  const updatePreview=()=>{
    if(!preview)return;
    scope.dataset.lastValue=scope.value;
    const nodeId=scope.value.startsWith('node:')?scope.value.slice(5):null;
    const node=nodeId?state.nodes.find(n=>n.id===nodeId):null;
    preview.classList.toggle('hidden',!node);
    preview.innerHTML=node?`<span>${escapeHtml(typeLabels[node.type]||node.type)}</span><strong>${escapeHtml(node.label||'Untitled reasoning move')}</strong>`:'';
  };
  scope.onchange=updatePreview;
  updatePreview();

  const comments=state.comments||[];
  list.innerHTML=comments.length?comments.map(c=>{ const node=c.nodeId?state.nodes.find(n=>n.id===c.nodeId):null; const nodeType=node?(typeLabels[node.type]||node.type):''; return `<article class="discussion-item"><div class="discussion-item-head"><span><strong>${escapeHtml(c.author||'You')}</strong> · ${new Date(c.time).toLocaleString()}</span><span class="discussion-scope">${node?`${escapeHtml(nodeType)} · ${escapeHtml(node.label.slice(0,44))}`:'Whole project'}</span></div><p>${escapeHtml(c.text)}</p></article>`; }).join(''):'<div class="empty-state-card" style="padding:28px">No discussion notes yet. Add a question, critique or rationale for another designer.</div>';
}
function addDiscussionNote(){
  const text=$('#discussionText')?.value.trim(); if(!text)return;
  const state=getState();
  const value=$('#discussionScope')?.value||'project';
  const requestedNodeId=value.startsWith('node:')?value.slice(5):null;
  const nodeId=requestedNodeId && state.nodes.some(n=>n.id===requestedNodeId)?requestedNodeId:null;
  updateState(s=>{ s.comments=s.comments||[]; s.comments.unshift({id:`comment-${Date.now()}`,author:'You',text,nodeId,time:new Date().toISOString()}); });
  logEvent('Discussion note added',text.slice(0,70)); $('#discussionText').value=''; renderDiscussion(); toast('Added to discussion.');
}

let classificationHelpPopover=null;
function hideClassificationHelp(){
  classificationHelpPopover?.remove();
  classificationHelpPopover=null;
}
function showClassificationHelp(target){
  const help=target?.dataset?.help;
  if(!help)return;
  hideClassificationHelp();
  const tip=document.createElement('div');
  tip.className='classification-help-popover';
  tip.textContent=help;
  document.body.appendChild(tip);
  const r=target.getBoundingClientRect();
  const tr=tip.getBoundingClientRect();
  const gap=10,pad=12;
  let left=r.left+(r.width/2)-(tr.width/2);
  left=Math.max(pad,Math.min(left,window.innerWidth-tr.width-pad));
  let top=r.top-tr.height-gap;
  if(top<pad) top=r.bottom+gap;
  top=Math.max(pad,Math.min(top,window.innerHeight-tr.height-pad));
  tip.style.left=`${Math.round(left)}px`;
  tip.style.top=`${Math.round(top)}px`;
  classificationHelpPopover=tip;
}
function bindClassificationHelp(){
  // Help is delegated globally so every role/legend/classifier tooltip uses the
  // same viewport-aware popover. This avoids pseudo-elements being clipped by
  // half-screen panels or the command dock.
}
function bindGlobalHelpPopovers(){
  if(document.documentElement.dataset.helpPopoversBound==='1')return;
  document.documentElement.dataset.helpPopoversBound='1';
  document.addEventListener('pointerover',e=>{
    const target=e.target.closest?.('[data-help]');
    if(!target)return;
    if(e.relatedTarget && target.contains(e.relatedTarget))return;
    showClassificationHelp(target);
  });
  document.addEventListener('pointerout',e=>{
    const target=e.target.closest?.('[data-help]');
    if(!target)return;
    if(e.relatedTarget && target.contains(e.relatedTarget))return;
    hideClassificationHelp();
  });
  document.addEventListener('click',e=>{
    const target=e.target.closest?.('.metadata-help, .thought-help-button');
    if(!target){if(classificationHelpPopover && !e.target.closest?.('.classification-help-popover'))hideClassificationHelp();return;}
    e.preventDefault();e.stopPropagation();
    showClassificationHelp(target);
  });
  document.addEventListener('focusin',e=>{ const target=e.target.closest?.('[data-help]'); if(target)showClassificationHelp(target); });
  document.addEventListener('focusout',e=>{ if(e.target.closest?.('[data-help]'))hideClassificationHelp(); });
  window.addEventListener('resize',hideClassificationHelp,{passive:true});
  window.addEventListener('scroll',hideClassificationHelp,{passive:true,capture:true});
}

function updateThoughtSuggestion(){
  if(!els.freeThoughtInput)return;
  const text=els.freeThoughtInput.value.trim();
  const state=getState();
  const framework=getFramework(state.frameworkId||'tracework');
  const commandFrameworkId=framework.id==='freeform'?'tracework':framework.id;
  const active=state.nodes.find(n=>n.id===state.activeNodeId);
  const activeRole=active?frameworkRoleForNode(active,commandFrameworkId)?.id:null;
  const result=commandFrameworkId==='tracework'
    ? classifyThought(text,{afterType:active?.type==='note'?null:active?.type,provenance:els.thoughtProvenanceSelect?.value||'designer'})
    : classifyFrameworkThought(text,commandFrameworkId,{canonicalType:null,afterRole:activeRole});
  const hasText=Boolean(text);
  document.getElementById('thoughtDock')?.classList.toggle('has-thought-text',hasText);
  els.addFreeThoughtButton.disabled=!hasText;
  els.addLooseNoteButton.disabled=false;
  els.addLooseNoteButton.textContent=hasText?'Add as note':'＋ Blank node';

  if(framework.id==='freeform') els.addFreeThoughtButton.textContent=els.thoughtTypeSelect.dataset.manual==='1'?'Add with Chosen Role →':'Add to Field (Unclassified) →';
  if(!hasText){
    els.thoughtReason.textContent=framework.id==='freeform'
      ? 'Start typing to see an optional TRACEWORK structure suggestion.'
      : `Start typing to see a ${framework.shortLabel} suggestion.`;
    els.thoughtTypeSelect.dataset.manual='';
    if(els.thoughtMatches) els.thoughtMatches.innerHTML='';
    return;
  }

  const manual=els.thoughtTypeSelect.dataset.manual==='1';
  const suggested=commandFrameworkId==='tracework'?result.type:result.role;
  if(!manual && suggested) els.thoughtTypeSelect.value=suggested;
  const selected=els.thoughtTypeSelect.value;
  const best=result.matches?.[0];
  const selectedLabel=commandFrameworkId==='tracework'
    ? (typeLabels[selected]||selected)
    : (getFrameworkCategory(commandFrameworkId,selected)?.label||selected);
  const prefix=framework.id==='freeform'?'Optional structure':framework.shortLabel;
  els.thoughtReason.textContent=manual
    ? `Manual override · ${prefix} will read this as ${selectedLabel}.`
    : `${best?.strength??Math.round((result.confidence||0)*100)}% match · ${result.reason}`;

  if(els.thoughtMatches){
    const allMatches=result.matches||[];
    const visibleMatches=commandFrameworkId==='tracework'?allMatches:allMatches.slice(0,4);
    els.thoughtMatches.innerHTML=visibleMatches.map((m,i)=>{
      const role=commandFrameworkId==='tracework'?m.type:m.role;
      const label=commandFrameworkId==='tracework'?(typeLabels[role]||role):(m.category?.label||role);
      const definition=m.definition||m.category?.description||'Framework role';
      const cues=(m.cues||[]).length?` Cues: ${(m.cues||[]).join(' + ')}.`:'';
      const distinction=m.distinction?` ${m.distinction}`:'';
      const help=`${definition}${cues}${distinction} Match strength is a wording fit, not a probability.`;
      return `<button type="button" class="thought-match classification-help ${role===selected?'selected':''} ${i===0?'strongest':''}" data-help="${escapeHtml(help)}" data-match-role="${escapeHtml(role)}"><span>${escapeHtml(label)}</span><strong>${m.strength}%</strong></button>`;
    }).join('');
    els.thoughtMatches.querySelectorAll('[data-match-role]').forEach(b=>b.onclick=()=>{
      els.thoughtTypeSelect.value=b.dataset.matchRole;
      els.thoughtTypeSelect.dataset.manual='1';
      updateThoughtSuggestion();
    });
    bindClassificationHelp();
  }
}

function visibleCanvasPlacement(seed=0){
  const zoom=Math.max(.1,canvasZoom||1);
  const originX=Number(els.graphSurface?.dataset.originX||360);
  const originY=Number(els.graphSurface?.dataset.originY||680);
  const left=(els.graphViewport?.scrollLeft||0)/zoom;
  const top=(els.graphViewport?.scrollTop||0)/zoom;
  const width=(els.graphViewport?.clientWidth||900)/zoom;
  const height=(els.graphViewport?.clientHeight||620)/zoom;
  const offsets=[[-90,-50],[70,-35],[-45,65],[95,55],[0,0]];
  const [ox,oy]=offsets[Math.abs(seed)%offsets.length];
  return {x:Math.max(-300,left+width*.5-originX-115+ox),y:Math.max(-500,top+height*.48-originY-50+oy)};
}

function addFreeThought(){
  const text=els.freeThoughtInput.value.trim(); if(!text)return;
  // In Freeform, no inferred category is imposed unless the user explicitly chooses one.
  if(getState().frameworkId==='freeform' && els.thoughtTypeSelect.dataset.manual!=='1'){addLooseNote();return;}
  focusPathRootId=null;
  checkpoint('add reasoning node');
  const state=getState();
  const framework=getFramework(state.frameworkId||'tracework');
  const commandFrameworkId=framework.id==='freeform'?'tracework':framework.id;
  const active=state.nodes.find(n=>n.id===state.activeNodeId);
  const activeRole=active?frameworkRoleForNode(active,commandFrameworkId)?.id:null;
  const classification=commandFrameworkId==='tracework'
    ? classifyThought(text,{afterType:active?.type==='note'?null:active?.type,provenance:els.thoughtProvenanceSelect?.value||'designer'})
    : classifyFrameworkThought(text,commandFrameworkId,{afterRole:activeRole});
  const selectedRole=els.thoughtTypeSelect.value||(commandFrameworkId==='tracework'?classification.type:classification.role)||'interpretation';
  const type=commandFrameworkId==='tracework'
    ? selectedRole
    : canonicalTypeForFrameworkRole(commandFrameworkId,selectedRole,classification.category?.canonicalType||'interpretation');
  const selectedHotspotId=isMultiHotspotMode() ? (active?.meta?.hotspotId || state.selectedHotspotId || null) : state.selectedHotspotId;
  const scoped=isMultiHotspotMode()?aggregateTrace(state,{ignoreFilters:true}):scopedTrace(state);
  const placement=visibleCanvasPlacement(scoped.nodes.length);
  const branchId=active?.branchId||`free-${Date.now()}`;
  let created=null;
  updateState(s=>{
    const provenance=els.thoughtProvenanceSelect?.value||'designer';
    const frameworkRoles=commandFrameworkId!=='tracework'?{[commandFrameworkId]:selectedRole}:{};
    const node=createNode({type,label:text,branchId,x:placement.x,y:placement.y,meta:{freeform:true,hotspotId:selectedHotspotId,classifiedBy:framework.id==='freeform'?'TRACEWORK (optional)':framework.label,classificationReason:classification.reason,classificationConfidence:classification.confidence,provenance,attributionName:els.thoughtAttributionName?.value.trim()||'',generationActivity:els.thoughtGenerationActivity?.value||'unspecified',evidenceKind:els.thoughtEvidenceKind?.value||'unspecified',activityDetails:els.thoughtActivityDetails?.value.trim()||'',recordTitle:els.thoughtRecordTitle?.value.trim()||'',sourceReference:els.thoughtSourceReference?.value.trim()||'',frameworkRoles}});
    s.nodes.push(node);
    s.activeNodeId=node.id; s.activeBranchId=branchId;
    created=node;
  });
  lastAddedNodeId=created?.id||null;
  if(created?.id){selectedNodeIds.clear();selectedNodeIds.add(created.id);}
  const visibleRole=commandFrameworkId==='tracework'?(typeLabels[type]||type):(getFrameworkCategory(commandFrameworkId,selectedRole)?.label||selectedRole);
  logEvent('Free reasoning added',`${visibleRole} · ${text}`);
  els.freeThoughtInput.value=''; els.thoughtTypeSelect.dataset.manual=''; if(els.thoughtProvenanceSelect)els.thoughtProvenanceSelect.value='designer';if(els.thoughtGenerationActivity)els.thoughtGenerationActivity.value='unspecified';if(els.thoughtEvidenceKind)els.thoughtEvidenceKind.value='unspecified';if(els.thoughtAttributionName)els.thoughtAttributionName.value='';for(const el of [els.thoughtActivityDetails,els.thoughtRecordTitle,els.thoughtSourceReference])if(el)el.value=''; updateThoughtSuggestion(); renderWorkspace();
  toast(`Added as ${visibleRole}${commandFrameworkId==='tracework'?'':` · ${getFramework(commandFrameworkId).shortLabel}`}.`);
}

function addBlankNode(){
  const state=getState();if(!state.brief)return;
  focusPathRootId=null;checkpoint('add deliberately blank node');
  const active=state.nodes.find(n=>n.id===state.activeNodeId);
  const selectedHotspotId=isMultiHotspotMode()?(active?.meta?.hotspotId||state.selectedHotspotId||null):state.selectedHotspotId;
  const scoped=isMultiHotspotMode()?aggregateTrace(state,{ignoreFilters:true}):scopedTrace(state);
  const point=visibleCanvasPlacement(scoped.nodes.length+2);
  let created;
  updateState(s=>{
    created=createNode({type:'note',label:'',branchId:`blank-${Date.now()}`,x:point.x,y:point.y,
      meta:{hotspotId:selectedHotspotId,deliberateBlank:true,provenance:'designer',generationActivity:'authored'}});
    s.nodes.push(created);s.activeNodeId=created.id;
  });
  selectedNodeIds.clear();selectedNodeIds.add(created.id);
  lastAddedNodeId=created.id;
  renderWorkspace();
  toast('Blank node added. Double-click it to write or leave it unresolved.');
}

function addLooseNote(){
  const text=els.freeThoughtInput.value.trim(); if(!text)return;
  focusPathRootId=null;
  checkpoint('add note');
  const state=getState(); const active=state.nodes.find(n=>n.id===state.activeNodeId);
  const classification=classifyThought(text,{afterType:active?.type==='note'?null:active?.type,provenance:els.thoughtProvenanceSelect?.value||'designer'});
  const scoped=isMultiHotspotMode()?aggregateTrace(state,{ignoreFilters:true}):scopedTrace(state); const placement=visibleCanvasPlacement(scoped.nodes.length+2);
  const selectedHotspotId=isMultiHotspotMode() ? (active?.meta?.hotspotId || state.selectedHotspotId || null) : state.selectedHotspotId;
  let created=null;
  updateState(s=>{
    const provenance=els.thoughtProvenanceSelect?.value||'designer';
    const node=createNode({type:'note',label:text,branchId:`note-${Date.now()}`,x:placement.x,y:placement.y,meta:{hotspotId:selectedHotspotId,suggestedType:classification.type||'interpretation',classificationReason:classification.reason,classificationConfidence:classification.confidence,provenance,attributionName:els.thoughtAttributionName?.value.trim()||'',generationActivity:els.thoughtGenerationActivity?.value||'unspecified',evidenceKind:els.thoughtEvidenceKind?.value||'unspecified',activityDetails:els.thoughtActivityDetails?.value.trim()||'',recordTitle:els.thoughtRecordTitle?.value.trim()||'',sourceReference:els.thoughtSourceReference?.value.trim()||''}});
    s.nodes.push(node); s.activeNodeId=node.id; created=node;
  });
  lastAddedNodeId=created?.id||null;
  if(created?.id){selectedNodeIds.clear();selectedNodeIds.add(created.id);}
  logEvent('Loose note added',text);
  els.freeThoughtInput.value=''; els.thoughtTypeSelect.dataset.manual=''; if(els.thoughtProvenanceSelect)els.thoughtProvenanceSelect.value='designer';if(els.thoughtGenerationActivity)els.thoughtGenerationActivity.value='unspecified';if(els.thoughtEvidenceKind)els.thoughtEvidenceKind.value='unspecified';if(els.thoughtAttributionName)els.thoughtAttributionName.value='';for(const el of [els.thoughtActivityDetails,els.thoughtRecordTitle,els.thoughtSourceReference])if(el)el.value=''; updateThoughtSuggestion(); renderWorkspace();
  toast('Added as an unclassified note.');
}

function convertNote(node,type){
  if(!node || node.type!=='note')return;
  checkpoint('classify note');
  updateState(s=>{ const n=s.nodes.find(x=>x.id===node.id); if(!n)return; n.type=type; n.meta={...n.meta,convertedFromNote:true,freeform:true}; delete n.meta.suggestedType; n.updatedAt=new Date().toISOString(); });
  logEvent('Note classified',`${typeLabels[type]||type} · ${node.label}`); renderWorkspace(); toast(`Converted to ${typeLabels[type]||type}.`);
}

function connectNodes(source,target,result,extraMeta={}){
  if(!source || !target){
    coach('Gap in Reasoning','The wire needs to land on another node. A TRACEWORK connection states an explicit reasoning dependency, so leave the thought floating if the relationship is not clear yet.',{duration:6500,pinnable:true});
    return;
  }
  const provenanceGap=provenanceConnectionCheck(source,target);
  if(!result?.ok){
    coach('Gap in Reasoning',`${result?.reason||'Those reasoning moves cannot be connected yet.'}${result?.detail?' '+result.detail:''} ${bridgePrompt(source,target)}`,{duration:8500,pinnable:true});
    // Reasoning structure and authorship are independent checks. Never suppress either.
    if(provenanceGap.flagged)coach('Provenance Gap',`${provenanceGap.reason} ${provenanceGap.next}`,{duration:9500,pinnable:true});
    return;
  }
  const currentBefore=getState();
  const srcSite=isSiteNode(currentBefore,source);
  const tgtSite=isSiteNode(currentBefore,target);
  const isCrossMap=srcSite!==tgtSite;
  const crossMapDirection=isCrossMap?(srcSite?'site-to-building':'building-to-site'):null;
  const relationNote=extraMeta?.relationNote?String(extraMeta.relationNote).trim():'';
  let preservedSource=null;
  if(isCrossMap){
    const siteNode=srcSite?source:target;
    const buildingNode=srcSite?target:source;
    const prov=resolveSiteNodeProvenance(currentBefore,siteNode);
    preservedSource={
      capturedAt:new Date().toISOString(),
      siteNodeId:siteNode.id,
      siteNodeType:siteNode.type,
      siteNodeLabel:siteNode.label,
      siteScope:'Site Analysis',
      sourceText:prov.sourceText,
      sourceOrigin:prov.sourceOrigin,
      sourceReference:prov.sourceReference,
      recordTitle:prov.recordTitle,
      attribution:prov.attribution,
      interpretationText:prov.interpretationText,
      interpretationNodeId:prov.interpretationNodeId,
      buildingNodeId:buildingNode.id,
      buildingNodeType:buildingNode.type,
      buildingNodeLabel:buildingNode.label,
      buildingScope:nodeScopeLabel(currentBefore,buildingNode),
      direction:crossMapDirection,
      siteName:prov.siteName,
      siteLocation:prov.siteLocation
    };
  }
  const activeWs=effectiveProjectWorkspace(currentBefore);
  const activeBldgId=activeBuildingIdForWorkspace(currentBefore);
  const targetVisible=workspaceMapMode==='aggregate'
    ||(activeWs==='site'?tgtSite:(!tgtSite&&(!activeBldgId||target.meta?.buildingId===activeBldgId)));
  const keepNodeId=(isCrossMap&&!targetVisible)?source.id:target.id;
  checkpoint(isCrossMap?'connect cross-map reasoning':'connect reasoning');
  let created=null;
  updateState(s=>{
    if(s.edges.some(e=>e.source===source.id&&e.target===target.id))return;
    created=createEdge(source.id,target.id,{status:(source.meta?.provisional||target.meta?.provisional)?'provisional':'active'});
    created.meta={
      ...(created.meta||{}),
      pilotSignal:result?.signal||null,
      ...(isCrossMap?{crossMap:true,crossMapDirection,preservedSource}:{}),
      ...(relationNote?{relationNote}:{})
    };
    s.edges.push(created);
    s.activeNodeId=keepNodeId;
  });
  if(!created)return;
  selectedEdgeId=null;
  selectedNodeIds.clear(); selectedNodeIds.add(keepNodeId);
  traceIssueNodeIds.clear();
  clearNewNodeHalo();
  const afterState=getState();
  const srcScope=nodeScopeLabel(afterState,source);
  const tgtScope=nodeScopeLabel(afterState,target);
  logEvent(isCrossMap?'Cross-map relationship connected':'Reasoning connected',isCrossMap?`${srcScope} → ${tgtScope}`:`${typeLabels[source.type]||source.type} → ${typeLabels[target.type]||target.type}`);
  if(isCrossMap)flushProjectSave({withViewport:false});
  renderWorkspace();
  // Both advisories can apply to the same link; each remains pinnable independently.
  if(result?.gap)coach('Gap in Reasoning',`${result.gap.reason} ${result.gap.next} Connection was saved; the warning is advisory.`,{duration:8500,pinnable:true});
  if(provenanceGap.flagged)coach('Provenance Gap',`${provenanceGap.reason} ${provenanceGap.next} Connection saved for review, not confirmed evidence.`,{duration:9500,pinnable:true});
  if(!result?.gap&&!provenanceGap.flagged){
    toast(isCrossMap?`Cross-map link created: ${srcScope} → ${tgtScope}.`:'Reasoning moves connected.');
  }
}

function isTextEditingContext(e){
  // Keyboard shortcuts must never steal Backspace/Delete/Ctrl+Z from an active
  // text field. Check both the event target and activeElement because rerenders
  // or nested labels can make the event target less specific than the focused field.
  const candidates=[e?.target,document.activeElement].filter(Boolean);
  return candidates.some(el=>{
    if(!(el instanceof Element))return false;
    return Boolean(el.matches?.('input,textarea,select,[contenteditable="true"]') || el.closest?.('input,textarea,select,[contenteditable="true"]'));
  });
}

function handleWorkspaceKeydown(e){
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z'){
    if(isTextEditingContext(e))return;
    e.preventDefault(); undoLast(); return;
  }
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='f'){
    if(isTextEditingContext(e))return;
    if(els.app?.classList.contains('hidden') || $('#workspaceView')?.classList.contains('hidden'))return;
    e.preventDefault();openNodeSearch();return;
  }
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='g'){
    if(isTextEditingContext(e))return;
    if(els.app?.classList.contains('hidden') || $('#workspaceView')?.classList.contains('hidden'))return;
    e.preventDefault();toggleGroupSelected(Boolean(e.shiftKey));return;
  }
  if(!['Delete','Backspace'].includes(e.key))return;
  const target=e.target;
  if(isTextEditingContext(e) || target?.closest?.('.modal'))return;
  if(els.app?.classList.contains('hidden') || $('#workspaceView')?.classList.contains('hidden'))return;

  if(selectedEdgeId){
    const edge=getState().edges.find(x=>x.id===selectedEdgeId);
    if(!edge)return;
    e.preventDefault();
    checkpoint('disconnect reasoning');
    updateState(s=>{s.edges=s.edges.filter(x=>x.id!==selectedEdgeId);});
    selectedEdgeId=null;traceIssueNodeIds.clear();
    logEvent('Connection removed','A reasoning connection was disconnected manually.');
    renderWorkspace();toast('Connection removed.');return;
  }

  if(selectedNodeIds.size>1){
    const state=getState();
    const ids=[...selectedNodeIds].filter(id=>state.nodes.some(n=>n.id===id));
    if(!ids.length)return;
    const protectedIds=new Set(ids.filter(id=>{const n=state.nodes.find(x=>x.id===id);return n?.type==='input'&&n?.meta?.source==='brief';}));
    const deletable=ids.filter(id=>!protectedIds.has(id));
    e.preventDefault();
    if(!deletable.length){toast('Brief-source Inputs are protected. Change the hotspot/source rather than deleting those nodes.');return;}
    checkpoint('delete selected reasoning nodes');
    const remove=new Set(deletable);
    updateState(s=>{
      s.nodes=s.nodes.filter(n=>!remove.has(n.id));
      s.edges=s.edges.filter(edge=>!remove.has(edge.source)&&!remove.has(edge.target));
      if(remove.has(s.activeNodeId))s.activeNodeId=null;
    });
    deletable.forEach(id=>{selectedNodeIds.delete(id);traceIssueNodeIds.delete(id);});
    selectedEdgeId=null;
    renderWorkspace();
    toast(`${deletable.length} selected node${deletable.length===1?'':'s'} deleted.${protectedIds.size?` ${protectedIds.size} brief-source Input${protectedIds.size===1?' was':'s were'} kept.`:''} Ctrl+Z restores the deletion.`);
    return;
  }

  const id=getState().activeNodeId;
  if(!id)return;
  const node=getState().nodes.find(n=>n.id===id);
  if(!node)return;
  e.preventDefault();
  if(node.type==='input' && node.meta?.source==='brief'){ toast('This source Input stays tied to the selected brief language. Delete or change the hotspot instead.'); return; }
  checkpoint('delete reasoning node');
  updateState(s=>{
    s.nodes=s.nodes.filter(n=>n.id!==id);
    s.edges=s.edges.filter(edge=>edge.source!==id&&edge.target!==id);
    s.activeNodeId=null;
  });
  selectedNodeIds.delete(id);
  traceIssueNodeIds.delete(id);
  logEvent('Reasoning node deleted',node.label||typeLabels[node.type]||node.type);
  renderWorkspace();toast('Node deleted. Downstream reasoning remains available to reconnect.');
}

function captureUndoUI(){
  return {
    workspaceMapMode,
    mapWorkspaceViews:structuredClone(mapWorkspaceViews),
    aggregateScopeFilter,
    aggregateHotspotFilter,
    aggregateTypeFilter,
    aggregateStatusFilter,
    aggregateArrangeSession:aggregateArrangeSession?structuredClone(aggregateArrangeSession):null,
    aggregateArrangeBlend,
    focusArrangeMode,
    canvasZoom,
    focusPathRootId,
    selectedEdgeId,
    selectedNodeIds:[...selectedNodeIds]
  };
}
function restoreUndoUI(ui={}){
  workspaceMapMode=['workspace','aggregate'].includes(ui.workspaceMapMode)?ui.workspaceMapMode:'focus';
  mapWorkspaceViews=ui.mapWorkspaceViews?structuredClone(ui.mapWorkspaceViews):{focus:null,workspace:null,aggregate:null};
  aggregateScopeFilter=ui.aggregateScopeFilter||'all';
  aggregateHotspotFilter=ui.aggregateHotspotFilter||'all';
  aggregateTypeFilter=ui.aggregateTypeFilter||'all';
  aggregateStatusFilter=ui.aggregateStatusFilter||'all';
  aggregateArrangeSession=ui.aggregateArrangeSession?structuredClone(ui.aggregateArrangeSession):null;
  aggregateArrangeBlend=Number.isFinite(Number(ui.aggregateArrangeBlend))?Number(ui.aggregateArrangeBlend):0;
  focusArrangeMode=Boolean(ui.focusArrangeMode);
  canvasZoom=Number.isFinite(Number(ui.canvasZoom))?Number(ui.canvasZoom):1;
  focusPathRootId=ui.focusPathRootId||null;
  selectedEdgeId=ui.selectedEdgeId||null;
  selectedNodeIds=new Set(ui.selectedNodeIds||[]);
}
function checkpoint(label='change'){
  undoStack.push({label,state:structuredClone(getState()),ui:captureUndoUI()});
  if(undoStack.length>MAX_UNDO)undoStack.shift();
  updateUndoButton();
}
function undoLast(){
  const entry=undoStack.pop();
  if(!entry){toast('Nothing to undo yet.');return;}
  replaceState(entry.state);
  restoreUndoUI(entry.ui||{});
  traceIssueNodeIds.clear();closeNodeContext();
  updateUndoButton();
  renderWorkspace();
  updateZoomLabel();
  toast(`Undid ${entry.label}.`);
}
function updateUndoButton(){if(els.undoButton)els.undoButton.disabled=undoStack.length===0;}
function clearNewNodeHalo(){document.querySelectorAll('.graph-node.just-added').forEach(el=>el.classList.remove('just-added'));}

function disconnectEdge(id){
  const stateBefore=getState();
  const edge=stateBefore.edges.find(e=>e.id===id); if(!edge)return;
  const wasCrossMap=Boolean(crossMapEdgeInfo(stateBefore,edge));
  checkpoint(wasCrossMap?'disconnect cross-map reasoning':'disconnect reasoning');
  updateState(s=>{s.edges=s.edges.filter(e=>e.id!==id);});
  selectedEdgeId=null;traceIssueNodeIds.clear();
  logEvent(wasCrossMap?'Cross-map relationship removed':'Connection removed',wasCrossMap?'A cross-map connection was disconnected manually.':'A reasoning connection was disconnected manually.');
  if(wasCrossMap)flushProjectSave({withViewport:false});
  renderWorkspace();toast('Connection removed.');
}

function openNodeContext(id,x,y){
  closeNodeContext();
  const state=getState();
  const node=state.nodes.find(n=>n.id===id); if(!node)return;
  if(!selectedNodeIds.has(id)){ selectedNodeIds.clear(); selectedNodeIds.add(id); }
  const menu=document.createElement('div');
  menu.id='nodeContextMenu';menu.className='node-context-menu';
  const locked=Boolean(node.meta?.locked);
  const protectedSource=node.type==='input'&&node.meta?.source==='brief';
  const selected=[...selectedNodeIds].map(nid=>state.nodes.find(n=>n.id===nid)).filter(Boolean);
  const groupMembers=node.meta?.groupId?state.nodes.filter(n=>n.meta?.groupId===node.meta.groupId):[];
  const canGroup=selected.length>1;
  const sameGroup=canGroup && selected.every(n=>n.meta?.groupId && n.meta.groupId===selected[0].meta?.groupId);
  const connected=state.edges.filter(e=>e.source===id||e.target===id);
  const wireActions=connected.map(e=>{
    const outgoing=e.source===id;
    const other=state.nodes.find(n=>n.id===(outgoing?e.target:e.source));
    const label=(other?.label||typeLabels[other?.type]||'connected node').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const short=label.length>38?`${label.slice(0,35)}…`:label;
    return `<button type="button" class="node-context-wire" data-edge-action="${e.id}">Disconnect wire ${outgoing?'to':'from'} “${short}”</button>`;
  }).join('');
  const groupAction=canGroup?`<button type="button" data-node-action="group">${sameGroup?'Ungroup selected':'Group selected'} (${selected.length})</button>`:(groupMembers.length>1?`<button type="button" data-node-action="ungroup">Ungroup this group (${groupMembers.length})</button>`:'');
  const multiDelete=selected.length>1?`<button type="button" data-node-action="delete-selected">Delete selected (${selected.length})</button>`:'';
  const canLinkSite=!isSiteNode(state,node)&&state.nodes.some(n=>isSiteNode(state,n));
  const linkSiteAction=canLinkSite?`<button type="button" data-node-action="link-site">⇄ Link to site node…</button>`:'';
  menu.innerHTML=`<button type="button" data-node-action="lock">${locked?'Unlock position':'Lock position'}</button>${linkSiteAction}${groupAction}<button type="button" data-node-action="focus">${focusPathRootId===id?'Show full pathway field':'Focus this pathway'}</button><button type="button" data-node-action="disconnect">Disconnect all wires</button>${wireActions?`<div class="node-context-divider"></div>${wireActions}`:''}${multiDelete}<button type="button" data-node-action="delete" ${protectedSource?'disabled':''}>Delete node</button><small>${protectedSource?'Brief-source Inputs are protected.':'Shift-click selects several nodes · Delete/Backspace removes the selection · Ctrl+G groups · Ctrl+F finds.'}</small>`;
  document.body.appendChild(menu);
  const rect=menu.getBoundingClientRect();
  menu.style.left=`${Math.max(8,Math.min(x,window.innerWidth-rect.width-8))}px`;
  menu.style.top=`${Math.max(8,Math.min(y,window.innerHeight-rect.height-8))}px`;
  menu.querySelector('[data-node-action="lock"]').onclick=()=>{toggleNodeLock(id);closeNodeContext();};
  menu.querySelector('[data-node-action="link-site"]')?.addEventListener('click',()=>{closeNodeContext();openSiteLinkModal(id);});
  menu.querySelector('[data-node-action="focus"]').onclick=()=>{
    focusPathRootId=focusPathRootId===id?null:id;
    patchState({activeNodeId:id},{silent:true});
    selectedNodeIds.clear();selectedNodeIds.add(id);
    closeNodeContext();renderWorkspace();
    toast(focusPathRootId?'Pathway isolated. Show all restores the full field.':isMultiHotspotMode()?`Showing the full ${workspaceMapMode==='workspace'?'field':'aggregate'} view again.`:'Showing the full hotspot trace again.');
  };
  menu.querySelector('[data-node-action="group"]')?.addEventListener('click',()=>{
    checkpoint(sameGroup?'ungroup selected':'group selected');
    updateState(s=>{
      const ids=new Set(selectedNodeIds);
      if(sameGroup){
        s.nodes.forEach(n=>{if(ids.has(n.id)){n.meta={...n.meta};delete n.meta.groupId;}});
      }else{
        const gid=`group-${Date.now()}`;
        s.nodes.forEach(n=>{if(ids.has(n.id))n.meta={...n.meta,groupId:gid};});
      }
    });
    closeNodeContext();renderWorkspace();toast(sameGroup?'Nodes ungrouped.':'Nodes grouped — drag one to move the group.');
  });
  menu.querySelector('[data-node-action="ungroup"]')?.addEventListener('click',()=>{
    const gid=node.meta?.groupId;if(!gid)return;
    checkpoint('ungroup nodes');updateState(s=>s.nodes.forEach(n=>{if(n.meta?.groupId===gid){n.meta={...n.meta};delete n.meta.groupId;}}));
    closeNodeContext();renderWorkspace();toast('Group released.');
  });
  menu.querySelector('[data-node-action="disconnect"]').onclick=()=>{
    const count=getState().edges.filter(e=>e.source===id||e.target===id).length;
    if(!count){toast('This node has no wires to disconnect.');closeNodeContext();return;}
    checkpoint('disconnect node');updateState(s=>{s.edges=s.edges.filter(e=>e.source!==id&&e.target!==id);});closeNodeContext();renderWorkspace();toast(`${count} ${count===1?'wire':'wires'} disconnected.`);
  };
  menu.querySelectorAll('[data-edge-action]').forEach(b=>b.onclick=()=>{const edgeId=b.dataset.edgeAction;closeNodeContext();disconnectEdge(edgeId);});
  menu.querySelector('[data-node-action="delete-selected"]')?.addEventListener('click',()=>{
    const current=getState();
    const ids=[...selectedNodeIds].filter(nid=>current.nodes.some(n=>n.id===nid));
    const protectedSet=new Set(ids.filter(nid=>{const n=current.nodes.find(x=>x.id===nid);return n?.type==='input'&&n?.meta?.source==='brief';}));
    const deletable=ids.filter(nid=>!protectedSet.has(nid));
    if(!deletable.length){toast('Brief-source Inputs are protected.');closeNodeContext();return;}
    checkpoint('delete selected reasoning nodes');
    const remove=new Set(deletable);
    updateState(s=>{s.nodes=s.nodes.filter(n=>!remove.has(n.id));s.edges=s.edges.filter(e=>!remove.has(e.source)&&!remove.has(e.target));if(remove.has(s.activeNodeId))s.activeNodeId=null;});
    deletable.forEach(nid=>selectedNodeIds.delete(nid));
    closeNodeContext();renderWorkspace();toast(`${deletable.length} selected node${deletable.length===1?'':'s'} deleted. Ctrl+Z restores them.`);
  });
  const del=menu.querySelector('[data-node-action="delete"]');
  if(del&&!del.disabled)del.onclick=()=>{checkpoint('delete reasoning node');updateState(s=>{s.nodes=s.nodes.filter(n=>n.id!==id);s.edges=s.edges.filter(e=>e.source!==id&&e.target!==id);if(s.activeNodeId===id)s.activeNodeId=null;});selectedNodeIds.delete(id);closeNodeContext();renderWorkspace();toast('Node deleted. Ctrl+Z restores it.');};
}

function toggleGroupSelected(forceUngroup=false){
  const state=getState();
  const ids=[...selectedNodeIds].filter(id=>state.nodes.some(n=>n.id===id));
  if(ids.length<2){ toast('Shift-click at least two nodes before grouping.'); return; }
  const selected=ids.map(id=>state.nodes.find(n=>n.id===id)).filter(Boolean);
  const sharedGroup=selected[0]?.meta?.groupId && selected.every(n=>n.meta?.groupId===selected[0].meta.groupId);
  const ungroup=forceUngroup||Boolean(sharedGroup);
  checkpoint(ungroup?'ungroup selected':'group selected');
  updateState(s=>{
    const set=new Set(ids);
    if(ungroup){
      s.nodes.forEach(n=>{if(set.has(n.id)){n.meta={...n.meta};delete n.meta.groupId;}});
    }else{
      const gid=`group-${Date.now()}`;
      s.nodes.forEach(n=>{if(set.has(n.id))n.meta={...n.meta,groupId:gid};});
    }
  });
  renderWorkspace();
  toast(ungroup?'Nodes ungrouped.':'Nodes grouped. Ctrl+Shift+G releases them.');
}


function focusTraceAround(scoped,rootId){
  if(!rootId)return scoped;
  const ids=new Set([rootId]);
  const upstream=[rootId],downstream=[rootId];
  while(upstream.length){
    const id=upstream.shift();
    scoped.edges.filter(e=>e.target===id).forEach(e=>{
      if(ids.has(e.source))return;
      ids.add(e.source);upstream.push(e.source);
    });
  }
  while(downstream.length){
    const id=downstream.shift();
    scoped.edges.filter(e=>e.source===id).forEach(e=>{
      if(ids.has(e.target))return;
      ids.add(e.target);downstream.push(e.target);
    });
  }
  return {
    nodes:scoped.nodes.filter(n=>ids.has(n.id)),
    edges:scoped.edges.filter(e=>ids.has(e.source)&&ids.has(e.target))
  };
}

function togglePathFocus(){
  const refitIfMulti=()=>{
    if(!isMultiHotspotMode())return;
    setTimeout(()=>{
      if(!isMultiHotspotMode())return;
      canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);
      updateZoomLabel();
      queueViewportSave();
    },40);
  };
  if(focusPathRootId){
    focusPathRootId=null;
    renderWorkspace();
    refitIfMulti();
    toast(isMultiHotspotMode()?`Showing the full ${workspaceMapMode==='workspace'?'field':'aggregate reasoning'} view again.`:'Showing the full hotspot trace again.');
    return;
  }
  const state=getState();
  const id=state.activeNodeId || [...selectedNodeIds][0];
  if(!id){toast('Select a node first, then Focus path.');return;}
  const base=workspaceTrace(state);
  if(!base.nodes.some(n=>n.id===id)){toast('That node is outside the current visible reasoning field.');return;}
  focusPathRootId=id;
  selectedEdgeId=null;traceIssueNodeIds.clear();
  renderWorkspace();
  refitIfMulti();
  const focused=focusTraceAround(workspaceTrace(getState()),id);
  toast(`Focused on ${focused.nodes.length} reasoning move${focused.nodes.length===1?'':'s'}. Show all restores the ${workspaceMapMode==='aggregate'?'aggregate map':workspaceMapMode==='workspace'?'field map':'canvas'}.`);
}

function showNodeCaseStudy(id){
  selectNode(id);
  // Inspector case studies are based on the selected node's wording and framework,
  // not merely the parent pavilion brief. Scroll only after async matching completes.
  let attempts=0;
  const focus=()=>{
    const section=document.querySelector('#inspectorContent .case-study-section');
    if(section){section.scrollIntoView({behavior:'smooth',block:'nearest'});return;}
    if(attempts++<8)requestAnimationFrame(focus);
  };
  requestAnimationFrame(focus);
}
function openNodeQuickLink(id){
  const state=getState();
  const source=state.nodes.find(n=>n.id===id);
  if(!source)return;
  const choices=state.nodes.filter(n=>n.id!==id);
  if(!choices.length){toast('Add a second reasoning node, then connect these two thoughts.');return;}
  const sourceIsSite=isSiteNode(state,source);
  const sourceScope=nodeScopeLabel(state,source);
  const sourceRoleLabel=nodeFrameworkRoleInfo(state,source).label;
  const makeOption=n=>`<option value="${escapeHtml(n.id)}">${escapeHtml(nodeFrameworkRoleInfo(state,n).label+' — '+(n.label||'').slice(0,100))}</option>`;
  const groupEntries=[];
  const sameGroup=sortNodesByFrameworkRole(state,choices.filter(n=>nodeScopeLabel(state,n)===sourceScope));
  if(sameGroup.length)groupEntries.push(`<optgroup label="${escapeHtml(sourceScope)}">${sameGroup.map(makeOption).join('')}</optgroup>`);
  if(sourceIsSite){
    const byBldg=new Map();
    choices.filter(n=>!isSiteNode(state,n)).forEach(n=>{
      const lbl=nodeScopeLabel(state,n);
      if(!byBldg.has(lbl))byBldg.set(lbl,[]);
      byBldg.get(lbl).push(n);
    });
    byBldg.forEach((items,lbl)=>{
      groupEntries.push(`<optgroup label="${escapeHtml(lbl+' (cross-map)')}">${sortNodesByFrameworkRole(state,items).map(makeOption).join('')}</optgroup>`);
    });
  }else{
    const siteGroup=sortNodesByFrameworkRole(state,choices.filter(n=>isSiteNode(state,n)));
    if(siteGroup.length)groupEntries.push(`<optgroup label="Site Analysis (cross-map)">${siteGroup.map(makeOption).join('')}</optgroup>`);
    const otherBldgs=new Map();
    choices.filter(n=>!isSiteNode(state,n)&&nodeScopeLabel(state,n)!==sourceScope).forEach(n=>{
      const lbl=nodeScopeLabel(state,n);
      if(!otherBldgs.has(lbl))otherBldgs.set(lbl,[]);
      otherBldgs.get(lbl).push(n);
    });
    otherBldgs.forEach((items,lbl)=>{
      groupEntries.push(`<optgroup label="${escapeHtml(lbl)}">${sortNodesByFrameworkRole(state,items).map(makeOption).join('')}</optgroup>`);
    });
  }
  const optionHtml=groupEntries.join('');
  const crossHintText=sourceIsSite
    ?'Same-map connection. To preview preserved Site provenance and add an optional Relationship note, choose a Building node “(cross-map)” above.'
    :'Same-map connection. To preview preserved Site provenance and add an optional Relationship note, choose a node under “Site Analysis (cross-map)” above.';
  openModal(`<div class="link-guide-modal"><h2 id="modalTitle">Connect two reasoning nodes</h2>
    <p>Choose a bottom node and the direction of the arrow between the top and bottom nodes.</p>
    <div class="link-endpoint"><span>TOP NODE (SELECTED) · <em class="link-scope-pill ${sourceIsSite?'is-site':'is-building'}">${escapeHtml(sourceScope)}</em></span><strong>${escapeHtml(source.label)}</strong><small>${escapeHtml(sourceRoleLabel)}</small></div>
    <div class="link-direction-symbol" id="quickLinkArrow">↓ Top node leads to bottom node ↓</div>
    <label class="field-label" for="quickLinkTarget">BOTTOM NODE (CONNECT TO)</label>
    <select class="field-input" id="quickLinkTarget">${optionHtml}</select>
    <div class="link-endpoint link-target-preview" id="linkTargetPreview"></div>
    <label class="field-label" for="quickLinkDirection">Connection direction</label>
    <select class="field-input" id="quickLinkDirection">
      <option value="out">Top ↓ Bottom</option>
      <option value="in">Bottom ↑ Top</option>
    </select>
    <p class="link-cross-hint" id="quickLinkCrossHint">${escapeHtml(crossHintText)}</p>
    <div id="quickLinkRelationNoteWrap" class="hidden">
      <label class="field-label" for="quickLinkRelationNote">Relationship note <span>optional</span></label>
      <input class="field-input field-input-note" id="quickLinkRelationNote" type="text" maxlength="140" placeholder="Optional: e.g. constrains west facade, informs circulation">
    </div>
    <p class="guided-validation" id="quickLinkValidation" role="status"></p>
    <div class="modal-actions"><button class="secondary-button" data-close-modal>Cancel</button><button class="primary-button compact" id="confirmQuickLink">Create connection →</button></div></div>`,{onOpen:modal=>{
    const picker=modal.querySelector('#quickLinkTarget');
    const preview=modal.querySelector('#linkTargetPreview');
    const arrowEl=modal.querySelector('#quickLinkArrow');
    const direction=modal.querySelector('#quickLinkDirection');
    const crossHint=modal.querySelector('#quickLinkCrossHint');
    const noteWrap=modal.querySelector('#quickLinkRelationNoteWrap');
    const noteInput=modal.querySelector('#quickLinkRelationNote');
    let userPickedDirection=false;
    const updatePreview=()=>{
      const liveState=getState();
      const target=liveState.nodes.find(n=>n.id===picker.value);
      if(!target)return;
      const targetIsSite=isSiteNode(liveState,target);
      const targetScope=nodeScopeLabel(liveState,target);
      const isCross=sourceIsSite!==targetIsSite;
      if(!userPickedDirection){
        direction.value=(!sourceIsSite&&targetIsSite)?'in':'out';
      }
      const topSnip=shortNodeSnippet(source.label,34);
      const botSnip=shortNodeSnippet(target.label,34);
      const outOpt=direction.querySelector('option[value="out"]');
      const inOpt=direction.querySelector('option[value="in"]');
      if(outOpt)outOpt.textContent=`Top ↓ Bottom — “${topSnip}” → “${botSnip}”`;
      if(inOpt)inOpt.textContent=`Bottom ↑ Top — “${botSnip}” → “${topSnip}”`;
      if(arrowEl){
        arrowEl.textContent=direction.value==='in'
          ?'↑ Bottom node leads to top node ↑'
          :'↓ Top node leads to bottom node ↓';
        arrowEl.classList.toggle('is-cross',isCross);
      }
      crossHint?.classList.toggle('hidden',isCross);
      noteWrap?.classList.toggle('hidden',!isCross);
      const provHtml=isCross?siteProvenancePreviewHtml(resolveSiteNodeProvenance(liveState,sourceIsSite?source:target)):'';
      preview.innerHTML=`<span>BOTTOM NODE · <em class="link-scope-pill ${targetIsSite?'is-site':'is-building'}">${escapeHtml(targetScope)}</em></span><strong>${escapeHtml(target.label)}</strong><small>${escapeHtml(nodeFrameworkRoleInfo(liveState,target).label)}</small>${isCross?'<span class="link-cross-map-note">⇄ Cross-map link (Site Analysis ↔ Building Design)</span>':''}${provHtml}`;
      const from=direction.value==='out'?source:target;
      const to=direction.value==='out'?target:source;
      const result=connectionCheck(from,to,liveState.edges,pilotEvidence,{frameworkId:liveState.frameworkId||'tracework'});
      const provenanceGap=provenanceConnectionCheck(from,to);
      modal.querySelector('#quickLinkValidation').textContent=(result.ok?`${result.gap?'Gap in Reasoning: '+result.gap.reason+' '+result.gap.next+' | ':''}${isCross?'Cross-map link: ':'Possible connection: '}${result.reason} ${result.detail||''}`:`Cannot connect: ${result.reason} ${result.detail||''}`)+(provenanceGap.flagged?` | Provenance Gap: ${provenanceGap.reason} ${provenanceGap.next}`:'');
      modal.querySelector('#quickLinkValidation').classList.toggle('provenance-review',provenanceGap.flagged);
      modal.querySelector('#confirmQuickLink').disabled=!result.ok;
    };
    picker.onchange=updatePreview;
    direction.onchange=()=>{userPickedDirection=true;updatePreview();};
    updatePreview();
    modal.querySelector('#confirmQuickLink').onclick=()=>{
      const target=getState().nodes.find(n=>n.id===picker.value);
      if(!target)return;
      const from=direction.value==='out'?source:target;
      const to=direction.value==='out'?target:source;
      const result=connectionCheck(from,to,getState().edges,pilotEvidence,{frameworkId:getState().frameworkId||'tracework'});
      if(!result.ok){modal.querySelector('#quickLinkValidation').textContent=result.reason;return;}
      const relationNote=(noteInput?.value||'').trim();
      closeModal();connectNodes(from,to,result,relationNote?{relationNote}:{});
    };
  }});
}

function showSpatialRead(text,type,focusedText=''){
  const state=getState();
  const active=state.nodes?.find(n=>n.id===state.activeNodeId)||state.nodes?.find(n=>selectedNodeIds.has(n.id));
  const hot=state.hotspots?.find(h=>h.id===state.selectedHotspotId);
  const ctx=buildGuidanceContext(active||hot||{label:text,type},state);
  openModal(spatialReadModalMarkup(text,type,caseStudies,focusedText,ctx),{onOpen:modal=>bindSpatialModal(modal,{onSearch:query=>showSpatialRead(text,type,query)})});
}
function showSpatialReadForNode(id){
  const node=getState().nodes.find(n=>n.id===id);
  if(node){
    const fromHotspot=node.meta?.hotspotId?getState().hotspots?.find(h=>h.id===node.meta.hotspotId)?.text:'';
    const candidates=[node.label,node.text,node.meta?.sourceText,fromHotspot].filter(Boolean);
    const text=candidates.find(v=>detectSpatialTerms(v).length)||candidates[0]||'';
    showSpatialRead(text,node.type);
  }
}

// Inspector: the same spatial studio is available across all reasoning frameworks.
document.addEventListener('click',event=>{
  const button=event.target.closest('.spatial-open-modal');
  if(!button)return;
  event.preventDefault();
  // Inspector may be redrawn after activation; never open the dictionary with an empty node sentence.
  const state=getState();
  const active=state.nodes?.find(n=>n.id===state.activeNodeId)||state.nodes?.find(n=>selectedNodeIds.has(n.id));
  const hot=state.hotspots?.find(h=>h.id===state.activeHotspotId);
  const inspectorHeading=button.closest('#inspectorContent')?.querySelector('.inspector-head h3')?.textContent?.trim();
  // Prefer a term-bearing sentence from the ACTIVE inspector. Some old saved
  // hotspots and asynchronous inspector redraws retain outdated data-* text.
  const candidates=[inspectorHeading,button.dataset.spatialText,active?.label,hot?.text].filter(v=>typeof v==='string'&&v.trim());
  const text=candidates.find(v=>detectSpatialTerms(v).length)||candidates[0]||'';
  const role=button.dataset.spatialType||active?.type||(hot?'input':'note');
  showSpatialRead(text,role);
});

function toggleSpatialPreview(id){
  const node=getState().nodes.find(n=>n.id===id);
  if(!node)return;
  updateState(s=>{
    const n=s.nodes.find(n=>n.id===id);
    if(n)n.meta={...(n.meta||{}),spatialPreviewOpen:!n.meta?.spatialPreviewOpen};
  });
  selectedNodeIds.clear();selectedNodeIds.add(id);
  patchState({activeNodeId:id},{silent:true});
  renderWorkspace();
}

function openNodeSearch(){
  document.getElementById('nodeSearchPopover')?.remove();
  const scoped=workspaceTrace(getState());
  const panel=document.createElement('aside');
  panel.id='nodeSearchPopover';
  panel.className='node-search-popover';
  panel.innerHTML=`<div class="node-search-head"><strong>Find reasoning</strong><button type="button" aria-label="Close">×</button></div><input class="field-input" id="nodeSearchInput" placeholder="Type a remembered word or phrase…"><div class="node-search-results" id="nodeSearchResults"></div>`;
  document.body.appendChild(panel);
  const input=panel.querySelector('#nodeSearchInput');
  const results=panel.querySelector('#nodeSearchResults');
  const draw=()=>{
    const q=input.value.trim().toLowerCase();
    const hits=(q?scoped.nodes.filter(n=>(n.label||'').toLowerCase().includes(q)):scoped.nodes).slice(0,10);
    results.innerHTML=hits.length?hits.map(n=>`<button type="button" data-find-node="${escapeHtml(n.id)}"><span>${escapeHtml(typeLabels[n.type]||n.type)}</span><strong>${escapeHtml(n.label)}</strong></button>`).join(''):'<small>No matching reasoning in this trace.</small>';
    results.querySelectorAll('[data-find-node]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.findNode;
      panel.remove();
      showView('workspace');
      selectNode(id);
      requestAnimationFrame(()=>focusNode(els.graphViewport,document.querySelector(`[data-id="${CSS.escape(id)}"]`),canvasZoom));
    });
  };
  panel.querySelector('button').onclick=()=>panel.remove();
  input.oninput=draw;
  draw();
  input.focus();
}

function openNodeStatusMenu(id,x,y){
  document.getElementById('nodeStatusMenu')?.remove();
  const node=getState().nodes.find(n=>n.id===id);
  if(!node||node.type==='note'||node.status==='rejected')return;
  const current=node.meta?.provisional?'provisional':'active';
  const menu=document.createElement('div');
  menu.id='nodeStatusMenu';
  menu.className='node-status-menu';
  menu.innerHTML=`<small>Working status</small><button type="button" data-status="active" class="${current==='active'?'selected':''}">Active<span>Retained in the working reasoning</span></button><button type="button" data-status="provisional" class="${current==='provisional'?'selected':''}">Provisional<span>Kept open for testing or revision</span></button>`;
  document.body.appendChild(menu);
  const rect=menu.getBoundingClientRect();
  menu.style.left=`${Math.max(8,Math.min(x,window.innerWidth-rect.width-8))}px`;
  menu.style.top=`${Math.max(8,Math.min(y,window.innerHeight-rect.height-8))}px`;
  menu.querySelectorAll('[data-status]').forEach(b=>b.onclick=()=>{
    const next=b.dataset.status;
    checkpoint(`set ${next} status`);
    updateState(s=>{
      const n=s.nodes.find(n=>n.id===id);
      if(n)n.meta={...n.meta,provisional:next==='provisional'};
    });
    menu.remove();
    renderWorkspace();
    toast(`Node marked ${next}.`);
  });
}


function openNodeTypeMenu(id,x,y){
  document.getElementById('nodeTypeMenu')?.remove();
  const state=getState();
  const node=state.nodes.find(n=>n.id===id);
  if(!node)return;
  const framework=getFramework(state.frameworkId||'tracework');

  if(framework.id!=='tracework' && framework.id!=='freeform' && node.type!=='note'){
    const current=frameworkRoleForNode(node,framework.id)?.id;
    const menu=document.createElement('div');
    menu.id='nodeTypeMenu';
    menu.className='node-status-menu node-type-menu';
    menu.innerHTML=`<small>${escapeHtml(framework.label)} role</small>${framework.categories.map(c=>`<button type="button" data-framework-role="${escapeHtml(c.id)}" class="${current===c.id?'selected':''}">${escapeHtml(c.label)}<span>${escapeHtml(c.description||'Change how this thought is read through the current framework.')}</span></button>`).join('')}<button type="button" data-framework-role="auto"><strong>Auto-read from text</strong><span>Remove the manual role and let TRACEWORK infer this framework again.</span></button>`;
    document.body.appendChild(menu);
    const rect=menu.getBoundingClientRect();
    menu.style.left=`${Math.max(8,Math.min(x,window.innerWidth-rect.width-8))}px`;
    menu.style.top=`${Math.max(8,Math.min(y,window.innerHeight-rect.height-8))}px`;
    menu.querySelectorAll('[data-framework-role]').forEach(b=>b.onclick=()=>{
      const nextRole=b.dataset.frameworkRole;
      checkpoint('change framework role');
      updateState(s=>{
        const n=s.nodes.find(n=>n.id===id); if(!n)return;
        const roles={...(n.meta?.frameworkRoles||{})};
        if(nextRole==='auto') delete roles[framework.id]; else roles[framework.id]=nextRole;
        n.meta={...(n.meta||{}),frameworkRoles:roles};
        n.updatedAt=new Date().toISOString();
      });
      menu.remove(); renderWorkspace();
      const label=nextRole==='auto'?'automatic reading':(getFrameworkCategory(framework.id,nextRole)?.label||nextRole);
      toast(`${framework.shortLabel} role · ${label}. Underlying TRACEWORK type was not changed.`);
    });
    return;
  }

  if(node.type==='input' && node.meta?.source==='brief'){
    toast('This Input stays tied to the selected brief language. Other reasoning nodes can change type.');
    return;
  }
  const editableTypes=['interpretation','grounding','consequence','evaluation','goal','note'];
  const menu=document.createElement('div');
  menu.id='nodeTypeMenu';
  menu.className='node-status-menu node-type-menu';
  menu.innerHTML=`<small>TRACEWORK reasoning role</small>${editableTypes.map(t=>`<button type="button" data-node-type="${t}" class="${node.type===t?'selected':''}">${escapeHtml(typeLabels[t]||t)}<span>${t==='note'?'Leave this thought deliberately unclassified.':nodeGuidance[t]?.use||'Change how this thought functions in the trace.'}</span></button>`).join('')}`;
  document.body.appendChild(menu);
  const rect=menu.getBoundingClientRect();
  menu.style.left=`${Math.max(8,Math.min(x,window.innerWidth-rect.width-8))}px`;
  menu.style.top=`${Math.max(8,Math.min(y,window.innerHeight-rect.height-8))}px`;
  menu.querySelectorAll('[data-node-type]').forEach(b=>b.onclick=()=>{
    const nextType=b.dataset.nodeType;
    if(!nextType||nextType===node.type){menu.remove();return;}
    checkpoint('change reasoning role');
    updateState(s=>{
      const n=s.nodes.find(n=>n.id===id); if(!n)return;
      n.type=nextType; n.updatedAt=new Date().toISOString();
      n.meta={...(n.meta||{}),typeEdited:true};
      if(nextType==='note'){
        const c=classifyThought(n.label||'',{provenance:inferLegacyProvenance(n)});
        n.meta.suggestedType=c.type||'interpretation'; n.meta.classificationReason=c.reason; n.meta.classificationConfidence=c.confidence;
      }else delete n.meta.suggestedType;
      s.edges.filter(e=>e.source===id||e.target===id).forEach(e=>{e.meta={...(e.meta||{}),typeEdited:true};});
    });
    menu.remove(); renderWorkspace();
    toast(`Changed node to ${typeLabels[nextType]||nextType}. Existing wires were kept for review.`);
  });
}

function toggleNodeLock(id){
  const node=getState().nodes.find(n=>n.id===id);if(!node)return;
  const locked=Boolean(node.meta?.locked);
  checkpoint(locked?'unlock node':'lock node');
  updateState(s=>{const n=s.nodes.find(n=>n.id===id);if(n)n.meta={...n.meta,locked:!locked};});
  renderWorkspace();toast(locked?'Node unlocked.':'Node position locked.');
}
function closeNodeContext(){document.getElementById('nodeContextMenu')?.remove();}

function inspectCaseStudy(id){
  const c=caseStudies.find(x=>x.id===id); if(!c)return;
  openModal(`<h2 id="modalTitle">${escapeHtml(c.name)}</h2><p>${escapeHtml(c.designer)} · ${escapeHtml(String(c.year))}${c.feature?` · ${escapeHtml(c.feature)}`:''}</p>
    <div class="node-use-card"><strong>Feature to inspect</strong><p>${escapeHtml(c.note)}</p>${c.whyRelevant?`<p><strong>Why this may matter here:</strong> ${escapeHtml(c.whyRelevant)}</p>`:''}<p><strong>Question to carry back:</strong> ${escapeHtml(c.prompt)}</p></div>
    <div class="inspector-section"><h4>Spatial moves to inspect</h4><div class="hotspot-list">${(c.moves||[]).map(m=>`<span class="hotspot-chip">${escapeHtml(m)}</span>`).join('')}</div></div>
    <div class="modal-actions">${c.sourceUrl?`<a class="secondary-button" href="${escapeHtml(c.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.sourceLabel||'Project source')} ↗</a>`:''}<button class="primary-button compact" data-close-modal>Back to trace</button></div>`);
}


function traceIssues(state=getState()){
  const scoped=isMultiHotspotMode()?aggregateTrace(state,{ignoreFilters:true}):scopedTrace(state);
  const activeNodes=scoped.nodes.filter(n=>n.status!=='rejected'&&!n.meta?.artifactKind);
  const activeEdges=scoped.edges.filter(e=>e.status!=='rejected'&&!e.meta?.artifact);
  const degree=id=>activeEdges.filter(e=>e.source===id||e.target===id).length;
  const outgoing=id=>activeEdges.filter(e=>e.source===id);
  const issues=[];

  for(const node of activeNodes){
    if(node.type==='note') continue;
    if(node.type!=='input' && degree(node.id)===0){
      issues.push({node,kind:'unlinked',message:'This reasoning move is floating without a connection.'});
      continue;
    }
    if(node.type==='goal') continue;
    if(outgoing(node.id).length) continue;

    const messages={
      input:'No interpretation or downstream reasoning is connected yet.',
      interpretation:'This interpretation has not been grounded or developed spatially yet.',
      grounding:'This grounding has not produced a spatial consequence yet.',
      consequence:'This spatial consequence has not been evaluated yet.',
      evaluation:'This evaluation has not been connected to a design goal yet.'
    };
    issues.push({node,kind:'open-end',message:messages[node.type]||'This line of reasoning currently stops here.'});
  }
  return issues;
}

function updateTraceCheck(){
  if(!els.traceCheckButton)return;
  const issues=traceIssues();
  els.traceCheckButton.textContent=issues.length?`Trace check · ${issues.length} open`:'Trace check · clear';
  els.traceCheckButton.classList.toggle('attention',issues.length>0);
}

function openTraceCheck(){
  const issues=traceIssues();
  traceIssueNodeIds=new Set(issues.map(i=>i.node.id));
  if(!$('#workspaceView')?.classList.contains('hidden')) renderGraphState();
  showTraceCheckPanel(issues);
}

function showTraceCheckPanel(issues){
  document.getElementById('traceCheckPopover')?.remove();
  const panel=document.createElement('aside');
  panel.id='traceCheckPopover';
  panel.className='trace-check-popover';
  panel.innerHTML=issues.length
    ? `<div class="trace-check-popover-head"><div><strong>Trace check · ${issues.length} open</strong><span>Prompts, not errors. Orange halos show where reasoning currently stops or floats.</span></div><button type="button" data-close-trace-check aria-label="Close trace check">×</button></div><div class="trace-check-popover-list">${issues.map(i=>`<button class="trace-check-popover-item" data-trace-issue="${escapeHtml(i.node.id)}"><span>${escapeHtml(typeLabels[i.node.type]||i.node.type)}</span><strong>${escapeHtml(i.node.label)}</strong><small>${escapeHtml(i.message)}</small></button>`).join('')}</div>`
    : `<div class="trace-check-popover-head"><div><strong>Trace check · clear</strong><span>No obvious loose ends in this selected trace. TRACEWORK is checking continuity, not correctness.</span></div><button type="button" data-close-trace-check aria-label="Close trace check">×</button></div>`;
  document.body.appendChild(panel);
  const close=()=>{panel.remove();traceIssueNodeIds.clear();if(!$('#workspaceView')?.classList.contains('hidden')&&getState().nodes.length)renderGraphState();};
  panel.querySelector('[data-close-trace-check]')?.addEventListener('click',close);
  panel.querySelectorAll('[data-trace-issue]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.traceIssue;
    showView('workspace');
    selectNode(id);
    traceIssueNodeIds=new Set(issues.map(i=>i.node.id));
    renderGraphState();
    setTimeout(()=>focusNode(els.graphViewport,document.querySelector(`[data-id="${id}"]`),canvasZoom),60);
  });
}

function zoomTo(next){
  canvasZoom=applyZoom(els.graphViewport,els.graphStage,els.graphSurface,next);
  updateZoomLabel();queueViewportSave();
}
function updateZoomLabel(){ const label=$('#zoomLabel'); if(label)label.textContent=`${Math.round(canvasZoom*100)}%`; }



function updateFrameworkControls(state){
  const framework=getFramework(state.frameworkId||'tracework');
  if(els.frameworkSelect){
    els.frameworkSelect.value=framework.id;
    els.frameworkSelect.disabled=Boolean(state.frameworkLocked);
    els.frameworkSelect.setAttribute('aria-disabled',state.frameworkLocked?'true':'false');
  }
  if(els.frameworkLockButton){
    const locked=Boolean(state.frameworkLocked);
    els.frameworkLockButton.classList.toggle('locked',locked);
    els.frameworkLockButton.setAttribute('aria-pressed',locked?'true':'false');
    els.frameworkLockButton.title=locked
      ? `Unlock ${framework.label} to choose a different framework for this project`
      : `Lock ${framework.label} so this project's framework cannot be changed accidentally`;
    els.frameworkLockButton.setAttribute('aria-label',locked?`Unlock ${framework.label}`:`Lock ${framework.label}`);
    const text=els.frameworkLockButton.querySelector('.framework-lock-text');
    if(text) text.textContent=locked?'Locked':'Lock';
  }
  document.body.dataset.framework=framework.id;
  document.body.classList.toggle('framework-types-visible',Boolean(showNodeTypes));
  els.thoughtDock?.classList.toggle('d2-freeform-unclassified',framework.id==='freeform'&&!showNodeTypes);

  const commandFrameworkId=framework.id==='freeform'?'tracework':framework.id;
  const categories=commandFrameworkId==='tracework'
    ? frameworkCategories('tracework')
    : frameworkCategories(commandFrameworkId);
  if(els.thoughtTypeSelect){
    const previous=els.thoughtTypeSelect.value;
    const frameworkChanged=els.thoughtTypeSelect.dataset.framework!==commandFrameworkId;
    els.thoughtTypeSelect.innerHTML=categories.map(c=>`<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`).join('');
    if(!frameworkChanged && [...els.thoughtTypeSelect.options].some(o=>o.value===previous)) els.thoughtTypeSelect.value=previous;
    els.thoughtTypeSelect.dataset.framework=commandFrameworkId;
    if(frameworkChanged) els.thoughtTypeSelect.dataset.manual='';
  }

  if(els.addFreeThoughtButton){els.addFreeThoughtButton.textContent=framework.id==='freeform'?'Add to Field (Unclassified) →':'Add to field →';}
  if(els.thoughtReadingLabel){
    els.thoughtReadingLabel.textContent=framework.id==='freeform'
      ? 'Optional TRACEWORK structure'
      : `${framework.shortLabel} reads this as`;
  }
  if(els.suggestFrameworkButton) els.suggestFrameworkButton.title='Compare suitable frameworks without changing your recorded nodes, connections or Original layout';
  if(els.toggleNodeTypesButton){
    if(framework.id==='freeform') els.toggleNodeTypesButton.textContent=showNodeTypes?'Hide inferred types':'Reveal inferred types';
    else if(framework.id==='tracework') els.toggleNodeTypesButton.textContent=showNodeTypes?'Hide framework roles':'Show framework roles';
    else els.toggleNodeTypesButton.textContent=showNodeTypes?'Hide inferred roles':'Reveal inferred roles';
  }
  const arranged=workspaceMapMode==='focus'?focusArrangeMode:aggregateArrangeSession?.frameworkId===framework.id && aggregateArrangeBlend===100;
  if(els.arrangeAggregateButton){
    els.arrangeAggregateButton.classList.toggle('active',arranged);
    els.arrangeAggregateButton.setAttribute('aria-pressed',String(arranged));
    els.arrangeAggregateButton.title=`Arrange the visible ${workspaceMapMode==='focus'?'focus or path':workspaceMapMode==='workspace'?'field':'aggregate'} map using ${framework.label}. Original positions are preserved.`;
  }
  if(els.reflowArrangeButton)els.reflowArrangeButton.classList.toggle('hidden',!arranged);
  if(els.originalAggregateButton){
    els.originalAggregateButton.classList.toggle('active',!arranged);
    els.originalAggregateButton.setAttribute('aria-pressed',String(!arranged));
  }
  if(els.workspaceTutorialButton){
    if(framework.id==='tracework'){
      els.workspaceTutorialButton.textContent='? Tutorial';
      els.workspaceTutorialButton.dataset.tutorial='workspace';
      delete els.workspaceTutorialButton.dataset.frameworkTutorial;
      els.workspaceTutorialButton.title='Workspace tutorial';
    }else{
      els.workspaceTutorialButton.textContent=`? ${framework.shortLabel} guide`;
      els.workspaceTutorialButton.dataset.frameworkTutorial=framework.id;
      delete els.workspaceTutorialButton.dataset.tutorial;
      els.workspaceTutorialButton.title=`Reopen the ${framework.label} framework guide`;
    }
  }
  renderLegend(frameworkLegend(framework.id));
}

function openFrameworkRecommendation(){
  const state=getState();if(!state.brief){toast('Create or open a trace first.');return;}
  const suggestions=recommendFrameworks(state);
  const markup=suggestions.map((item,i)=>`<article class="tw-method-option"><div class="tw-method-title"><strong>${i+1}. ${escapeHtml(item.label)}</strong><span>${escapeHtml(item.fit)}</span></div><p>${escapeHtml(item.why)}</p><small>${escapeHtml(item.signals.join(' · ')||'Suggested from the brief; expand the map for a stronger recommendation.')}</small><div class="tw-method-actions"><button class="secondary-button compact" data-method-preview="${escapeHtml(item.id)}" type="button">Use this framework</button></div></article>`).join('');
  openModal(`<div class="tw-framework-recommendation"><h2 id="modalTitle">Suggest a framework</h2><p class="prop-disclosure">These are transparent, rule-based suggestions from your actual brief and recorded thoughts, not a verified diagnosis or an AI model's judgement. You may remain Freeform.</p>${markup}<p class="prop-disclosure">Applying a framework changes its analytical reading and optional Arrange view. It does not retype, rewrite, move or delete your Original nodes.</p><div class="modal-actions"><button class="secondary-button" data-close-modal>Stay as I am</button></div></div>`,{onOpen:m=>{
    m.querySelectorAll('[data-method-preview]').forEach(button=>button.onclick=()=>{
      const id=button.dataset.methodPreview;
      if(getState().frameworkLocked){toast('Unlock the current framework before accepting a suggestion.');return;}
      closeModal();setFrameworkMode(id);
      toast('Framework applied as a reading. Original node contents and locations are unchanged.');
    });
  }});
}

function setFrameworkMode(id='tracework'){
  const state=getState();
  const framework=getFramework(id);
  const current=state.frameworkId||'tracework';
  if(state.frameworkLocked && framework.id!==current){
    if(els.frameworkSelect) els.frameworkSelect.value=current;
    toast(`${getFramework(current).label} is locked for this project. Unlock it before changing frameworks.`);
    return;
  }
  if(framework.id===current){ updateFrameworkControls(state); updateThoughtSuggestion(); return; }
  patchState({frameworkId:framework.id});
  // Persist the last-used framework immediately so reopening this trace restores the same lens,
  // even if the page is closed before the normal autosave debounce finishes.
  saveProject(getState());
  showNodeTypes=framework.id!=='freeform';
  aggregateTypeFilter='all';
  selectedEdgeId=null; traceIssueNodeIds.clear(); focusPathRootId=null;
  aggregateArrangeSession=null; aggregateArrangeBlend=0;focusArrangeMode=false;
  renderWorkspace();
  updateThoughtSuggestion();
  maybeOpenFrameworkTutorial(framework.id);
  toast(`${framework.label}${framework.source&&framework.source!==framework.label?` · ${framework.source}`:''} · ${framework.description}`);
}


function toggleFrameworkLock(){
  const state=getState();
  if(!state.brief)return;
  const next=!Boolean(state.frameworkLocked);
  patchState({frameworkLocked:next});
  saveProject(getState());
  updateFrameworkControls(getState());
  const framework=getFramework(getState().frameworkId||'tracework');
  toast(next?`${framework.label} locked for this project.`:`${framework.label} unlocked. Frameworks can be changed again.`);
}


function setWorkspaceMapMode(mode='focus',{forceScope=null}={}){
  const next=['workspace','aggregate'].includes(mode)?mode:'focus';
  if(next===workspaceMapMode && !(next==='aggregate' && forceScope && aggregateScopeFilter!==forceScope))return;
  const previous=workspaceMapMode;
  // Capture the outgoing canvas *before* changing its layout or viewport.
  rememberActiveMapView();
  const enteringBuildingId=(next==='aggregate' && effectiveProjectWorkspace(getState())==='building')
    ?(getState().activeBuildingId||null)
    :null;
  let saved=savedMapViewFor(getState(),next);
  // E6.3: Leaving Focus map into Field/Aggregate map resets the Building dropdown to "Select building".
  if(isMultiHotspotMode(next)){
    const st=getState();
    if(effectiveProjectWorkspace(st)==='building' && st.activeBuildingId){
      lastActiveBuildingId=st.activeBuildingId;
      const fromKey=workspaceSelectionKey(st);
      const remembered={...(st.workspaceSelectedHotspots||{})};
      if(fromKey)remembered[fromKey]=st.selectedHotspotId||null;
      patchState({activeBuildingId:null,workspaceSelectedHotspots:remembered},{silent:true});
    }
    saved=savedMapViewFor(getState(),next);
  }
  if(next==='focus'){
    let state=getState();
    const ws=effectiveProjectWorkspace(state);
    if(ws==='building' && !state.activeBuildingId && projectBuildings(state).length>0 && !hasUnassignedBuildingNodes(state)){
      const targetBuildingId=resolveDefaultBuildingId(state);
      if(targetBuildingId){
        lastActiveBuildingId=targetBuildingId;
        patchState({activeBuildingId:targetBuildingId},{silent:true});
        state=getState();
      }
    }
    saved=savedMapViewFor(state,'focus');
    const scopedHotspots=selectedWorkspaceHotspots(state);
    const activeBldgId=activeBuildingIdForWorkspace(state);
    const nodeMatchesScope=n=>ws==='site'?isSiteNode(state,n):(!isSiteNode(state,n)&&(activeBldgId?n.meta?.buildingId===activeBldgId:!n.meta?.buildingId));
    let hotspotId=(saved?.hotspotId && scopedHotspots.some(h=>h.id===saved.hotspotId) && (state.nodes||[]).some(n=>nodeMatchesScope(n)&&n.meta?.hotspotId===saved.hotspotId))
      ?saved.hotspotId
      :null;
    let chunkId=hotspotId?(scopedHotspots.find(h=>h.id===hotspotId)?.chunkId||null):null;
    if(!hotspotId){
      const picked=preferredHotspotForScope(state,ws,activeBldgId);
      hotspotId=picked.hotspotId;
      chunkId=picked.chunkId;
    }
    if(!hotspotId){toast('Choose a hotspot first to open a focus map.');return;}
    const nextPatch={selectedHotspotId:hotspotId};
    if(state.briefMode==='document' && chunkId)nextPatch.activeBriefChunkId=chunkId;
    patchState(nextPatch,{silent:true});
  }
  workspaceMapMode=next;
  if(next==='aggregate'){
    if(forceScope){
      aggregateScopeFilter=forceScope;
      if(els.aggregateScopeFilter)els.aggregateScopeFilter.value=forceScope;
    }else if(enteringBuildingId && projectBuildings(getState()).length>1){
      aggregateScopeFilter=`combined:${enteringBuildingId}`;
      if(els.aggregateScopeFilter)els.aggregateScopeFilter.value=aggregateScopeFilter;
    }else if(previous!=='aggregate'){
      aggregateScopeFilter='all';
      if(els.aggregateScopeFilter)els.aggregateScopeFilter.value='all';
    }
    saved=scopedMapViews[scopedMapViewKey(getState(),'aggregate')]||null;
    aggregateArrangeSession=null;
  }else if(isMultiHotspotMode(previous)&&isMultiHotspotMode(next)){
    aggregateScopeFilter='all';
    if(els.aggregateScopeFilter)els.aggregateScopeFilter.value='all';
    saved=savedMapViewFor(getState(),next);
    aggregateArrangeSession=null;
  }else if(isMultiHotspotMode(next)){
    saved=savedMapViewFor(getState(),next);
    aggregateArrangeSession=null;
  }else if(next==='focus'){
    saved=savedMapViewFor(getState(),'focus');
  }
  selectedEdgeId=null;traceIssueNodeIds.clear();selectedNodeIds.clear();
  if(saved && next==='focus'){
    focusPathRootId=getState().nodes.some(n=>n.id===saved.focusRoot)?saved.focusRoot:null;
    focusArrangeMode=Boolean(saved.arranged);
  }
  if(saved && isMultiHotspotMode(next)){
    aggregateArrangeBlend=saved.arranged?100:0;
    if(saved.arranged && !aggregateArrangeSession){
      const state=getState(),frameworkId=state.frameworkId||'tracework';
      aggregateArrangeSession={frameworkId,before:aggregateOriginalPositions(state),target:frameworkAggregateLayout(state,frameworkId)};
    }
  }else if(isMultiHotspotMode(next)){
    aggregateArrangeBlend=0;
  }
  const restored=applySavedMapView(saved);
  if(!restored){
    canvasZoom=1;updateZoomLabel();
    if(els.graphViewport)els.graphViewport.dataset.needsInitialPosition='1';
  }
  renderWorkspace();
  if(!restored && isMultiHotspotMode(next)){
    setTimeout(()=>{if(workspaceMapMode!==next)return;canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);updateZoomLabel();queueViewportSave();},50);
  }
  // Save per-map views, not just the currently selected mode.
  setTimeout(()=>queueViewportSave(),80);
}

function activeAggregateViewMode(filterValue=aggregateScopeFilter){
  if(filterValue==='site')return 'site';
  if(filterValue==='all-buildings'||filterValue==='unassigned'||String(filterValue||'').startsWith('building:'))return 'building';
  return 'combined';
}

function applyAggregateScopeFilter(nextValue){
  rememberActiveMapView();
  aggregateScopeFilter=nextValue||'all';
  if(aggregateScopeFilter.startsWith('building:')){
    lastActiveBuildingId=aggregateScopeFilter.slice('building:'.length)||lastActiveBuildingId;
  }else if(aggregateScopeFilter.startsWith('combined:')){
    lastActiveBuildingId=aggregateScopeFilter.slice('combined:'.length)||lastActiveBuildingId;
  }
  focusPathRootId=null; selectedEdgeId=null;
  const destSaved=scopedMapViews[scopedMapViewKey(getState(),'aggregate')]||null;
  if(destSaved)aggregateArrangeBlend=destSaved.arranged?100:0;
  if(isMultiHotspotMode()&&aggregateArrangeBlend===100){
    const state=getState(),frameworkId=state.frameworkId||'tracework';
    aggregateArrangeSession={frameworkId,before:aggregateOriginalPositions(state),target:frameworkAggregateLayout(state,frameworkId)};
  }else{
    aggregateArrangeSession=null;
  }
  renderWorkspace();
  setTimeout(()=>{
    if(!isMultiHotspotMode())return;
    canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);
    updateZoomLabel();
    queueViewportSave();
  },40);
}

function showAllWorkspacesAggregate(){
  if(!(getState().nodes||[]).length)return;
  if(workspaceMapMode!=='aggregate'){
    setWorkspaceMapMode('aggregate',{forceScope:'all'});
    return;
  }
  applyAggregateScopeFilter('all');
}

function updateMapModeControls(state){
  if(els.focusMapModeButton) els.focusMapModeButton.classList.toggle('active',workspaceMapMode==='focus');
  if(els.fieldMapModeButton){
    els.fieldMapModeButton.classList.toggle('active',workspaceMapMode==='workspace');
    els.fieldMapModeButton.disabled=!(state.nodes||[]).some(n=>isNodeInActiveWorkspaceField(state,n));
  }
  if(els.aggregateMapModeButton){
    els.aggregateMapModeButton.classList.toggle('active',workspaceMapMode==='aggregate');
    els.aggregateMapModeButton.disabled=!(state.nodes||[]).length;
  }
  if(els.aggregateControls) els.aggregateControls.classList.toggle('hidden',!isMultiHotspotMode());
}

function resetAggregateFilters({render=true}={}){
  aggregateScopeFilter='all'; aggregateHotspotFilter='all'; aggregateTypeFilter='all'; aggregateStatusFilter='all';
  if(els.aggregateScopeFilter) els.aggregateScopeFilter.value='all';
  if(els.aggregateHotspotFilter) els.aggregateHotspotFilter.value='all';
  if(els.aggregateTypeFilter) els.aggregateTypeFilter.value='all';
  if(els.aggregateStatusFilter) els.aggregateStatusFilter.value='all';
  focusPathRootId=null; selectedEdgeId=null;
  if(render && isMultiHotspotMode()){
    if(aggregateArrangeBlend===100){
      const state=getState(),frameworkId=state.frameworkId||'tracework';
      aggregateArrangeSession={frameworkId,before:aggregateOriginalPositions(state),target:frameworkAggregateLayout(state,frameworkId)};
    }else{
      aggregateArrangeSession=null;
    }
    renderWorkspace();
    setTimeout(()=>{
      if(!isMultiHotspotMode())return;
      canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);
      updateZoomLabel();
      queueViewportSave();
    },40);
  }
}

function updateAggregateControls(state){
  const inSite=effectiveProjectWorkspace(state)==='site';
  const buildings=projectBuildings(state);
  const viewMode=workspaceMapMode==='aggregate'?activeAggregateViewMode():null;
  const selectedBuilding=workspaceMapMode==='aggregate'&&aggregateScopeFilter.startsWith('building:')
    ? buildings.find(b=>b.id===aggregateScopeFilter.slice('building:'.length))
    : null;
  const combinedBuilding=workspaceMapMode==='aggregate'&&aggregateScopeFilter.startsWith('combined:')
    ? buildings.find(b=>b.id===aggregateScopeFilter.slice('combined:'.length))
    : null;
  if(els.aggregateViewFilterBar){
    const showViewBar=workspaceMapMode==='aggregate';
    els.aggregateViewFilterBar.classList.toggle('hidden',!showViewBar);
    if(showViewBar){
      const pills=[
        [els.filterSiteOnlyButton,'site'],
        [els.filterSelectedBuildingButton,'building'],
        [els.filterCombinedButton,'combined']
      ];
      pills.forEach(([btn,key])=>{
        if(!btn)return;
        const active=viewMode===key;
        btn.classList.toggle('active',active);
        btn.setAttribute('aria-pressed',String(active));
      });
    }
  }
  if(els.aggregateControlsLabel){
    if(workspaceMapMode==='aggregate'){
      if(viewMode==='site')els.aggregateControlsLabel.textContent='SITE ONLY';
      else if(viewMode==='building')els.aggregateControlsLabel.textContent=selectedBuilding?`SELECTED BUILDING · ${selectedBuilding.name.toUpperCase()}`:'SELECTED BUILDING';
      else els.aggregateControlsLabel.textContent=combinedBuilding?`COMBINED · SITE + ${combinedBuilding.name.toUpperCase()}`:'COMBINED · ALL WORKSPACES';
    }else{
      els.aggregateControlsLabel.textContent=inSite?'SITE FIELD':'BUILDING DESIGN FIELD · ALL BUILDINGS';
    }
  }
  const scopeNodes=state.nodes||[];
  const siteCount=scopeNodes.filter(n=>isSiteNode(state,n)).length;
  const buildingCounts=new Map();
  let unassignedCount=0;
  scopeNodes.forEach(n=>{
    if(isSiteNode(state,n))return;
    const bid=n.meta?.buildingId||null;
    if(bid&&buildings.some(b=>b.id===bid))buildingCounts.set(bid,(buildingCounts.get(bid)||0)+1);
    else unassignedCount++;
  });
  const totalBuildingNodes=scopeNodes.filter(n=>!isSiteNode(state,n)).length;
  const pairCrossCounts=new Map();
  if(workspaceMapMode==='aggregate'){
    const nodeById=new Map(scopeNodes.map(n=>[n.id,n]));
    (state.edges||[]).forEach(e=>{
      if(!crossMapEdgeInfo(state,e))return;
      const src=nodeById.get(e.source),tgt=nodeById.get(e.target);
      if(!src||!tgt)return;
      const bNode=isSiteNode(state,src)?tgt:src;
      const bid=bNode?.meta?.buildingId||null;
      if(bid)pairCrossCounts.set(bid,(pairCrossCounts.get(bid)||0)+1);
    });
  }
  if(els.aggregateScopeFilter){
    const prevFilter=aggregateScopeFilter;
    let showScope=false;
    if(workspaceMapMode==='aggregate'){
      if(viewMode==='building')showScope=buildings.length>0 || unassignedCount>0;
      else if(viewMode==='combined')showScope=buildings.length>0;
      else showScope=false;
    }else{
      showScope=!inSite && buildings.length>0;
    }
    els.aggregateScopeFilter.classList.toggle('hidden',!showScope);
    if(showScope){
      const opts=[];
      if(workspaceMapMode==='aggregate' && viewMode==='combined'){
        opts.push('<option value="all">All workspaces (Site + all)</option>');
        buildings.forEach(b=>{
          const pairLinks=pairCrossCounts.get(b.id)||0;
          opts.push(`<option value="combined:${escapeHtml(b.id)}">Site + ${escapeHtml(b.name)} · ${siteCount+(buildingCounts.get(b.id)||0)}${pairLinks?` · ⇄ ${pairLinks}`:''}</option>`);
        });
      }else if(workspaceMapMode==='aggregate' && viewMode==='building'){
        buildings.forEach(b=>{
          opts.push(`<option value="building:${escapeHtml(b.id)}">${escapeHtml(b.name)} · ${buildingCounts.get(b.id)||0}</option>`);
        });
        if(buildings.length>1){
          opts.push(`<option value="all-buildings">All buildings · ${totalBuildingNodes}</option>`);
        }
        if(unassignedCount>0){
          opts.push(`<option value="unassigned">Unassigned · ${unassignedCount}</option>`);
        }
      }else{
        opts.push('<option value="all">All buildings</option>');
        buildings.forEach(b=>{
          opts.push(`<option value="building:${escapeHtml(b.id)}">${escapeHtml(b.name)} · ${buildingCounts.get(b.id)||0}</option>`);
        });
        if(unassignedCount>0){
          opts.push(`<option value="unassigned">Unassigned · ${unassignedCount}</option>`);
        }
      }
      els.aggregateScopeFilter.innerHTML=opts.join('');
      if([...els.aggregateScopeFilter.options].some(o=>o.value===aggregateScopeFilter)){
        els.aggregateScopeFilter.value=aggregateScopeFilter;
      }else{
        const fallback=els.aggregateScopeFilter.options[0]?.value||'all';
        aggregateScopeFilter=els.aggregateScopeFilter.value=fallback;
      }
    }else if(workspaceMapMode!=='aggregate' || viewMode!=='site'){
      aggregateScopeFilter='all';
      els.aggregateScopeFilter.value='all';
    }
    if(aggregateScopeFilter!==prevFilter && els.projectWorkspaceSelect){
      const showingAll=workspaceMapMode==='aggregate' && aggregateScopeFilter==='all';
      els.projectWorkspaceSelect.value=showingAll?'all':(effectiveProjectWorkspace(state)||'building');
    }
  }
  if(els.aggregateToneLegend){
    const framework=getFramework(state.frameworkId||'tracework');
    const sampleBase=framework.id==='freeform'?'#8d93a0':'#7456e8';
    const showLegend=(workspaceMapMode==='aggregate' && (siteCount>0||buildings.length>0)) || (!inSite && buildings.length>0);
    els.aggregateToneLegend.classList.toggle('hidden',!showLegend);
    if(showLegend){
      const chips=[];
      const includeSite=workspaceMapMode==='aggregate' && (viewMode==='site' || viewMode==='combined');
      if(includeSite){
        chips.push(`<span class="tw-tone-chip is-site" title="Site nodes use a darker shade of each node type colour"><i class="tw-tone-swatch" style="--tone-swatch-color:color-mix(in srgb,${sampleBase} 58%,#0f172a)"></i>Site (dark)</span>`);
      }
      if(workspaceMapMode!=='aggregate' || viewMode!=='site'){
        buildings.forEach((b,idx)=>{
          if(workspaceMapMode==='aggregate'){
            if(viewMode==='building' && aggregateScopeFilter.startsWith('building:') && aggregateScopeFilter!==`building:${b.id}`)return;
            if(viewMode==='building' && aggregateScopeFilter==='unassigned')return;
            if(viewMode==='combined' && aggregateScopeFilter.startsWith('combined:') && aggregateScopeFilter!==`combined:${b.id}`)return;
          }
          const spec=buildingToneSpec(idx,buildings.length);
          const swatch=idx===0?sampleBase:`color-mix(in srgb,${sampleBase} ${spec.mixPct}%,#ffffff)`;
          chips.push(`<span class="tw-tone-chip" title="${escapeHtml(b.name)} uses ${escapeHtml(spec.label)} (${spec.mixPct}% colour weight)"><i class="tw-tone-swatch" style="--tone-swatch-color:${swatch}"></i>${escapeHtml(b.name)} (${escapeHtml(spec.label)})</span>`);
        });
      }
      if(workspaceMapMode==='aggregate' && viewMode==='combined'){
        const activeIds=new Set(nodesForActiveAggregateScope(state).map(n=>n.id));
        const crossCount=(state.edges||[]).filter(e=>activeIds.has(e.source)&&activeIds.has(e.target)&&Boolean(crossMapEdgeInfo(state,e))).length;
        if(crossCount>0){
          chips.push(`<span class="tw-tone-chip is-cross-map" title="Teal wires connect Site Analysis to Building Design. Click any teal wire to inspect preserved source and relationship note."><i class="tw-tone-wire-swatch"></i>⇄ ${crossCount} cross-map ${crossCount===1?'link':'links'}</span>`);
        }
      }
      els.aggregateToneLegend.innerHTML=chips.join('');
    }else{
      els.aggregateToneLegend.innerHTML='';
    }
  }

  const filterPool=(workspaceMapMode==='aggregate'?nodesForActiveAggregateScope(state):(state.nodes||[])).filter(n=>matchesAggregateScopeFilter(state,n));
  const hotspotCounts=new Map();
  filterPool.forEach(n=>{ const id=n.meta?.hotspotId; if(id)hotspotCounts.set(id,(hotspotCounts.get(id)||0)+1); });
  const eligibleHotspots=(state.hotspots||[])
    .filter(h=>h && String(h.text||'').trim())
    .filter(h=>{
      if(hotspotCounts.has(h.id))return true;
      if(h.archived)return false;
      if(workspaceMapMode==='aggregate'){
        const spotScope=hotspotWorkspaceScope(state,h);
        if(viewMode==='site')return spotScope==='site';
        if(viewMode==='building')return spotScope==='building';
        return true;
      }
      return true;
    })
    .slice()
    .sort((a,b)=>(Number(a.start)||0)-(Number(b.start)||0));
  const renderHotspotOpt=h=>`<option value="${escapeHtml(h.id)}">${escapeHtml(h.text)} · ${hotspotCounts.get(h.id)||0}</option>`;
  let hotspotOptions='<option value="all">All hotspots</option>';
  if(workspaceMapMode==='aggregate' && viewMode==='combined'){
    const siteSpots=eligibleHotspots.filter(h=>hotspotWorkspaceScope(state,h)==='site');
    const buildingSpots=eligibleHotspots.filter(h=>hotspotWorkspaceScope(state,h)!=='site');
    if(siteSpots.length && buildingSpots.length){
      hotspotOptions+=`<optgroup label="Site Analysis">${siteSpots.map(renderHotspotOpt).join('')}</optgroup>`;
      hotspotOptions+=`<optgroup label="Building Design">${buildingSpots.map(renderHotspotOpt).join('')}</optgroup>`;
    }else{
      hotspotOptions+=eligibleHotspots.map(renderHotspotOpt).join('');
    }
  }else{
    hotspotOptions+=eligibleHotspots.map(renderHotspotOpt).join('');
  }
  if(els.aggregateHotspotFilter){ els.aggregateHotspotFilter.innerHTML=hotspotOptions; if([...els.aggregateHotspotFilter.options].some(o=>o.value===aggregateHotspotFilter)) els.aggregateHotspotFilter.value=aggregateHotspotFilter; else aggregateHotspotFilter=els.aggregateHotspotFilter.value='all'; }

  const framework=getFramework(state.frameworkId||'tracework');
  if(els.aggregateTypeFilter){
    if(framework.id!=='freeform' && framework.id!=='tracework'){
      els.aggregateTypeFilter.innerHTML=['<option value="all">All framework roles</option>',...framework.categories.map(c=>`<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`),'<option value="note">Notes</option>'].join('');
    }else{
      const typeOrder=['input','interpretation','grounding','consequence','evaluation','goal','note'];
      els.aggregateTypeFilter.innerHTML=['<option value="all">All node types</option>',...typeOrder.map(t=>`<option value="${t}">${escapeHtml(typeLabels[t]||t)}</option>`)].join('');
    }
    if([...els.aggregateTypeFilter.options].some(o=>o.value===aggregateTypeFilter)) els.aggregateTypeFilter.value=aggregateTypeFilter;
    else aggregateTypeFilter=els.aggregateTypeFilter.value='all';
  }
  if(els.aggregateStatusFilter) els.aggregateStatusFilter.value=aggregateStatusFilter;
}

function aggregateOriginalPositions(state){
  // Original is intentionally the combined *unstructured reasoning network*.
  // Never fabricate TRACEWORK-grammar columns here; framework sorting is Arrange's job.
  // Honour manually saved original placements, while spreading overlapping focus-local
  // node coordinates just enough to make a legible, naturally tangled overview.
  const nodes=nodesForCurrentOverviewMode(state),hotspots=state.hotspots||[];
  const hotspotOrder=new Map(hotspots.map((h,i)=>[h.id,i]));
  const basePos=n=>{
    const original=n.meta?.aggregateOriginalPosition;
    if(original&&Number.isFinite(Number(original.x))&&Number.isFinite(Number(original.y))){
      return {x:Number(original.x),y:Number(original.y)};
    }
    const spot=hotspotOrder.get(n.meta?.hotspotId)??hotspots.length;
    // Source-local x/y maintain the reasoning geometry. Small radial offsets
    // separate otherwise-identical traces, without inventing role-based columns.
    const angle=(spot*2.399963229728653)%(2*Math.PI);
    const radius=92+Math.sqrt(spot)*112;
    const x=(Number.isFinite(Number(n.x))?Number(n.x):80)+Math.cos(angle)*radius+480;
    const y=(Number.isFinite(Number(n.y))?Number(n.y):80)+Math.sin(angle)*radius+490;
    return {x:Math.max(0,x),y:Math.max(0,y)};
  };
  const out=new Map();
  if(workspaceMapMode==='aggregate'){
    const activeNodes=nodesForActiveAggregateScope(state);
    const bands=scopeBandOrder(state,activeNodes);
    if(bands.length>=2){
      const estHeight=n=>{
        const lines=Math.max(0,Math.ceil(String(n.label||'').length/34)-2);
        const isVisual=n.meta?.artifactKind==='architectural-proposition';
        const isDigest=n.meta?.artifactKind==='reasoning-digest';
        return isVisual?435:isDigest?260:Math.min(225,112+(lines*18)+(n.meta?.provenance&&n.meta.provenance!=='designer'?14:0));
      };
      const frameworkId=state.frameworkId||'tracework';
      const savedBandOrig=n=>{
        const pos=n.meta?.aggregateBandOriginalPositions?.[aggregateScopeFilter];
        return pos && Number.isFinite(Number(pos.x)) && Number.isFinite(Number(pos.y))
          ? {x:Number(pos.x),y:Number(pos.y)} : null;
      };
      let cursorY=96;
      const bandGap=150;
      bands.forEach(bandKey=>{
        const bandNodes=activeNodes.filter(n=>scopeBandKey(state,n)===bandKey);
        if(!bandNodes.length)return;
        const bandPos=new Map();
        bandNodes.forEach(n=>bandPos.set(n.id,basePos(n)));
        const spaced=deoverlapAggregateLayout(bandNodes,bandPos,frameworkId);
        let minY=Infinity,maxBottom=-Infinity;
        bandNodes.forEach(n=>{
          const p=spaced.get(n.id)||{x:96,y:96};
          minY=Math.min(minY,p.y);
        });
        const shiftY=cursorY-(Number.isFinite(minY)?minY:0);
        bandNodes.forEach(n=>{
          const manual=savedBandOrig(n);
          const placed=manual||{x:(spaced.get(n.id)||{x:96,y:96}).x,y:(spaced.get(n.id)||{x:96,y:96}).y+shiftY};
          out.set(n.id,placed);
          maxBottom=Math.max(maxBottom,placed.y+estHeight(n));
        });
        cursorY=(Number.isFinite(maxBottom)?maxBottom:cursorY+200)+bandGap;
      });
      // Populate fallback positions for any overview nodes outside the active scope filter.
      nodes.forEach(n=>{if(!out.has(n.id))out.set(n.id,basePos(n));});
      return out;
    }
  }
  nodes.forEach(n=>out.set(n.id,basePos(n)));
  return out;
}

function currentAggregateArrangement(state){
  const frameworkId=state.frameworkId||'tracework';
  if(!aggregateArrangeSession || aggregateArrangeSession.frameworkId!==frameworkId)return aggregateOriginalPositions(state);
  const t=Math.max(0,Math.min(100,Number(aggregateArrangeBlend)||0))/100;
  const positions=new Map();
  const ids=new Set([...aggregateArrangeSession.before.keys(),...aggregateArrangeSession.target.keys()]);
  ids.forEach(id=>{
    const a=aggregateArrangeSession.before.get(id)||aggregateArrangeSession.target.get(id);
    const b=aggregateArrangeSession.target.get(id)||a;
    if(a&&b)positions.set(id,{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  });
  return positions;
}


function reasoningComponentOrder(state){
  const nodes=state.nodes||[], ids=new Map(nodes.map((n,i)=>[n.id,i])), parent=nodes.map((_,i)=>i);
  const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
  const join=(a,b)=>{const ra=root(a),rb=root(b);if(ra!==rb)parent[rb]=ra;};
  const outgoing=new Map(nodes.map(n=>[n.id,[]]));
  for(const edge of state.edges||[]){
    if(edge.status==='rejected'||edge.meta?.artifact)continue;
    const a=ids.get(edge.source),b=ids.get(edge.target);if(a===undefined||b===undefined)continue;
    join(a,b);outgoing.get(edge.source).push(edge.target);
  }
  const groups=new Map();nodes.forEach((n,i)=>{const key=root(i);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(n);});
  const groupList=[...groups.values()].sort((a,b)=>{
    const first=g=>Math.min(...g.map(n=>Date.parse(n.createdAt)||0));
    return first(a)-first(b)||String(a[0]?.id).localeCompare(String(b[0]?.id));
  });
  const groupRank=new Map();groupList.forEach((g,j)=>g.forEach(n=>groupRank.set(n.id,j)));
  // Iterative relaxation works even with circular reasoning; bounded at node count.
  const depth=new Map(nodes.map(n=>[n.id,0]));
  for(let i=0;i<Math.min(nodes.length,45);i++){
    let changed=false;
    for(const n of nodes){for(const dest of outgoing.get(n.id)||[]){
      const candidate=Math.min(nodes.length,depth.get(n.id)+1);
      if(candidate>depth.get(dest)){depth.set(dest,candidate);changed=true;}
    }}
    if(!changed)break;
  }
  return {groupRank,depth};
}
function refineFrameworkPositions(state,frameworkId,positions){
  const out=new Map(positions), nodes=state.nodes||[],nodeById=new Map(nodes.map(n=>[n.id,n]));
  const saved=id=>Boolean(nodeById.get(id)?.meta?.aggregateArrangedPositions?.[frameworkId]);
  // Shorten long crossing diagonals while preserving framework role columns/islands.
  // Other endpoints remain authored. Only generated Arrange coordinates are refined.
  const incoming=new Map(nodes.map(n=>[n.id,[]]));
  (state.edges||[]).forEach(e=>{
    if(e.status==='rejected'||e.meta?.artifact||!incoming.has(e.target)||!out.has(e.source))return;
    incoming.get(e.target).push(e.source);
  });
  const factor=frameworkId==='freeform'?.35:(getFramework(frameworkId).arrangement==='sequence'?.52:.18);
  for(let turn=0;turn<2;turn++){
    for(const n of nodes){
      if(saved(n.id))continue;
      const refs=incoming.get(n.id)||[];if(!refs.length)continue;
      const anchors=refs.map(id=>out.get(id)).filter(Boolean);
      if(!anchors.length)continue;
      const p=out.get(n.id);if(!p)continue;
      const ay=anchors.reduce((sum,q)=>sum+q.y,0)/anchors.length;
      // Clamp to keep semantic grouping visible; collisions resolved below.
      out.set(n.id,{...p,y:Math.max(24,p.y+Math.max(-195,Math.min(195,(ay-p.y)*factor)))});
    }
  }
  return deoverlapAggregateLayout(nodes,out,frameworkId);
}

function deoverlapAggregateLayout(nodes,positions,frameworkId='tracework'){
  // Framework layouts are semantic guides, not packing diagrams. Keep generous
  // clearance between cards so long labels never land on top of neighbours.
  const placed=(nodes||[]).map((n,index)=>{
    const p=positions.get(n.id)||{x:n.x||0,y:n.y||0};
    const lines=Math.max(0,Math.ceil(String(n.label||'').length/34)-2);
    const isVisual=n.meta?.artifactKind==='architectural-proposition';
    const isDigest=n.meta?.artifactKind==='reasoning-digest';
    const h=isVisual?435:isDigest?260:Math.min(225,112+(lines*18)+(n.meta?.provenance&&n.meta.provenance!=='designer'?14:0));
    const manual=n.meta?.nodeSizes?.['aggregate-arranged:'+frameworkId]||n.meta?.nodeSizes?.original;
    const naturalWidth=isVisual?350:isDigest?285:230;
    return {id:n.id,index,x:p.x,y:p.y,w:Number(manual?.width)||naturalWidth,h:Number(manual?.height)||h};
  }).sort((a,b)=>a.y-b.y||a.x-b.x||a.index-b.index);
  const gapX=64,gapY=58;
  for(let pass=0;pass<24;pass++){
    let moved=false;
    for(let i=0;i<placed.length;i++){
      const a=placed[i];
      for(let j=i+1;j<placed.length;j++){
        const b=placed[j];
        const overlapX=Math.min(a.x+a.w+gapX,b.x+b.w+gapX)-Math.max(a.x,b.x);
        const overlapY=Math.min(a.y+a.h+gapY,b.y+b.h+gapY)-Math.max(a.y,b.y);
        if(overlapX>0 && overlapY>0){
          // Preserve the framework's horizontal role bands whenever possible;
          // resolve collisions vertically rather than shuffling nodes into new roles.
          b.y += overlapY + 8;
          moved=true;
        }
      }
    }
    if(!moved)break;
  }
  const out=new Map(positions);
  // Network/cyclic layouts can extend left of zero when category clusters
  // fan out. Shift the presentation only so every node stays accessible.
  const lowestX=Math.min(96,...placed.map(p=>p.x));
  const lowestY=Math.min(96,...placed.map(p=>p.y));
  const shiftX=Math.max(0,96-lowestX),shiftY=Math.max(0,96-lowestY);
  placed.forEach(p=>out.set(p.id,{x:p.x+shiftX,y:p.y+shiftY}));
  return out;
}

function layoutSingleScopeGroup(scopedState,nodes,frameworkId,savedPosition){
  const {groupRank,depth}=reasoningComponentOrder(scopedState);
  const graphRank=n=>groupRank.get(n.id)??99999;

  if(frameworkId==='freeform'){
    const hotspotIndex=new Map((scopedState.hotspots||[]).map((h,i)=>[h.id,i]));
    const ordered=[...nodes].sort((a,b)=>{
      const ah=hotspotIndex.get(a.meta?.hotspotId)??9999,bh=hotspotIndex.get(b.meta?.hotspotId)??9999;
      return graphRank(a)-graphRank(b)|| (depth.get(a.id)||0)-(depth.get(b.id)||0)||ah-bh || String(a.createdAt||'').localeCompare(String(b.createdAt||'')) || String(a.id).localeCompare(String(b.id));
    });
    const columns=Math.max(4,Math.min(7,Math.ceil(Math.sqrt(Math.max(1,ordered.length)*1.25))));
    const hash=value=>{ let h=0; for(const ch of String(value||''))h=((h<<5)-h+ch.charCodeAt(0))|0; return Math.abs(h); };
    const positions=new Map();
    ordered.forEach((n,i)=>{
      const saved=savedPosition(n); if(saved){positions.set(n.id,saved);return;}
      const col=i%columns,row=Math.floor(i/columns);
      const serpentine=row%2===1?(columns-1-col):col;
      const jitterX=(hash(n.id)%31)-15,jitterY=(hash(`${n.id}-free-y`)%29)-14;
      positions.set(n.id,{x:90+serpentine*420+jitterX,y:80+row*270+jitterY});
    });
    return refineFrameworkPositions(scopedState,frameworkId,positions);
  }

  const framework=getFramework(frameworkId);
  const categories=framework.categories||frameworkCategories('tracework');

  // Some literature frameworks are not linear taxonomies. Arrange the aggregate
  // according to the character of the selected lens without changing any reasoning.
  if(framework.arrangement==='network') {
    const positions=new Map();
    const hash=value=>{ let h=0; for(const ch of String(value||''))h=((h<<5)-h+ch.charCodeAt(0))|0; return Math.abs(h); };
    const cols=Math.max(2,Math.ceil(Math.sqrt(Math.max(1,categories.length))));
    const centers=new Map(categories.map((c,i)=>[c.id,{x:170+(i%cols)*760,y:130+Math.floor(i/cols)*690}]));
    const counts=new Map();
    [...nodes].sort((a,b)=>graphRank(a)-graphRank(b)||(depth.get(a.id)||0)-(depth.get(b.id)||0)).forEach(n=>{
      const saved=savedPosition(n); if(saved){positions.set(n.id,saved);return;}
      if(n.type==='note'&&!n.meta?.artifactKind){
        const nth=counts.get('__note__')||0; counts.set('__note__',nth+1);
        positions.set(n.id,{x:190+(nth%3)*420,y:140+Math.ceil(categories.length/cols)*690+Math.floor(nth/3)*265});
        return;
      }
      const role=n.meta?.artifactKind?null:frameworkRoleForNode(n,frameworkId);
      const roleId=n.meta?.artifactKind?'__visuals__':role?.id||categories[0]?.id;
      const center=centers.get(roleId)||(n.meta?.artifactKind?{x:190+(cols-1)*760,y:130+Math.ceil(categories.length/cols)*690}:{x:130,y:110});
      const nth=counts.get(roleId)||0; counts.set(roleId,nth+1);
      const localCol=nth%3,localRow=Math.floor(nth/3);
      const jitterX=(hash(n.id)%25)-12,jitterY=(hash(`${n.id}-network-y`)%23)-11;
      positions.set(n.id,{x:center.x+(localCol-1)*420+jitterX,y:center.y+localRow*265+jitterY});
    });
    return refineFrameworkPositions(scopedState,frameworkId,positions);
  }

  if(framework.arrangement==='cycle') {
    const positions=new Map();
    const counts=new Map();
    const cx=1180,cy=760,rx=1010,ry=610;
    const centers=new Map(categories.map((c,i)=>{
      const angle=(-Math.PI/2)+(Math.PI*2*i/Math.max(1,categories.length));
      return [c.id,{x:cx+Math.cos(angle)*rx,y:cy+Math.sin(angle)*ry}];
    }));
    [...nodes].sort((a,b)=>graphRank(a)-graphRank(b)||(depth.get(a.id)||0)-(depth.get(b.id)||0)).forEach(n=>{
      const saved=savedPosition(n); if(saved){positions.set(n.id,saved);return;}
      if(n.type==='note'&&!n.meta?.artifactKind){
        const nth=counts.get('__note__')||0; counts.set('__note__',nth+1);
        positions.set(n.id,{x:cx-235+(nth%2)*450,y:cy-65+Math.floor(nth/2)*235});
        return;
      }
      const role=n.meta?.artifactKind?null:frameworkRoleForNode(n,frameworkId);
      const roleId=n.meta?.artifactKind?'__visuals__':role?.id||categories[0]?.id;
      const center=centers.get(roleId)||(n.meta?.artifactKind?{x:cx+rx*.65,y:cy+ry*.35}:{x:cx,y:cy});
      const nth=counts.get(roleId)||0; counts.set(roleId,nth+1);
      const ring=Math.floor(nth/4),slot=nth%4;
      positions.set(n.id,{x:center.x+(slot%2)*420-210,y:center.y+Math.floor(slot/2)*225+ring*380-110});
    });
    return refineFrameworkPositions(scopedState,frameworkId,positions);
  }

  // Ordered/framework layouts: each role gets a readable column, while hotspot
  // groups stay adjacent within that role. Avoid old 405px row lanes, which
  // multiplied whitespace and made Arrange look like a stretched spreadsheet.
  const hotspotIndex=new Map((scopedState.hotspots||[]).map((h,i)=>[h.id,i]));
  const byRole=new Map([...categories.map(c=>[c.id,[]]),['__note__',[]],['__artifact__',[]]]);
  nodes.forEach(n=>{
    const role=n.meta?.artifactKind?'__artifact__':n.type==='note'?'__note__':frameworkRoleForNode(n,frameworkId)?.id||categories[0]?.id;
    if(!byRole.has(role))byRole.set(role,[]);
    byRole.get(role).push(n);
  });
  const positions=new Map();
  [...byRole.entries()].forEach(([role,group],index)=>{
    group.sort((a,b)=>{
      const ah=hotspotIndex.get(a.meta?.hotspotId)??9999,bh=hotspotIndex.get(b.meta?.hotspotId)??9999;
      return graphRank(a)-graphRank(b)||ah-bh||(depth.get(a.id)||0)-(depth.get(b.id)||0)||String(a.createdAt||'').localeCompare(String(b.createdAt||''))||String(a.id).localeCompare(String(b.id));
    });
    let cursorY=96,lastHotspot=null;
    group.forEach(n=>{
      const saved=savedPosition(n);
      if(saved){positions.set(n.id,saved);return;}
      if(lastHotspot!==null && lastHotspot!==n.meta?.hotspotId)cursorY+=25;
      lastHotspot=n.meta?.hotspotId;
      const lines=Math.max(0,Math.ceil(String(n.label||'').length/34)-2);
      const height=n.meta?.artifactKind==='architectural-proposition'?455:n.meta?.artifactKind==='reasoning-digest'?270:Math.min(240,112+lines*18+(n.meta?.provenance&&n.meta.provenance!=='designer'?14:0));
      positions.set(n.id,{x:100+index*425,y:cursorY});
      cursorY+=height+72;
    });
  });
  return refineFrameworkPositions(scopedState,frameworkId,positions);
}

function frameworkAggregateLayout(state,frameworkId=state.frameworkId||'tracework'){
  const nodes=nodesForCurrentOverviewMode(state);
  const nodeIds=new Set(nodes.map(n=>n.id));
  const scopedState={...state,nodes,edges:(state.edges||[]).filter(e=>nodeIds.has(e.source)&&nodeIds.has(e.target))};
  // Generate a fresh framework layout only when Arrange Map is explicitly requested.
  const savedPosition=n=>{
    const pos=n.meta?.aggregateArrangedPositions?.[frameworkId];
    return pos && Number.isFinite(Number(pos.x)) && Number.isFinite(Number(pos.y))
      ? {x:Number(pos.x),y:Number(pos.y)} : null;
  };
  if(workspaceMapMode==='aggregate'){
    const activeNodes=nodesForActiveAggregateScope(state);
    const bands=scopeBandOrder(state,activeNodes);
    if(bands.length>=2){
      const bandKeyStore=`${frameworkId}@${aggregateScopeFilter}`;
      const savedBandPosition=n=>{
        const pos=n.meta?.aggregateArrangedPositions?.[bandKeyStore];
        return pos && Number.isFinite(Number(pos.x)) && Number.isFinite(Number(pos.y))
          ? {x:Number(pos.x),y:Number(pos.y)} : null;
      };
      const estHeight=n=>{
        const lines=Math.max(0,Math.ceil(String(n.label||'').length/34)-2);
        const isVisual=n.meta?.artifactKind==='architectural-proposition';
        const isDigest=n.meta?.artifactKind==='reasoning-digest';
        return isVisual?435:isDigest?260:Math.min(225,112+(lines*18)+(n.meta?.provenance&&n.meta.provenance!=='designer'?14:0));
      };
      const out=new Map();
      let cursorY=96;
      const bandGap=140;
      bands.forEach(bandKey=>{
        const bandNodes=activeNodes.filter(n=>scopeBandKey(state,n)===bandKey);
        if(!bandNodes.length)return;
        const bandIds=new Set(bandNodes.map(n=>n.id));
        const bandEdges=(state.edges||[]).filter(e=>bandIds.has(e.source)&&bandIds.has(e.target));
        const bandPos=layoutSingleScopeGroup({...state,nodes:bandNodes,edges:bandEdges},bandNodes,frameworkId,()=>null);
        let minY=Infinity,maxBottom=-Infinity;
        bandNodes.forEach(n=>{
          const p=bandPos.get(n.id)||{x:100,y:96};
          minY=Math.min(minY,p.y);
        });
        const shiftY=cursorY-(Number.isFinite(minY)?minY:0);
        bandNodes.forEach(n=>{
          const saved=savedBandPosition(n);
          const p=bandPos.get(n.id)||{x:100,y:96};
          const placed=saved||{x:p.x,y:p.y+shiftY};
          out.set(n.id,placed);
          maxBottom=Math.max(maxBottom,placed.y+estHeight(n));
        });
        cursorY=(Number.isFinite(maxBottom)?maxBottom:cursorY+200)+bandGap;
      });
      // Populate fallback positions for any remaining overview nodes outside the active scope.
      if(out.size<nodes.length){
        const fallback=layoutSingleScopeGroup(scopedState,nodes,frameworkId,savedPosition);
        nodes.forEach(n=>{if(!out.has(n.id))out.set(n.id,fallback.get(n.id)||{x:n.x||0,y:n.y||0});});
      }
      return out;
    }
  }
  return layoutSingleScopeGroup(scopedState,nodes,frameworkId,savedPosition);
}

function aggregateTrace(state,{ignoreFilters=false}={}){
  const positions=currentAggregateArrangement(state);
  let nodes=nodesForCurrentOverviewMode(state).map(n=>{ const pos=positions.get(n.id)||{x:n.x||0,y:n.y||0}; return {...n,x:pos.x,y:pos.y}; });
  if(!ignoreFilters){
    nodes=nodes.filter(n=>{
      if(!matchesAggregateScopeFilter(state,n)) return false;
      if(aggregateHotspotFilter!=='all' && n.meta?.hotspotId!==aggregateHotspotFilter) return false;
      if(aggregateTypeFilter!=='all'&&!n.meta?.artifactKind){
        const framework=getFramework(state.frameworkId||'tracework');
        if(framework.id!=='freeform' && framework.id!=='tracework'){
          const role=n.type==='note'?'note':frameworkRoleForNode(n,framework.id)?.id;
          if(role!==aggregateTypeFilter) return false;
        }else if(n.type!==aggregateTypeFilter) return false;
      }
      const status=(n.status==='rejected'||n.meta?.status==='rejected')?'rejected':n.meta?.provisional?'provisional':'active';
      if(aggregateStatusFilter!=='all' && status!==aggregateStatusFilter) return false;
      return true;
    });
  }
  const ids=new Set(nodes.map(n=>n.id));
  const edges=(state.edges||[]).filter(e=>ids.has(e.source)&&ids.has(e.target));
  return {nodes,edges};
}

function focusArrangementKey(state){
  return `${state.frameworkId||'tracework'}|${state.selectedHotspotId||'none'}|${focusPathRootId||'all'}`;
}
function focusArrangedTrace(state,scoped){
  if(!focusArrangeMode||isMultiHotspotMode())return scoped;
  const key=focusArrangementKey(state),frameworkId=state.frameworkId||'tracework';
  // Delegate role-aware placement to existing framework layout, but use a distinct
  // focus-only coordinate store. Never pull from aggregate/Original positions.
  const nodes=scoped.nodes.map(n=>({...n,meta:{...n.meta,aggregateArrangedPositions:{[frameworkId]:n.meta?.focusArrangedPositions?.[key]}}}));
  const positions=frameworkAggregateLayout({...state,nodes},frameworkId);
  return {nodes:scoped.nodes.map(n=>{const pos=positions.get(n.id)||n;return {...n,x:pos.x,y:pos.y};}),edges:scoped.edges};
}
function workspaceTrace(state){
  return isMultiHotspotMode()?aggregateTrace(state):focusArrangedTrace(state,scopedTrace(state));
}

// Stage C: deliberately reflow the active framework without affecting source positions.
function reflowAggregateMap(){
  if(workspaceMapMode==='focus'){
    if(!focusArrangeMode)return;
    const state=getState(),key=focusArrangementKey(state);
    checkpoint('reflow focused framework layout');
    updateState(st=>st.nodes.forEach(n=>{if(!n.meta?.focusArrangedPositions?.[key])return;
      const copy={...n.meta.focusArrangedPositions};delete copy[key];n.meta={...n.meta,focusArrangedPositions:copy};}));
    renderWorkspace();
    setTimeout(()=>{canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);updateZoomLabel();queueViewportSave();},40);
    toast('Focused arrangement regenerated. Original nodes remain unchanged.');return;
  }
  if(!isMultiHotspotMode()||aggregateArrangeBlend!==100)return;
  const state=getState(),frameworkId=state.frameworkId||'tracework';
  const bandStoreKey=`${frameworkId}@${aggregateScopeFilter}`;
  checkpoint(`reflow ${frameworkId} presentation`);
  updateState(st=>st.nodes.forEach(node=>{
    const saved=node.meta?.aggregateArrangedPositions;
    if(!saved)return;
    const hasBase=Object.prototype.hasOwnProperty.call(saved,frameworkId);
    const hasBand=Object.prototype.hasOwnProperty.call(saved,bandStoreKey);
    if(!hasBase&&!hasBand)return;
    const remaining={...saved};
    delete remaining[frameworkId];
    delete remaining[bandStoreKey];
    node.meta={...(node.meta||{}),aggregateArrangedPositions:remaining};
  }));
  const target=frameworkAggregateLayout(getState(),frameworkId);
  aggregateArrangeSession={frameworkId,before:aggregateOriginalPositions(getState()),target:new Map(target)};
  aggregateArrangeBlend=100;
  renderWorkspace();
  setTimeout(()=>{canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);updateZoomLabel();},40);
  toast('Framework arrangement regenerated. Original and Focus maps are unchanged; Ctrl+Z restores the previous arrangement.');
}

// A deliberate two-position toggle, never a blend slider.
function arrangeAggregateMap(){setAggregateLayout('arranged');}
function setAggregateLayout(mode='original'){
  if(workspaceMapMode==='focus'){
    const arranged=mode==='arranged';
    if(arranged&&!focusArrangeMode)checkpoint('arrange focused map');
    focusArrangeMode=arranged;
    selectedNodeIds.clear();selectedEdgeId=null;
    renderWorkspace();
    setTimeout(()=>{canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);updateZoomLabel();queueViewportSave();},40);
    toast(arranged?'Arrange · framework-aware focused view; Original unchanged.':'Original · restored the authored node positions.');
    return;
  }
  const arranged=mode==='arranged';
  const state=getState(),frameworkId=state.frameworkId||'tracework';
  if(arranged && (!aggregateArrangeSession || aggregateArrangeSession.frameworkId!==frameworkId)){
    checkpoint(`arrange ${frameworkId} aggregate map`);
    const before=aggregateOriginalPositions(state);
    const target=frameworkAggregateLayout(state,frameworkId);
    aggregateArrangeSession={frameworkId,before:new Map(before),target:new Map(target)};
  }
  aggregateArrangeBlend=arranged?100:0;
  rememberActiveMapView();
  selectedNodeIds.clear();selectedEdgeId=null;
  renderWorkspace();
  setTimeout(()=>{canvasZoom=fitGraph(els.graphViewport,els.graphStage,els.graphSurface);updateZoomLabel();queueViewportSave();},40);
  toast(arranged?'Arrange map · framework-aware layout. Rearrange without altering Original.':'Original map · unstructured combined network. Source movements are reflected in Arrange.');
}

function scopedTrace(state){
  const input=state.nodes.find(n=>n.type==='input'&&n.meta?.hotspotId===state.selectedHotspotId && isNodeInSelectedWorkspace(state,n));
  if(!input)return {nodes:[],edges:[]};
  const loose=state.nodes.filter(n=>n.id!==input.id && n.meta?.hotspotId===state.selectedHotspotId && isNodeInSelectedWorkspace(state,n));
  const ids=new Set([input.id,...loose.map(n=>n.id)]);
  const queue=[...ids];
  while(queue.length){
    const id=queue.shift();
    state.edges.filter(e=>e.source===id).forEach(e=>{ if(!ids.has(e.target)){ids.add(e.target);queue.push(e.target);} });
  }
  const visibleIds=new Set(state.nodes.filter(n=>ids.has(n.id)&&isNodeInSelectedWorkspace(state,n)).map(n=>n.id));
  return {nodes:state.nodes.filter(n=>visibleIds.has(n.id)),edges:state.edges.filter(e=>visibleIds.has(e.source)&&visibleIds.has(e.target))};
}
function currentBranches(state){
  const scoped=scopedTrace(state);
  return branchSummaries({...state,nodes:scoped.nodes.filter(n=>n.type!=='input'&&n.type!=='note')});
}

function projectNameFromBrief(brief){ const first=brief.split(/[.!?]/)[0].trim(); return first.length>54?`${first.slice(0,54)}…`:first; }
function escapeHtml(t=''){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));}

init();
