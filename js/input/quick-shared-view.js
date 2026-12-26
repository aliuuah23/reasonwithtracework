// E4.7: one Quick Brief source for both site/building views. Presentation-only
// remapping: NEVER migrate or overwrite historical D3.1 project records.
const OLDER_MOCK_ID = 'tracework-test-site-building-e1-2';
const OLDER_MOCK_OPENING = 'A pedestrian route crosses the fictional learning site.';

export function sharedQuickSource(state){
  if(state?.briefMode !== 'quick') return String(state?.brief || '');
  // The original fictional test acquired a separate Site brief in E4.4. Use
  // its existing Site wording for BOTH workspaces (without rewriting either
  // recorded document). Real projects always use their original project brief.
  if(state?.projectId === OLDER_MOCK_ID && !state.sharedQuickBrief &&
     String(state.siteBrief || '').startsWith(OLDER_MOCK_OPENING)){
    return String(state.siteBrief);
  }
  return String(state?.brief || '');
}

function anchoredHotspot(source, hotspot){
  if(!hotspot || hotspot.archived || hotspot.siteField || !String(hotspot.text||'').trim())return null;
  const text=String(hotspot.text).trim();
  const lower=source.toLocaleLowerCase(), needle=text.toLocaleLowerCase();
  let offset=0, positions=[];
  while((offset=lower.indexOf(needle,offset)) !== -1){
    positions.push(offset);offset+=Math.max(1,needle.length);
  }
  if(!positions.length)return null;
  const expected=Number(hotspot.start)||0;
  const start=positions.reduce((a,b)=>Math.abs(b-expected)<Math.abs(a-expected)?b:a);
  return {...hotspot,start,end:start+text.length};
}

export function quickWorkspaceView(state,workspace){
  const brief=sharedQuickSource(state);
  const all=(state.hotspots||[]).map(h=>anchoredHotspot(brief,h)).filter(Boolean);
  const scoped=workspace ? all.filter(h=>workspace==='site'?h.projectWorkspace==='site':h.projectWorkspace!=='site') : [];
  // Original D3.1 Building-only projects keep their original highlight style.
  // When a project has both site and building selections, display both colours.
  const dualColour=Boolean(state.sharedQuickBrief) || all.some(h=>h.projectWorkspace==='site');
  return {...state,brief,briefMode:'quick',briefChunks:[],activeBriefChunkId:null,
    ...(dualColour?{sharedBriefHotspots:all,sharedBriefWorkspace:workspace}:{}),
    hotspots:scoped,
    selectedHotspotId:scoped.some(h=>h.id===state.selectedHotspotId)?state.selectedHotspotId:null};
}
