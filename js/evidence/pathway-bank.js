let cache=null;
export async function loadPathways(){
  if(cache)return cache;
  try{
    const r=await fetch('./data/pathways.json?v=g8-sg-repository');
    if(!r.ok)throw new Error(`HTTP ${r.status}`);
    const data=await r.json();
    cache=Array.isArray(data)?data:[];
  }catch(e){
    console.warn('Reference pathways unavailable; workspace remains usable.',e);
    cache=[];
  }
  return cache;
}

const MODULE_DISPLAY_LABELS={M1:'urban',M2:'regulatory',M3:'estate',M4:'building',M5:'empirical'};

function pathwaySearchText(p){
  const tags=Array.isArray(p.tags)?p.tags.join(' '):'';
  const steps=Array.isArray(p.steps)?p.steps.map(s=>s.text).join(' '):'';
  const modLabel=MODULE_DISPLAY_LABELS[p.module]||'';
  return `${p.concept||''} ${p.source||''} ${p.module||''} ${modLabel} ${p.scale||''} ${p.clause||''} ${p.input||''} ${p.interpretiveDemand||''} ${tags} ${steps}`.toLowerCase();
}

export async function searchPathways(query=''){
  const all=await loadPathways();
  const q=query.trim().toLowerCase();
  if(!q)return all;
  const tokens=q.split(/\s+/).filter(Boolean);
  return all.filter(p=>{
    const hay=pathwaySearchText(p);
    return tokens.every(t=>hay.includes(t));
  });
}

export async function findRelatedPathways(term){
  const all=await loadPathways();
  const q=String(term||'').trim().toLowerCase();
  if(!q)return [];
  const words=q.split(/[^a-z0-9]+/).filter(w=>w.length>=3);
  return all.map((p,index)=>{
    let score=0;
    const concept=String(p.concept||'').toLowerCase();
    const tags=(Array.isArray(p.tags)?p.tags:[]).map(t=>String(t).toLowerCase());
    const hay=pathwaySearchText(p);
    if(concept.includes(q)||q.includes(concept))score+=10;
    for(const w of words){
      if(concept.includes(w))score+=4;
      else if(tags.some(t=>t===w||t.includes(w)))score+=3;
      else if(hay.includes(w))score+=1;
    }
    return {p,score,index};
  }).filter(x=>x.score>0)
    .sort((a,b)=>b.score-a.score||a.index-b.index)
    .slice(0,4)
    .map(x=>x.p);
}

// Brief-scoped cue ranking. Transparent keyword, tag, and concept matching —
// NOT AI semantic inference and NOT a claim that regulatory starters come from this project.
const CUES = {
  flexibility: ['flexib','adapt','reconfig','multi-use','multiple use','different use','changing','change','movable','seat','twenty additional','20 additional','loose-fit','demountable'],
  privacy: ['privac','private','individual','alone','quiet','focus','isolat','retreat','exposure','acoustic','screen'],
  community: ['communit','group','gather','social','interact','collectiv','shared','encounter','civic','hub','intergenerational'],
  shelter: ['shelter','roof','canopy','rain','shade','sun','heat','weather','outdoor','ventilat','climat','tropical','breeze'],
  threshold: ['threshold','transition','movement','route','circulat','access','approach','entrance','entry','unobstruct','pathway','pedestrian','between','wayfinding'],
  regulatory: ['ura','bca','scdf','pub','lta','nparks','jtc','gpr','gfa','pops','lush','lra','setback','buffer','zoning','master plan','fire code','egress','fea','drainage','crest','abc waters','green mark','walk2ride','wcp','pcn','barrier-free','universal design'],
  estate: ['estate','district','precinct','campus','business park','mixed-use','pdd','punggol','jld','jurong','jid','sungei kadut','sked','kampung admiralty','tampines','woodlands','waterfront','corridor','logistics','freight']
};

function cueHit(text, cue){
  return String(text||'').toLowerCase().includes(cue);
}

function pathwayTokens(pathway){
  const out=new Set();
  const add=str=>{
    for(const t of String(str||'').toLowerCase().split(/[^a-z0-9]+/)){
      if(t.length>=3 && !STOP.has(t))out.add(t);
    }
  };
  (Array.isArray(pathway.tags)?pathway.tags:[]).forEach(t=>{
    const clean=String(t).trim().toLowerCase();
    if(clean.length>=3)out.add(clean);
  });
  add(pathway.concept);
  add(pathway.module);
  return [...out];
}

const STOP=new Set(['the','and','for','with','from','that','this','into','over','under','are','was','were','not','can','may','will','all','any','one','two','use','uses','more','less','within','without','through','between','design','building','space','site','area','level','new','high','low','via','part']);

export function rankPathwaysForBrief(items, project){
  if(!project?.brief)return [];
  const brief=String(project.brief||'')+' '+String(project.projectName||'')+' '+String(project.sitePlanningConstraints||'')+' '+String(project.siteObservations||'');
  const selected=project.hotspots?.find(h=>h.id===project.selectedHotspotId)?.text||'';
  const briefLower=brief.toLowerCase();
  const selectedLower=selected.toLowerCase();
  return items.map((pathway,index)=>{
    const conceptKey=String(pathway.concept||'').toLowerCase();
    let cues=CUES[conceptKey]||[];
    if(!cues.length && pathway.module==='M2')cues=CUES.regulatory;
    else if(!cues.length && (pathway.module==='M1'||pathway.module==='M3'))cues=[...CUES.estate,...CUES.regulatory.slice(0,12)];

    const selectedCueHits=cues.filter(c=>cueHit(selectedLower,c)).length;
    const briefCueHits=cues.filter(c=>cueHit(briefLower,c)).length;

    const tags=pathwayTokens(pathway);
    const selectedTagHits=selectedLower?tags.filter(t=>selectedLower.includes(t)).length:0;
    const briefTagHits=tags.filter(t=>briefLower.includes(t)).length;

    const selectedTotal=selectedTagHits*2+selectedCueHits;
    const briefTotal=briefTagHits*2+briefCueHits;
    const score=selectedTotal*10+briefTotal;
    const label=selectedTotal>0
      ?'Matches selected phrase'
      :briefTotal>0
        ?'Related to brief wording'
        :'Explore another interpretation';
    return {pathway,score,source:selectedTotal>0?'phrase':briefTotal>0?'brief':'other',label,index};
  }).sort((a,b)=>b.score-a.score||a.index-b.index);
}
