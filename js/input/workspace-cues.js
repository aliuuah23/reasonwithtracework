// E4.5: Conservative site-versus-building identification for ONE shared Quick Brief.
// Uses the meaning of selected wording and its containing sentence. Designer
// edits/manual selection still take priority. Does not touch legacy D3.1 traces.
const SITE_CUES=[/pedestrian route/i,/public forecourt/i,/mature trees?/i,/afternoon shade/i,/public access/i,/site conditions?/i,/circulation/i,/public realm/i,/outdoor/i,/site route/i];
const BUILDING_CUES=[/learning hall/i,/courtyard view/i,/quiet workshop/i,/movable partitions?/i,/sheltered entrance/i,/building [ab]/i,/rooms?/i,/building entrance/i,/building programme/i,/internal/i];
const hitCount=(value,rules)=>rules.reduce((n,re)=>n+(re.test(value)?1:0),0);
export function classifyQuickBriefWording(phrase,brief='',start=0){
  const selected=String(phrase||'');
  const source=String(brief||'');
  const i=Math.max(0,Math.min(Number(start)||0,source.length));
  const left=Math.max(source.lastIndexOf('.',i-1),source.lastIndexOf('!',i-1),source.lastIndexOf('?',i-1));
  const rights=[source.indexOf('.',i),source.indexOf('!',i),source.indexOf('?',i)].filter(x=>x>=0);
  const right=rights.length?Math.min(...rights):source.length;
  const sentence=source.slice(left+1,right);
  const site=hitCount(selected,SITE_CUES)*3+hitCount(sentence,SITE_CUES);
  const building=hitCount(selected,BUILDING_CUES)*3+hitCount(sentence,BUILDING_CUES);
  // When mixed or ambiguous, do not pretend a correct architectural answer
  // has been determined. Site is merely the default review location.
  return {workspace:building>site?'building':'site',ambiguous:site===building,
    reason:building>site?'Building Design wording':site>building?'Site Analysis wording':'Review suggested workspace'};
}

export const SHARED_QUICK_TEST_BRIEF=[
  'The fictional learning site has a pedestrian route connecting a public forecourt and two learning buildings.',
  'The route should protect mature trees and provide afternoon shade for walkers.',
  'Public access must remain uninterrupted.',
  'Building A should provide a flexible learning hall with a courtyard view.',
  'Building B needs a quiet workshop with movable partitions and a sheltered entrance.',
  'Different interpretations of the site route may lead to different spatial consequences for each building.'
].join(' ');

const SHARED_TEST_PHRASES=[
  'pedestrian route','public forecourt','mature trees','afternoon shade','Public access',
  'flexible learning hall','courtyard view','quiet workshop','movable partitions','sheltered entrance'
];
export function sharedQuickTestHotspots(){
  return SHARED_TEST_PHRASES.map((wanted,index)=>{
    const start=SHARED_QUICK_TEST_BRIEF.indexOf(wanted);
    if(start<0)throw new Error('Missing shared test phrase: '+wanted);
    const scope=classifyQuickBriefWording(wanted,SHARED_QUICK_TEST_BRIEF,start);
    return {id:`shared-quick-hotspot-${index+1}`,text:wanted,start,end:start+wanted.length,
      kind:/\s/.test(wanted)?'phrase':'word',source:'suggested',
      projectWorkspace:scope.workspace,siteBriefSource:scope.workspace==='site',
      sharedBriefSource:true,sourceSnapshot:SHARED_QUICK_TEST_BRIEF,
      identificationReason:scope.reason,identificationAmbiguous:scope.ambiguous};
  });
}
