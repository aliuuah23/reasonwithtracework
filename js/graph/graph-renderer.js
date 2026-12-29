import { autoLayout, surfaceSize } from './graph-layout.js';
import { typeLabels } from '../core/ontology.js';
import { nodeGuidance } from '../core/node-guidance.js';
import { connectionSignal } from './connection-rules.js';
import { provenanceLabel, inferLegacyProvenance, frameworkRoleForNode, getFramework } from '../core/frameworks.js';

const CANVAS_ORIGIN_X=360;
const CANVAS_ORIGIN_Y=680;
let lastNodeActivation={id:null,time:0};

export function renderGraph({nodes,edges,activeNodeId},els,{
  onNodeClick,onNodeDoubleClick,onNodePreviewToggle,onNodeQuickLink,onNodeCaseStudy,onNodeCrossMapClick,onNodeDragStart,onNodeMove,onNodeResize,onNodeBuildingChange,onNodeContext,onNodeStatusClick,onNodeTypeClick,onEdgeClick,onEdgeQuickDisconnect,onConnect,canConnect,getScale=()=>1,
  selectedEdgeId=null,selectedNodeIds=[],issueNodeIds=[],showNodeTypes=true,showWireSignals=true,pilotEvidence=null,frameworkId='tracework',buildings=[],
  showScopeZones=false,scopeZoneMeta={}
}){
  const world=autoLayout(nodes);
  const laid=world.map(n=>({...n,x:(Number(n.x)||0)+CANVAS_ORIGIN_X,y:(Number(n.y)||0)+CANVAS_ORIGIN_Y}));
  const positions=new Map(laid.map(n=>[n.id,{...n}]));
  const nodesById=new Map(laid.map(n=>[n.id,n]));
  const selectedSet=new Set(selectedNodeIds||[]);
  const size=surfaceSize(laid);
  const minX=Math.min(...laid.map(n=>n.x),CANVAS_ORIGIN_X);
  const minY=Math.min(...laid.map(n=>n.y),CANVAS_ORIGIN_Y);
  const maxX=Math.max(...laid.map(n=>n.x+(Number(n.meta?.cardWidth)|| (n.meta?.artifactKind?340:230))),CANVAS_ORIGIN_X+600);
  const maxY=Math.max(...laid.map(n=>n.y+(Number(n.meta?.cardHeight)|| (n.meta?.artifactKind?330:112))),CANVAS_ORIGIN_Y+420);

  els.surface.style.width=`${size.width}px`;
  els.surface.style.height=`${size.height}px`;
  els.surface.dataset.worldWidth=String(size.width);
  els.surface.dataset.worldHeight=String(size.height);
  els.surface.dataset.originX=String(CANVAS_ORIGIN_X);
  els.surface.dataset.originY=String(CANVAS_ORIGIN_Y);
  els.surface.dataset.contentMinX=String(minX);
  els.surface.dataset.contentMinY=String(minY);
  els.surface.dataset.contentMaxX=String(maxX);
  els.surface.dataset.contentMaxY=String(maxY);
  els.surface.classList.toggle('hide-node-types',!showNodeTypes);
  els.surface.classList.toggle('hide-wire-signals',!showWireSignals);
  els.surface.dataset.framework=frameworkId;
  els.svg.setAttribute('viewBox',`0 0 ${size.width} ${size.height}`);
  const issueSet=new Set(issueNodeIds||[]);
  const isCrossEdge=(e)=>{
    const src=nodesById.get(e.source),tgt=nodesById.get(e.target);
    return Boolean(e.meta?.crossMap||(src?._renderScope&&tgt?._renderScope&&Boolean(src._renderScope.isSite)!==Boolean(tgt._renderScope.isSite)));
  };
  const orderedEdges=[...edges].sort((a,b)=>{
    const rank=e=>e.id===selectedEdgeId?2:(isCrossEdge(e)?1:0);
    return rank(a)-rank(b);
  });
  els.nodes.innerHTML=laid.map(n=>nodeMarkup(n,selectedSet.has(n.id)||n.id===activeNodeId,issueSet.has(n.id),frameworkId,showNodeTypes,buildings)).join('');
  els.svg.innerHTML=orderedEdges.map(e=>edgeMarkup(e,activeNodeId,edges,selectedEdgeId,nodesById,showWireSignals,pilotEvidence)).join('');
  // If a generated study is selected, reveal ALL actual recorded source thoughts
  // and the wires between them. These are highlights, not new graph edges or
  // rewritten participant provenance. Do not alter ordinary D1.9 selection.
  const selectedStudy=nodesById.get(activeNodeId);
  const linkedIds=selectedStudy?.meta?.artifactKind && Array.isArray(selectedStudy.meta.sourceNodeIds)
    ? new Set(selectedStudy.meta.sourceNodeIds.filter(id=>nodesById.has(id))) : null;
  if(linkedIds?.size){
    const sourceWireIds=new Set(edges.filter(e=>linkedIds.has(e.source)&&linkedIds.has(e.target)).map(e=>e.id));
    els.surface.classList.add('show-artifact-sources');
    els.nodes.querySelectorAll('.graph-node').forEach(el=>{
      if(linkedIds.has(el.dataset.id))el.classList.add('artifact-source-thought');
    });
    els.svg.querySelectorAll('path.trace-edge').forEach(el=>{
      el.classList.add(sourceWireIds.has(el.dataset.edgeId)?'artifact-source-wire':'artifact-unrelated-wire');
    });
  }else els.surface.classList.remove('show-artifact-sources');
  // Fit should measure the *rendered* cards. Long labels and expanded previews
  // can exceed their nominal 112px height, especially in dense Aggregate maps.
  const rendered=[...els.nodes.querySelectorAll('.graph-node')];
  if(rendered.length){
    const left=Math.min(...rendered.map(n=>n.offsetLeft));
    const top=Math.min(...rendered.map(n=>n.offsetTop));
    const right=Math.max(...rendered.map(n=>n.offsetLeft+n.offsetWidth));
    const bottom=Math.max(...rendered.map(n=>n.offsetTop+n.offsetHeight));
    els.surface.dataset.contentMinX=String(Math.max(0,left-14));
    els.surface.dataset.contentMinY=String(Math.max(0,top-14));
    els.surface.dataset.contentMaxX=String(right+14);
    els.surface.dataset.contentMaxY=String(bottom+14);
  }

  // F3: On-canvas scope zone backdrops (Site Analysis / Building / Unassigned) shown in Aggregate map.
  let scopeZonesLayer=els.surface.querySelector('.graph-scope-zones');
  if(!scopeZonesLayer){
    scopeZonesLayer=document.createElement('div');
    scopeZonesLayer.className='graph-scope-zones';
    scopeZonesLayer.setAttribute('aria-hidden','true');
    els.surface.insertBefore(scopeZonesLayer,els.surface.firstChild);
  }
  const nodeBandKey=n=>n?._renderScope?.isSite?'site':(n?._renderScope?.buildingId?`building:${n._renderScope.buildingId}`:'unassigned');
  const updateScopeZones=()=>{
    if(!showScopeZones){
      scopeZonesLayer.innerHTML='';
      return;
    }
    const groups=new Map();
    els.nodes.querySelectorAll('.graph-node').forEach(el=>{
      const n=nodesById.get(el.dataset.id);
      if(!n)return;
      const key=nodeBandKey(n);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(el);
    });
    const parts=[];
    let zoneMinX=Infinity,zoneMinY=Infinity,zoneMaxX=-Infinity,zoneMaxY=-Infinity;
    groups.forEach((cards,key)=>{
      if(!cards.length)return;
      const left=Math.min(...cards.map(c=>c.offsetLeft))-28;
      const top=Math.min(...cards.map(c=>c.offsetTop))-46;
      const right=Math.max(...cards.map(c=>c.offsetLeft+c.offsetWidth))+28;
      const bottom=Math.max(...cards.map(c=>c.offsetTop+c.offsetHeight))+24;
      zoneMinX=Math.min(zoneMinX,left);
      zoneMinY=Math.min(zoneMinY,top);
      zoneMaxX=Math.max(zoneMaxX,right);
      zoneMaxY=Math.max(zoneMaxY,bottom);
      const info=scopeZoneMeta?.[key]||{};
      const kind=info.kind||(key==='site'?'site':key==='unassigned'?'unassigned':'building');
      const title=info.title||(key==='site'?'Site Analysis':key==='unassigned'?'Unassigned':key.slice('building:'.length));
      const subtitle=info.subtitle||'';
      const crossCount=Number(info.crossLinkCount)||0;
      const countLabel=`${cards.length} ${cards.length===1?'node':'nodes'}`;
      parts.push(`<div class="graph-scope-zone is-${escapeHtml(kind)}" data-scope-zone="${escapeHtml(key)}" style="left:${Math.max(0,left)}px;top:${Math.max(0,top)}px;width:${Math.max(120,right-Math.max(0,left))}px;height:${Math.max(90,bottom-Math.max(0,top))}px">
        <div class="graph-scope-zone-header">
          <span class="graph-scope-zone-badge">${escapeHtml(title)}</span>
          ${subtitle?`<span class="graph-scope-zone-sub">${escapeHtml(subtitle)}</span>`:''}
          <span class="graph-scope-zone-meta">${escapeHtml(countLabel)}</span>
          ${crossCount>0?`<span class="graph-scope-zone-links">⇄ ${crossCount} cross-map</span>`:''}
        </div>
      </div>`);
    });
    scopeZonesLayer.innerHTML=parts.join('');
    if(Number.isFinite(zoneMinX)){
      const allCards=[...els.nodes.querySelectorAll('.graph-node')];
      const baseMinX=allCards.length?Math.min(...allCards.map(c=>c.offsetLeft)):zoneMinX;
      const baseMinY=allCards.length?Math.min(...allCards.map(c=>c.offsetTop)):zoneMinY;
      const baseMaxX=allCards.length?Math.max(...allCards.map(c=>c.offsetLeft+c.offsetWidth)):zoneMaxX;
      const baseMaxY=allCards.length?Math.max(...allCards.map(c=>c.offsetTop+c.offsetHeight)):zoneMaxY;
      els.surface.dataset.contentMinX=String(Math.max(0,Math.min(baseMinX,zoneMinX)-14));
      els.surface.dataset.contentMinY=String(Math.max(0,Math.min(baseMinY,zoneMinY)-14));
      els.surface.dataset.contentMaxX=String(Math.max(baseMaxX,zoneMaxX)+14);
      els.surface.dataset.contentMaxY=String(Math.max(baseMaxY,zoneMaxY)+14);
    }
  };
  updateScopeZones();

  // Drag-only alignment aids, similar to editor smart guides. They never become graph data.
  let alignmentLayer=els.surface.querySelector('.graph-alignment-guides');
  if(!alignmentLayer){
    alignmentLayer=document.createElement('div');
    alignmentLayer.className='graph-alignment-guides';
    alignmentLayer.setAttribute('aria-hidden','true');
    alignmentLayer.innerHTML='<div class="graph-align-guide vertical"></div><div class="graph-align-guide horizontal"></div>';
    els.surface.appendChild(alignmentLayer);
  }
  const verticalGuide=alignmentLayer.querySelector('.vertical');
  const horizontalGuide=alignmentLayer.querySelector('.horizontal');
  const clearGuides=()=>{verticalGuide.classList.remove('visible');horizontalGuide.classList.remove('visible');};
  const showGuides=({x=null,y=null,xFrom=null,xTo=null,yFrom=null,yTo=null}={})=>{
    verticalGuide.classList.toggle('visible',x!==null);
    horizontalGuide.classList.toggle('visible',y!==null);
    if(x!==null){
      verticalGuide.style.left=`${x}px`;
      verticalGuide.style.top=`${Math.max(0,yFrom??0)}px`;
      verticalGuide.style.bottom='auto';
      verticalGuide.style.height=`${Math.max(24,(yTo??size.height)-(yFrom??0))}px`;
    }
    if(y!==null){
      horizontalGuide.style.top=`${y}px`;
      horizontalGuide.style.left=`${Math.max(0,xFrom??0)}px`;
      horizontalGuide.style.right='auto';
      horizontalGuide.style.width=`${Math.max(24,(xTo??size.width)-(xFrom??0))}px`;
    }
  };
  clearGuides();


  const nodeAnchor=(id,side='out')=>{
    const el=els.nodes.querySelector(`.graph-node[data-id="${cssEscape(id)}"]`);
    if(!el){
      const n=positions.get(id); if(!n)return null;
      return {x:n.x+(side==='out'?230:0),y:n.y+46};
    }
    return {x:el.offsetLeft+(side==='out'?el.offsetWidth:0),y:el.offsetTop+el.offsetHeight/2};
  };

  const pathForEdge=edge=>{
    const a=nodeAnchor(edge.source,'out'),b=nodeAnchor(edge.target,'in');
    if(!a||!b)return '';
    return curvePath(a.x,a.y,b.x,b.y);
  };

  const redrawEdges=()=>{
    els.svg.querySelectorAll('[data-edge-id]').forEach(path=>{
      const edge=edges.find(e=>e.id===path.dataset.edgeId);
      if(!edge)return;
      const d=pathForEdge(edge);
      if(d)path.setAttribute('d',d);
    });
    els.svg.querySelectorAll('[data-edge-label-id]').forEach(group=>{
      const edge=edges.find(e=>e.id===group.dataset.edgeLabelId);
      if(!edge)return;
      const a=nodeAnchor(edge.source,'out'),b=nodeAnchor(edge.target,'in');
      if(!a||!b)return;
      const mid=curveMidpoint(a.x,a.y,b.x,b.y);
      group.setAttribute('transform',`translate(${mid.x.toFixed(1)},${mid.y.toFixed(1)})`);
      const textEl=group.querySelector('text');
      const rectEl=group.querySelector('rect');
      if(textEl&&rectEl){
        let tw=0,th=14;
        try{
          const bb=textEl.getBBox();
          if(bb&&bb.width>0){tw=bb.width;th=bb.height||14;}
        }catch{}
        if(!tw)tw=Math.max(48,(textEl.textContent||'').length*5.8);
        const pw=tw+16,ph=Math.max(19,th+6);
        rectEl.setAttribute('x',String((-pw/2).toFixed(1)));
        rectEl.setAttribute('y',String((-ph/2).toFixed(1)));
        rectEl.setAttribute('width',String(pw.toFixed(1)));
        rectEl.setAttribute('height',String(ph.toFixed(1)));
      }
    });
    updateScopeZones();
  };
  requestAnimationFrame(redrawEdges);

  // Wire selection uses a screen-consistent hit target and resolves overlapping wires by
  // geometric proximity. The visible path never moves or changes geometry when selected.
  const visibleEdges=[...els.svg.querySelectorAll('.trace-edge:not(.draft-connection)')];
  const pointInSvg=e=>{
    const pt=els.svg.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY;
    const matrix=els.svg.getScreenCTM();
    return matrix?pt.matrixTransform(matrix.inverse()):{x:e.clientX,y:e.clientY};
  };
  const distanceToPath=(path,p)=>{
    const len=path.getTotalLength?.()||0; if(!len)return Infinity;
    // Denser sampling makes crossing/parallel wires deterministic without changing their paths.
    const samples=Math.max(28,Math.min(160,Math.ceil(len/10)));
    let best=Infinity;
    for(let i=0;i<=samples;i++){
      const q=path.getPointAtLength((len*i)/samples);
      const d=Math.hypot(q.x-p.x,q.y-p.y); if(d<best)best=d;
    }
    return best;
  };
  const nearestEdgeId=e=>{
    const p=pointInSvg(e); let winner=null,best=Infinity;
    visibleEdges.forEach(path=>{
      const d=distanceToPath(path,p);
      if(d<best-.15){best=d;winner=path.dataset.edgeId;}
      else if(Math.abs(d-best)<=.15 && path.dataset.edgeId===selectedEdgeId){winner=path.dataset.edgeId;}
    });
    // Keep roughly the same click tolerance on screen at every zoom level.
    const scale=Math.max(.2,Number(getScale?.()||1));
    return best<=(18/scale)?winner:null;
  };
  let hoveredWireId=null;
  const setWireHover=id=>{
    if(hoveredWireId===id)return;
    hoveredWireId=id||null;
    visibleEdges.forEach(x=>x.classList.toggle('wire-hover',Boolean(id)&&x.dataset.edgeId===id));
    els.svg.querySelectorAll('[data-edge-label-id]').forEach(g=>g.classList.toggle('wire-hover',Boolean(id)&&g.dataset.edgeLabelId===id));
  };
  const hitPaths=[...els.svg.querySelectorAll('.trace-edge-hit')];
  hitPaths.forEach(path=>{
    path.addEventListener('pointermove',e=>setWireHover(nearestEdgeId(e)));
    path.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();e.stopPropagation();
      const id=nearestEdgeId(e);
      if(!id)return;
      setWireHover(id);
      if(e.shiftKey) onEdgeQuickDisconnect?.(id);
      else onEdgeClick?.(id);
    });
    path.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  });
  els.svg.querySelectorAll('.wire-cross-map-label').forEach(label=>{
    const id=label.dataset.edgeLabelId;
    label.addEventListener('pointerenter',()=>setWireHover(id));
    label.addEventListener('pointerleave',()=>setWireHover(null));
    label.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();e.stopPropagation();
      if(!id)return;
      setWireHover(id);
      if(e.shiftKey) onEdgeQuickDisconnect?.(id);
      else onEdgeClick?.(id,{forceOpen:true});
    });
    label.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  });
  els.svg.addEventListener('pointerleave',()=>setWireHover(null));

  const groupIdsFor=(id)=>{
    const node=nodesById.get(id);
    if(!node)return [id];
    const groupId=node.meta?.groupId;
    if(groupId){
      const ids=laid.filter(n=>n.meta?.groupId===groupId && !n.meta?.locked).map(n=>n.id);
      return ids.length?ids:[id];
    }
    if(selectedSet.has(id) && selectedSet.size>1){
      const ids=[...selectedSet].filter(x=>nodesById.has(x) && !nodesById.get(x)?.meta?.locked);
      return ids.length?ids:[id];
    }
    return [id];
  };

  els.nodes.querySelectorAll('.graph-node').forEach(el=>{
    el.addEventListener('click',e=>{
      if(e.target.closest('.node-port,.node-status,.node-type,.node-preview-toggle,.node-quick-action,.node-cross-map-pill,.spatial-preview,.node-resize-handle,.node-building-select'))return;
      if(el.classList.contains('dragging'))return;
      const now=Date.now(),id=el.dataset.id;
      if(lastNodeActivation.id===id && now-lastNodeActivation.time<360){
        lastNodeActivation={id:null,time:0};
        e.preventDefault();e.stopPropagation();
        onNodeDoubleClick?.(id,e);
        return;
      }
      lastNodeActivation={id,time:now};
      onNodeClick?.(id,e);
    });
    el.addEventListener('contextmenu',e=>{
      e.preventDefault();e.stopPropagation();
      onNodeContext?.(el.dataset.id,e);
    });
    el.querySelector('.node-status')?.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      onNodeStatusClick?.(el.dataset.id,e);
    });
    el.querySelector('.node-type')?.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      onNodeTypeClick?.(el.dataset.id,e);
    });
    el.querySelector('.node-quick-link')?.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();onNodeQuickLink?.(el.dataset.id,e);
    });
    el.querySelector('.node-quick-case')?.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();onNodeCaseStudy?.(el.dataset.id,e);
    });
    el.querySelector('.node-preview-toggle')?.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      onNodePreviewToggle?.(el.dataset.id,e);
    });
    el.querySelector('.node-cross-map-pill')?.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      onNodeCrossMapClick?.(el.dataset.id,e);
    });
    const buildingSelect=el.querySelector('.node-building-select');
    if(buildingSelect){
      buildingSelect.addEventListener('pointerdown',e=>e.stopPropagation());
      buildingSelect.addEventListener('click',e=>e.stopPropagation());
      buildingSelect.addEventListener('change',e=>{
        e.stopPropagation();
        onNodeBuildingChange?.(el.dataset.id,e.target.value||null);
      });
    }

    // Resize only from the visible bottom-right handle; normal card dragging is unchanged.
    const handle=el.querySelector('.node-resize-handle');
    if(handle)handle.addEventListener('pointerdown',ev=>{
      if(ev.button!==0)return;ev.preventDefault();ev.stopPropagation();
      const startX=ev.clientX,startY=ev.clientY,startW=el.offsetWidth,startH=el.offsetHeight;
      const minW=el.dataset.artifact?230:195,minH=el.dataset.artifact?170:100;
      handle.setPointerCapture(ev.pointerId);
      const move=e=>{
        const scale=Math.max(.12,Number(getScale?.()||1));
        el.style.width=Math.max(minW,Math.min(900,Math.round(startW+(e.clientX-startX)/scale)))+'px';
        el.style.height=Math.max(minH,Math.min(800,Math.round(startH+(e.clientY-startY)/scale)))+'px';
        redrawEdges();
      };
      const finish=e=>{
        handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',finish);
        handle.removeEventListener('pointercancel',finish);
        onNodeResize?.(el.dataset.id,el.offsetWidth,el.offsetHeight);
      };
      handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
    });
    bindDrag(el,{
      bounds:size,
      locked:el.dataset.locked==='true',
      getDragIds:()=>groupIdsFor(el.dataset.id),
      nodesRoot:els.nodes,
      positions,
      onLiveMove:(id,x,y)=>{
        const pos=positions.get(id);
        if(pos){pos.x=x;pos.y=y;}
        redrawEdges();
      },
      onDragStart:ids=>onNodeDragStart?.(ids),
      onMove:(id,x,y)=>onNodeMove?.(id,x-CANVAS_ORIGIN_X,y-CANVAS_ORIGIN_Y),
      onGuides:showGuides,
      onClearGuides:clearGuides,
      getScale
    });
  });

  bindConnectionPorts({surface:els.surface,svg:els.svg,nodesRoot:els.nodes,positions,nodesById,edges,onConnect,canConnect,getScale,nodeAnchor});
}

function canonicalFallbackColor(type){
  return ({input:'#64748b',interpretation:'#7456e8',grounding:'#16847b',consequence:'#d17a18',evaluation:'#bd4b77',goal:'#3c8f5e',note:'#8d93a0'})[type]||'#64748b';
}
function scopeControlMarkup(scope,buildings=[]){
  if(scope?.isSite)return '<span class="node-scope-badge is-site" title="Site Analysis node">Site</span>';
  if(Array.isArray(buildings)&&buildings.length>0){
    const currentId=scope?.buildingId||'';
    const options=`<option value="" ${!currentId?'selected':''}>Unassigned</option>`+
      buildings.map(b=>`<option value="${escapeHtml(b.id)}" ${b.id===currentId?'selected':''}>${escapeHtml(b.name)}</option>`).join('');
    return `<select class="node-building-select" aria-label="Assign node to building" title="Assign this node to a building">${options}</select>`;
  }
  return '';
}
function crossMapPillMarkup(n){
  const count=Number(n._crossMapCount)||0;
  if(count<=0)return '';
  const isSite=Boolean(n._renderScope?.isSite);
  const label=isSite?`⇄ ${count} building ${count===1?'link':'links'}`:`⇄ ${count} site ${count===1?'link':'links'}`;
  const title=escapeHtml(n._crossMapSummary||(isSite?'Linked to Building Design reasoning — click to inspect':'Linked to Site Analysis reasoning — click to inspect'));
  return `<div class="node-cross-map-row"><button type="button" class="node-cross-map-pill ${isSite?'is-site-target':'is-building-target'}" title="${title}">${label}</button></div>`;
}
function artifactNodeMarkup(n,selected,issue,buildings=[]){
  const kind=n.meta?.artifactKind;
  const isDrawingStage=kind==='image-reference'&&Boolean(n.meta?.drawingStageId);
  const visual=kind==='architectural-proposition'||kind==='image-reference';
  const rejected=n.status==='rejected'||n.meta?.status==='rejected';
  const title=isDrawingStage?'Drawing Stage':kind==='image-reference'?'Image / Reference':visual?'Architectural Proposition':'Reasoning Summary';
  const originNames={designer:'Designer',participant:'Participant',tutor:'Tutor / Reviewer',precedent:'Published Precedent',observation:'Observation',other:'Other Recorded Source',collaborator:'Collaborator',organisation:'Organisation',system:'Software Tool'};
  const rawOrigin=String(n.meta?.sourceLabel||'designer');
  const readableOrigin=originNames[rawOrigin.toLowerCase()]||rawOrigin.charAt(0).toUpperCase()+rawOrigin.slice(1);
  const img=n.meta?.imagePng||n.meta?.imageData||'';
  const safeImage=/^data:image\/(png|jpeg|webp);base64,/.test(img)?img:'';
  const scope=n._renderScope||{isSite:false,tone:'unassigned',label:'',buildingId:''};
  const scopeControl=scopeControlMarkup(scope,buildings);
  const accentColor=isDrawingStage?'#d97706':'#5b9a9d';
  const preview=visual&&safeImage?`<img class="node-artifact-image" src="${safeImage}" alt="${escapeHtml(isDrawingStage?'Drawing stage · ':kind==='image-reference'?'Reference image · ':'Architectural study · ')}${escapeHtml(n.label)}" draggable="false">`:
    `<p class="node-artifact-excerpt">${escapeHtml((n.meta?.markdownDigest||'').replace(/^#+\s*/gm,'').slice(0,220))}</p>`;
  return `<article class="graph-node graph-artifact ${isDrawingStage?'is-drawing-stage':''} ${selected?'selected artifact-halo':''} ${rejected?'rejected':''} ${issue?'trace-open':''}" data-id="${n.id}" data-type="note" data-artifact="${kind}"${isDrawingStage?' data-drawing-stage="true"':''} data-scope-tone="${escapeHtml(scope.tone||'unassigned')}" data-locked="false" style="left:${n.x}px;top:${n.y}px;--base-node-color:${accentColor};--node-color:${accentColor};${n.meta?.cardWidth?`width:${n.meta.cardWidth}px;`:``}${n.meta?.cardHeight?`height:${n.meta.cardHeight}px;`:``}">
  <button class="node-port port-in" type="button" aria-label="Connect supporting reasoning"></button><button class="node-port port-out" type="button" aria-label="Connect this output"></button>
  <div class="node-accent"></div><div class="node-body"><div class="node-head-row"><div class="node-type"><i></i>${title}</div>${scopeControl}</div><div class="node-label">${escapeHtml(n.label)}</div>${preview}${crossMapPillMarkup(n)}
  <div class="node-foot"><span class="node-provenance">${kind==='image-reference'?escapeHtml(readableOrigin):'System-generated · '+escapeHtml((n.meta?.sourceMode||'').replaceAll('-',' '))}</span><button type="button" class="node-preview-toggle">${isDrawingStage?'Open drawing ↗':kind==='image-reference'?'Open reference ↗':visual?'Open proposition ↗':'Read summary ↗'}</button></div></div><span class="node-resize-handle" title="Drag to resize this node" aria-label="Resize node"></span></article>`;
}
function nodeMarkup(n,selected,issue,frameworkId='tracework',showNodeTypes=true,buildings=[]){
  if(n.meta?.artifactKind) return artifactNodeMarkup(n,selected,issue,buildings);
  const rawType=n.type;
  const isKnownType=Boolean(rawType && Object.prototype.hasOwnProperty.call(typeLabels,rawType));
  const safeType=isKnownType?rawType:'note';
  const safeLabel=(n.label!==undefined&&n.label!==null&&String(n.label).length>0)
    ?String(n.label)
    :(!isKnownType&&typeof rawType==='string'?rawType:'');
  const safeNode=isKnownType&&safeLabel===n.label?n:{...n,type:safeType,label:safeLabel};
  const scope=n._renderScope||{isSite:false,tone:'unassigned',label:'',buildingId:''};
  const scopeControl=scopeControlMarkup(scope,buildings);
  const locked=Boolean(n.meta?.locked);
  const grouped=Boolean(n.meta?.groupId);
  const meta=safeType==='note'?'Loose note':n.meta?.provisional?'Provisional':n.status==='rejected'?'Rejected':'Active';
  const statusHelp=safeType==='note'
    ? 'Loose note = intentionally uncategorised. Convert it only when its reasoning role becomes clear.'
    : n.status==='rejected'
      ? 'Rejected = retained as reasoning history, but no longer treated as an active route.'
      : n.meta?.provisional
        ? 'Provisional = kept open for testing, revision or comparison rather than treated as settled.'
        : 'Active = currently retained as part of the working reasoning network.';
  const sourceInput=safeType==='input' && n.meta?.source==='brief';
  const framework=getFramework(frameworkId);
  const frameworkRole=frameworkRoleForNode(safeNode,frameworkId);
  const visibleRole=framework.id==='freeform'?(typeLabels[safeType]||safeType):(frameworkRole?.label||typeLabels[safeType]||safeType);
  const roleColor=frameworkRole?.color||canonicalFallbackColor(safeType);
  const baseHelp=framework.id==='tracework'||framework.id==='freeform'
    ? (nodeGuidance[safeType]?.use||'')
    : `${frameworkRole?.description||'This is how the current thought is being read through this framework.'} Lens: ${framework.label}${framework.source?` · ${framework.source}`:''}.`;
  const help=sourceInput&&framework.id==='tracework'
    ? `${baseHelp} Source Inputs stay tied to the brief.`
    : `${baseHelp} Click the category label to change this ${framework.id==='tracework'||framework.id==='freeform'?'node type':'framework role'}.`;
  const ports='<button class="node-port port-in" type="button" aria-label="Connect into this node" title="Drag from here to find a source for this node"></button><button class="node-port port-out" type="button" aria-label="Connect from this node" title="Drag from here to connect this node forward"></button>';
  const previewOpen=Boolean(n.meta?.spatialPreviewOpen);
  const previewButton=`<button type="button" class="node-preview-toggle" title="Open an expanded term-specific spatial read with annotated plan and section">Spatial read ↗</button>`;
  const preview=''; // No misleading generic drawings inside cards: open the detailed spatial learning studio.
  const provenanceId=inferLegacyProvenance(safeNode);
  const provenance=provenanceLabel(provenanceId);
  const activityLabel=({authored:'Authored or Recorded',interpreted:'Interpreted or Analysed',observed:'Observed or Documented',revised:'Revised or Edited',generated:'Software Generated',imported:'Imported from Source'})[n.meta?.generationActivity];
  const evidenceId=n.meta?.evidenceKind;
  const recordLabel=({brief:'Source Document',observation:'Recorded Observation',drawing:'Drawing or Model',precedent:'Published Reference',performance:'Measurement or Simulation',designer:'Design Note',inference:'Analytical Note',suggestion:'Software-Generated Note',other:'Other Supporting Record'})[evidenceId];
  const name=n.meta?.attributionName||'';
  const provenanceChip=`<span class="node-provenance" title="Attribution${name?' · '+escapeHtml(name):''}">${escapeHtml(provenance)}${name?' · '+escapeHtml(name):''}</span>`;
  const activityChip=activityLabel?`<span class="node-provenance" title="Generation Activity${n.meta?.activityDetails?' · '+escapeHtml(n.meta.activityDetails):''}">${escapeHtml(activityLabel)}</span>`:'';
  const recordChip=recordLabel?`<span class="node-provenance" title="Supporting Record${n.meta?.recordTitle?' · '+escapeHtml(n.meta.recordTitle):''}">${escapeHtml(recordLabel)}</span>`:'';
  const buildingToneVars=scope.tone==='building'
    ? `--scope-mix:${scope.mixPct??100}%;--scope-bg-pct:${scope.bgPct??7}%;--scope-border-pct:${scope.borderPct??42}%;--scope-accent-w:${scope.accentWidth??3}px;--scope-grey:${scope.greyHex||'#8a919e'};`
    : '';
  return `<article class="graph-node ${n.meta?.cardHeight?'resized':''} ${safeType==='note' && frameworkRole?.underlyingUnclassified && showNodeTypes?'inferred-reading':''} ${selected?'selected':''} ${issue?'trace-open':''} ${locked?'locked':''} ${grouped?'grouped':''} ${previewOpen?'preview-open':''} ${n.status==='rejected'?'rejected':''}" data-id="${n.id}" data-type="${safeType}" data-framework-role="${escapeHtml(frameworkRole?.id||safeType)}" data-scope-tone="${escapeHtml(scope.tone||'unassigned')}" data-locked="${locked?'true':'false'}" style="left:${n.x}px;top:${n.y}px;--base-node-color:${roleColor};${buildingToneVars}${n.meta?.cardWidth?`width:${n.meta.cardWidth}px;`:``}${n.meta?.cardHeight?`height:${n.meta.cardHeight}px;`:``}">
    ${ports}<div class="node-accent"></div>${locked?'<span class="node-lock-pill" title="Position locked">LOCKED</span>':''}${grouped?'<span class="node-group-pill" title="Moves with its group">GROUP</span>':''}<div class="node-body">
      <div class="node-head-row"><div class="node-type has-help" data-help="${escapeHtml(help)}"><i></i>${escapeHtml(visibleRole)}${safeType==='note'&&frameworkRole?.underlyingUnclassified?' · inferred':''}</div>${scopeControl}</div>
      <div class="node-label ${n.meta?.deliberateBlank&&!safeLabel?'tw-blank-placeholder':''}">${escapeHtml(safeLabel||(n.meta?.deliberateBlank?'Write a thought or leave this gap unresolved…':''))}</div>
      ${preview}
      ${crossMapPillMarkup(n)}
      <div class="node-quick-actions"><button type="button" class="node-quick-action node-quick-link" title="Choose a second node and preview the relationship" aria-label="Connect this reasoning node to another thought">↗ Connect to…</button><button type="button" class="node-quick-action node-quick-case" title="See separately listed built-project references in the right inspector; feature examples are in Spatial read">⌕ Case study</button></div>
      <div class="node-foot"><button type="button" class="node-status has-help" data-help="${escapeHtml(statusHelp)}">${escapeHtml(meta)}${safeType!=='note'&&n.status!=='rejected'?' ▾':''}</button>${provenanceChip}${activityChip}${recordChip}${previewButton}</div>
    </div><span class="node-resize-handle" title="Drag to resize this node" aria-label="Resize node"></span></article>`;
}


function spatialPreviewMarkup(text='',nodeType='note'){
  const lower=String(text).toLowerCase();
  const has=(...words)=>words.some(w=>lower.includes(w));
  const cues=[];
  if(has('seat','bench','chair','occup'))cues.push('occupation');
  if(has('movable','moveable','flex','rearrang','combine','adapt'))cues.push('reconfiguration');
  if(has('perimeter','edge','boundary'))cues.push('edge');
  if(has('centre','center','central','middle'))cues.push('centre');
  if(has('recess','sunken','lower','level','step'))cues.push('level');
  if(has('open','permeable','visual connection'))cues.push('openness');
  if(has('screen','wall','partition','privacy'))cues.push('screening');
  if(has('roof','canopy','shelter','shade'))cues.push('cover');
  if(has('path','route','circulation','approach','through'))cues.push('movement');
  if(!cues.length)cues.push('spatial relation');

  const plan=[];
  plan.push('<rect x="12" y="12" width="76" height="48" rx="5" class="spatial-zone"/>');
  if(cues.includes('edge')) plan.push('<path d="M18 20 H82 M18 52 H82" class="spatial-heavy"/>');
  if(cues.includes('centre')) plan.push('<ellipse cx="50" cy="36" rx="19" ry="12" class="spatial-soft"/>');
  if(cues.includes('level')) plan.push('<rect x="34" y="24" width="32" height="24" rx="4" class="spatial-dashed"/>');
  if(cues.includes('screening')) plan.push('<path d="M50 16 V56" class="spatial-heavy"/>');
  if(cues.includes('occupation')){
    plan.push('<rect x="22" y="27" width="14" height="6" rx="2" class="spatial-fill"/>');
    plan.push('<rect x="64" y="39" width="14" height="6" rx="2" class="spatial-fill"/>');
  }
  if(cues.includes('movement')) plan.push('<path d="M8 37 C27 30, 70 46, 92 35" class="spatial-arrow" marker-end="url(#arrowPlan)"/>');
  if(cues.includes('reconfiguration')) plan.push('<path d="M31 43 L43 35 M69 29 L58 37" class="spatial-arrow" marker-end="url(#arrowPlan)"/>');
  if(cues.includes('openness')) plan.push('<path d="M12 26 V18 Q12 12 18 12 H29 M71 60 H82 Q88 60 88 54 V46" class="spatial-erase"/>');

  const ax=[];
  ax.push('<path d="M20 45 L50 28 L82 44 L51 61 Z" class="spatial-zone"/>');
  if(cues.includes('cover')) ax.push('<path d="M24 27 L53 11 L80 25 L51 41 Z" class="spatial-heavy"/>');
  if(cues.includes('level')) ax.push('<path d="M38 43 L51 36 L65 43 L51 51 Z M38 43 V50 L51 58 L65 50 V43" class="spatial-dashed"/>');
  if(cues.includes('screening')) ax.push('<path d="M51 28 V56 M51 28 L69 38 V54" class="spatial-heavy"/>');
  if(cues.includes('occupation')){
    ax.push('<path d="M28 43 L38 38 L45 42 L35 48 Z" class="spatial-fill"/>');
    ax.push('<path d="M59 47 L69 42 L76 46 L66 52 Z" class="spatial-fill"/>');
  }
  if(cues.includes('reconfiguration')) ax.push('<path d="M31 56 C39 63 53 64 62 57" class="spatial-arrow" marker-end="url(#arrowAx)"/>');

  return `<div class="spatial-preview" aria-label="Schematic spatial reading">
    <div class="spatial-preview-head"><strong>Possible spatial read</strong><span>${escapeHtml(nodeType)} · schematic questions only; not generated design evidence</span></div>
    <div class="spatial-preview-grid">
      <figure><svg viewBox="0 0 100 72" aria-label="Plan sketch"><defs><marker id="arrowPlan" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 Z" class="spatial-marker"/></marker></defs>${plan.join('')}</svg><figcaption>plan sketch</figcaption></figure>
      <figure><svg viewBox="0 0 100 72" aria-label="Simple axonometric sketch"><defs><marker id="arrowAx" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 Z" class="spatial-marker"/></marker></defs>${ax.join('')}</svg><figcaption>simple 3D</figcaption></figure>
    </div>
    <div class="spatial-cues">${cues.slice(0,4).map(c=>`<span>${escapeHtml(c)}</span>`).join('')}</div>
  </div>`;
}

function edgeMarkup(e,activeNodeId,edges,selectedEdgeId,nodesById,showWireSignals,pilotEvidence){
  const active=isOnActivePath(e,activeNodeId,edges);
  const muted=Boolean(selectedEdgeId && e.id!==selectedEdgeId);
  const source=nodesById.get(e.source),target=nodesById.get(e.target);
  const signal=connectionSignal(source,target,pilotEvidence);
  const signalClass=showWireSignals?`evidence-${signal.band||'neutral'}`:'';
  // Orthogonal wire meanings: pattern = author status, line weight = pilot recurrence.
  // Do not infer whether an individual reasoning decision is valid from pilot frequency.
  const authorStatus=(e.status==='rejected'||source?.status==='rejected'||target?.status==='rejected')?'rejected':
    ((e.status==='provisional'||source?.meta?.provisional||target?.meta?.provisional)?'provisional':'active');
  const statusClass=`wire-${authorStatus}`;
  const isCrossMap=Boolean(e.meta?.crossMap||(source?._renderScope&&target?._renderScope&&Boolean(source._renderScope.isSite)!==Boolean(target._renderScope.isSite)));
  const isSelected=e.id===selectedEdgeId;
  const halo=isSelected?`<path data-edge-id="${e.id}" class="trace-edge-selection" vector-effect="non-scaling-stroke" d=""/>`:'';
  const visible=`<path data-edge-id="${e.id}" class="trace-edge ${active&&!selectedEdgeId?'active':''} ${isSelected?'selected':''} ${muted?'edge-muted':''} ${signalClass} ${statusClass} ${isCrossMap?'wire-cross-map':''}" vector-effect="non-scaling-stroke" d=""/>`;
  const hit=`<path data-edge-id="${e.id}" class="trace-edge-hit" vector-effect="non-scaling-stroke" d=""/>`;
  const noteFull=isCrossMap?String(e.meta?.relationNote||'').trim():'';
  const noteShort=noteFull.length>28?`${noteFull.slice(0,27).trimEnd()}…`:noteFull;
  const label=noteFull
    ? `<g data-edge-label-id="${escapeHtml(e.id)}" class="wire-cross-map-label ${isSelected?'selected':''} ${muted?'edge-muted':''}" role="button" aria-label="Cross-map link note: ${escapeHtml(noteFull)}"><title>${escapeHtml(noteFull)}</title><rect rx="9" ry="9" x="-40" y="-10" width="80" height="20"></rect><text text-anchor="middle" dominant-baseline="central">⇄ ${escapeHtml(noteShort)}</text></g>`
    : '';
  return halo+visible+hit+label;
}

function isOnActivePath(edge,activeNodeId,edges){
  let current=activeNodeId;
  const path=new Set();
  const visited=new Set();
  while(current&&!visited.has(current)){
    visited.add(current);
    const incoming=edges.filter(x=>x.target===current);
    if(!incoming.length)break;
    incoming.forEach(e=>path.add(e.id));
    current=incoming[0].source;
  }
  return path.has(edge.id);
}

function bindDrag(el,{bounds,onLiveMove,onDragStart,onMove,getScale,locked=false,getDragIds=()=>[el.dataset.id],nodesRoot,positions,onGuides,onClearGuides}){
  let start=null,origins=null,moved=false;
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('.node-port,.node-status,.node-type,.node-preview-toggle,.node-quick-action,.node-cross-map-pill,.spatial-preview,.node-resize-handle,.node-building-select'))return;
    if(locked)return;
    e.stopPropagation();
    // A text field can remain focused after the user clicks a non-focusable graph
    // card. Blur it here so Ctrl/Cmd+Z after a drag belongs to the canvas rather
    // than silently undoing text in the command line.
    const focused=document.activeElement;
    if(focused && focused!==el && focused.matches?.('input,textarea,select,[contenteditable="true"]')) focused.blur();
    const dragIds=getDragIds?.()||[el.dataset.id];
    origins=new Map();
    dragIds.forEach(id=>{
      const target=nodesRoot.querySelector(`.graph-node[data-id="${cssEscape(id)}"]`);
      if(target)origins.set(id,{el:target,x:parseFloat(target.style.left),y:parseFloat(target.style.top)});
    });
    if(!origins.size)return;
    start={x:e.clientX,y:e.clientY,pointerId:e.pointerId};
    moved=false;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove',e=>{
    if(!start||e.pointerId!==start.pointerId)return;
    const scale=Math.max(.01,Number(getScale?.()||1));
    let dx=(e.clientX-start.x)/scale,dy=(e.clientY-start.y)/scale;
    if(Math.abs(dx)+Math.abs(dy)<=1&&!moved)return;
    if(!moved){
      // Capture undo exactly once, immediately before the first visual movement.
      // A click without movement therefore creates no fake undo step.
      onDragStart?.([...origins.keys()]);
      moved=true;
      origins.forEach(({el:target})=>target.classList.add('dragging'));
    }
    const maxX=Math.max(20,bounds.width-250),maxY=Math.max(20,bounds.height-112);
    const minOriginX=Math.min(...[...origins.values()].map(o=>o.x));
    const minOriginY=Math.min(...[...origins.values()].map(o=>o.y));
    const maxOriginX=Math.max(...[...origins.values()].map(o=>o.x));
    const maxOriginY=Math.max(...[...origins.values()].map(o=>o.y));
    dx=Math.min(maxX-maxOriginX,Math.max(20-minOriginX,dx));
    dy=Math.min(maxY-maxOriginY,Math.max(20-minOriginY,dy));
    // C1 smart guides for ALL draggable cards, including tall/wide image and
    // architectural-study nodes. Guide proximity is not snap proximity:
    // the dotted guide can appear before the cursor reaches the 6px magnet.
    const dragged=new Set(origins.keys()),primary=origins.get(el.dataset.id)||origins.values().next().value;
    const pWidth=primary.el.offsetWidth||230,pHeight=primary.el.offsetHeight||112;
    const px=primary.x+dx,py=primary.y+dy;
    const guideRange=primary.el.dataset.artifact?24:10;
    let bestX=null,bestY=null;
    if(!e.shiftKey){
      positions.forEach((other,id)=>{
        if(dragged.has(id))return;
        const otherEl=nodesRoot.querySelector(`.graph-node[data-id="${cssEscape(id)}"]`);
        if(!otherEl)return;
        const w=otherEl.offsetWidth||230,h=otherEl.offsetHeight||112;
        // Use the actual bounding boxes, not centre-distance cutoffs that
        // incorrectly discard comparisons with wide/tall visual artifacts.
        const nearX=px<=other.x+w+200 && px+pWidth>=other.x-200;
        const nearY=py<=other.y+h+200 && py+pHeight>=other.y-200;
        if(nearY){
          [0,.5,1].forEach((fraction,index)=>{
            const guide=other.x+w*fraction,delta=guide-(px+pWidth*fraction);
            const cost=Math.abs(delta)+(index===1?0:1.25);
            const tolerance=(otherEl.dataset.artifact||primary.el.dataset.artifact)?24:guideRange;
            if(Math.abs(delta)<=tolerance && (!bestX||cost<bestX.cost))bestX={delta,guide,cost,from:Math.min(py,other.y)-16,to:Math.max(py+pHeight,other.y+h)+16};
          });
        }
        if(nearX){
          [0,.5,1].forEach((fraction,index)=>{
            const guide=other.y+h*fraction,delta=guide-(py+pHeight*fraction);
            const cost=Math.abs(delta)+(index===1?0:1.25);
            const tolerance=(otherEl.dataset.artifact||primary.el.dataset.artifact)?24:guideRange;
            if(Math.abs(delta)<=tolerance && (!bestY||cost<bestY.cost))bestY={delta,guide,cost,from:Math.min(px,other.x)-16,to:Math.max(px+pWidth,other.x+w)+16};
          });
        }
      });
    }
    // Fine snapping stays as subtle as the D1 alignment baseline. Guides do
    // not write any new graph geometry and never survive releasing the drag.
    if(bestX && Math.abs(bestX.delta)<=6)dx+=bestX.delta;
    if(bestY && Math.abs(bestY.delta)<=6)dy+=bestY.delta;
    onGuides?.({x:bestX?.guide??null,y:bestY?.guide??null,
      xFrom:bestY?.from,xTo:bestY?.to,yFrom:bestX?.from,yTo:bestX?.to});
    origins.forEach((o,id)=>{
      const x=o.x+dx,y=o.y+dy;
      o.el.style.left=`${x}px`;o.el.style.top=`${y}px`;
      const pos=positions.get(id);if(pos){pos.x=x;pos.y=y;}
      onLiveMove?.(id,x,y);
    });
  });
  const finish=e=>{
    if(!start||e.pointerId!==start.pointerId)return;
    if(moved){
      origins.forEach((o,id)=>onMove?.(id,parseFloat(o.el.style.left),parseFloat(o.el.style.top)));
    }
    onClearGuides?.();
    try{el.releasePointerCapture(e.pointerId);}catch{}
    start=null;
    setTimeout(()=>origins?.forEach(({el:target})=>target.classList.remove('dragging')),0);
  };
  el.addEventListener('pointerup',finish);
  el.addEventListener('pointercancel',finish);
}

function bindConnectionPorts({surface,svg,nodesRoot,positions,nodesById,edges,onConnect,canConnect,getScale,nodeAnchor}){
  nodesRoot.querySelectorAll('.node-port').forEach(port=>{
    const host=port.closest('.graph-node');
    const base=nodesById.get(host?.dataset.id);
    port.removeAttribute('title');
    port.setAttribute('aria-label',base?`Connect from ${String(base.label||'this thought').slice(0,76)}`:'Connect nodes');
    port.addEventListener('pointerenter',()=>{
      if(nodesRoot.classList.contains('connecting'))return;
      if(!base)return;
      nodesRoot.classList.add('connection-preview');
      port.classList.add('origin-hover');
      port.dataset.connectHint='Drag to connect this thought. Hover another connection handle to preview the relationship.';
      const startSide=port.classList.contains('port-in')?'in':'out';
      nodesRoot.querySelectorAll('.node-port').forEach(otherPort=>{
        const otherId=otherPort.closest('.graph-node')?.dataset.id;
        if(!otherId||otherId===base.id)return;
        const other=nodesById.get(otherId);
        const pair=resolvePair(base,other,startSide);
        const result=canConnect?.(pair.source,pair.target,edges)??{ok:true};
        otherPort.classList.toggle('compatible',Boolean(result.ok));
        otherPort.classList.toggle('incompatible',!result.ok);
        otherPort.classList.toggle('provenance-review',Boolean(result.provenanceGap?.flagged));
        otherPort.dataset.connectHint=`${result.gap?'Gap in Reasoning: '+result.gap.reason:result.ok?'Possible connection: '+(result.reason||'Consider the relationship.'):'Cannot connect: '+(result.reason||'Check these nodes.')}${result.provenanceGap?.flagged?' | Provenance Gap: '+result.provenanceGap.reason:''}`;
        otherPort.removeAttribute('title');
      });
    });
    port.addEventListener('pointerleave',()=>{
      if(nodesRoot.classList.contains('connecting'))return;
      nodesRoot.classList.remove('connection-preview');
      port.classList.remove('origin-hover');
      delete port.dataset.connectHint;
      nodesRoot.querySelectorAll('.node-port').forEach(otherPort=>{
        otherPort.classList.remove('compatible','incompatible','provenance-review');
        delete otherPort.dataset.connectHint;
      });
    });
    port.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();e.stopPropagation();
      const originEl=port.closest('.graph-node');
      const originId=originEl?.dataset.id;
      const origin=nodesById.get(originId);
      if(!origin)return;
      const startSide=port.classList.contains('port-in')?'in':'out';
      const start=nodeAnchor(originId,startSide)||positions.get(originId);
      const temp=document.createElementNS('http://www.w3.org/2000/svg','path');
      temp.setAttribute('class','trace-edge draft-connection');
      svg.appendChild(temp);
      nodesRoot.classList.remove('connection-preview');
      nodesRoot.classList.add('connecting');

      const connectionHints=new Map();
      nodesRoot.querySelectorAll('.node-port').forEach(candidate=>{
        const otherId=candidate.closest('.graph-node')?.dataset.id;
        if(!otherId||otherId===originId)return;
        const other=nodesById.get(otherId);
        let result=connectionHints.get(otherId);
        if(!result){
          const pair=resolvePair(origin,other,startSide);
          result=canConnect?.(pair.source,pair.target,edges)??{ok:true};
          connectionHints.set(otherId,result);
        }
        candidate.classList.add(result.ok?'compatible':'incompatible');
        candidate.classList.toggle('provenance-review',Boolean(result.provenanceGap?.flagged));
        candidate.dataset.connectHint=`${result.gap?'Gap in Reasoning: '+result.gap.reason:result.ok?'Possible connection: '+(result.reason||'Consider the relationship.'):'Cannot connect: '+(result.reason||'Check these nodes.')}${result.provenanceGap?.flagged?' | Provenance Gap: '+result.provenanceGap.reason:''}`;
        candidate.removeAttribute('title');
      });

      // Reading the canvas rectangle once prevents forced layout during each
      // wire-drag frame (particularly noticeable with many node cards).
      const dragRect=surface.getBoundingClientRect();
      const dragScale=Math.max(.01,Number(getScale?.()||1));
      const pointFromEvent=evt=>({
        x:(evt.clientX-dragRect.left)/dragScale,
        y:(evt.clientY-dragRect.top)/dragScale
      });
      let previousDropTarget=null;
      let cursorFrame=0, latestPointer=null;
      const paintPointer=()=>{
        cursorFrame=0;
        if(!latestPointer)return;
        const p=pointFromEvent(latestPointer);
        temp.setAttribute('d',curvePath(start.x,start.y,p.x,p.y));
        const element=document.elementFromPoint(latestPointer.clientX,latestPointer.clientY);
        const node=element?.closest?.('.graph-node');
        const next=node && node.dataset.id!==originId?node:null;
        if(previousDropTarget!==next){
          previousDropTarget?.classList.remove('connection-drop-target');
          next?.classList.add('connection-drop-target');
          previousDropTarget=next;
        }
      };
      const move=evt=>{
        // A single paint per display frame avoids expensive DOM hit-tests on
        // every high-frequency pointer event. Never use smooth transitions here.
        latestPointer={clientX:evt.clientX,clientY:evt.clientY};
        if(!cursorFrame)cursorFrame=requestAnimationFrame(paintPointer);
      };
      const stopPointer=()=>{if(cursorFrame){cancelAnimationFrame(cursorFrame);cursorFrame=0;}latestPointer=null;};
      const finish=evt=>{
        window.removeEventListener('pointermove',move,true);
        window.removeEventListener('pointerup',finish,true);
        window.removeEventListener('pointercancel',cancel,true);
        stopPointer();
        temp.remove();nodesRoot.classList.remove('connecting');previousDropTarget?.classList.remove('connection-drop-target');
        nodesRoot.querySelectorAll('.node-port').forEach(p=>{
          p.classList.remove('compatible','incompatible','provenance-review');
          delete p.dataset.connectHint;
          const node=nodesById.get(p.closest('.graph-node')?.dataset.id);
          p.removeAttribute('title');
        });
        // A user may release anywhere over the target node, not just the 18px port.
        // This is forgiving at zoomed-out and half-screen widths while preserving
        // all existing connection and provenance validation after target resolution.
        const hit=document.elementFromPoint(evt.clientX,evt.clientY);
        const candidate=hit?.closest?.('.graph-node');
        const otherId=candidate?.dataset.id;
        const other=otherId!==originId?nodesById.get(otherId):null;
        if(!other){onConnect?.(null,null,{ok:false});return;}
        const pair=resolvePair(origin,other,startSide);
        const result=canConnect?.(pair.source,pair.target,edges)??{ok:true};
        onConnect?.(pair.source,pair.target,result);
      };
      const cancel=()=>{
        window.removeEventListener('pointermove',move,true);
        window.removeEventListener('pointerup',finish,true);
        window.removeEventListener('pointercancel',cancel,true);
        stopPointer();
        temp.remove();previousDropTarget?.classList.remove('connection-drop-target');
        nodesRoot.classList.remove('connecting');
        nodesRoot.querySelectorAll('.node-port').forEach(p=>{
          p.classList.remove('compatible','incompatible','provenance-review');delete p.dataset.connectHint;
        });
      };
      window.addEventListener('pointermove',move,true);
      window.addEventListener('pointerup',finish,true);
      window.addEventListener('pointercancel',cancel,true);
      move(e);
    });
  });
}

function resolvePair(origin,other,startSide){
  return startSide==='in'?{source:other,target:origin}:{source:origin,target:other};
}

function curvePath(x1,y1,x2,y2){
  const distance=Math.abs(x2-x1);
  const dx=Math.max(50,distance*.45);
  const direction=x2>=x1?1:-1;
  return `M ${x1} ${y1} C ${x1+(dx*direction)} ${y1}, ${x2-(dx*direction)} ${y2}, ${x2} ${y2}`;
}

function curveMidpoint(x1,y1,x2,y2){
  const distance=Math.abs(x2-x1);
  const dx=Math.max(50,distance*.45);
  const dir=x2>=x1?1:-1;
  const cx1=x1+dx*dir;
  const cx2=x2-dx*dir;
  return {x:0.125*x1+0.375*cx1+0.375*cx2+0.125*x2,y:0.5*(y1+y2)};
}

function escapeHtml(t=''){return String(t).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));}
function cssEscape(value=''){return globalThis.CSS?.escape?CSS.escape(String(value)):String(value).replace(/[^a-zA-Z0-9_-]/g,'\\$&');}
