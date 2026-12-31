// Stage C: full-bounds graphical exports independent of viewport zoom.
// Every export draws real SVG curves, text and shapes (no foreignObject),
// so SVG and the Chrome Print-to-PDF option remain scalable vectors.
const SVGNS='http://www.w3.org/2000/svg';
const TYPES={input:'#7788b8',interpretation:'#5b57c8',grounding:'#338a95',consequence:'#c78d42',evaluation:'#bf6684',goal:'#4c9a74',note:'#7b8190'};
const escape=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const safeName=s=>String(s||'TRACEWORK').replace(/[^a-z0-9-_]+/gi,'-').replace(/^-+|-+$/g,'').slice(0,52)||'TRACEWORK';
export const safeExportName=safeName;
function saveBlob(blob,filename){
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),6000);
}
function wrapText(text,maxWidth,font='13px Arial'){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.font=font;
  const result=[];for(const para of String(text||'').split(/\n/)){
    let row='';for(const word of para.split(/\s+/).filter(Boolean)){
      const candidate=row?row+' '+word:word;
      if(ctx.measureText(candidate).width<=maxWidth){row=candidate;continue;}
      if(row){result.push(row);row='';}
      if(ctx.measureText(word).width<=maxWidth){row=word;continue;}
      // Never truncate long architectural terms; wrap at glyph boundaries.
      let chunk='';for(const char of word){if(chunk && ctx.measureText(chunk+char).width>maxWidth){result.push(chunk);chunk='';}chunk+=char;}row=chunk;
    }result.push(row);
  }return result;
}
function textLines(lines,x,y,lineH,attrs=''){
  return `<text x="${x}" y="${y}" ${attrs}>${lines.map((line,i)=>`<tspan x="${x}" dy="${i?lineH:0}">${escape(line)}</tspan>`).join('')}</text>`;
}
function boundsFor(nodes){
  const left=Math.min(...nodes.map(n=>n.x)),top=Math.min(...nodes.map(n=>n.y));
  const right=Math.max(...nodes.map(n=>n.x+n.w)),bottom=Math.max(...nodes.map(n=>n.y+n.h));
  const pad=48;return {left:left-pad,top:top-pad,width:right-left+pad*2,height:bottom-top+pad*2};
}
function nodeData(root){
  return [...root.querySelectorAll('.graph-node')].map(el=>{
    const label=el.querySelector('.node-label')?.textContent?.trim()||'Untitled reasoning move';
    const role=el.querySelector('.node-type')?.textContent?.trim()||el.dataset.type||'Node';
    const status=el.querySelector('.node-status')?.textContent?.trim()||'';
    const w=Math.max(210,el.offsetWidth||230);
    return {id:el.dataset.id||'',type:el.dataset.type||'note',label,role,status,
      x:el.offsetLeft,y:el.offsetTop,w,
      h:Math.max(92,el.offsetHeight||92,34+wrapText(role,w-34,'700 11px Arial').length*13+wrapText(label,w-30,'600 13px Arial').length*19+27),rejected:el.classList.contains('rejected'),
      selected:el.classList.contains('selected'),locked:el.classList.contains('locked'),
      artifactKind:el.dataset.artifact||'',isDrawingStage:el.dataset.drawingStage==='true'||el.classList.contains('is-drawing-stage'),
      imageData:el.querySelector('.node-artifact-image')?.getAttribute('src')||'',
      excerpt:el.querySelector('.node-artifact-excerpt')?.textContent||''};
  });
}
// Presentation-only layout. The editor's node coordinates are NEVER modified.
// Levels follow the actual reasoning wires rather than assuming every project
// uses the same six-stage, forward-only grammar.
function presentationLayout(nodes,edges){
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const indegree=new Map(nodes.map(n=>[n.id,0]));
  const outgoing=new Map(nodes.map(n=>[n.id,[]]));
  const incoming=new Map(nodes.map(n=>[n.id,[]]));
  edges.forEach(e=>{
    if(!byId.has(e.source)||!byId.has(e.target)||e.source===e.target)return;
    outgoing.get(e.source).push(e.target);incoming.get(e.target).push(e.source);
    indegree.set(e.target,indegree.get(e.target)+1);
  });
  const typeOrder={input:0,interpretation:1,grounding:2,consequence:3,evaluation:4,goal:5,note:2};
  const originalOrder=(a,b)=>a.y-b.y || a.x-b.x || a.id.localeCompare(b.id);
  const queue=nodes.filter(n=>indegree.get(n.id)===0).sort(originalOrder);
  const ranks=new Map(nodes.map(n=>[n.id,0]));
  const consumed=new Set();
  while(queue.length){
    const n=queue.shift();if(consumed.has(n.id))continue;consumed.add(n.id);
    for(const target of outgoing.get(n.id)){
      ranks.set(target,Math.max(ranks.get(target)||0,(ranks.get(n.id)||0)+1));
      indegree.set(target,indegree.get(target)-1);
      if(indegree.get(target)===0){queue.push(byId.get(target));queue.sort(originalOrder);}
    }
  }
  // Cycles are legitimate in a recursive design trace; place their remaining
  // nodes by node role instead of creating an infinite rank/position loop.
  for(const n of nodes)if(!consumed.has(n.id))ranks.set(n.id,typeOrder[n.type]??2);
  // Extremely deep traces are legible as a bounded set of columns rather
  // than an indefinitely long, tiny map on an A3 sheet.
  for(const [id,r] of ranks)ranks.set(id,Math.min(9,r));
  const columns=new Map();
  for(const n of nodes){const rank=ranks.get(n.id)||0;if(!columns.has(rank))columns.set(rank,[]);columns.get(rank).push(n);}
  const result=[];const located=new Map();let x=72;
  for(const rank of [...columns.keys()].sort((a,b)=>a-b)){
    const group=columns.get(rank);
    group.sort((a,b)=>{
      const avg=n=>{
        const preds=incoming.get(n.id).filter(id=>located.has(id));
        return preds.length?preds.reduce((sum,id)=>sum+located.get(id).y,0)/preds.length:n.y;
      };
      return avg(a)-avg(b)||originalOrder(a,b);
    });
    let y=105;const width=Math.max(240,...group.map(n=>n.w));
    for(const n of group){
      const placed={...n,x,y};result.push(placed);located.set(n.id,placed);
      y+=n.h+58;
    }
    x+=width+115;
  }
  return result;
}
function wireCurve(a,b){
  const x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2;
  const dx=Math.max(50,Math.abs(x2-x1)*.45),direction=x2>=x1?1:-1;
  return `M ${x1} ${y1} C ${x1+dx*direction} ${y1}, ${x2-dx*direction} ${y2}, ${x2} ${y2}`;
}
function crossBandWireGeometry(a,b){
  if(a.y+a.h+16<b.y){
    const x1=a.x+a.w/2,y1=a.y+a.h,x2=b.x+b.w/2,y2=b.y;
    const dy=Math.max(42,(y2-y1)*.45);
    return {d:`M ${x1} ${y1} C ${x1} ${y1+dy}, ${x2} ${y2-dy}, ${x2} ${y2}`,x1,y1,cx1:x1,cy1:y1+dy,cx2:x2,cy2:y2-dy,x2,y2};
  }
  if(b.y+b.h+16<a.y){
    const x1=a.x+a.w/2,y1=a.y,x2=b.x+b.w/2,y2=b.y+b.h;
    const dy=Math.max(42,(y1-y2)*.45);
    return {d:`M ${x1} ${y1} C ${x1} ${y1-dy}, ${x2} ${y2+dy}, ${x2} ${y2}`,x1,y1,cx1:x1,cy1:y1-dy,cx2:x2,cy2:y2+dy,x2,y2};
  }
  const x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2;
  const dx=Math.max(50,Math.abs(x2-x1)*.45),direction=x2>=x1?1:-1;
  return {d:`M ${x1} ${y1} C ${x1+dx*direction} ${y1}, ${x2-dx*direction} ${y2}, ${x2} ${y2}`,x1,y1,cx1:x1+dx*direction,cy1:y1,cx2:x2-dx*direction,cy2:y2,x2,y2};
}
function cubicMidpoint(x1,y1,cx1,cy1,cx2,cy2,x2,y2){
  return {
    x:0.125*x1+0.375*cx1+0.375*cx2+0.125*x2,
    y:0.125*y1+0.375*cy1+0.375*cy2+0.125*y2
  };
}
function bandedPresentationLayout(nodes,edges,rawById,bandResolver,arrange){
  const bandMap=new Map();
  for(const n of nodes){
    const info=bandResolver?bandResolver(rawById.get(n.id)||n):null;
    const key=String(info?.key||'default');
    if(!bandMap.has(key)){
      bandMap.set(key,{
        key,
        label:String(info?.label||'Reasoning'),
        kind:String(info?.kind||'unassigned'),
        order:Number.isFinite(info?.order)?info.order:50,
        nodes:[]
      });
    }
    bandMap.get(key).nodes.push(n);
  }
  const bands=[...bandMap.values()].sort((a,b)=>a.order-b.order||a.label.localeCompare(b.label));
  if(bands.length<2){
    const placed=arrange?presentationLayout(nodes,edges):nodes;
    return {nodes:placed,bandsSvg:'',box:boundsFor(placed),nodeBandKey:new Map(nodes.map(n=>[n.id,'single'])),usedBands:false};
  }
  const padX=28,padTop=44,padBottom=24,bandGap=48;
  const nodeBandKey=new Map();
  const prepared=bands.map(b=>{
    const idSet=new Set(b.nodes.map(n=>n.id));
    b.nodes.forEach(n=>nodeBandKey.set(n.id,b.key));
    const internalEdges=edges.filter(e=>idSet.has(e.source)&&idSet.has(e.target));
    const localNodes=arrange?presentationLayout(b.nodes,internalEdges):b.nodes;
    const minX=Math.min(...localNodes.map(n=>n.x));
    const minY=Math.min(...localNodes.map(n=>n.y));
    const maxX=Math.max(...localNodes.map(n=>n.x+n.w));
    const maxY=Math.max(...localNodes.map(n=>n.y+n.h));
    const contentW=maxX-minX;
    const contentH=maxY-minY;
    return {...b,localNodes,minX,minY,localW:contentW+padX*2,localH:contentH+padTop+padBottom};
  });
  const commonBandW=Math.max(...prepared.map(b=>b.localW));
  const placedNodes=[];
  const bandRects=[];
  const bandX=48;
  let bandY=36;
  const paletteForKind=kind=>{
    if(kind==='site')return {fill:'#f2fbfb',stroke:'#99d5d7',text:'#0f5c60'};
    if(kind==='building')return {fill:'#f8f6ff',stroke:'#ccc0f8',text:'#4c33b8'};
    return {fill:'#f8fafc',stroke:'#cbd5e1',text:'#475569'};
  };
  const bandsSvg=prepared.map(b=>{
    const pal=paletteForKind(b.kind);
    const y=bandY;
    const h=b.localH;
    bandRects.push({x:bandX,y,w:commonBandW,h});
    b.localNodes.forEach(n=>{
      placedNodes.push({...n,x:n.x-b.minX+bandX+padX,y:n.y-b.minY+y+padTop});
    });
    bandY+=h+bandGap;
    const title=`${b.label} · ${b.localNodes.length} node${b.localNodes.length===1?'':'s'}`;
    return `<g>
      <rect x="${bandX}" y="${y}" width="${commonBandW}" height="${h}" rx="14" fill="${pal.fill}" stroke="${pal.stroke}" stroke-width="1.4"/>
      <text x="${bandX+18}" y="${y+26}" font-family="Arial, sans-serif" font-size="12" font-weight="700" letter-spacing="0.2" fill="${pal.text}">${escape(title)}</text>
    </g>`;
  }).join('');
  const outerPad=36;
  const left=bandX-outerPad;
  const top=Math.min(...bandRects.map(r=>r.y))-outerPad;
  const right=bandX+commonBandW+outerPad;
  const bottom=Math.max(...bandRects.map(r=>r.y+r.h))+outerPad;
  return {
    nodes:placedNodes,
    bandsSvg,
    box:{left,top,width:right-left,height:bottom-top},
    nodeBandKey,
    usedBands:true
  };
}
function renderCardSvg(n){
  if(n.artifactKind){
    const isDrawing=Boolean(n.isDrawingStage);
    const role=isDrawing?'Drawing Stage':n.artifactKind==='image-reference'?'Image / Reference':n.artifactKind==='architectural-proposition'?'Architectural Proposition':'Reasoning Summary';
    const cardFill=isDrawing?'#2b2117':'#1d2730';
    const cardStroke=isDrawing?'#e09f3e':'#73b5b4';
    const headerFill=isDrawing?'#fef3c7':'#a5dcda';
    const excerptFill=isDrawing?'#f3dfb8':'#c5d8dc';
    const label=wrapText(n.label,n.w-28,'600 13px Arial').slice(0,3);
    const image=/^data:image\/(?:png|jpeg|webp);base64,/.test(n.imageData||'')?`<image x="12" y="66" width="${n.w-24}" height="${Math.max(75,n.h-112)}" preserveAspectRatio="xMidYMid meet" href="${escape(n.imageData)}"/>`:'';
    const scopeTag=n.scopeTag?`<text x="${n.w-14}" y="23" text-anchor="end" fill="${escape(n.scopeTagDarkColor||'#c4b5fd')}" font-size="10" font-weight="700" font-family="Arial">${escape(n.scopeTag)}</text>`:'';
    return `<g transform="translate(${n.x},${n.y})"><rect width="${n.w}" height="${n.h}" rx="12" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1.5"/>
    <text x="14" y="23" fill="${headerFill}" font-size="12" font-weight="700" font-family="Arial">${escape(role)}</text>${scopeTag}
    ${textLines(label,14,43,15,'font-family="Arial" font-size="13" fill="#f4f8f8"')}
    ${image||textLines(wrapText(n.excerpt||'Recorded reasoning digest',n.w-26,'12px Arial').slice(0,7),14,92,18,`font-family="Arial" font-size="12" fill="${excerptFill}"`)}</g>`;
  }
  const c=TYPES[n.type]||TYPES.note;
  const label=wrapText(n.label,n.w-30,'600 13px Arial');
  const role=wrapText(n.role,n.w-34,'700 11px Arial');
  const labelY=24+(role.length-1)*13+25;
  const h=n.h;
  const status=n.rejected?'Rejected':n.locked?'Locked':n.status;
  const scopeTag=n.scopeTag?`<text x="${n.w-14}" y="${h-12}" text-anchor="end" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="${escape(n.scopeTagColor||'#5b46c4')}">${escape(n.scopeTag)}</text>`:'';
  return `<g transform="translate(${n.x},${n.y})" opacity="${n.rejected?'.54':'1'}">
    <rect width="${n.w}" height="${h}" rx="12" fill="#ffffff" stroke="${c}" stroke-opacity="${n.selected?'.75':'.30'}" stroke-width="${n.selected?2.2:1}"/>
    <rect width="5" height="${h-20}" x="0" y="10" rx="2.5" fill="${c}"/>
    ${textLines(role,16,22,13,`font-family="Arial, sans-serif" font-weight="700" font-size="11" fill="${c}"`)}
    ${textLines(label,16,labelY,19,`font-family="Arial, sans-serif" font-weight="600" font-size="13" fill="#1e293b"`)}
    ${status?`<text x="16" y="${h-12}" font-family="Arial, sans-serif" font-size="10" fill="#697384">${escape(status)}</text>`:''}
    ${scopeTag}
  </g>`;
}
function renderLegendStripSvg(width,y,{hasDrawingStages=false,includeRejected=true,hasCrossMap=false}={}){
  const items=[
    ['Input',TYPES.input],
    ['Interpretation',TYPES.interpretation],
    ['Grounding',TYPES.grounding],
    ['Spatial consequence',TYPES.consequence],
    ['Evaluation',TYPES.evaluation],
    ['Goal',TYPES.goal]
  ];
  if(hasDrawingStages)items.push(['Drawing Stage','#e09f3e']);
  let cx=32;
  const nodeParts=items.map(([label,color])=>{
    const estW=Math.ceil(label.length*6.2)+26;
    const part=`<g transform="translate(${cx},${y+23})"><rect width="10" height="10" rx="3" y="-8" fill="${color}"/><text x="15" y="1" font-family="Arial, sans-serif" font-size="10.5" fill="#475569">${escape(label)}</text></g>`;
    cx+=estW;
    return part;
  }).join('');
  cx+=14;
  const wireItems=[['Active','', '#5b667a', 2.2]];
  wireItems.push(['Provisional','6 4','#64748b',2]);
  if(includeRejected)wireItems.push(['Rejected','3 4','#94a3b8',1.6]);
  if(hasCrossMap)wireItems.push(['Cross-map','','#0f766e',2.6]);
  const wireParts=wireItems.map(([label,dash,color,sw])=>{
    const estW=Math.ceil(label.length*6.2)+38;
    const part=`<g transform="translate(${cx},${y+23})"><line x1="0" y1="-3" x2="22" y2="-3" stroke="${color}" stroke-width="${sw}"${dash?` stroke-dasharray="${dash}"`:''}/><text x="27" y="1" font-family="Arial, sans-serif" font-size="10.5" fill="#475569">${escape(label)}</text></g>`;
    cx+=estW;
    return part;
  }).join('');
  return `<g><line x1="24" y1="${y}" x2="${width-24}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>${nodeParts}${wireParts}</g>`;
}
function svgSnapshot({surface,edges,projectEdges=[],projectName,viewLabel,frameworkLabel,omitRejected=false,arrange=true}){
  const original=nodeData(surface);
  const filtered=omitRejected?original.filter(n=>!n.rejected):original;
  if(!filtered.length)throw Error('No nodes remain with these export settings. Uncheck Hide rejected pathways.');
  const nodeIds=new Set(filtered.map(n=>n.id));
  const pathById=new Map([...edges.querySelectorAll('path.trace-edge:not(.draft-connection)')].map(p=>[p.dataset.edgeId,p]));
  const edgeData=projectEdges.filter(e=>nodeIds.has(e.source)&&nodeIds.has(e.target)&&(!omitRejected||e.status!=='rejected')&&pathById.has(e.id));
  const nodes=arrange?presentationLayout(filtered,edgeData):filtered;
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const box=boundsFor(nodes),width=Math.ceil(box.width),height=Math.ceil(box.height+66);
  const title=String(projectName||'TRACEWORK reasoning map');
  const wires=edgeData.map(e=>{
    const p=pathById.get(e.id),st=getComputedStyle(p);
    const d=arrange?wireCurve(byId.get(e.source),byId.get(e.target)):p.getAttribute('d');
    if(!d)return '';
    // Export the visual status texture and pilot recurrence grade actually shown on the canvas.
    const width=Math.max(1,Math.min(5,parseFloat(st.strokeWidth)||2.1));
    const opacity=Math.max(.2,Math.min(1,parseFloat(st.opacity)||.85));
    return `<path d="${escape(d)}" fill="none" stroke="${escape(st.stroke&&st.stroke!=='none'?st.stroke:'#798293')}" stroke-width="${width}" opacity="${opacity}"${st.strokeDasharray&&st.strokeDasharray!=='none'?` stroke-dasharray="${escape(st.strokeDasharray)}"`:''}/>`;
  }).join('');
  const cards=nodes.map(n=>renderCardSvg(n)).join('');
  const contentH=Math.max(height,...nodes.map(n=>n.y+n.h-box.top+48));
  const mode=arrange?'Auto-arranged export':'Current layout';
  const rejection=omitRejected?' • Rejected pathways hidden':'';
  const markup=`<svg xmlns="${SVGNS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${contentH}" viewBox="0 0 ${width} ${contentH}" role="img" aria-label="${escape(title)}">
  <rect width="100%" height="100%" fill="#ffffff"/>
  <text x="32" y="29" font-family="Arial,sans-serif" font-size="18" font-weight="700" fill="#24283b">${escape(title)}</text>
  <text x="32" y="48" font-family="Arial,sans-serif" font-size="11" fill="#64748b">TRACEWORK • ${escape(viewLabel)} • ${escape(frameworkLabel)} • ${mode}${rejection} • ${nodes.length} nodes</text>
  <g transform="translate(${-box.left},${-box.top+66})">${wires}${cards}</g>
  </svg>`;
  return {svg:markup,width,height:contentH,count:nodes.length,hiddenCount:original.length-filtered.length,wireCount:edgeData.length,nodeIds:nodes.map(n=>n.id),edgeIds:edgeData.map(e=>e.id),viewLabel,title,fileSuffix:'map'};
}
function signalStrokeWidth(band){
  if(band==='frequent')return 3.2;
  if(band==='observed')return 2.5;
  if(band==='limited')return 1.9;
  if(band==='unseen')return 1.5;
  return 2.1;
}
function stateNodeData(rawNodes,roleResolver,scopeTagResolver=null){
  return rawNodes.map((n,idx)=>{
    const label=String(n?.label||'').trim()||'Untitled reasoning move';
    const resolved=roleResolver?roleResolver(n):'';
    const role=String(resolved||n?.type||'Node').trim();
    const rawTag=scopeTagResolver?scopeTagResolver(n):'';
    const scopeTag=typeof rawTag==='object'&&rawTag?String(rawTag.label||'').trim():String(rawTag||'').trim();
    const scopeTagColor=typeof rawTag==='object'&&rawTag&&rawTag.color?String(rawTag.color):'#5b46c4';
    const scopeTagDarkColor=typeof rawTag==='object'&&rawTag&&rawTag.darkColor?String(rawTag.darkColor):'#c4b5fd';
    const isDrawingStage=Boolean(n?.meta?.drawingStageId);
    const artifactKind=String(n?.meta?.artifactKind||'');
    const w=Math.max(220,Number(n?.meta?.cardWidth)||(artifactKind?320:236));
    const h=artifactKind
      ?Math.max(220,Number(n?.meta?.cardHeight)||260)
      :Math.max(96,36+wrapText(role,w-34,'700 11px Arial').length*13+wrapText(label,w-30,'600 13px Arial').length*19+28);
    const rawX=Number(n?.x),rawY=Number(n?.y);
    const fallbackX=(idx%4)*290;
    const fallbackY=Math.floor(idx/4)*170;
    return {
      id:String(n?.id||''),
      type:String(n?.type||'note'),
      label,
      role,
      scopeTag,
      scopeTagColor,
      scopeTagDarkColor,
      status:n?.status==='provisional'?'Provisional':n?.status==='rejected'?'Rejected':'',
      x:Number.isFinite(rawX)?rawX:fallbackX,
      y:Number.isFinite(rawY)?rawY:fallbackY,
      w,h,
      rejected:n?.status==='rejected',
      selected:false,
      locked:Boolean(n?.meta?.locked),
      artifactKind,
      isDrawingStage,
      imageData:String(n?.meta?.imageData||''),
      excerpt:String(n?.meta?.excerpt||n?.meta?.summary||'')
    };
  });
}
export function createStateMapSnapshot({
  nodes:rawNodes=[],
  edges:rawEdges=[],
  projectName='',
  viewLabel='Site Analysis Map',
  frameworkLabel='TRACEWORK Grammar',
  omitRejected=false,
  arrange=true,
  scopeBadge='SITE ANALYSIS MAP',
  scopeAccent='#0d7377',
  scopeBadgeBg='#e6f4f4',
  scopeBadgeText='#0f5c60',
  subtitle='',
  includeLegend=true,
  fileSuffix='site-map',
  emptyMessage='',
  roleResolver=null,
  scopeTagResolver=null,
  bandResolver=null,
  crossMapResolver=null,
  signalResolver=null,
  showWireSignals=true
}={}){
  const original=stateNodeData(rawNodes,roleResolver,scopeTagResolver);
  const filtered=omitRejected?original.filter(n=>!n.rejected):original;
  if(!filtered.length)throw Error(emptyMessage||'No nodes remain with these export settings. Uncheck Hide rejected pathways.');
  const nodeIds=new Set(filtered.map(n=>n.id));
  const rawById=new Map(rawNodes.map(n=>[n.id,n]));
  const edgeData=rawEdges.filter(e=>nodeIds.has(e.source)&&nodeIds.has(e.target)&&(!omitRejected||e.status!=='rejected'));
  const banded=bandResolver?bandedPresentationLayout(filtered,edgeData,rawById,bandResolver,arrange):null;
  const nodes=banded?banded.nodes:(arrange?presentationLayout(filtered,edgeData):filtered);
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const box=banded?banded.box:boundsFor(nodes);
  const bandsSvg=banded?banded.bandsSvg:'';
  const nodeBandKey=banded?banded.nodeBandKey:null;
  const edgeEntries=edgeData.map(e=>{
    const srcRaw=rawById.get(e.source),tgtRaw=rawById.get(e.target);
    const crossInfo=crossMapResolver?crossMapResolver(e,srcRaw,tgtRaw):null;
    return {e,srcRaw,tgtRaw,isCrossMap:Boolean(crossInfo?.isCrossMap),relationNote:String(crossInfo?.relationNote||'').trim()};
  });
  const hasCrossMap=edgeEntries.some(x=>x.isCrossMap);
  const orderedEdges=[...edgeEntries.filter(x=>!x.isCrossMap),...edgeEntries.filter(x=>x.isCrossMap)];
  const headerH=includeLegend?(subtitle?96:78):66;
  const footerH=includeLegend?54:0;
  const minWidth=includeLegend?(hasCrossMap?1080:980):0;
  const width=Math.max(Math.ceil(box.width),minWidth);
  const contentOffsetX=includeLegend && width>Math.ceil(box.width)?Math.round((width-box.width)/2):0;
  const pillParts=[];
  const wires=orderedEdges.map(({e,srcRaw,tgtRaw,isCrossMap,relationNote})=>{
    const a=byId.get(e.source),b=byId.get(e.target);
    if(!a||!b)return '';
    const diffBand=Boolean(nodeBandKey && nodeBandKey.get(a.id)!==nodeBandKey.get(b.id));
    const geom=(isCrossMap&&diffBand)?crossBandWireGeometry(a,b):null;
    const d=geom?geom.d:wireCurve(a,b);
    const status=e.status||'active';
    const stroke=isCrossMap?(status==='rejected'?'#94a3b8':'#0f766e'):(status==='rejected'?'#94a3b8':status==='provisional'?'#64748b':'#5b667a');
    const dash=status==='provisional'?'7 5':status==='rejected'?'3 4':'';
    const opacity=status==='rejected'?0.45:isCrossMap?0.92:status==='provisional'?0.8:0.88;
    let sw=2.1;
    if(showWireSignals && signalResolver){
      const sig=srcRaw&&tgtRaw?signalResolver(srcRaw,tgtRaw):null;
      if(sig?.band)sw=signalStrokeWidth(sig.band);
    }
    if(isCrossMap)sw=Math.max(2.4,sw);
    if(isCrossMap && relationNote){
      const trimmed=relationNote.length>28?`${relationNote.slice(0,27)}…`:relationNote;
      const pillText=`⇄ ${trimmed}`;
      const pillW=Math.max(66,Math.ceil(pillText.length*5.8)+18);
      const pillH=18;
      let mid;
      if(geom){
        mid=cubicMidpoint(geom.x1,geom.y1,geom.cx1,geom.cy1,geom.cx2,geom.cy2,geom.x2,geom.y2);
      }else{
        const x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2;
        const dx=Math.max(50,Math.abs(x2-x1)*.45),direction=x2>=x1?1:-1;
        mid=cubicMidpoint(x1,y1,x1+dx*direction,y1,x2-dx*direction,y2,x2,y2);
      }
      pillParts.push(`<g transform="translate(${Math.round(mid.x)},${Math.round(mid.y)})"><rect x="${-pillW/2}" y="${-pillH/2}" width="${pillW}" height="${pillH}" rx="9" fill="#e6f4f4" stroke="#0f766e" stroke-width="1"/><text x="0" y="3.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#0f5c60">${escape(pillText)}</text></g>`);
    }
    return `<path d="${escape(d)}" fill="none" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
  }).join('');
  const cards=nodes.map(n=>renderCardSvg(n)).join('');
  const graphBottom=Math.max(Math.ceil(box.height),...nodes.map(n=>n.y+n.h-box.top+48));
  const contentH=graphBottom+headerH+footerH;
  const mode=arrange?'Auto-arranged export':'Saved layout';
  const rejection=omitRejected?' • Rejected pathways hidden':'';
  const title=String(projectName||'TRACEWORK Reasoning Map');
  const badgeText=String(scopeBadge||'SITE ANALYSIS MAP').toUpperCase();
  const badgeW=Math.max(120,Math.ceil(badgeText.length*6.8)+22);
  const crossSummary=hasCrossMap?` • ${edgeEntries.filter(x=>x.isCrossMap).length} cross-map`:'';
  const headerSvg=includeLegend
    ?`<rect x="0" y="0" width="${width}" height="4" fill="${escape(scopeAccent)}"/>
      <rect x="32" y="16" width="${badgeW}" height="18" rx="9" fill="${escape(scopeBadgeBg)}" stroke="${escape(scopeAccent)}" stroke-opacity="0.35" stroke-width="1"/>
      <text x="${32+badgeW/2}" y="28.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="700" letter-spacing="0.4" fill="${escape(scopeBadgeText)}">${escape(badgeText)}</text>
      <text x="32" y="55" font-family="Arial, sans-serif" font-size="19" font-weight="700" fill="#1e293b">${escape(title)}</text>
      ${subtitle?`<text x="32" y="72" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="${escape(scopeBadgeText)}">${escape(subtitle)}</text>`:''}
      <text x="32" y="${subtitle?86:70}" font-family="Arial, sans-serif" font-size="11" fill="#64748b">TRACEWORK • ${escape(frameworkLabel)} • ${mode}${rejection} • ${nodes.length} node${nodes.length===1?'':'s'} • ${edgeData.length} connection${edgeData.length===1?'':'s'}${crossSummary}</text>
      <line x1="24" y1="${headerH-4}" x2="${width-24}" y2="${headerH-4}" stroke="#e2e8f0" stroke-width="1"/>`
    :`<text x="32" y="29" font-family="Arial,sans-serif" font-size="18" font-weight="700" fill="#24283b">${escape(title)}</text>
      <text x="32" y="48" font-family="Arial,sans-serif" font-size="11" fill="#64748b">TRACEWORK • ${escape(viewLabel)} • ${escape(frameworkLabel)} • ${mode}${rejection} • ${nodes.length} nodes${crossSummary}</text>`;
  const hasDrawingStages=nodes.some(n=>n.isDrawingStage);
  const footerSvg=includeLegend?renderLegendStripSvg(width,contentH-footerH,{hasDrawingStages,includeRejected:!omitRejected,hasCrossMap}):'';
  const markup=`<svg xmlns="${SVGNS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${contentH}" viewBox="0 0 ${width} ${contentH}" role="img" aria-label="${escape(title)} — ${escape(viewLabel)}">
  <rect width="100%" height="100%" fill="#ffffff"/>
  ${headerSvg}
  <g transform="translate(${-box.left+contentOffsetX},${-box.top+headerH})">${bandsSvg}${wires}${cards}${pillParts.join('')}</g>
  ${footerSvg}
  </svg>`;
  return {svg:markup,width,height:contentH,count:nodes.length,hiddenCount:original.length-filtered.length,wireCount:edgeData.length,nodeIds:nodes.map(n=>n.id),edgeIds:edgeData.map(e=>e.id),viewLabel,title,fileSuffix:fileSuffix||'site-map'};
}
export function createMapSnapshot({surface,edges,projectEdges=[],projectName,viewLabel,frameworkLabel,omitRejected=false,arrange=true}){
  return svgSnapshot({surface,edges,projectEdges,projectName,viewLabel,frameworkLabel,omitRejected,arrange});
}
export function exportMapSVG(snap){
  const suffix=snap.fileSuffix||'map';
  saveBlob(new Blob([snap.svg],{type:'image/svg+xml;charset=utf-8'}),`${safeName(snap.title)}-${suffix}.svg`);
}
export function exportMapJSON(data,filename='TRACEWORK-map.json'){
  saveBlob(new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}),filename);
}
export async function exportMapPNG(snap,{scale=2}={}){
  const suffix=snap.fileSuffix||'map';
  let k=Math.min(scale,8192/Math.max(snap.width,snap.height),Math.sqrt(24_000_000/(snap.width*snap.height)));
  k=Math.max(.1,k);
  const canvas=document.createElement('canvas');canvas.width=Math.round(snap.width*k);canvas.height=Math.round(snap.height*k);
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Browser could not create the image canvas.');
  const url=URL.createObjectURL(new Blob([snap.svg],{type:'image/svg+xml;charset=utf-8'}));
  try{
    const img=new Image();img.decoding='sync';await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('SVG could not be rendered into PNG.'));img.src=url;});
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
    if(!blob)throw Error('PNG generation failed.');saveBlob(blob,`${safeName(snap.title)}-${suffix}.png`);
  }finally{URL.revokeObjectURL(url);}
}
export function exportMapPDF(snap){
  // Print the SVG as native vector graphics; Chrome keeps lines/text scalable.
  // A user gesture opens the window; choose 'Save as PDF' in the print dialog.
  const win=window.open('','_blank');if(!win)throw Error('Allow pop-ups for this site to export a vector PDF.');
  const html=`<!doctype html><html><head><meta charset="utf-8"><title>${escape(snap.title)} - TRACEWORK map PDF</title><style>
  @page{size:A3 landscape;margin:9mm}
  html,body{margin:0;background:white;font-family:Arial,sans-serif}main{width:100%;height:auto}
  main svg{width:100%;height:auto;display:block;max-width:100%;max-height:188mm}
  .hint{padding:12px 16px;font-size:13px;color:#445;max-width:900px}
  @media print{.hint{display:none}main svg{max-height:275mm}}
  </style></head><body><div class="hint">Vector PDF: choose <strong>Save as PDF</strong> in the print dialog. Use A3 landscape for dense maps. Close this tab after saving.</div><main>${snap.svg}</main><script>window.addEventListener('load',()=>setTimeout(()=>window.print(),300));<\/script></body></html>`;
  win.document.open();win.document.write(html);win.document.close();
  return true;
}
