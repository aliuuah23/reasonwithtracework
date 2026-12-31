// Research fallback for any node: informed search suggestions are NOT verified citations.
// Keep this separate from the curated architectural drawings and project precedents.
const groups=[
 ['Flexibility & Adaptation',/\b(?:flexib(?:le|ility)|adapt(?:able|ation)|movable|modular|transform(?:able|ation)?|reconfigur\w*|rearrang\w*|multi.?use|different uses?|multiple uses?|loose.?fit|demountable|temporary|without.{0,30}move|fixed.{0,25}mov\w*)\b/i,'adaptable architecture open building flexible spaces'],
 ['Learning & Civic Institutions',/\b(?:learning|hall|workshop|school|campus|library|studio|classroom|civic|hub|community|cultural|gallery|museum|education(?:al)?)\b/i,'learning hall civic architecture flexible educational spaces'],
 ['Urban Precinct & Estate Planning',/\b(?:zoning|master\s*plan|precinct|estate|district|mixed.?use|campus|waterfront|corridor|density|gpr|setback|public realm|forecourt|plaza|urban)\b/i,'urban precinct master planning mixed use estate design'],
 ['Regulatory & Environmental Codes',/\b(?:ura|bca|scdf|pub|lta|nparks|pops|lush|gfa|green mark|abc waters|walk2ride|barrier.?free|fire code|accessib(?:le|ility)|universal design|regulat(?:ion|ory)|statutory|code)\b/i,'Singapore building regulations URA BCA urban design guidelines'],
 ['Circulation & Access',/\b(?:circulation|access(?:ible|ibility)?|movement|flow|wayfinding|pedestrian|route|path|approach|transition|entry|egress|uninterrupted)\b/i,'architectural circulation wayfinding accessibility spatial sequence'],
 ['Privacy & Visibility',/\b(?:privacy|private|public|visibility|sightline|visual|permeab(?:le|ility)|enclos(?:e|ure)|threshold|exposure|screen(?:ing)?|partition)\b/i,'architecture privacy gradient visibility threshold spatial boundaries'],
 ['Structure & Assembly',/\b(?:structur|column|beam|span|cantilever|material|concrete|steel|timber|assembly|joinery|support|foundation|grid|core)\b/i,'architectural structural systems construction detailing building assembly'],
 ['Light & Environmental Performance',/\b(?:daylight|sunlight|shade|shadow|thermal|ventilat|wind|cooling|rain|climate|energy|glare|facade|façade|shelter(?:ed)?|canopy|trees?|tropical)\b/i,'architecture passive design daylight ventilation environmental performance'],
 ['Occupation & Social Space',/\b(?:seat|gather|social|occup|individual|group|communal|comfort|student|informal|shared|interaction|intergenerational)\b/i,'architecture space use behaviour seating social learning environments'],
 ['Spatial Form & Relationships',/\b(?:void|volume|height|scale|mass|geometry|orientation|adjacen|layer|zone|room|boundary|density|proportion|courtyard|atrium|terrace|podium)\b/i,'architectural spatial organisation adjacency proportion form'],
 ['Acoustics & Sensory Experience',/\b(?:sound|noise|acoustic|quiet|sensory|tactile|smell|texture|reverberat)\b/i,'architectural acoustics sensory experience spatial design']
];
const stop=new Set(('a an and the or but because if as into of in on at to for from by with within without should be is are was were want wants need needs make makes use uses using create creating provide provides possible could would will this that these those our their his her its it i we they you my have has had more less different degree degrees design designing architecture architectural building buildings project projects site sites node brief proposal thing something space spaces example examples overall detail better perhaps maybe approximately potential significant specific useful necessary certain standard relatively clearly future previous alternate selected updated supported unknown important visual graphical requiring require requires required itself themselves himself herself myself yourself move moves moving moved rather instead whether through across around between during before after above below under over again still even only just very really actually simply especially generally usually often always never every each both either neither such same other another many much most some several various allow allows allowing enable enables enabling ensure ensures support supports supporting involve involves include includes relate relates related refer refers means meaning based used work works working must shall might cannot does remains remain remaining become becomes becoming keep keeps keeping stay stays staying test shared quick tracework fictional adhere requirements lead leads consequences interpretations wording sentence').split(' '));
const domainTerms=new Set(('courtyard atrium colonnade canopy vestibule foyer lobby mezzanine terrace podium arcade facade louver louvre shading ventilation daylight skylight acoustics threshold partition screen corridor ramp stair bridge skybridge plaza forecourt precinct estate district waterfront campus library workshop gallery museum school classroom civic hub housing industrial logistics greenery bioswale swale drainage promenade boardwalk streetscape').split(' '));
const contextCluePatterns=[
 [/\bsingapore\b|\bura\b|\bbca\b|\bhdb\b|\bjtc\b|\bpunggol\b|\bjurong\b|\btampines\b|\bwoodlands\b|\bwoodleigh\b|\bsungei kadut\b/i,'Singapore'],
 [/\blearning hall\b/i,'learning hall'],
 [/\bwaterfront\b/i,'waterfront'],
 [/\bprecinct\b/i,'precinct'],
 [/\bcampus\b/i,'campus'],
 [/\bmixed.?use\b/i,'mixed-use'],
 [/\bcourtyard\b/i,'courtyard'],
 [/\bindustrial\b/i,'industrial estate'],
 [/\bhub\b/i,'civic hub'],
 [/\blibrary\b/i,'library'],
 [/\bworkshop\b/i,'workshop']
];
const title=s=>String(s||'').replace(/\b\w/g,v=>v.toUpperCase());
const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const scholar=query=>'https://scholar.google.com/scholar?q='+encodeURIComponent(query);
const book=query=>'https://books.google.com/books?q='+encodeURIComponent(query);
const projects=query=>'https://www.google.com/search?q='+encodeURIComponent('site:archdaily.com '+query);

function extractProjectClue(projectContext=''){
 const raw=String(projectContext||'');
 if(!raw.trim())return '';
 const matched=[];
 for(const [re,label] of contextCluePatterns){
   if(re.test(raw) && !matched.includes(label))matched.push(label);
   if(matched.length>=2)break;
 }
 return matched.join(' ');
}

function enrichQuery(baseQuery,clue){
 if(!clue)return baseQuery;
 const lower=baseQuery.toLowerCase();
 const additions=clue.split(/\s+/).filter(w=>w.length>2 && !lower.includes(w.toLowerCase()));
 return additions.length?`${baseQuery} ${additions.slice(0,2).join(' ')}`:baseQuery;
}

export function suggestResearch(text,limitOrOpts=5){
 const opts=(limitOrOpts && typeof limitOrOpts==='object')?limitOrOpts:{limit:limitOrOpts};
 const limit=Number(opts.limit)>0?Number(opts.limit):5;
 const ctx=opts.context||{};
 const rawNode=String(text||'').trim().slice(0,600);
 const primaryRaw=String(ctx.primaryText||rawNode).trim().slice(0,900);
 const projectRaw=String(ctx.projectContext||'').trim().slice(0,1200);
 const clue=extractProjectClue(`${ctx.projectTitle||''} ${projectRaw}`);

 const seenLabels=new Set();
 const items=[];
 const pushGroup=([label,_,query])=>{
   if(seenLabels.has(label)||items.length>=limit)return;
   seenLabels.add(label);
   items.push({label,query:enrichQuery(query,clue),kind:'topic'});
 };

 // 1. Topics matching the node + linked phrase first
 for(const g of groups){
   if(g[1].test(primaryRaw))pushGroup(g);
 }
 // 2. Fill remaining slots with topics matching the open project context
 if(items.length<limit && projectRaw){
   for(const g of groups){
     if(g[1].test(projectRaw))pushGroup(g);
   }
 }
 // 3. Only extract real architectural/domain terms (never generic English filler words)
 if(items.length<limit){
   const sourceWords=`${primaryRaw} ${projectRaw}`.toLowerCase().match(/[a-zÀ-ž][a-zÀ-ž-]{3,}/g)||[];
   for(const raw of sourceWords){
     if(items.length>=limit)break;
     const w=raw.replace(/-$/,'');
     if(stop.has(w)||!domainTerms.has(w))continue;
     const lbl=title(w);
     if(seenLabels.has(lbl)||items.some(item=>item.label.toLowerCase().includes(w)))continue;
     seenLabels.add(lbl);
     items.push({label:lbl,query:enrichQuery(`architecture ${w} spatial precedent`,clue),kind:'keyword'});
   }
 }
 if(!items.length){
   items.push({label:'Spatial Interpretation',query:enrichQuery('architecture spatial interpretation design reasoning',clue),kind:'general'});
 }
 return items.slice(0,limit).map(item=>({...item,scholar:scholar(item.query),books:book(item.query),projects:projects(item.query)}));
}

export function researchMarkup(text,{compact=false,context=null}={}){
 const rows=suggestResearch(text,{limit:compact?3:5,context});
 return `<section class="spatial-research-fallback" aria-label="Further reading suggestions"><h4>Architectural Keywords & Suggested Readings</h4><p class="spatial-research-disclaimer">Relevant architectural topics inferred from this node and project context. These are <strong>external search links</strong>, not verified articles or evidence of a correct design.</p><div class="spatial-research-items">${rows.map(row=>`<article class="spatial-research-item"><strong>${esc(row.label)}</strong><div class="spatial-research-links"><a href="${row.scholar}" target="_blank" rel="noopener noreferrer">Scholarly readings ↗</a><a href="${row.books}" target="_blank" rel="noopener noreferrer">Books ↗</a><a href="${row.projects}" target="_blank" rel="noopener noreferrer">Built examples ↗</a></div></article>`).join('')}</div></section>`;
}
