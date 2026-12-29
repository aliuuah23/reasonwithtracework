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
  const hasSiteData=Boolean(siteName||siteLocation||filledSiteFields||hasLegacySiteNotes||siteNodes.length);
  const hasWorkspaceSummary=hasSiteData||buildings.length>0||crossMapEdges.length>0;
  if(!nodes.length && !hasWorkspaceSummary){root.innerHTML='<div class="empty-state-card">Start a trace in the workspace and its reasoning history will appear here.</div>';return;}
  const assignedBuildingIds=new Set(buildings.map(b=>b.id));
  const unassignedNodes=buildingNodes.filter(n=>!n.meta?.buildingId||!assignedBuildingIds.has(n.meta.buildingId));
  const workspaceItems=[];
  if(hasSiteData){
    const parts=[`${siteNodes.length} node${siteNodes.length===1?'':'s'}`];
    if(filledSiteFields)parts.push(`${filledSiteFields}/3 site fields`);
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge is-site">Site Analysis</span><strong>${esc(siteName||'Site Analysis')}</strong>${siteLocation?`<span class="trace-workspace-meta">${esc(siteLocation)}</span>`:''}<span class="trace-workspace-meta">${esc(parts.join(' · '))}</span></div>`);
  }
  for(const b of buildings){
    const count=buildingNodes.filter(n=>n.meta?.buildingId===b.id).length;
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge is-building">Building</span><strong>${esc(b.name||'Untitled building')}</strong><span class="trace-workspace-meta">${count} node${count===1?'':'s'}</span></div>`);
  }
  if(unassignedNodes.length){
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge">Unassigned</span><strong>Unassigned (Building Design)</strong><span class="trace-workspace-meta">${unassignedNodes.length} node${unassignedNodes.length===1?'':'s'}</span></div>`);
  }
  if(crossMapEdges.length){
    workspaceItems.push(`<div class="trace-workspace-item"><span class="trace-workspace-badge is-cross">Cross-map</span><strong>Cross-map relationships</strong><span class="trace-workspace-meta">⇄ ${crossMapEdges.length} saved link${crossMapEdges.length===1?'':'s'}</span></div>`);
  }
  const workspacesCard=hasWorkspaceSummary?`<section class="trace-card" style="grid-column:1/-1"><h3>Saved workspaces</h3><div class="trace-workspace-grid">${workspaceItems.join('')}</div></section>`:'';
  const crossMapCard=crossMapEdges.length?`<section class="trace-card" style="grid-column:1/-1"><h3>Saved cross-map relationships</h3><div class="trace-cross-map-list">${crossMapEdges.map(e=>{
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
  ${crossMapCard}
  ${pathsCard}`;
}
function time(v){return new Date(v).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});}
function esc(t=''){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));}
