import { branchSummaries } from '../compare/pathway-compare.js';
export function renderTraceDashboard(state){
  const root=document.getElementById('traceDashboard');
  const nodes=Array.isArray(state.nodes)?state.nodes:[];
  const hotspots=Array.isArray(state.hotspots)?state.hotspots:[];
  const siteHotspotIds=new Set(hotspots.filter(h=>h?.projectWorkspace==='site').map(h=>h.id));
  const isSiteNode=n=>Boolean(
    n?.meta?.projectWorkspace==='site'
    ||(n?.meta?.hotspotId && siteHotspotIds.has(n.meta.hotspotId))
    ||String(n?.branchId||'').startsWith('trace-site-hotspot-')
  );
  const siteNodes=nodes.filter(isSiteNode);
  const buildingNodes=nodes.filter(n=>!isSiteNode(n));
  const buildings=Array.isArray(state.buildings)?state.buildings:[];
  const edges=Array.isArray(state.edges)?state.edges:[];
  const nodeById=new Map(nodes.map(n=>[n.id,n]));
  const crossMapEdges=edges.filter(e=>{
    const src=nodeById.get(e.source);
    const tgt=nodeById.get(e.target);
    return Boolean(src && tgt && isSiteNode(src)!==isSiteNode(tgt));
  });
  const shortText=(t='',max=72)=>{
    const clean=String(t||'').replace(/\s+/g,' ').trim();
    return clean.length>max?`${clean.slice(0,max-1)}…`:clean;
  };
  const scopeLabel=node=>{
    if(isSiteNode(node))return 'Site Analysis';
    const bid=node?.meta?.buildingId||'';
    const match=bid?buildings.find(b=>b.id===bid):null;
    return match?match.name:'Unassigned (Building Design)';
  };
  const siteInfo=state.siteInformation||{};
  const filledSiteFields=['observations','planningConstraints','sourceReferences'].filter(k=>String(siteInfo[k]||'').trim()).length;
  const hasLegacySiteNotes=Boolean(String(siteInfo.interpretations||'').trim());
  const siteName=String(state.siteName||'').trim();
  const siteLocation=String(state.siteLocation||'').trim();
  const drawingSequence=Array.isArray(state.drawingSequence)?state.drawingSequence:[];
  const hasSiteData=Boolean(siteName||siteLocation||filledSiteFields||hasLegacySiteNotes||siteNodes.length);
  const hasWorkspaceSummary=hasSiteData||buildings.length>0||crossMapEdges.length>0||drawingSequence.length>0;
  const stageLabels={
    general:'General stage',
    input:'Input',
    interpretation:'Interpretation',
    grounding:'Grounding',
    consequence:'Spatial consequence',
    evaluation:'Evaluation',
    goal:'Goal',
    note:'Note'
  };
  const drawingScopeInfo=item=>{
    const scope=String(item?.scope||'project');
    if(scope==='site')return {label:'Site Analysis',cls:'is-site'};
    if(scope.startsWith('building:')){
      const bid=scope.slice('building:'.length);
      const b=buildings.find(x=>x.id===bid);
      return {label:b?b.name:'Building Design',cls:'is-building'};
    }
    return {label:'Combined / Project',cls:''};
  };
  const changedCount=drawingSequence.filter(item=>String(item?.changeSummary||'').trim()||String(item?.changeReasoning||'').trim()).length;
  const overlayCount=drawingSequence.filter(item=>Boolean(item?.overlayData||item?.overlayBaseId)).length;
  const drawingCard=`<section class="trace-card" data-trace-section="drawings" style="grid-column:1/-1">
    <div class="trace-drawing-head">
      <div><h3>Drawing / Event Sequence</h3></div>
      <div class="trace-drawing-head-meta">
        <span class="trace-drawing-count">${drawingSequence.length} stage${drawingSequence.length===1?'':'s'}${drawingSequence.length?` · ${changedCount} change${changedCount===1?'':'s'} logged`:''}${overlayCount?` · ${overlayCount} overlay${overlayCount===1?'':'s'}`:''}</span>
        ${drawingSequence.length>=2?`<button type="button" class="secondary-button compact" id="traceOpenOverlayCompareButton">Overlay compare</button>`:''}
        <button type="button" class="secondary-button compact" id="traceAddDrawingStageButton">＋ Add drawing stage</button>
      </div>
    </div>
    ${drawingSequence.length?`<div class="trace-drawing-grid">${drawingSequence.map((item,idx)=>{
      const sc=drawingScopeInfo(item);
      const stageLabel=stageLabels[item.reasoningStage]||item.reasoningStage||'General stage';
      const linkedNode=item.linkedNodeId?nodeById.get(item.linkedNodeId):null;
      const srcRef=String(item.sourceReference||'').trim();
      const note=String(item.note||'').trim();
      const changeSummary=String(item.changeSummary||'').trim();
      const changeReasoning=String(item.changeReasoning||'').trim();
      const hasChange=Boolean(changeSummary||changeReasoning);
      const hasOverlay=Boolean(item?.overlayData||item?.overlayBaseId);
      const canOverlay=Boolean(item?.overlayData||drawingSequence.length>=2);
      const prevStage=idx>0?drawingSequence[idx-1]:null;
      const prevTitle=prevStage?shortText(prevStage.title||`Untitled drawing ${idx}`,46):'';
      const changeBlock=hasChange
        ?`<div class="trace-drawing-change-box">
            ${prevStage?`<div class="trace-drawing-change-from">From Stage ${idx}: ${esc(prevTitle)}</div>`:`<div class="trace-drawing-change-from">Initial stage record</div>`}
            ${changeSummary?`<div class="trace-drawing-change-row"><span class="trace-drawing-change-label">What changed:</span> ${esc(shortText(changeSummary,180))}</div>`:''}
            ${changeReasoning?`<div class="trace-drawing-change-row"><span class="trace-drawing-change-label">Reasoning:</span> ${esc(shortText(changeReasoning,180))}</div>`:''}
          </div>`
        :`<button type="button" class="trace-drawing-record-btn" data-record-change="${esc(item.id)}">＋ ${prevStage?`Record change from Stage ${idx}`:'Record initial change / reasoning'}</button>`;
      return `<article class="trace-drawing-card" data-drawing-id="${esc(item.id)}">
        <div class="trace-drawing-thumb-wrap">
          <img class="trace-drawing-thumb" src="${esc(item.imageData||'')}" alt="${esc(item.title||`Stage ${idx+1} drawing`)}">
          <span class="trace-drawing-stage-pill">Stage ${idx+1}</span>
          ${hasOverlay?`<span class="trace-drawing-overlay-pill">${item.overlayData?'Overlay':'Overlay linked'}</span>`:''}
        </div>
        <div class="trace-drawing-body">
          <strong>${esc(item.title||`Untitled drawing ${idx+1}`)}</strong>
          <div class="trace-drawing-badges">
            <span class="trace-workspace-badge ${sc.cls}">${esc(sc.label)}</span>
            <span class="trace-workspace-badge is-drawing">${esc(stageLabel)}</span>
          </div>
          ${changeBlock}
          ${linkedNode?`<div class="trace-drawing-meta">Linked node: ${esc(shortText(linkedNode.label,68))}</div>`:''}
          ${note?`<p class="trace-drawing-note">${esc(shortText(note,140))}</p>`:''}
          ${srcRef?`<div class="trace-drawing-meta">Source: ${esc(shortText(srcRef,80))}</div>`:''}
        </div>
        <div class="trace-drawing-actions">
          <div class="trace-drawing-order">
            <button type="button" class="trace-drawing-btn" data-move-drawing="${esc(item.id)}" data-move-dir="-1" title="Move earlier in sequence" aria-label="Move stage ${idx+1} earlier" ${idx===0?'disabled':''}>←</button>
            <button type="button" class="trace-drawing-btn" data-move-drawing="${esc(item.id)}" data-move-dir="1" title="Move later in sequence" aria-label="Move stage ${idx+1} later" ${idx===drawingSequence.length-1?'disabled':''}>→</button>
          </div>
          <div class="trace-drawing-edit-group">
            ${canOverlay?`<button type="button" class="trace-drawing-btn is-overlay" data-overlay-drawing="${esc(item.id)}" title="Open transparent overlay viewer">Overlay</button>`:''}
            <button type="button" class="trace-drawing-btn" data-edit-drawing="${esc(item.id)}">Edit</button>
            <button type="button" class="trace-drawing-btn is-danger" data-delete-drawing="${esc(item.id)}">Delete</button>
          </div>
        </div>
      </article>`;
    }).join('')}</div>`:`<div class="trace-drawing-empty">No drawing stages yet. Add successive architectural drawings (PNG, JPEG or WebP) and associate each with a workspace scope, reasoning stage, recorded changes, and transparent overlays.</div>`}
  </section>`;
  if(!nodes.length && !hasWorkspaceSummary){
    root.innerHTML=`${drawingCard}<div class="empty-state-card" style="grid-column:1/-1">Start a trace in the workspace and its reasoning history will appear here.</div>`;
    return;
  }
  const assignedBuildingIds=new Set(buildings.map(b=>b.id));
  const unassignedNodes=buildingNodes.filter(n=>!n.meta?.buildingId||!assignedBuildingIds.has(n.meta.buildingId));
  const workspaceItems=[];
  if(hasSiteData){
    const parts=[`${siteNodes.length} node${siteNodes.length===1?'':'s'}`];
    if(filledSiteFields)parts.push(`${filledSiteFields}/3 site fields`);
    const exportBtn=siteNodes.length?`<button type="button" class="secondary-button compact trace-workspace-export-btn" data-export-site-map="true">Export site map</button>`:'';
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge is-site">Site Analysis</span><strong>${esc(siteName||'Site Analysis')}</strong>${siteLocation?`<span class="trace-workspace-meta">${esc(siteLocation)}</span>`:''}<span class="trace-workspace-meta">${esc(parts.join(' · '))}</span>${exportBtn}</div>`);
  }
  for(const b of buildings){
    const count=buildingNodes.filter(n=>n.meta?.buildingId===b.id).length;
    const exportBtn=count?`<button type="button" class="secondary-button compact trace-workspace-export-btn is-building" data-export-building-map="${esc(b.id)}">Export building map</button>`:'';
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge is-building">Building</span><strong>${esc(b.name||'Untitled building')}</strong><span class="trace-workspace-meta">${count} node${count===1?'':'s'}</span>${exportBtn}</div>`);
  }
  if(unassignedNodes.length){
    const exportBtn=`<button type="button" class="secondary-button compact trace-workspace-export-btn is-building" data-export-building-map="__unassigned__">Export building map</button>`;
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge">Unassigned</span><strong>Unassigned (Building Design)</strong><span class="trace-workspace-meta">${unassignedNodes.length} node${unassignedNodes.length===1?'':'s'}</span>${exportBtn}</div>`);
  }
  const buildingGroupsWithNodes=buildings.filter(b=>buildingNodes.some(n=>n.meta?.buildingId===b.id)).length+(unassignedNodes.length?1:0);
  if(buildingGroupsWithNodes>=2){
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge is-building">All buildings</span><strong>All buildings</strong><span class="trace-workspace-meta">${buildingNodes.length} node${buildingNodes.length===1?'':'s'} · ${buildingGroupsWithNodes} buildings</span><button type="button" class="secondary-button compact trace-workspace-export-btn is-building" data-export-all-buildings-map="true">Export all buildings map</button></div>`);
  }
  if(nodes.length){
    const fullMeta=`${nodes.length} node${nodes.length===1?'':'s'}${crossMapEdges.length?` · ⇄ ${crossMapEdges.length} cross-map`:''}`;
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge is-combined">Full map</span><strong>Full / Combined map</strong><span class="trace-workspace-meta">${esc(fullMeta)}</span><button type="button" class="secondary-button compact trace-workspace-export-btn is-combined" data-export-combined-map="true">Export full map</button></div>`);
  }
  if(crossMapEdges.length){
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge is-cross">Cross-map</span><strong>Cross-map relationships</strong><span class="trace-workspace-meta">⇄ ${crossMapEdges.length} saved link${crossMapEdges.length===1?'':'s'}</span></div>`);
  }
  if(drawingSequence.length){
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge is-drawing">Drawings</span><strong>Drawing / Event Sequence</strong><span class="trace-workspace-meta">${drawingSequence.length} stage${drawingSequence.length===1?'':'s'}</span></div>`);
  }
  const workspacesCard=hasWorkspaceSummary?`<section class="trace-card" data-trace-section="workspaces" style="grid-column:1/-1"><h3>Saved workspaces</h3><div class="trace-workspace-grid">${workspaceItems.join('')}</div></section>`:'';
  const crossMapCard=crossMapEdges.length?`<section class="trace-card" data-trace-section="cross-map" style="grid-column:1/-1"><h3>Saved cross-map relationships</h3><div class="trace-cross-map-list">${crossMapEdges.map(e=>{
    const src=nodeById.get(e.source);
    const tgt=nodeById.get(e.target);
    const srcIsSite=isSiteNode(src);
    const tgtIsSite=isSiteNode(tgt);
    const statusChip=(e.status==='provisional'||e.status==='rejected')?`<span class="trace-workspace-badge">${esc(e.status)}</span>`:'';
    const note=String(e.meta?.relationNote||'').trim();
    const preserved=String(e.meta?.preservedSource?.sourceText||'').trim();
    return `<div class="trace-cross-map-row"><div class="trace-cross-map-scopes"><span class="trace-workspace-badge ${srcIsSite?'is-site':'is-building'}">${esc(scopeLabel(src))}</span><span>→</span><span class="trace-workspace-badge ${tgtIsSite?'is-site':'is-building'}">${esc(scopeLabel(tgt))}</span>${statusChip}</div><div class="trace-cross-map-pair"><strong>${esc(shortText(src.label))}</strong> → <strong>${esc(shortText(tgt.label))}</strong></div>${note?`<div class="trace-cross-map-meta">Note: ${esc(note)}</div>`:''}${preserved?`<div class="trace-cross-map-meta">Preserved source: “${esc(shortText(preserved,90))}”</div>`:''}</div>`;
  }).join('')}</div></section>`:'';
  const branches=branchSummaries(state),active=nodes.filter(n=>n.status!=='rejected').length,rejected=nodes.filter(n=>n.status==='rejected').length,complete=branches.filter(b=>b.nodes.some(n=>n.type==='goal')).length;
  const pathsCard=nodes.length?`<section class="trace-card" style="grid-column:1/-1"><h3>Paths</h3>${branches.map((b,i)=>`<div style="display:grid;grid-template-columns:90px 1fr;gap:12px;padding:11px 0;border-top:1px solid var(--border)"><strong style="font-size:12px">Path ${i+1}</strong><div style="display:flex;flex-wrap:wrap;gap:6px">${b.nodes.map(n=>`<span class="status-chip ${n.status==='rejected'?'':'active'}">${esc(n.type)} · ${esc(n.label.slice(0,55))}${n.label.length>55?'…':''}</span>`).join('')}</div></div>`).join('')}</section>`:'';
  root.innerHTML=`<section class="trace-card"><h3>Project summary</h3><div class="trace-stats"><div class="trace-stat"><strong>${branches.length}</strong><span>Reasoning paths</span></div><div class="trace-stat"><strong>${active}</strong><span>Active nodes</span></div><div class="trace-stat"><strong>${rejected}</strong><span>Rejected nodes</span></div><div class="trace-stat"><strong>${complete}</strong><span>Completed paths</span></div></div></section>
  <section class="trace-card"><h3>Recent reasoning</h3><div class="timeline">${(state.history||[]).slice(0,10).map(e=>`<div class="timeline-item"><time>${time(e.time)}</time><i></i><div><strong>${esc(e.action)}</strong>${e.detail?`<br><span style="color:var(--muted)">${esc(e.detail)}</span>`:''}</div></div>`).join('')||'<p style="color:var(--muted);font-size:12px">No history yet.</p>'}</div></section>
  ${workspacesCard}
  ${drawingCard}
  ${crossMapCard}
  ${pathsCard}`;
}
function time(v){return new Date(v).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});}
function esc(t=''){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));}
