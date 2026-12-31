import { interpretationPrompt, groundingPrompt, consequencePrompt, evaluationPrompt, goalPrompt } from '../input/prompt-engine.js';
import { typeLabels } from '../core/ontology.js';
import { findRelatedPathways } from '../evidence/pathway-bank.js?v=g8-2-guidance-and-bank-polish';
import { findCaseStudies } from '../evidence/case-studies.js?v=g8-2-guidance-and-bank-polish';
import { operationalSuggestions } from '../reasoning/operational-design.js?v=g8-2-guidance-and-bank-polish';
import { spatialMiniMarkup } from '../reasoning/spatial-literacy.js?v=g8-2-guidance-and-bank-polish';
import { researchMarkup } from '../reasoning/reading-suggestions.js?v=g8-2-guidance-and-bank-polish';
import { provenanceLabel, inferLegacyProvenance, getFramework, frameworkRoleForNode, frameworkCategories, frameworkGuidance, categoryColor } from '../core/frameworks.js';
import { nodeGuidance } from '../core/node-guidance.js';
import { roleClarifications, evidenceLabel, inferredEvidenceKind } from '../core/reasoning-transparency.js';

const colors={input:'var(--input)',interpretation:'var(--interpretation)',grounding:'var(--grounding)',consequence:'var(--consequence)',evaluation:'var(--evaluation)',goal:'var(--goal)',note:'var(--note)'};

let inspectorRequest=0;
const inspectorDrafts=new Map();
function saveInspectorDraft(root){
  const key=root?.dataset?.inspectorDraftKey||root?.dataset?.inspectorKey;
  if(!key)return;
  const values={};
  root.querySelectorAll('textarea').forEach(el=>{if(el.id)values[el.id]=el.value;});
  if(Object.keys(values).length)inspectorDrafts.set(key,values);
}
function shouldRenderInspector(root,key,request,draftKey=key){
  if(request!==inspectorRequest)return false; // stale async case/precedent response
  if(root.dataset.inspectorKey===key)return false; // keep typed text, caret and focus
  saveInspectorDraft(root);
  root.dataset.inspectorKey=key;
  root.dataset.inspectorDraftKey=draftKey;
  return true;
}
function restoreInspectorDraft(root,key){
  const values=inspectorDrafts.get(root.dataset.inspectorDraftKey||key);
  if(!values)return;
  root.querySelectorAll('textarea').forEach(el=>{
    if(!el.id)return;
    if(Object.hasOwn(values,el.id))el.value=values[el.id];
    else if((el.id==='nextText'||el.id==='customInterpretation') && (Object.hasOwn(values,'nextText')||Object.hasOwn(values,'customInterpretation')))
      el.value=values.nextText??values.customInterpretation;
  });
}
export function renderEmptyInspector(){
  inspectorRequest++;
  const root=document.getElementById('inspectorContent');
  if(root.dataset.inspectorKey==='empty')return;
  saveInspectorDraft(root);root.dataset.inspectorKey='empty';root.dataset.inspectorDraftKey='empty';
  root.innerHTML=`<div class="inspector-empty"><div class="mini-trace"></div><h3>Inspect the reasoning.</h3><p>Select a hotspot or a node. TRACEWORK reveals the next useful question without deciding the answer for you.</p></div>`;
}

function cleanProjectTitle(name=''){
  return String(name||'')
    .replace(/\bTRACEWORK\s*[—–-]\s*/gi,'')
    .replace(/\([A-Z]\d+(?:\.\d+)*\)/g,'')
    .replace(/\bShared Quick Brief Test\b/gi,'')
    .replace(/\bSite\s*\+\s*Building\s*·\s*(?:Short|Long)\s*Test\b/gi,'')
    .replace(/\s+/g,' ')
    .trim();
}

export function buildGuidanceContext(item,state){
  const nodeText=String(item?.label||item?.text||'').trim();
  const tagText=Array.isArray(item?.meta?.tags)?item.meta.tags.filter(Boolean).join(' '):'';
  const isHotspot=Boolean(item && !item.type && item.text);
  let phraseText='';
  if(isHotspot){
    phraseText=String(item.text||'').trim();
  }else if(state){
    const hsById=item?.meta?.hotspotId?state.hotspots?.find(h=>h.id===item.meta.hotspotId)?.text:'';
    const branchInput=(!hsById && item?.branchId && item?.type!=='input')
      ? state.nodes?.find(n=>n.type==='input' && n.branchId===item.branchId)?.label
      : '';
    const selectedHs=(!hsById && !branchInput && state.selectedHotspotId)
      ? state.hotspots?.find(h=>h.id===state.selectedHotspotId)?.text
      : '';
    phraseText=String(hsById||branchInput||selectedHs||'').trim();
  }
  const distinctPhrase=phraseText && phraseText.toLowerCase()!==nodeText.toLowerCase()?phraseText:'';
  const projectTitle=cleanProjectTitle(state?.projectName||'');
  const siteName=String(state?.siteName||state?.siteProject?.name||'').trim();
  const siteLocation=String(state?.siteLocation||state?.siteProject?.location||'').trim();
  const buildingId=item?.meta?.buildingId||state?.activeBuildingId||state?.selectedBuildingId||'';
  const rawBuilding=buildingId?String(state?.buildings?.find(b=>b.id===buildingId)?.name||'').trim():'';
  const activeBuildingName=/^building\s+[a-z0-9]$/i.test(rawBuilding)?'':rawBuilding;
  const primaryText=[nodeText,tagText,distinctPhrase].filter(Boolean).join(' ');
  const projectContext=[
    projectTitle,
    siteName,
    siteLocation,
    activeBuildingName,
    state?.sitePlanningConstraints||'',
    state?.siteObservations||'',
    String(state?.brief||'').slice(0,800)
  ].filter(Boolean).join(' ');
  return {nodeText,phraseText:distinctPhrase,primaryText,projectTitle,siteName,siteLocation,activeBuildingName,projectContext};
}

export async function renderHotspotInspector(hotspot,state,handlers){
  const request=++inspectorRequest;
  const key=`${state?.projectId||'project'}:hotspot:${hotspot.id}:${state?.frameworkId||'tracework'}`;
  const framework=getFramework(state?.frameworkId||'tracework');
  const ctx=buildGuidanceContext(hotspot,state);
  const [related,cases]=await Promise.all([findRelatedPathways(hotspot.text),findCaseStudies({text:`${ctx.primaryText} ${hotspot.concept||''}`.trim(),context:ctx.projectContext,type:'input',limit:3})]);
  const root=document.getElementById('inspectorContent');

  if(framework.id!=='tracework' && framework.id!=='freeform'){
    const pseudo={type:'input',label:hotspot.text,meta:{source:'brief',hotspotId:hotspot.id}};
    const role=frameworkRoleForNode(pseudo,framework.id);
    const guide=frameworkGuidance(framework.id,role?.id,{sourceText:hotspot.text});
    if(!shouldRenderInspector(root,key,request))return;
    root.innerHTML=`
      <div class="inspector-head" style="--node-color:${role?.color||colors.input}"><span class="inspector-type"><i></i>Selected language · ${esc(role?.label||framework.shortLabel)}</span><h3>${esc(hotspot.text)}</h3><p>${esc(hotspot.reason||'Selected source language')}</p><button class="secondary-button compact hotspot-inspector-edit" data-edit-hotspot-selection="${esc(hotspot.id)}">✎ Edit source selection</button></div>
      <div class="framework-lens-note"><strong>${esc(framework.label)}</strong><span>${esc(framework.source||'')}</span><p>${esc(framework.description)}</p></div>
      ${frameworkNextForm({status:'active',label:hotspot.text},framework,role,guide)}
      ${roleExplanationMarkup({type:'input',label:hotspot.text,meta:{provenance:'brief',evidenceKind:'brief'}},framework,role)}
    ${spatialMiniMarkup(hotspot.text,'input',ctx)}
      ${operationalMarkup(hotspot.text,'input',framework.label,ctx)}
      ${caseStudyMarkup(cases)}
    ${researchMarkup(hotspot.text,{compact:true,context:ctx})}
      ${related.length?`<div class="inspector-section"><h4>Related pathways</h4>${related.map(r=>`<button class="choice-chip" data-related-path="${r.id}">${esc(r.concept)} · ${esc(r.steps[0].text)}</button>`).join('')}</div>`:''}`;
    restoreInspectorDraft(root,key);
    root.querySelectorAll('.spatial-open-modal').forEach(b=>{b.dataset.spatialText=hotspot.text;b.dataset.spatialType='input';});
    bindFrameworkNext(root,pseudo,framework,role,guide,(text,roleId,extra)=>handlers.onFrameworkNext?.(text,roleId,extra));
    root.querySelectorAll('[data-edit-hotspot-selection]').forEach(b=>b.onclick=()=>handlers.onEditHotspot?.(b.dataset.editHotspotSelection));
    root.querySelectorAll('[data-related-path]').forEach(b=>b.onclick=()=>handlers.onRelatedPath?.(b.dataset.relatedPath));
    root.querySelectorAll('[data-case-study]').forEach(b=>b.onclick=()=>handlers.onCaseStudy?.(b.dataset.caseStudy));
    return;
  }

  const p=await interpretationPrompt(hotspot);
  if(!shouldRenderInspector(root,key,request))return;
  root.innerHTML=`
    <div class="inspector-head" style="--node-color:${colors.input}"><span class="inspector-type"><i></i>Selected language · ${esc(hotspot.kind||(/\s/.test(hotspot.text)?'phrase':'word'))}</span><h3>${esc(hotspot.text)}</h3><p>${esc(hotspot.reason)}</p><button class="secondary-button compact hotspot-inspector-edit" data-edit-hotspot-selection="${esc(hotspot.id)}">✎ Edit source selection</button><div class="stage-progress"><span class="done"></span><span></span><span></span><span></span><span></span></div></div>
    <div class="inspector-section"><span class="guided-next-label">Next node · Interpretation</span><div class="prompt-question">${esc(p.question)}</div><div class="choice-list">${p.choices.map(c=>`<button class="choice-chip guided-direct-choice" data-interpretation="${attr(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="guided-help-note">Choose a cue if useful. It will move into the same writing field so it can be extended, qualified or rewritten before it becomes a node.</div>
    <label class="field-label">Write or Extend the Interpretation</label><div class="custom-answer guided-answer-stack"><textarea class="field-textarea" id="customInterpretation" rows="3" placeholder="Describe what this wording means in this project…"></textarea><button class="primary-button compact" id="addCustomInterpretation">Add interpretation →</button></div><div class="guided-validation" id="interpretationValidation"></div></div>
    <div class="inspector-section"><h4>Useful context to make explicit</h4><div class="node-meta-list"><div class="node-meta"><span>Who?</span><span>${esc(p.who.slice(0,2).join(' · '))}</span></div><div class="node-meta"><span>When?</span><span>${esc(p.when.slice(0,2).join(' · '))}</span></div></div></div>
    ${roleExplanationMarkup({type:'input',label:hotspot.text,meta:{provenance:'brief',evidenceKind:'brief'}},framework,null)}
    ${spatialMiniMarkup(hotspot.text,'input',ctx)}
      ${operationalMarkup(hotspot.text,'input',framework.label,ctx)}
      ${caseStudyMarkup(cases)}
    ${researchMarkup(hotspot.text,{compact:true,context:ctx})}
    ${related.length?`<div class="inspector-section"><h4>Related pathways</h4>${related.map(r=>`<button class="choice-chip" data-related-path="${r.id}">${esc(r.concept)} · ${esc(r.steps[0].text)}</button>`).join('')}</div>`:''}`;
  restoreInspectorDraft(root,key);
  root.querySelectorAll('.spatial-open-modal').forEach(b=>{b.dataset.spatialText=hotspot.text;b.dataset.spatialType='input';});
  const input=root.querySelector('#customInterpretation');
  root.querySelectorAll('[data-interpretation]').forEach(b=>b.onclick=()=>{
    root.querySelectorAll('[data-interpretation]').forEach(x=>x.classList.remove('selected'));
    b.classList.add('selected');
    const value=(b.dataset.interpretation||'').trim();
    if(value){
      // A newly selected cue replaces the prior cue/answer rather than stacking
      // suggestions into an increasingly confusing sentence.
      input.value=`${value} — `;
      input.focus();
      input.setSelectionRange?.(input.value.length,input.value.length);
    }
  });
  root.querySelectorAll('[data-edit-hotspot-selection]').forEach(b=>b.onclick=()=>handlers.onEditHotspot?.(b.dataset.editHotspotSelection));
  root.querySelector('#addCustomInterpretation').onclick=()=>{
    const val=input.value.trim();
    const validation=root.querySelector('#interpretationValidation');
    if(!val){ if(validation)validation.textContent='Choose a cue or write the interpretation you want to trace.'; input.focus(); return; }
    if(validation)validation.textContent='';
    handlers.onInterpretation(val,p);
  };
  root.querySelectorAll('[data-related-path]').forEach(b=>b.onclick=()=>handlers.onRelatedPath?.(b.dataset.relatedPath));
  root.querySelectorAll('[data-case-study]').forEach(b=>b.onclick=()=>handlers.onCaseStudy?.(b.dataset.caseStudy));
}

export async function renderNodeInspector(node,state,handlers){
  const request=++inspectorRequest;
  const crossMapLinks=handlers?.getCrossMapLinks?handlers.getCrossMapLinks(node,state):[];
  const crossMapKey=crossMapLinks.map(item=>`${item.edge.id}:${item.direction}:${item.otherScopeLabel}:${item.relationNote||''}:${item.preserved?.sourceText||''}:${item.preserved?.sourceReference||''}:${item.preserved?.interpretationText||''}:${item.preserved?.siteEditedSinceLink?'1':'0'}`).join(',');
  const hasSiteFlag=handlers?.hasSiteNodes?.(state)?'1':'0';
  const key=`${state?.projectId||'project'}:node:${node.id}:${state?.frameworkId||'tracework'}:${frameworkRoleForNode(node,state?.frameworkId||'tracework')?.id||'unknown'}:${node.status||'active'}:${node.label}:${node.updatedAt||''}:${crossMapKey}:${hasSiteFlag}`;
  const root=document.getElementById('inspectorContent');
  const draftKey=node.type==='input'&&node.meta?.hotspotId
    ?`${state?.projectId||'project'}:hotspot:${node.meta.hotspotId}:${state?.frameworkId||'tracework'}`
    :key;
  const ctx=buildGuidanceContext(node,state);
  if(node.type==='note'){
    const alternativeFramework=getFramework(state?.frameworkId||'freeform');
    const alternativeRole=alternativeFramework.id!=='freeform'&&alternativeFramework.id!=='tracework'?frameworkRoleForNode(node,alternativeFramework.id):null;
    const suggestion=node.meta?.suggestedType||'interpretation';
    const cases=await findCaseStudies({text:ctx.primaryText,context:ctx.projectContext,type:suggestion,limit:3});
    if(!shouldRenderInspector(root,key,request,draftKey))return;
    root.innerHTML=`
      <div class="inspector-head" style="--node-color:${colors.note}"><span class="inspector-type"><i></i>Loose note</span><h3>${esc(node.label)}</h3><p>Unclassified on purpose. Keep it loose, or convert it when its role becomes clearer.</p></div>
      <div class="inspector-section"><h4>Optional classification</h4><span class="classification-chip" style="--node-color:${colors[suggestion]||colors.note}"><i></i>${esc(typeLabels[suggestion]||suggestion)}</span><p style="color:var(--muted);font-size:11px;line-height:1.5;margin:9px 0 0">${esc(node.meta?.classificationReason||'The wording resembles this reasoning role.')}</p><div class="inspector-actions"><button class="primary-button compact" id="convertNote">Convert to ${esc(typeLabels[suggestion]||suggestion)}</button></div></div>
      ${crossMapSectionMarkup(node,state,crossMapLinks,handlers)}
      ${roleExplanationMarkup(node,alternativeFramework,alternativeRole,state)}
      ${spatialMiniMarkup(node.label,'note',ctx)}
      ${operationalMarkup(node.label,'note','Freeform',ctx)}
      ${caseStudyMarkup(cases)}
    ${researchMarkup(node.label,{compact:true,context:ctx})}
      <div class="inspector-section"><h4>Note actions</h4><div class="inspector-actions"><button class="secondary-button" id="editNode">Edit</button></div></div>`;
    restoreInspectorDraft(root,key);
    root.querySelectorAll('.spatial-open-modal').forEach(b=>{b.dataset.spatialText=node.label;b.dataset.spatialType='note';});
    bindCrossMapSection(root,node,handlers);
    root.querySelector('#convertNote')?.addEventListener('click',()=>handlers.onConvertNote?.(node,suggestion));
    root.querySelector('#editNode')?.addEventListener('click',()=>handlers.onEdit(node));
    root.querySelectorAll('[data-case-study]').forEach(b=>b.onclick=()=>handlers.onCaseStudy?.(b.dataset.caseStudy));
    return;
  }

  const framework=getFramework(state.frameworkId||'tracework');
  const frameworkRole=frameworkRoleForNode(node,framework.id);
  const roleLabel=framework.id==='freeform'?(typeLabels[node.type]||node.type):(frameworkRole?.label||typeLabels[node.type]||node.type);
  const roleColor=frameworkRole?.color||colors[node.type];
  const progressRoles=framework.id==='freeform'?frameworkCategories('tracework'):frameworkCategories(framework.id);
  const activeRoleId=framework.id==='tracework'?node.type:(frameworkRole?.id||node.type);
  const inputHotspot=node.type==='input'
    ? (state.hotspots?.find(h=>h.id===node.meta?.hotspotId) || {text:node.label,kind:/\s/.test(node.label)?'phrase':'word',reason:'Selected source language'})
    : null;
  const inputPrompt=inputHotspot?await interpretationPrompt(inputHotspot):null;
  const guide=(framework.id!=='tracework'&&framework.id!=='freeform')?frameworkGuidance(framework.id,frameworkRole?.id,{sourceText:node.label}):null;
  const next=(framework.id!=='tracework'&&framework.id!=='freeform')
    ? frameworkNextForm(node,framework,frameworkRole,guide)
    : nextForm(node,state,inputPrompt);
  const cases=await findCaseStudies({text:ctx.primaryText,context:ctx.projectContext,type:node.type,limit:3});
  const progress=framework.arrangement==='network'
    ? progressRoles.map(r=>`<span class="${r.id===activeRoleId?'done':''}"></span>`).join('')
    : progressRoles.map((r,i)=>`<span class="${frameworkProgressDone(progressRoles,activeRoleId,i)?'done':''}"></span>`).join('');
  if(!shouldRenderInspector(root,key,request,draftKey))return;
  root.innerHTML=`
    <div class="inspector-head" style="--node-color:${roleColor}"><span class="inspector-type"><i></i>${esc(roleLabel)}</span><h3>${esc(node.label)}</h3><p>${statusText(node)}</p><div class="stage-progress">${progress}</div></div>
    ${metaMarkup(node,framework,frameworkRole)}
    ${crossMapSectionMarkup(node,state,crossMapLinks,handlers)}
    ${roleExplanationMarkup(node,framework,frameworkRole)}
    ${next}
    ${spatialMiniMarkup(node.label,node.type,ctx)}
    ${operationalMarkup(node.label,node.type,framework.label,ctx)}
    ${caseStudyMarkup(cases)}
    ${researchMarkup(node.label,{compact:true,context:ctx})}
    <div class="inspector-section"><h4>Path actions</h4><div class="inspector-actions">${node.type==='interpretation'?'<button class="secondary-button action-help" id="branchFromNode" data-help="Alternative reading = create another interpretation of the same source language. Use this when the wording itself could plausibly mean something else.">Alternative reading</button>':''}${node.type!=='goal'?'<button class="secondary-button action-help" id="forkFromNode" data-help="Fork next step = keep this node, but create another possible downstream move from it. The current reading stays the same; what happens next changes.">Fork next step</button>':''}${node.type==='input' && node.meta?.hotspotId?'<button class="secondary-button action-help" id="editInputHotspot">✎ Edit source selection</button>':''}<button class="secondary-button action-help" id="editNode" data-help="Edit the wording or reasoning role of this node. You can also double-click the node on the canvas.">Edit</button>${node.type!=='input'?(node.status==='rejected'?'<button class="secondary-button action-help" id="restoreBranch" data-help="Bring this retained reasoning route back into active consideration.">Restore path</button>':'<button class="secondary-button action-help" id="rejectBranch" data-help="Keep this route visible as reasoning history, but stop treating it as part of the active design direction.">Reject path</button>'):''}</div></div>`;
  root.querySelectorAll('.spatial-open-modal').forEach(b=>{b.dataset.spatialText=node.label;b.dataset.spatialType=node.type;});
  bindCrossMapSection(root,node,handlers);
  if(framework.id!=='tracework'&&framework.id!=='freeform') bindFrameworkNext(root,node,framework,frameworkRole,guide,(text,roleId,extra)=>handlers.onFrameworkNext?.(node,text,roleId,extra));
  else bindNext(root,node,handlers);
  root.querySelector('#branchFromNode')?.addEventListener('click',()=>handlers.onBranch(node.id));
  restoreInspectorDraft(root,key);
  root.querySelector('#forkFromNode')?.addEventListener('click',()=>handlers.onFork(node.id));
  root.querySelector('#editInputHotspot')?.addEventListener('click',()=>handlers.onEditHotspot?.(node.meta.hotspotId));
  root.querySelector('#editNode')?.addEventListener('click',()=>handlers.onEdit(node));
  root.querySelector('#rejectBranch')?.addEventListener('click',()=>handlers.onReject(node.branchId,node));
  root.querySelector('#restoreBranch')?.addEventListener('click',()=>handlers.onRestore(node.branchId,node));
  root.querySelectorAll('[data-case-study]').forEach(b=>b.onclick=()=>handlers.onCaseStudy?.(b.dataset.caseStudy));
}

function crossMapSectionMarkup(node,state,links=[],handlers={}){
  const isSite=Boolean(handlers?.isSiteNode?.(state,node));
  const hasSiteNodes=Boolean(handlers?.hasSiteNodes?.(state));
  const heading=isSite?'Linked building reasoning':'Cross-map site links';
  const list=links.length
    ? `<div class="cross-map-link-list">${links.map(item=>{
        const dirText=item.direction==='in'?'← From':'→ To';
        const scopeClass=isSite?'is-building':'is-site';
        const fwId=state?.frameworkId||'tracework';
        const otherRole=(fwId!=='tracework'&&fwId!=='freeform')?frameworkRoleForNode(item.other,fwId)?.label:null;
        const otherType=otherRole||(item.other?.type==='note'?'Unclassified Note':(typeLabels[item.other?.type]||item.other?.type||'Node'));
        const jumpLabel=isSite?`View in ${item.otherScopeLabel}`:'View in Site';
        const p=item.preserved||{};
        const provRows=[];
        if(p.sourceText||p.sourceReference){
          if(p.sourceText){
            provRows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Original source</span>${p.sourceOrigin?` <span class="cross-map-origin-badge">${esc(p.sourceOrigin)}</span>`:''} <span>“${esc(p.sourceText)}”</span></div>`);
          }
          if(p.sourceReference){
            provRows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Ref</span> <span>${esc(p.sourceReference)}</span></div>`);
          }
        }
        if(p.interpretationText&&p.interpretationText!==item.other?.label){
          provRows.push(`<div class="cross-map-prov-row"><span class="cross-map-prov-label">Site interpretation</span> <span>“${esc(p.interpretationText)}”</span></div>`);
        }
        const driftNote=p.siteEditedSinceLink
          ? `<div class="cross-map-drift-note">Original when linked: “${esc(p.siteNodeLabelAtLink)}”</div>`
          : '';
        const provBlock=(provRows.length||driftNote)
          ? `<div class="cross-map-provenance">${provRows.join('')}${driftNote}</div>`
          : '';
        return `<div class="cross-map-link-item">
          <div class="cross-map-link-head">
            <span class="cross-map-dir">${dirText}</span>
            <span class="cross-map-scope-tag ${scopeClass}">${esc(item.otherScopeLabel)}</span>
            <span class="cross-map-type-tag">${esc(otherType)}</span>
          </div>
          <p class="cross-map-link-label">${esc(item.other?.label||'')}</p>
          ${provBlock}
          ${item.relationNote?`<small class="cross-map-note">Relation: ${esc(item.relationNote)}</small>`:''}
          <div class="cross-map-link-actions">
            <button type="button" class="secondary-button compact" data-jump-node="${attr(item.other?.id||'')}">${esc(jumpLabel)}</button>
            <button type="button" class="secondary-button compact" data-edit-cross-note="${attr(item.edge?.id||'')}">Edit note</button>
            <button type="button" class="secondary-button compact danger-subtle" data-unlink-edge="${attr(item.edge?.id||'')}">Unlink</button>
          </div>
        </div>`;
      }).join('')}</div>`
    : `<p class="cross-map-empty">${isSite?'Not yet referenced by any Building Design node.':'No site reasoning nodes linked yet.'}</p>`;
  const action=isSite
    ? ''
    : `<div class="cross-map-section-action">
        <button type="button" class="secondary-button compact" id="openSiteLinkButton" ${hasSiteNodes?'':'disabled'}>＋ Link to site node</button>
        ${hasSiteNodes?'':'<small class="cross-map-hint">Add at least one node in Site Analysis first.</small>'}
      </div>`;
  return `<section class="inspector-section cross-map-section" aria-label="${esc(heading)}"><h4>${esc(heading)}</h4>${list}${action}</section>`;
}
function bindCrossMapSection(root,node,handlers){
  root.querySelector('#openSiteLinkButton')?.addEventListener('click',()=>handlers?.onOpenSiteLink?.(node.id));
  root.querySelectorAll('[data-jump-node]').forEach(btn=>btn.addEventListener('click',()=>{
    const targetId=btn.dataset.jumpNode;
    if(targetId)handlers?.onJumpToNode?.(targetId);
  }));
  root.querySelectorAll('[data-edit-cross-note]').forEach(btn=>btn.addEventListener('click',()=>{
    const edgeId=btn.dataset.editCrossNote;
    if(edgeId)handlers?.onEditCrossMapNote?.(edgeId);
  }));
  root.querySelectorAll('[data-unlink-edge]').forEach(btn=>btn.addEventListener('click',()=>{
    const edgeId=btn.dataset.unlinkEdge;
    if(!edgeId)return;
    if(window.confirm('Disconnect this cross-map relationship? Both nodes remain intact in their workspaces, and Ctrl+Z can restore the link.'))handlers?.onDisconnectEdge?.(edgeId);
  }));
}
function operationalMarkup(text,type,frameworkLabel,ctx=null){
  const s=operationalSuggestions(text,type,frameworkLabel,ctx);
  return `<section class="inspector-section operational-reading" aria-label="Spatial translation suggestions">
    <h4>Operational Design</h4>
    <p class="operational-disclaimer">These are questions for spatialising this wording, not generated design solutions.</p>
    <div class="operation-choice"><strong>Overall suggestion</strong><p>${esc(s.overall)}</p></div>
    <div class="operation-choice"><strong>Detail suggestion</strong><p>${esc(s.detail)}</p></div>
    <div class="operation-next"><strong>Reasoning check</strong> ${esc(s.probe)}</div>
    <p class="operational-framework">Operational Grammar <strong>${esc(s.frame)}</strong></p>
    <p class="operational-disclaimer">Open <strong>Spatial read</strong> on the node for schematic plan and 3D tests; compare a related case below when an architectural term matches.</p>
  </section>`;
}
function caseStudyMarkup(items){
  if(!items?.length)return `<section class="inspector-section case-study-section"><h4>Built-Project Precedents</h4><p class="operational-disclaimer">No sufficiently relevant documented building is available for this wording in the curated library. Explore a specific feature above, or search for documented buildings in the Spatial Reading Studio.</p></section>`;
  return `<div class="inspector-section case-study-section"><h4>Built-Project Precedents</h4><p style="color:var(--muted);font-size:10px;line-height:1.5;margin:-3px 0 9px">Documented buildings using a related feature. Distinct from the Spatial Feature Examples above; compare the operation, not the building form.</p><div class="case-study-list">${items.map(c=>`<div class="case-study-entry"><button class="case-study-button" data-case-study="${attr(c.id)}"><span>${esc(c.feature||'Spatial feature')} · ${esc(c.designer)} · ${esc(String(c.year))}</span><strong>${esc(c.name)}</strong><small>Matched: ${esc((c._matched||[]).slice(0,4).join(' · ')||c.feature)} · ${esc(c.prompt)}</small></button>${c.sourceUrl?`<a class="case-study-source" href="${attr(c.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(c.sourceLabel||'Project source')} ↗</a>`:''}</div>`).join('')}</div></div>`;
}

function frameworkNextForm(node,framework,currentRole,guide){
  if(node.status==='rejected')return `<div class="inspector-section"><p style="color:var(--muted);font-size:13px;line-height:1.6">This path is retained as part of the reasoning history. Restore it to continue working from it, or branch from an earlier active node.</p></div>`;
  const forward=guide?.forward || (guide?.nextRole?{role:guide.nextRole,question:guide.question,placeholder:guide.placeholder,roleOptions:guide.roleOptions}:null);
  const backward=guide?.backward||null;
  if(!forward?.role && !backward?.role){
    return `<div class="inspector-section framework-guided-section"><span class="status-chip active">${esc(framework.shortLabel)} pause point</span><div class="prompt-question">${esc(guide?.question||'This framework route can pause here.')}</div><div class="guided-help-note">The framework is a lens, not a compulsory sequence. Return to an earlier node, add a free thought, or switch framework whenever another reading would be more useful.</div></div>`;
  }
  const initial=forward?.role?'forward':'backward';
  const initialProbe=initial==='forward'?forward:backward;
  const roleIds=(initialProbe?.roleOptions||[initialProbe?.role]).filter(Boolean);
  const options=roleIds.map(id=>{const c=framework.categories.find(x=>x.id===id);return c?`<option value="${attr(c.id)}" ${c.id===initialProbe.role?'selected':''}>${esc(c.label)}${c.id===initialProbe.role?' · suggested':''}</option>`:'';}).join('');
  const directions=forward?.role && backward?.role ? `<div class="probe-direction" role="group" aria-label="Prompt direction"><button type="button" class="probe-direction-button" data-probe-direction="backward">← What led here?</button><button type="button" class="probe-direction-button active" data-probe-direction="forward">What follows? →</button></div>` : '';
  return `<div class="inspector-section framework-guided-section">
    <div class="framework-next-row"><span class="guided-next-label">${esc(framework.shortLabel)} prompt</span><select id="frameworkNextRole" aria-label="Framework role">${options}</select></div>
    ${directions}
    <div class="prompt-question" id="frameworkPromptQuestion">${esc(initialProbe?.question||guide?.question||'What should be made explicit next?')}</div>
    ${guide?.choices?.length?`<div class="choice-list framework-cues">${guide.choices.map(c=>`<button class="choice-chip framework-cue" data-framework-cue="${attr(c)}">${esc(c)}</button>`).join('')}</div>`:''}
    <div class="guided-help-note">The selected node is the pause point. Probe backward to expose what led to it, or forward to develop what it implies. The suggested role remains editable.</div>
    <label class="field-label">Write the reasoning this prompt exposes</label>
    <textarea class="field-textarea" id="nextText" placeholder="${attr(initialProbe?.placeholder||'Write the reasoning this prompt exposes…')}"></textarea>
    <div class="guided-validation" id="nextValidation"></div>
    <button class="primary-button compact" id="addFrameworkNext">Add ${esc(framework.categories.find(c=>c.id===initialProbe?.role)?.label||'node')} →</button>
  </div>`;
}

function bindFrameworkNext(root,node,framework,currentRole,guide,onSubmit){
  const forward=guide?.forward || (guide?.nextRole?{role:guide.nextRole,question:guide.question,placeholder:guide.placeholder,roleOptions:guide.roleOptions}:null);
  const backward=guide?.backward||null;
  if(!forward?.role && !backward?.role)return;
  const area=root.querySelector('#nextText');
  const roleSelect=root.querySelector('#frameworkNextRole');
  const add=root.querySelector('#addFrameworkNext');
  const question=root.querySelector('#frameworkPromptQuestion');
  const cues=root.querySelector('.framework-cues');
  let direction=forward?.role?'forward':'backward';
  const probe=()=>direction==='backward'?backward:forward;
  const setRoleOptions=()=>{
    const p=probe();
    const ids=(p?.roleOptions||[p?.role]).filter(Boolean);
    if(roleSelect){
      roleSelect.innerHTML=ids.map(id=>{const c=framework.categories.find(x=>x.id===id);return c?`<option value="${attr(c.id)}" ${c.id===p?.role?'selected':''}>${esc(c.label)}${c.id===p?.role?' · suggested':''}</option>`:'';}).join('');
    }
  };
  const updateButton=()=>{
    const role=framework.categories.find(c=>c.id===roleSelect?.value);
    if(add)add.textContent=`Add ${role?.label||'node'} ${direction==='backward'?'←':'→'}`;
  };
  const applyDirection=next=>{
    direction=next;
    root.querySelectorAll('[data-probe-direction]').forEach(b=>b.classList.toggle('active',b.dataset.probeDirection===direction));
    const p=probe();
    if(question)question.textContent=p?.question||guide?.question||'';
    if(area)area.placeholder=p?.placeholder||'Write the reasoning this prompt exposes…';
    if(cues)cues.classList.toggle('hidden',direction==='backward');
    setRoleOptions();updateButton();
  };
  root.querySelectorAll('[data-probe-direction]').forEach(b=>b.addEventListener('click',()=>applyDirection(b.dataset.probeDirection)));
  roleSelect?.addEventListener('change',updateButton);
  root.querySelectorAll('[data-framework-cue]').forEach(b=>b.onclick=()=>{
    // Suggested answers are mutually exclusive. Choosing a different cue clears
    // the previous cue/text so the new prompt starts cleanly.
    root.querySelectorAll('[data-framework-cue]').forEach(x=>x.classList.remove('selected'));
    b.classList.add('selected');
    const cue=(b.dataset.frameworkCue||'').trim();
    if(!cue||!area)return;
    area.value=cue.endsWith('…')?cue:`${cue} — `;
    area.focus();area.setSelectionRange?.(area.value.length,area.value.length);
  });
  add?.addEventListener('click',()=>{
    const text=area?.value.trim();
    const validation=root.querySelector('#nextValidation');
    if(!text){if(validation)validation.textContent='Write the reasoning you want to turn into a node.';area?.focus();return;}
    if(validation)validation.textContent='';
    const roleId=roleSelect?.value||probe()?.role;
    onSubmit?.(text,roleId,{question:question?.textContent||guide?.question,currentRole:currentRole?.id||null,direction});
  });
  applyDirection(direction);
}

function nextForm(node,state,inputPrompt=null){
  if(node.status==='rejected')return `<div class="inspector-section"><p style="color:var(--muted);font-size:13px;line-height:1.6">This path is retained as part of the reasoning history. Restore it to continue working from it, or branch from an earlier active node.</p></div>`;
  if(node.type==='input'){
    const p=inputPrompt||{question:'What does this language mean for the design?',choices:[]};
    return `<div class="inspector-section"><span class="guided-next-label">Next node · Interpretation</span><div class="prompt-question">${esc(p.question)}</div><div class="choice-list">${(p.choices||[]).map(c=>`<button class="choice-chip guided-direct-choice" data-direct-interpretation="${attr(c)}">${esc(c)}</button>`).join('')}</div><div class="guided-help-note">This guided route creates an Interpretation next. Choose a cue, then extend or rewrite it in the same field before adding the node. Node type can still be changed later with Edit.</div><label class="field-label">Write or Extend the Interpretation</label><textarea class="field-textarea" id="nextText" placeholder="Describe what this wording means in this project…"></textarea><div class="guided-validation" id="nextValidation"></div><button class="primary-button compact" id="addNext">Add interpretation →</button></div>`;
  }
  if(node.type==='interpretation'){
    const p=groundingPrompt(); return `<div class="inspector-section"><div class="prompt-question">${p.question}</div><div class="choice-list">${p.sources.map(x=>`<button class="choice-chip selectable" data-ground-source="${attr(x)}">${esc(x)}</button>`).join('')}</div><div class="guided-help-note">Choose a cue if useful, then write the reasoning in your own words. The cue guides the question; it does not become the node.</div><label class="field-label">Why does this reading matter here?</label><textarea class="field-textarea" id="nextText" placeholder="Explain the basis for this interpretation…"></textarea><div class="guided-validation" id="nextValidation"></div><button class="primary-button compact" id="addNext">Add grounding →</button></div>`;
  }
  if(node.type==='grounding'){
    const p=consequencePrompt(); return `<div class="inspector-section"><div class="prompt-question">${p.question}</div><div class="hotspot-list">${p.hints.map(x=>`<button class="hotspot-chip selectable" data-tag="${attr(x)}">${esc(x)}</button>`).join('')}</div><div class="guided-help-note">Select any useful cues, then describe the spatial move. TRACEWORK will create a linked node from your written answer.</div><textarea class="field-textarea" id="nextText" placeholder="Describe the spatial consequence…"></textarea><div class="guided-validation" id="nextValidation"></div><button class="primary-button compact" id="addNext">Add consequence →</button></div>`;
  }
  if(node.type==='consequence'){
    const p=evaluationPrompt(); return `<div class="inspector-section"><div class="prompt-question">${p.question}</div><div class="hotspot-list">${p.hints.map(x=>`<button class="hotspot-chip selectable" data-tag="${attr(x)}">${esc(x)}</button>`).join('')}</div><div class="guided-help-note">Use the cues only if they help. The node comes from the judgement you write below.</div><textarea class="field-textarea" id="nextText" placeholder="State the trade-off or priority…"></textarea><div class="guided-validation" id="nextValidation"></div><button class="primary-button compact" id="addNext">Add evaluation →</button></div>`;
  }
  if(node.type==='evaluation'){
    const p=goalPrompt(); return `<div class="inspector-section"><div class="prompt-question">${p.question}</div><div class="guided-help-note">Write the aim in your own words. TRACEWORK will link it to this evaluation.</div><textarea class="field-textarea" id="nextText" placeholder="State the design aim…"></textarea><div class="guided-validation" id="nextValidation"></div><button class="primary-button compact" id="addNext">Complete pathway →</button></div>`;
  }
  return `<div class="inspector-section"><span class="status-chip active">Pathway complete</span><p style="color:var(--muted);font-size:13px;line-height:1.6;margin-bottom:0">This route is complete. You can return to any earlier node and fork another consequence, trade-off or goal.</p></div>`;
}

function bindNext(root,node,handlers){
  let sourceKind=''; const tags=[];
  root.querySelectorAll('.selectable').forEach(b=>b.onclick=()=>{ b.classList.toggle('selected'); if(b.dataset.groundSource)sourceKind=b.dataset.groundSource; if(b.dataset.tag){ const i=tags.indexOf(b.dataset.tag); i>-1?tags.splice(i,1):tags.push(b.dataset.tag); } });
  root.querySelectorAll('[data-direct-interpretation]').forEach(b=>b.onclick=()=>{
    root.querySelectorAll('[data-direct-interpretation]').forEach(x=>x.classList.remove('selected'));
    b.classList.add('selected');
    const cue=(b.dataset.directInterpretation||'').trim();
    const area=root.querySelector('#nextText');
    if(cue && area){
      const current=area.value.trim();
      if(!current) area.value=`${cue} — `;
      else if(!current.toLowerCase().includes(cue.toLowerCase())) area.value=`${cue} — ${current}`;
      area.focus(); area.setSelectionRange?.(area.value.length,area.value.length);
    }
  });
  root.querySelector('#addNext')?.addEventListener('click',()=>{ const area=root.querySelector('#nextText'); const text=area?.value.trim(); const validation=root.querySelector('#nextValidation'); if(!text){ if(validation)validation.textContent='Write the reasoning you want to turn into a node.'; area?.focus(); return; } if(validation)validation.textContent=''; handlers.onNext(node,text,{sourceKind,tags}); });
}
function roleExplanationMarkup(node,framework=null,frameworkRole=null,state=null){
  const role=nodeGuidance[node.type]||nodeGuidance.note;
  const detail=roleClarifications[node.type]||roleClarifications.note;
  const activeLens=framework && !['tracework','freeform'].includes(framework.id) && frameworkRole;
  const origin=provenanceLabel(inferLegacyProvenance(node));
  const evidence=evidenceLabel(inferredEvidenceKind(node));
  const connected=(state?.edges||[]).filter(e=>e.source===node.id||e.target===node.id);
  const associated=(state?.nodes||[]);
  const linked=connected.map(e=>{
    const direction=e.target===node.id?'incoming':'outgoing';
    const other=associated.find(n=>n.id===(direction==='incoming'?e.source:e.target));
    if(!other)return null;
    const otherReading=frameworkRoleForNode(other,framework.id);
    const description=direction==='incoming'?'This thought is linked from':'This thought is linked to';
    return `<li><strong>${esc(description)} ${esc(otherReading?.label||typeLabels[other.type]||other.type)}:</strong> “${esc(other.label)}” <span class="lens-connection-question">${direction==='incoming'?'Does that earlier thought justify this reading?':'What could this thought reasonably lead to?'}</span></li>`;
  }).filter(Boolean).slice(0,4);
  const guide=activeLens?frameworkGuidance(framework.id,frameworkRole?.id,{sourceText:node.label}):null;
  const backward=guide?.backward?.question;
  const forward=guide?.forward?.question||guide?.question;
  const lens=activeLens
    ? `<div class="active-framework-explanation"><strong>${esc(framework.label)} · ${esc(frameworkRole.label)}</strong><p><strong>This statement:</strong> “${esc(node.label)}”</p><p><strong>How this framework reads it:</strong> ${esc(frameworkRole.description||'This is one possible analytical role for the thought.')}</p><div class="lens-connection-section"><strong>How to connect it in this framework</strong>${linked.length?`<ul>${linked.join('')}</ul>`:'<p>No connections recorded for this thought. A connection may be added if another thought supports, responds to, or tests it.</p>'}${backward?`<p><strong>Look backward:</strong> ${esc(backward)}</p>`:''}${forward?`<p><strong>Look forward:</strong> ${esc(forward)}</p>`:''}</div><small>${node.meta?.frameworkRoles?.[framework.id]?'This reading was explicitly selected within this framework.':'This framework role is inferred from the wording; it is not proof of the method originally used.'}</small></div>` : '';
  return `<details class="inspector-section trace-explain" open><summary>Explain This · ${esc(activeLens?frameworkRole.label:role.title)}</summary>
    <div class="trace-explain-body">${activeLens ? `${lens}<details class="base-role-details"><summary>Recorded category and provenance · ${esc(role.title)}</summary><p><strong>Recorded category:</strong> ${esc(role.use)}</p><p><strong>Example:</strong> ${esc(detail.example)}</p><p><strong>Distinguish:</strong> ${esc(detail.boundary)}</p></details>` : `<p><strong>Role:</strong> ${esc(role.use)}</p><p><strong>When useful:</strong> ${esc(role.when)}</p><p><strong>For example:</strong> ${esc(detail.example)}</p><p><strong>Distinguish:</strong> ${esc(detail.boundary)}</p>`}<div class="trace-evidence-summary"><span>Attribution · ${esc(origin)}${node.meta?.attributionName?' · '+esc(node.meta.attributionName):''}</span><span>Generation Activity · ${esc(({authored:'Authored or Recorded',interpreted:'Interpreted or Analysed',observed:'Observed or Documented',revised:'Revised or Edited',generated:'Software Generated',imported:'Imported from Source'})[node.meta?.generationActivity]||'Not Specified')}</span><span>Supporting Record · ${esc(evidence)}${node.meta?.recordTitle?' · '+esc(node.meta.recordTitle):''}</span></div>
    ${node.meta?.sourceReference?`<p><strong>Source reference:</strong> ${esc(node.meta.sourceReference)}</p>`:''}
    <p class="trace-provenance-note">Provenance describes where this assertion entered the trace, not whether it is true. If the basis is missing, edit the node to record it.</p></div>
  </details>`;
}
function metaMarkup(node,framework=null,frameworkRole=null){
  const rows=[];
  rows.push(['Attribution',provenanceLabel(inferLegacyProvenance(node))]);
  if(node.meta?.attributionName)rows.push(['Named Contributor',node.meta.attributionName]);
  rows.push(['Generation Activity',({authored:'Authored or Recorded',interpreted:'Interpreted or Analysed',observed:'Observed or Documented',revised:'Revised or Edited',generated:'Software Generated',imported:'Imported from Source'})[node.meta?.generationActivity]||'Not Specified']);
  if(node.meta?.activityDetails)rows.push(['Activity Details',node.meta.activityDetails]);
  rows.push(['Supporting Record', evidenceLabel(inferredEvidenceKind(node))]);
  if(node.meta?.recordTitle)rows.push(['Record Title',node.meta.recordTitle]);
  if(node.meta?.sourceReference) rows.push(['Source Reference', node.meta.sourceReference]);
  if(framework && framework.id!=='tracework' && framework.id!=='freeform') rows.push(['Framework lens',`${frameworkRole?.label||'Unresolved'} · ${framework.source||framework.label}`]);
  if(node.meta?.sourceKind)rows.push(['Grounded in',node.meta.sourceKind]);
  if(node.meta?.sourceLabel)rows.push(['Pathway source',node.meta.sourceLabel]);
  if(node.meta?.tags?.length)rows.push(['Tags',node.meta.tags.join(' · ')]);
  if(node.meta?.who)rows.push(['Who',node.meta.who]);
  if(node.meta?.when)rows.push(['When',node.meta.when]);
  if(node.meta?.freeform)rows.push(['Added by','Free reasoning input']);
  if(!rows.length)return '';
  return `<div class="inspector-section"><h4>Trace context</h4><div class="node-meta-list">${rows.map(([a,b])=>`<div class="node-meta"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join('')}</div></div>`;
}
function statusText(node){ if(node.status==='rejected')return 'This reasoning remains visible but is no longer active.'; if(node.meta?.provisional)return 'A provisional alternative. Develop it before deciding whether to keep it.'; return 'Part of the active reasoning trace.'; }
function frameworkProgressDone(roles,activeRoleId,index){ const current=roles.findIndex(r=>r.id===activeRoleId); return current>=0 && index<=current; }
function esc(t=''){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));}
function attr(t=''){return esc(t).replace(/`/g,'');}
