let cache=null;
export async function loadCaseStudies(){
  if(cache)return cache;
  try{const res=await fetch('./data/case-studies.json?v=g8-sg-repository');if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json();cache=Array.isArray(data)?data:[];}
  catch(error){console.warn('Case-study library unavailable; other reasoning tools remain usable.',error);cache=[];}
  return cache;
}

// Rank by the words the designer actually used, not by the project typology
// or the broad role of the node. A match is a comparison prompt, not a design answer.
export async function findCaseStudies({text='',type='',limit=3}={}){
  const items=await loadCaseStudies();
  const terms=new Set(expand(tokenise(text)));
  if(!terms.size)return [];
  return items.map(item=>{
    const feature=normalise(`${item.feature||''} ${(item.tags||[]).join(' ')} ${(item.moves||[]).join(' ')}`);
    const context=normalise(`${item.name||''} ${item.note||''} ${item.whyRelevant||''}`);
    const featureTokens=new Set(tokenise(feature));
    const contextTokens=new Set(tokenise(context));
    let score=0;const matched=[];
    for(const term of terms){
      const word=stem(term);
      if([...featureTokens].some(t=>stem(t)===word)){score+=4;matched.push(term);}
      else if([...contextTokens].some(t=>stem(t)===word)){score+=1;matched.push(term);}
    }
    // Require at least one actual lexical/semantic architectural feature match.
    return {...item,_score:score,_matched:[...new Set(matched)]};
  }).filter(item=>item._score>=4)
    .sort((a,b)=>b._score-a._score || b._matched.length-a._matched.length || a.name.localeCompare(b.name))
    .slice(0,limit);
}
const synonyms={
 privacy:['partition','screening','enclosure','threshold'],private:['privacy','enclosure','partition'],
 group:['gathering','community','study'],individual:['study','enclosure'],social:['community','gathering'],
 openness:['open','porosity'],open:['openness','porosity'],visible:['visual','openness'],
 flexible:['flexibility','reconfiguration','adaptability'],flexibility:['reconfiguration','adaptability'],
 adapt:['adaptability','reconfiguration'],movable:['reconfiguration','modular'],mobile:['modular','reconfiguration'],
 route:['circulation','movement'],path:['circulation','movement'],pedestrian:['movement','access','circulation'],
 access:['circulation','movement'],entry:['threshold','access'],entrance:['threshold','access'],
 seating:['seat','occupation'],seat:['seating','occupation'],bench:['seating'],
 canopy:['shelter','roof','climate'],shade:['shelter','canopy'],sheltered:['shelter','canopy'],
 modular:['module','reconfiguration'],expansion:['incremental','adaptability'],
 building:['structure'],structural:['structure'],level:['topography','floor'],
 quiet:['enclosure','study'],reading:['library','study'],noise:['enclosure','partition'],
 student:['study','learning'],students:['study','learning'],user:['occupation','programme'],
 light:['daylight','courtyard','openness'],sun:['shade','climate'],
 // G8 Singapore urban, estate & regulatory synonyms
 zoning:['district','mixed','precinct','gpr'],gpr:['zoning','plot','mixed','district'],plot:['gpr','zoning'],
 setback:['buffer','porosity','plaza'],buffer:['setback','greenery','porosity'],
 gfa:['pops','plaza','terrace'],pops:['plaza','civic','porosity','community','public'],
 plaza:['pops','civic','gathering','community','threshold'],
 lush:['skyrise','greenery','terrace','tropical'],greenery:['lush','skyrise','terrace','courtyard'],
 skyrise:['lush','greenery','terrace'],terrace:['skyrise','lush','topography'],
 accessible:['barrier','universal','ramp','access'],barrier:['accessible','universal','ramp'],ramp:['accessible','barrier','circulation'],
 fire:['egress','escape','service','access'],egress:['fire','circulation','vertical'],
 drainage:['water','swale','climate','greenery'],water:['drainage','swale','waterfront'],swale:['drainage','water','greenery'],
 walk2ride:['transit','mrt','shelter','pedestrian','movement'],transit:['mrt','walk2ride','hub','pedestrian'],
 mrt:['transit','walk2ride','hub','pedestrian'],cycling:['mobility','movement','pedestrian'],
 pcn:['greenery','corridor','cycling','ecology'],precinct:['estate','district','campus'],
 estate:['precinct','district','singapore'],district:['estate','precinct','singapore'],
 campus:['estate','district','learning','study'],industrial:['logistics','freight','service','estate'],
 mixed:['hub','podium','stacking','intergenerational'],podium:['mixed','terrace','civic','plaza'],
 grid:['structure','modular','flexibility'],core:['vertical','circulation','service'],
 service:['logistics','freight','loading'],logistics:['service','freight','industrial'],
 hub:['civic','community','mixed','intergenerational','transit'],civic:['hub','plaza','community','pops'],
 intergenerational:['hub','community','mixed','singapore'],tropical:['climate','ventilation','canopy','shading'],
 ventilation:['tropical','climate','porosity','courtyard']
};
function normalise(s){return String(s).toLowerCase();}
function stem(s){return String(s).toLowerCase().replace(/(ation|ments|ment|ings|ing|ies|es|s)$/,'');}
function tokenise(s){
 const stop=new Set(['that','this','these','those','their','from','with','into','what','which','while','there','when','where','should','could','would','space','design','building','project','will','have','they','them','make','provide','allow','also','more','less','just','than','much','overall']);
 return [...new Set(normalise(s).match(/[a-z]{4,}/g)||[])].filter(w=>!stop.has(w));
}
function expand(words){const out=new Set(words);words.forEach(w=>{for(const a of (synonyms[w]||[]))out.add(a);});return [...out];}
