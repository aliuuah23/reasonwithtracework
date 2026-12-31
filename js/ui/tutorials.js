import { openModal, closeModal } from './modals.js';
import { getFramework, frameworkTutorialSteps } from '../core/frameworks.js';

const TUTORIAL_VERSION = 'v4';
const FRAMEWORK_VERSION = 'v3';
const TUTORIAL_KEY = section => `tracework:tutorial-seen:${section}:${TUTORIAL_VERSION}`;
const FRAMEWORK_KEY = id => `tracework:framework-tutorial:${id}:${FRAMEWORK_VERSION}`;
let activeSpotlightCleanup = null;
let pendingAutoTimer = null;

const tutorials = {
  welcome: {
    eyebrow:'FIRST-TIME TOUR', title:'Welcome to TRACEWORK',
    steps:[
      {selector:'.brief-mode-toggle',title:'Choose how the brief enters',body:'Quick brief is for compact prompts; Long Brief or Document supports PDF, DOCX, TXT or MD uploads and editable sections. One brief can be shared across both Site Analysis and Building Design.'},
      {selector:'#landingBrief',title:'Start from real language',body:'Paste or upload the wording you are working with, optionally name the trace, and click Start tracing → to open the project locally in this browser.'},
      {selector:'#toggleExampleButtons',fallbackSelector:'#startTracingButton',title:'Try multi-building test projects',body:'Expand Show test projects ▾ to open Site + Building · Short Test (Site Analysis + 2 buildings) or Site + Building · Long Test (Site Analysis + 4 buildings) without modifying your existing traces.'},
      {selector:'#projectShelfWrap',fallbackSelector:'#startTracingButton',title:'Return to saved traces & expanded storage',body:'Your traces is saved locally using Expanded browser storage (IndexedDB) without removing previous projects. Open any trace, use Combine projects while preserving provenance, or open top-nav My Trace → Import saved JSON to restore backups across devices.'},
      {selector:'.topnav',title:'Navigate across TRACEWORK',body:'Use Project to open or create traces, Pathway Bank for precedent routes, My Trace for saved workspaces, Drawing / Event Sequence, transparent overlays, and SVG/PNG/PDF/JSON exports, Discussion for anchored notes, and About for research foundations. Click the TRACEWORK logo any time to return home; refreshing keeps you on your current page.'}
    ]
  },
  landing: {
    eyebrow:'STARTING A TRACE', title:'Starting a project',
    steps:[
      {selector:'.brief-mode-toggle',title:'Quick brief or Long Brief / Document',body:'Use Quick brief for a short statement, or Long Brief or Document for uploads, detected sections and manually added chunks. The brief mode applies across both Site Analysis and Building Design.'},
      {selector:'#landingProjectName',title:'Name the trace (optional)',body:'Give the trace a clear name so it is easy to identify in Your traces and exported filenames.'},
      {selector:'#briefChunkPreview',fallbackSelector:'.brief-mode-toggle',title:'Organise longer briefs (optional)',body:'Choose Long Brief or Document above first. Detected sections and + Chunk controls appear below the brief; Quick brief mode does not need filing.'},
      {selector:'#startTracingButton',title:'Start when the source is ready',body:'Click Start tracing → to create a local project, or expand Show test projects ▾ to explore ready-made Site Analysis + Building Design test projects.'}
    ]
  },
  workspace: {
    eyebrow:'WORKSPACE TOUR', title:'Reading and building a trace',
    steps:[
      {selector:'.tw-project-workspace-row',title:'Switch workspaces & manage buildings',body:'Use Workspace to switch between Site Analysis, Building Design, and All workspaces (which opens the combined Aggregate map). Use the padlock to lock the workspace. Inside Building Design, use Building, ＋ Building, and ✎ to create, select, rename, or remove separate named buildings within the same project.'},
      {selector:'#siteInformationDetails',fallbackSelector:'.tw-project-workspace-row',title:'Record Site information & sources',body:'Switch Workspace to Site Analysis to expand Site information (Site name, Site location, Site observations, Planning constraints, Source references) and start reasoning from Site information sources alongside the shared or uploaded site brief.'},
      {selector:'.source-panel',fallbackSelector:'#toggleSourcePanel',title:'Source panel & interpretive hotspots',body:'Move between brief sections, edit the brief with ✎, drag across text or click ＋ Select text from brief to add hotspots, edit wording with ✎ beside a hotspot without disconnecting its reasoning, or remove it with ×. Brief editing and hotspots lock automatically while viewing All workspaces.'},
      {selector:'.map-mode-toggle',fallbackSelector:'.canvas-toolbar',title:'Focus map, Field map & Aggregate map',body:'Focus map isolates the selected hotspot in the current workspace or building. Field map shows all maps in the active workspace. Aggregate map displays Site Analysis and Buildings together in stacked swimlanes with Site Only, Selected Building, and Combined filter pills, scope/hotspot/type/status filters, and Show all.'},
      {selector:'.aggregate-layout-toggle',fallbackSelector:'.toolbar-actions',title:'Original, Arrange & Reflow',body:'Original preserves your manual layout. Arrange lays out the visible map through the active framework and remembers its arrangement per map mode and scope without altering Original. ↺ Reflow resets the arranged layout cleanly.'},
      {selector:'#graphViewport',fallbackSelector:'.canvas-panel',title:'Reasoning field & cross-map links',body:'Drag nodes, multi-select with Shift, connect from either port or choose ↗ Connect to… on a node. Link Building nodes directly to Site Analysis nodes (Link to Site Analysis / (cross-map)) to preserve the original Site source, interpretation, and optional Relationship note — shown as clickable ⇄ pills on cards and teal cross-map wires. Double-click any node to edit, right-click to lock/group/disconnect, or open Spatial Reading Studio.'},
      {selector:'#thoughtDock',fallbackSelector:'.canvas-panel',title:'Write thoughts, references & drawing stages',body:'Type freely to see editable framework role suggestions and optional Attribution · Activity · Supporting Record metadata. Click ＋ Image / Reference for a slate-teal reference card or ＋ Drawing stage for a warm amber Drawing Stage card logged directly into Drawing / Event Sequence with recorded changes and reasoning.'},
      {selector:'.canvas-left-tools',fallbackSelector:'#reasoningToolsButton',title:'Reasoning Tools & Architectural Propositions',body:'Reasoning Tools provides Start Me Off, What Next, Compare Structure, and Reasoning Summary (all drafts stay editable). Architectural Propositions visualises Focus Path, Focus Map, and Aggregate Map conceptual schemes with rationale sheets and optional board insertion.'},
      {selector:'.framework-control-wrap',fallbackSelector:'#frameworkSelect',title:'Choose, suggest & lock a reasoning lens',body:'TRACEWORK Grammar is the default, alongside Freeform and six literature frameworks. Use ✧ Suggest framework for rule-based lens comparisons and the padlock to lock the project lens without changing underlying thoughts.'},
      {selector:'#inspectorPanel',fallbackSelector:'#toggleInspectorPanel',title:'Wire signals & Guidance inspector',body:'Toggle Hide wire signals to compare solid active, dashed provisional, dotted rejected, P01–P10 recurrence-weighted, and teal cross-map wires against neutral wires. Select any node, wire, or ⇄ cross-map pill (which auto-opens Guidance even when collapsed) to inspect Explain This, Cross-map site links / Preserved Site Provenance, Compare overlay on drawing stages, Gap in Reasoning, Provenance Gap, and spatial reading prompts.'},
      {selector:'#exportMapButton',fallbackSelector:'.topbar-actions',title:'Undo, Save & Export',body:'Use ↶ Undo (Ctrl+Z) for meaningful edits and top-bar Save alongside automatic local IndexedDB saving (refreshing stays on your current workspace/view). Use ⇩ Export map for a quick Workspace snapshot, or open top-nav My Trace for dedicated Site, Building, All buildings, Full/Combined, and scoped JSON exports.'}
    ]
  },
  pathways: {
    eyebrow:'PATHWAY BANK TOUR',title:'Use precedent without prescription',
    steps:[
      {selector:'#pathwaySearch',title:'Search by the problem at hand',body:'Search a concept, condition, or spatial concern. Results rank transparently against your open project brief without prescribing a single answer.'},
      {selector:'#pathwayGrid',title:'Compare how language travels',body:'Related pathways show alternative reasoning structures. Select a hotspot in Workspace (Site Analysis or Building Design) before adding a route to your map.'}
    ]
  },
  trace: {
    eyebrow:'MY TRACE TOUR',title:'Read the project’s reasoning memory',
    steps:[
      {selector:'#traceStorageStatus',fallbackSelector:'.subview-head',title:'Expanded browser storage (IndexedDB)',body:'Displays your active storage backend (Expanded storage (IndexedDB) or standard fallback), space used, saved trace count, and browser quota. Projects stay local to this browser/device — export JSON to back up or move between desktop, laptop, and iPad.'},
      {selector:'[data-trace-section="workspaces"]',fallbackSelector:'#traceDashboard',title:'Saved workspaces & per-map exports',body:'View Site Analysis, each named Building, All buildings, Full / Combined map, Cross-map relationships, and Drawing / Event Sequence in one place. Use Export site map, Export building map, Export all buildings map, or Export full map to open a ready-to-export preview without leaving My Trace.'},
      {selector:'[data-trace-section="drawings"]',fallbackSelector:'#traceDashboard',title:'Drawing / Event Sequence & transparent overlays',body:'Add successive architectural drawings (＋ Add drawing stage), reorder stages (← / →), and log What changed and Reasoning between stages. Click Overlay compare or Overlay to open Drawing overlay viewer, adjust Overlay opacity and Multiply/Normal blend modes, resize and align layers (Adjust Top, Adjust Base, Hide frame, Reset fit), and save overlay settings.'},
      {selector:'[data-trace-section="cross-map"]',fallbackSelector:'#traceDashboard',title:'Saved cross-map relationships & history',body:'Review every saved link connecting Site Analysis and Building Design with scope badges, relationship notes, and preserved source wording, alongside project summary counts, recent history, and reasoning paths.'},
      {selector:'#exportMapTraceButton',fallbackSelector:'#traceDashboard',title:'Export maps as SVG, PNG, PDF & JSON',body:'Click Export map · SVG, PNG, PDF and JSON to preview and export Full / Combined map, Site + <Building>, Site Analysis map, individual Building map, All buildings, or Multiple buildings (choose)… with options to hide rejected pathways, auto-arrange, and include presentation banners and legends.'},
      {selector:'#exportJsonButton',fallbackSelector:'#importJsonButton',title:'Scoped JSON backup, recovery & Project check',body:'Export project exports full or scoped JSON (Full map / project, Site Analysis, All buildings, or Select buildings). Import saved JSON shows a Site/Buildings/Connections/Drawings recovery summary and lets you Import copy or Import & open without overwriting existing traces. Project check audits structure without grading design quality. Reset local data clears local traces and tutorial markers on this browser only.'}
    ]
  },
  discussion: {
    eyebrow:'DISCUSSION TOUR',title:'Make the reasoning discussable',
    steps:[
      {selector:'#discussionList',title:'Read project discussion',body:'Keep critique and rationale notes stored with the project instead of scattered across separate files.'},
      {selector:'#discussionScope',fallbackSelector:'#discussionList',title:'Anchor critique',body:'Attach a note to Whole project or a specific reasoning node when feedback concerns one move.'},
      {selector:'#discussionText',fallbackSelector:'#discussionList',title:'Write the critique or rationale',body:'Discussion is saved locally in this prototype alongside the trace.'}
    ]
  },
  about: {
    eyebrow:'ABOUT TOUR',title:'What TRACEWORK is — and is not',
    steps:[
      {selector:'.about-hero',title:'The problem TRACEWORK addresses',body:'TRACEWORK makes the interpretive interval between language, site conditions, and spatial decisions inspectable across Site Analysis and Building Design.'},
      {selector:'.about-frameworks',title:'Explore the reasoning frameworks',body:'Click any framework card to open its four-part guided explorer covering overview, architectural example, roles, and source readings.'},
      {selector:'.about-research',title:'Provenance & research foundations',body:'Review TRACEWORK’s PROV-O-informed attribution model (Entities, Agents, Activities) and the research reading list behind the interface.'}
    ]
  }
};

function pruneLegacyTutorialMarkers(){
  try{
    const stale=[];
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i)||'';
      if((key.startsWith('tracework:tutorial-seen:') && !key.endsWith(`:${TUTORIAL_VERSION}`))
        || (key.startsWith('tracework:framework-tutorial:') && !key.endsWith(`:${FRAMEWORK_VERSION}`))){
        stale.push(key);
      }
    }
    stale.forEach(key=>localStorage.removeItem(key));
  }catch{}
}

function hasSeenTutorial(section='welcome'){ try { return localStorage.getItem(TUTORIAL_KEY(section)) === '1'; } catch { return false; } }
function markSeen(section='welcome'){ try { localStorage.setItem(TUTORIAL_KEY(section),'1'); } catch {} }
function hasSeenFramework(id){ try { return localStorage.getItem(FRAMEWORK_KEY(id))==='1'; } catch { return false; } }
function markFrameworkSeen(id){ try { localStorage.setItem(FRAMEWORK_KEY(id),'1'); } catch {} }

function isVisibleTarget(target){
  return Boolean(target && !target.closest('.hidden') && target.getClientRects().length>0 && getComputedStyle(target).visibility!=='hidden');
}

function cancelPendingAutoTimer(){
  if(pendingAutoTimer!==null){window.clearTimeout(pendingAutoTimer);pendingAutoTimer=null;}
}

function removeSpotlight(){
  if(activeSpotlightCleanup){const fn=activeSpotlightCleanup;activeSpotlightCleanup=null;fn();}
}

export function closeActiveTutorial(){
  cancelPendingAutoTimer();
  removeSpotlight();
}

function openSpotlightTour({eyebrow='TUTORIAL',title='TRACEWORK guide',steps=[],onFinish=null,skipLabel='Close'}={}){
  removeSpotlight();
  const usable=steps.filter(Boolean);
  if(!usable.length)return;
  let index=0;
  const root=document.createElement('div');
  root.className='tutorial-spotlight-root';
  root.innerHTML=`
    <svg class="tutorial-scrim" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1 1">
      <path class="tutorial-scrim-path" fill-rule="evenodd"></path>
      <rect class="tutorial-scrim-outline" rx="12" ry="12"></rect>
    </svg>
    <section class="tutorial-popover" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <span class="tutorial-popover-caret" aria-hidden="true"></span>
      <div class="tutorial-popover-top"><span class="tutorial-eyebrow">${escapeHtml(eyebrow)}</span><span class="tutorial-step-count"></span><button type="button" class="tutorial-close tutorial-popover-close" aria-label="Close tutorial">×</button></div>
      <div class="tutorial-popover-progress"></div>
      <span class="tutorial-step-number"></span><h3></h3><p></p>
      <div class="tutorial-popover-actions"><button type="button" class="text-button tutorial-popover-skip">${escapeHtml(skipLabel)}</button><div><button type="button" class="secondary-button tutorial-popover-back">Back</button><button type="button" class="primary-button compact tutorial-popover-next">Next →</button></div></div>
    </section>`;
  document.body.appendChild(root);
  document.documentElement.classList.add('tutorial-tour-active');
  const scrim=root.querySelector('.tutorial-scrim'), scrimPath=root.querySelector('.tutorial-scrim-path'), outline=root.querySelector('.tutorial-scrim-outline'),popover=root.querySelector('.tutorial-popover');
  const back=root.querySelector('.tutorial-popover-back'),next=root.querySelector('.tutorial-popover-next'),skip=root.querySelector('.tutorial-popover-skip');
  const finish=()=>{removeSpotlight();onFinish?.();};
  const getTarget=step=>{
    if(!step?.selector)return null;
    const el=document.querySelector(step.selector);
    // The filing panel may be shown but have no sections yet. Spotlight the mode toggle instead.
    if(step.selector==='#briefChunkPreview' && (!el || !el.querySelector('[data-landing-chunk]'))){
      const toggle=document.querySelector('.brief-mode-toggle');
      if(isVisibleTarget(toggle))return toggle;
    }
    if(isVisibleTarget(el))return el;
    const fallback=step?.fallbackSelector?document.querySelector(step.fallbackSelector):null;
    return isVisibleTarget(fallback)?fallback:null;
  };
  const place=()=>{
    const step=usable[index],target=getTarget(step);
    const vw=window.innerWidth,vh=window.innerHeight,pad=8;
    const pw=Math.min(360,vw-24);
    popover.style.width=`${pw}px`;
    const ph=popover.offsetHeight||240;
    scrim.setAttribute('viewBox',`0 0 ${vw} ${vh}`);
    if(!target){
      scrimPath.setAttribute('d',`M0 0H${vw}V${vh}H0Z`);
      outline.setAttribute('width','0');
      outline.setAttribute('height','0');
      popover.dataset.side='center';
      popover.style.left=`${Math.max(12,Math.round((vw-pw)/2))}px`;
      popover.style.top=`${Math.max(12,Math.round((vh-ph)/2))}px`;
      return;
    }
    let rect=target.getBoundingClientRect();
    const offscreen=rect.bottom<0||rect.top>vh||rect.right<0||rect.left>vw;
    if(offscreen){target.scrollIntoView({block:'center',inline:'center',behavior:'instant'});rect=target.getBoundingClientRect();}
    // Only spotlight the visible portion. Unclamped off-screen rectangles
    // previously produced long horizontal/vertical ghost lines on step changes.
    const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
    const left=clamp(rect.left-pad,pad,Math.max(pad,vw-pad-30));
    const right=clamp(rect.right+pad,left+30,Math.max(left+30,vw-pad));
    const top=clamp(rect.top-pad,pad,Math.max(pad,vh-pad-30));
    const bottom=clamp(rect.bottom+pad,top+30,Math.max(top+30,vh-pad));
    const width=Math.max(30,right-left),height=Math.max(30,bottom-top);
    // D1.9: paint the entire dimming layer and its cut-out atomically using
    // one SVG, rather than four independent blurred compositor layers.
    scrimPath.setAttribute('d',`M0 0H${vw}V${vh}H0Z M${left} ${top}H${right}V${bottom}H${left}Z`);
    outline.setAttribute('x',String(left));outline.setAttribute('y',String(top));
    outline.setAttribute('width',String(width));outline.setAttribute('height',String(height));
    const gap=14;
    let px=right+gap,py=Math.max(12,Math.min(top,Math.max(12,vh-ph-12))),side='right';
    if(px+pw>vw-12){px=left-pw-gap;side='left';}
    if(px<12){
      px=Math.max(12,Math.min(left,vw-pw-12));py=bottom+gap;side='below';
      if(py+ph>vh-12){py=Math.max(12,top-ph-gap);side='above';}
    }
    py=Math.max(12,Math.min(py,Math.max(12,vh-ph-12)));
    popover.dataset.side=side;
    popover.style.left=`${px}px`;popover.style.top=`${py}px`;
  };
  const render=()=>{
    const step=usable[index];
    root.querySelector('.tutorial-step-number').textContent=`STEP ${String(index+1).padStart(2,'0')}`;
    const count=root.querySelector('.tutorial-step-count');if(count)count.textContent=`${index+1} of ${usable.length}`;
    root.querySelector('.tutorial-popover h3').textContent=step.title||title;
    root.querySelector('.tutorial-popover p').textContent=step.body||'';
    root.querySelector('.tutorial-popover-progress').innerHTML=usable.map((_,i)=>`<span class="tutorial-progress-dot ${i===index?'active':''} ${i<index?'done':''}"></span>`).join('');
    back.disabled=index===0;next.textContent=index===usable.length-1?'Done':'Next →';
    observeStep();
    place();
    requestAnimationFrame(place);
  };
  back.onclick=()=>{if(index>0){index--;render();}};
  next.onclick=()=>{if(index<usable.length-1){index++;render();}else finish();};
  skip.onclick=finish;root.querySelector('.tutorial-popover-close').onclick=finish;
  scrimPath.addEventListener('pointerdown',finish);
  root.addEventListener('pointerdown',event=>{if(event.target===root)finish();});
  let frame=0;
  const onResize=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(place);};
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(onResize):null;
  const observeStep=()=>{observer?.disconnect();const target=getTarget(usable[index]);if(target)observer?.observe(target);};
  const onKey=e=>{
    if(e.key==='Escape'){finish();return;}
    const tag=String(e.target?.tagName||'').toUpperCase();
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return;
    if(e.key==='ArrowRight' && index<usable.length-1){index++;render();}
    else if(e.key==='ArrowLeft' && index>0){index--;render();}
  };
  window.addEventListener('resize',onResize);window.addEventListener('scroll',onResize,true);document.addEventListener('keydown',onKey);
  activeSpotlightCleanup=()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',onResize);window.removeEventListener('scroll',onResize,true);document.removeEventListener('keydown',onKey);root.remove();document.documentElement.classList.remove('tutorial-tour-active');};
  render();
}

function fallbackModal(tutorial,{firstVisit=false,section='welcome'}={}){
  let index=0;
  openModal(`<div class="tutorial-shell"><div class="tutorial-topline"><span class="tutorial-eyebrow">${escapeHtml(tutorial.eyebrow)}</span><button class="tutorial-close" type="button" aria-label="Close tutorial" data-close-modal>×</button></div><h2 id="modalTitle">${escapeHtml(tutorial.title)}</h2><div class="tutorial-progress" id="tutorialProgress"></div><div class="tutorial-step" id="tutorialStep"></div><div class="tutorial-actions"><button class="text-button" id="tutorialSkip" type="button">${firstVisit?'Skip for now':'Close'}</button><div class="tutorial-nav-actions"><button class="secondary-button" id="tutorialBack" type="button">Back</button><button class="primary-button compact" id="tutorialNext" type="button">Next →</button></div></div></div>`,{onOpen:modal=>{
    const stepEl=modal.querySelector('#tutorialStep'),progressEl=modal.querySelector('#tutorialProgress'),back=modal.querySelector('#tutorialBack'),next=modal.querySelector('#tutorialNext'),skip=modal.querySelector('#tutorialSkip');
    const finish=()=>{if(firstVisit)markSeen(section);closeModal();};
    const render=()=>{const step=tutorial.steps[index];stepEl.innerHTML=`<span class="tutorial-step-number">${String(index+1).padStart(2,'0')}</span><h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.body)}</p>`;progressEl.innerHTML=tutorial.steps.map((_,i)=>`<span class="tutorial-progress-dot ${i===index?'active':''} ${i<index?'done':''}"></span>`).join('');back.disabled=index===0;next.textContent=index===tutorial.steps.length-1?'Done':'Next →';};
    back.onclick=()=>{if(index>0){index--;render();}};next.onclick=()=>{if(index<tutorial.steps.length-1){index++;render();}else finish();};skip.onclick=finish;render();
  }});
}

export function openTutorial(name='welcome',{firstVisit=false}={}){
  cancelPendingAutoTimer();
  const key=tutorials[name]?name:'welcome';
  const tutorial=tutorials[key];
  const anchored=tutorial.steps.some(step=>{
    const primary=step.selector?document.querySelector(step.selector):null;
    const fallback=step.fallbackSelector?document.querySelector(step.fallbackSelector):null;
    return isVisibleTarget(primary)||isVisibleTarget(fallback);
  });
  if(!anchored){fallbackModal(tutorial,{firstVisit,section:key});return;}
  openSpotlightTour({eyebrow:tutorial.eyebrow,title:tutorial.title,steps:tutorial.steps,skipLabel:firstVisit?'Skip for now':'Close',onFinish:()=>{if(firstVisit)markSeen(key);}});
}

export function openFrameworkTutorial(frameworkId,{firstEncounter=false}={}){
  cancelPendingAutoTimer();
  const data=frameworkTutorialSteps(frameworkId),framework=getFramework(frameworkId);
  if(!framework)return;
  const roleSummary=data.roles.map(r=>`• ${r.label}: ${r.description}`).join('\n');
  const steps=[
    {selector:'#frameworkSelect',title:`${data.title} · ${data.source||''}`,body:`${data.note}\n\n${data.description}`},
    {selector:'#frameworkLockButton',title:'Keep this lens fixed when needed',body:'Use the lock beside the framework selector to prevent accidental framework changes in this project. Unlock it whenever you want to compare another lens.'},
    {selector:'#ontologyLegend',title:'Read this framework’s roles',body:roleSummary||'The legend changes with the active framework.'},
    {selector:'#thoughtDock',title:'Classify without pretending certainty',body:`The command line now reads text through ${framework.shortLabel}. Match strengths can overlap; they are independent cues, not probabilities. Hover each suggested role for its definition and reasons, drawing on the tool’s reference examples where relevant. Match strengths are not probabilities, and you can always change the role.`},
    {selector:'#inspectorPanel',title:'Probe the selected node',body:'The inspector reads the node you selected. Use “What led here?” to expose prior reasoning or “What follows?” to develop consequences, values, moves or revisions through this framework.'},
    {selector:'.map-mode-toggle',fallbackSelector:'#aggregateMapModeButton',title:'Use the framework across map views',body:'Switching frameworks never alters your Original node positions. Across Focus map, Field map, and Aggregate map (Site Only, Selected Building, Combined), switch between Original and Arrange — Arrange interprets the visible map through the active framework and can be reset with ↺ Reflow without changing Original.'}
  ];
  openSpotlightTour({eyebrow:`FRAMEWORK GUIDE · ${data.source||''}`,title:data.title,steps,skipLabel:firstEncounter?'Skip guide':'Close',onFinish:()=>markFrameworkSeen(frameworkId)});
}

export function maybeOpenFrameworkTutorial(frameworkId){
  pruneLegacyTutorialMarkers();
  if(!frameworkId || frameworkId==='tracework' || hasSeenFramework(frameworkId))return;
  cancelPendingAutoTimer();
  pendingAutoTimer=window.setTimeout(()=>{
    pendingAutoTimer=null;
    if(hasSeenFramework(frameworkId)||activeSpotlightCleanup)return;
    const mb=document.getElementById('modalBackdrop');
    if(mb && !mb.classList.contains('hidden'))return;
    openFrameworkTutorial(frameworkId,{firstEncounter:true});
  },180);
}

export function bindTutorialTriggers(root=document){
  pruneLegacyTutorialMarkers();
  if(root.documentElement?.dataset.traceworkTutorialBound==='1')return;
  if(root.documentElement)root.documentElement.dataset.traceworkTutorialBound='1';
  root.addEventListener('click',e=>{
    const frameworkButton=e.target.closest?.('[data-framework-tutorial]');
    if(frameworkButton){e.preventDefault();openFrameworkTutorial(frameworkButton.dataset.frameworkTutorial||'tracework');return;}
    const button=e.target.closest?.('[data-tutorial]');if(!button)return;
    e.preventDefault();openTutorial(button.dataset.tutorial||'welcome');
  });
}

export function maybeOpenFirstVisitTutorial(section='welcome',{guard=null,delay=320}={}){
  pruneLegacyTutorialMarkers();
  if(hasSeenTutorial(section))return;
  cancelPendingAutoTimer();
  pendingAutoTimer=window.setTimeout(()=>{
    pendingAutoTimer=null;
    if(hasSeenTutorial(section)||activeSpotlightCleanup)return;
    const mb=document.getElementById('modalBackdrop');
    if(mb && !mb.classList.contains('hidden'))return;
    if(guard && !guard())return;
    openTutorial(section,{firstVisit:true});
  },delay);
}

function escapeHtml(t=''){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));}


// Reset only TRACEWORK tutorial completion markers on THIS browser, after
// an explicit confirmed local reset. Never touch other devices or project data.
export function resetTutorialProgress(){
  try{
    const keys=[];
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i)||'';
      if(key.startsWith('tracework:tutorial-seen:') || key.startsWith('tracework:framework-tutorial:')) keys.push(key);
    }
    keys.forEach(key=>localStorage.removeItem(key));
    return true;
  }catch(error){console.warn('Could not reset tutorial progress on this browser.',error);return false;}
}
