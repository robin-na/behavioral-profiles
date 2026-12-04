'use strict';
const explainer=document.querySelector('.explainer'), steps=[...document.querySelectorAll('.step')];
const play=document.querySelector('#play'), motion=matchMedia('(prefers-reduced-motion: reduce)'), small=matchMedia('(max-width: 650px)');
const svg=document.querySelector('#process-animation'), timeline=document.querySelector('#timeline');
const HOLD_MS=2000, SELECTION_MS=7000;
const ACTIVE_MS=[10000,21000,9000];
const DURATIONS=[ACTIVE_MS[0]+HOLD_MS,3*(SELECTION_MS+HOLD_MS),ACTIVE_MS[2]+HOLD_MS];
const STARTS=[0,DURATIONS[0],DURATIONS[0]+DURATIONS[1]], TOTAL_MS=DURATIONS.reduce((a,b)=>a+b,0);
const selectionAt=elapsed=>{const phase=Math.min(2,Math.floor(elapsed/(SELECTION_MS+HOLD_MS)));return {phase,q:clamp((elapsed-phase*(SELECTION_MS+HOLD_MS))/SELECTION_MS)};};
const stageAt=value=>value<STARTS[1]?0:value<STARTS[2]?1:2;
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
let flowMarkup='';
let time=0,playing=false,last=null,frame=null,interacted=false;
const clamp=x=>Math.max(0,Math.min(1,x));
const names=['Conditional cooperation','Withdrawal after adverse peer behavior','Rule comprehension'];
const featureRows=(prefix)=>names.map((name,i)=>'<div id="'+prefix+i+'" class="process-feature tone-'+i+'">'+name+'</div>').join('');
const icon=kind=>'<svg class="process-line-icon" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+({book:'<path d="M16 8C12 5 7 5 3 7v19c4-2 9-2 13 1 4-3 9-3 13-1V7c-4-2-9-2-13 1v19"/><path d="M7 11h5m-5 5h5m8-5h5m-5 5h5"/>',model:'<rect x="9" y="9" width="14" height="14" rx="3"/><path d="M13 3v6m6-6v6m-6 14v6m6-6v6M3 13h6m-6 6h6m14-6h6m-6 6h6"/><path d="m14 13 5 3-5 3z"/>',link:'<path d="m13 20-2 2a6 6 0 0 1-8-8l6-6a6 6 0 0 1 8 0m2 4 2-2a6 6 0 0 1 8 8l-6 6a6 6 0 0 1-8 0m-4-7 10-2"/>',stop:'<path d="M11 3h10l8 8v10l-8 8H11l-8-8V11z"/><path d="M10 16h12"/>'})[kind]+'</svg>';
const model=(label,title,note)=>'<div class="process-model"><div class="process-icon">'+icon(label==='PROFILE-GENERATION LLM'?'link':'model')+'</div><small>'+label+'</small><h3>'+title+'</h3><p>'+note+'</p></div>';
function build(){
 svg.innerHTML=`<div class="process-scene" data-scene="0">
 <div class="process-inputs"><div class="process-card"><small class="icon-label">${icon('book')} FROM THE LITERATURE</small><h3>Candidate behavioral features</h3>${featureRows('literature-')}</div><div class="process-card process-record"><small>HUMAN BEHAVIORAL RECORDS</small><div id="record-evidence" class="record-schematic"><span>Peers’ contributions <b>↓</b></span><span>Participant’s next contribution <b>↓</b></span></div></div></div>
 <div class="process-middle" id="generator-target">${model('PROFILE-GENERATION LLM','Read &amp; link evidence','')}</div>
 <div class="process-card process-profile" id="profile-target"><small>BEHAVIORAL PROFILE</small><h3>Withdrawal after adverse peer behavior</h3><div class="profile-detail"><div class="profile-score"><b>8</b> / 10 <span>Certainty: high</span></div><p class="profile-evidence">↳ Evidence: a later reduction in contribution following peer withdrawal.</p></div><p class="process-note">Omit features without evidence.</p></div></div>
 <div class="process-scene selection-scene" data-scene="1" hidden>
 <div class="selection-heading"><h3>Forward feature selection</h3><div class="selection-steps" role="group" aria-label="Forward selection steps"><button data-selection="0">1 · Start</button><button data-selection="1">2 · Add & repeat</button><button data-selection="2">3 · Stop</button></div></div>
 <div class="process-card" id="selection-input"></div>
 <div class="process-middle" id="learning-target">${model('LLM SIMULATOR','','')}<div class="simulator-profile" aria-hidden="true"><i></i><i></i></div></div>
 <div class="process-card" id="selection-result"></div>
 <div class="selection-source">Public-goods example · <a href="https://github.com/robin-na/behavioral-profiles/blob/main/reproduction/data/appendix/appendix_learning_comparisons.csv">Learning results</a><details><summary>Selection rule</summary><p>Start with the lowest-error feature that improves on no profile in every learning comparison. Test each eligible addition through simulation; add the one with lowest combined error only if every comparison and the combined result improve. Repeat until none qualifies. Profiles and evaluation outcomes come from separate learning records; designs and sampled profiles stay the same across comparisons. Eligibility and redundancy constraints follow the paper.</p></details></div></div>
 <div class="process-scene" data-scene="2" hidden>
 <div class="process-card"><small>CHOSEN USING LEARNING DATA</small><h3>Carry the contents forward</h3><div id="validation-source" class="process-feature tone-1">Withdrawal after adverse peer behavior <b>✓</b></div><div class="process-feature tone-2">Rule comprehension <b>✓</b></div><p class="unchanged">Contents kept unchanged</p><p class="process-note">Compare one-feature, two-feature, complete and no-profile conditions.</p></div>
 <div class="process-middle" id="validation-target">${model('LLM SIMULATOR','Simulate new designs','New rules &amp; incentives')}<p class="process-note">New participants in the same game family.</p></div>
 <div class="process-card" id="validation-outcome"><small>VALIDATION DATA</small><h3>Do the distributions match?</h3><svg class="process-distribution" viewBox="0 0 240 125" role="img" aria-label="Schematic human and simulated outcome distributions"><path d="M12 100H228" stroke="#dce3e8"/><path d="M12 99C58 98 65 25 108 23S151 98 228 100" fill="none" stroke="#182630" stroke-width="2.5"/><path id="simulation-curve" d="M12 101C60 99 74 31 113 31S157 100 228 100" fill="none" stroke="#318369" stroke-dasharray="6 4" stroke-width="2.5"/></svg><p class="distribution-key">━ Human <span>┄ Simulated</span></p><p class="process-note">Population-level alignment<br><small>Schematic illustration</small></p></div></div><svg class="flow-overlay" aria-hidden="true"></svg>`;
 document.querySelectorAll('[data-selection]').forEach(b=>b.addEventListener('click',()=>{interacted=true;time=STARTS[1]+Number(b.dataset.selection)*(SELECTION_MS+HOLD_MS)+(motion.matches?SELECTION_MS:0);setPlaying(!motion.matches);}));
 render();
}
function render(){
 const stage=stageAt(time),t=clamp((time-STARTS[stage])/ACTIVE_MS[stage]);
 flowMarkup='';
 explainer.dataset.step=String(stage);explainer.dataset.playing=String(playing);
 steps.forEach((b,i)=>{b.classList.toggle('active',i===stage);b.setAttribute('aria-pressed',String(i===stage));});
 document.querySelectorAll('.process-scene').forEach((el,i)=>{el.hidden=i!==stage;});
 timeline.value=String(time);document.querySelector('#step-count').textContent=(stage+1)+' / 3';

 document.querySelectorAll('.process-feature,.learning-row').forEach(el=>el.classList.remove('is-active','is-kept'));
 if(stage===0){
  reveal('.process-inputs .process-card:first-child',t,0,.12);
  names.forEach((_,i)=>reveal('#literature-'+i,t,.05+i*.06,.09));
  reveal('.process-record',t,.24,.12);reveal('#generator-target',t,.33,.12);
  const candidate=document.getElementById('literature-1');candidate.classList.toggle('is-active',t>.3&&t<.68);
  transfer(candidate,document.querySelector('#generator-target .process-icon'),t,.36,.53,'profile','#c66a29');
  transfer(document.getElementById('record-evidence'),document.querySelector('#generator-target .process-icon'),t,.48,.65,'profile','#397eae');
  reveal('#profile-target',t,.62,.12);reveal('.profile-detail',t,.75,.12);
  transfer(document.querySelector('#generator-target .process-icon'),document.getElementById('profile-target'),t,.65,.8,'outcomes','#c66a29');
  document.getElementById('record-evidence').classList.toggle('evidence-focus',t>.5&&t<.88);
 }else if(stage===1){
  renderSelection(time-STARTS[stage]);
 }else{
  reveal('[data-scene="2"] .process-card:first-child',t,0,.13);
  reveal('#validation-target',t,.13,.14);reveal('#validation-outcome',t,.4,.18);
  transfer(document.getElementById('validation-source'),document.querySelector('#validation-target .process-icon'),t,.17,.37,'profile','#318369');
  transfer(document.querySelector('#validation-target .process-icon'),document.querySelector('#validation-outcome .process-distribution'),t,.4,.68,'outcomes','#318369');
  const curve=document.getElementById('simulation-curve');curve.style.opacity='1';curve.style.clipPath='inset(0 '+(100*(1-ease((t-.56)/.3)))+'% 0 0)';
 }
 const overlay=document.querySelector('.flow-overlay');overlay.setAttribute('viewBox','0 0 '+svg.clientWidth+' '+svg.clientHeight);overlay.innerHTML=flowMarkup;
 const descriptions=[
 'Literature defines the candidates; real human records provide evidence. The record pattern and profile value shown here are schematic.',
 '',
 'The chosen contents stay unchanged. Validation compares human and simulated outcome distributions under new designs.'
 ];
 document.querySelector('#stage-description').textContent=descriptions[stage];
 document.querySelector('.scene-caption').hidden=stage===1;
}

function renderSelection(elapsed){
 const {phase,q}=selectionAt(elapsed);
 document.querySelectorAll('[data-selection]').forEach((b,i)=>{b.classList.toggle('active',i===phase);b.setAttribute('aria-pressed',String(i===phase));});
 const input=document.getElementById('selection-input'),result=document.getElementById('selection-result');
 if(input.dataset.phase!==String(phase)){
 input.dataset.phase=String(phase);
 const left=[
 '<h3>Candidate profiles</h3>'+featureRows('screen-').replace('Conditional cooperation','Contribution volatility'),
 '<h3>Profile</h3><div class="process-feature tone-1">Withdrawal after adverse peer behavior <b>✓</b></div><div id="trial-feature" class="process-feature tone-2 trial-feature">Rule comprehension <b class="feature-check">✓</b></div>',
 '<h3>Profile</h3><div class="process-feature tone-1">Withdrawal after adverse peer behavior <b>✓</b></div><div class="process-feature tone-2">Rule comprehension <b>✓</b></div>'
 ];
 const right=[
 '<h3>Error reduction <small>↑ better</small></h3><p class="screen-reference">vs no profile</p>'+[.1431559321717573,.14879593675497,.1217698419239049].map((v,i)=>'<div class="screen-bar tone-'+i+'" role="img" aria-label="'+['Contribution volatility','Withdrawal after adverse peer behavior','Rule comprehension'][i]+' reduces error by '+v.toFixed(4)+'"><i data-width="'+v/.16*100+'"></i></div>').join('')+'<p class="selection-verdict">✓ Withdrawal selected</p>',
 '<h3>Learning error <small>↓ better</small></h3><div class="loss-row"><span>Current profile</span></div><div class="loss-track baseline" role="img" aria-label="Current profile error: 0.1761"><i style="--length:88.07%"></i></div><div class="loss-row"><span>+ Rule comprehension</span></div><div class="loss-track candidate-track" role="img" aria-label="Error with rule comprehension: 0.1565"><i></i><span class="error-reference" style="left:88.07%"></span></div><p class="selection-verdict">✓ Add</p>',
 '<h3>Learning error <small>↓ better</small></h3><div class="loss-row"><span>Current profile</span></div><div class="loss-track baseline" role="img" aria-label="Two-feature profile error: 0.1548"><i style="--length:73.71%"></i></div><div class="loss-row"><span>Each remaining addition</span></div><div class="remaining-trials" role="img" aria-label="All six remaining additions increase prediction error">'+[.1628513166353468,.1629517436086276,.1672143296061355,.1734138095449404,.1805218722658802,.1848955272383916].map(v=>'<div class="loss-track"><i data-width="'+v/.21*100+'" style="--length:'+v/.21*100+'%"></i></div>').join('')+'<span class="error-reference" style="left:73.71%"></span></div><p class="selection-verdict">Stop · keep two features</p>'
 ];
 input.innerHTML=left[phase];result.innerHTML=right[phase];
 }
 const chip=document.querySelector('#learning-target .process-icon');
 reveal('#selection-input',q,0,.1);reveal('#learning-target',q,.08,.12);reveal('#selection-result',q,.2,.14);
 chip.classList.toggle('processing',q>.16&&q<.8);
 const strips=[...document.querySelectorAll('.simulator-profile i')];
 strips[0].style.background=phase===0?['#397eae','#c66a29','#318369'][q>.88?1:Math.min(2,Math.floor(q/.25))]:'#c66a29';
 strips[0].style.opacity=String(ease((q-.17)/.06));
 strips[1].style.opacity=phase===0?'0':phase===1?String(ease((q-.55)/.06)):'1';
 const verdict=result.querySelector('.selection-verdict');verdict.style.opacity=String(ease((q-.92)/.06));
 if(phase===0){
  const bars=[...result.querySelectorAll('.screen-bar i')];
  bars.forEach((bar,i)=>{
   const begin=i*.25, row=document.getElementById('screen-'+i);
   row.classList.toggle('is-active',q>begin&&q<begin+.28);
   transfer(row,chip,q,begin+.02,begin+.14,'profile',['#397eae','#c66a29','#318369'][i]);
   transfer(chip,bar.parentElement,q,begin+.14,begin+.27,'outcomes',['#397eae','#c66a29','#318369'][i]);
   bar.style.width=(Number(bar.dataset.width)*ease((q-begin-.22)/.13))+'%';
  });
  if(q>.88)document.getElementById('screen-1').classList.add('is-kept');
 }else if(phase===1){
  const current=input.querySelector('.tone-1'),feature=document.getElementById('trial-feature');
  const base=result.querySelector('.baseline'),trial=result.querySelector('.candidate-track');
  reveal('#trial-feature',q,.35,.12);
  transfer(current,chip,q,.06,.2,'profile','#c66a29');
  transfer(chip,base,q,.2,.4,'outcomes','#8c9ba5');
  base.querySelector('i').style.width=(88.07*ease((q-.38)/.11))+'%';
  transfer(feature,chip,q,.43,.57,'profile','#318369');
  transfer(chip,trial,q,.57,.79,'outcomes','#318369');
  trial.style.opacity=String(ease((q-.52)/.13));
  trial.querySelector('i').style.width=(78.24*ease((q-.77)/.13))+'%';
  feature.classList.toggle('retained',q>.92);feature.querySelector('.feature-check').style.opacity=String(ease((q-.92)/.06));
 }else{
  const bars=[...result.querySelectorAll('.remaining-trials .loss-track')];
  const base=result.querySelector('.baseline i');base.style.width=(73.71*ease((q-.1)/.15))+'%';
  bars.forEach((bar,i)=>{
   const begin=.15+i*.1;
   transfer(input,chip,q,begin,begin+.1,'profile','#c66a29');
   transfer(chip,bar,q,begin+.1,begin+.24,'outcomes','#c66a29');
   bar.querySelector('i').style.transform='scaleX('+ease((q-begin-.19)/.12)+')';
  });
 }

}

function reveal(selector,t,start,duration){
 const el=document.querySelector(selector);if(!el)return;
 const p=ease((t-start)/duration);el.style.opacity=String(p);el.style.transform='translateY('+(1-p)*7+'px)';
}
function transfer(from,to,t,start,end,kind,color){
 if(t<start||t>end+.05||motion.matches)return;
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),root=svg.getBoundingClientRect();
 const vertical=small.matches,sideRoute=vertical&&from.id.startsWith('literature-');
 const x1=(sideRoute?a.right:vertical?a.left+a.width/2:a.right)-root.left,y1=(sideRoute?a.top+a.height/2:vertical?a.bottom:a.top+a.height/2)-root.top;
 const x2=(sideRoute?b.right:vertical?b.left+b.width/2:b.left)-root.left,y2=(sideRoute?b.top+b.height/2:vertical?b.top:b.top+b.height/2)-root.top;
 const side=svg.clientWidth+8;
 const path=sideRoute?'M'+x1+' '+y1+' C'+side+' '+y1+' '+side+' '+y2+' '+x2+' '+y2:vertical?'M'+x1+' '+y1+' C'+x1+' '+(y1+y2)/2+' '+x2+' '+(y1+y2)/2+' '+x2+' '+y2:'M'+x1+' '+y1+' C'+(x1+x2)/2+' '+y1+' '+(x1+x2)/2+' '+y2+' '+x2+' '+y2;
 const progress=clamp((t-start)/(end-start));
 flowMarkup+='<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="1.6" opacity=".3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+(1-progress)+'"/>';
 const count=kind==='profile'?1:5;
 for(let i=0;i<count;i++){
  const q=(t-start-i*.012)/(end-start-i*.012);if(q<0||q>1)continue;
  const p=ease(q),u=1-p;
  const cx1=sideRoute?side:vertical?x1:(x1+x2)/2,cy1=sideRoute?y1:vertical?(y1+y2)/2:y1,cx2=sideRoute?side:vertical?x2:(x1+x2)/2,cy2=sideRoute?y2:vertical?(y1+y2)/2:y2;
  const x=u*u*u*x1+3*u*u*p*cx1+3*u*p*p*cx2+p*p*p*x2,y=u*u*u*y1+3*u*u*p*cy1+3*u*p*p*cy2+p*p*p*y2;
  const opacity=clamp(q*12)*clamp((1-q)*12);
  flowMarkup+='<g transform="translate('+x+' '+y+')" opacity="'+opacity+'">'+(kind==='profile'?'<rect x="-10" y="-13" width="20" height="26" rx="3" fill="white" stroke="'+color+'"/><path d="M-6 -5H6M-6 1H6M-6 7H3" stroke="'+color+'" stroke-width="2"/>':'<circle r="'+(3.5-i*.3)+'" fill="'+color+'"/>')+'</g>';
 }
}
function setPlaying(value){playing=value;last=null;cancelAnimationFrame(frame);play.textContent=value?'Ⅱ Pause':'▶ Play';play.setAttribute('aria-label',value?'Pause explanation':'Play explanation');render();if(value)frame=requestAnimationFrame(tick);}
function tick(now){if(!playing)return;if(last!==null)time=Math.min(TOTAL_MS,time+now-last);last=now;render();if(time>=TOTAL_MS)setPlaying(false);else frame=requestAnimationFrame(tick);}
steps.forEach((b,i)=>b.addEventListener('click',()=>{interacted=true;time=STARTS[i]+(motion.matches?DURATIONS[i]*.98:0);setPlaying(!motion.matches);}));
play.addEventListener('click',()=>{interacted=true;if(motion.matches){const next=Math.min(2,stageAt(time)+1);time=STARTS[next]+DURATIONS[next]*.98;setPlaying(false);return;}if(time>=TOTAL_MS)time=0;setPlaying(!playing);});
document.querySelector('#replay').addEventListener('click',()=>{interacted=true;time=motion.matches?DURATIONS[0]*.98:0;setPlaying(!motion.matches);});
timeline.addEventListener('input',()=>{interacted=true;time=Number(timeline.value);setPlaying(false);});
motion.addEventListener('change',()=>{if(motion.matches){const stage=stageAt(time);time=STARTS[stage]+DURATIONS[stage]*.98;setPlaying(false);}});
small.addEventListener('change',build);
window.addEventListener('resize',()=>render());
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlaying(false);});
build();if(motion.matches){time=DURATIONS[0]*.98;render();}
if(!motion.matches&&'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){if(!interacted)setPlaying(true);observer.disconnect();}},{threshold:.4});observer.observe(svg);}
async function copyText(button,selector,label){try{await navigator.clipboard.writeText(document.querySelector(selector).textContent.trim());button.textContent='Copied';}catch{button.textContent='Select the text to copy';}setTimeout(()=>{button.textContent=label;},2500);}
document.querySelector('#copy-prompt').addEventListener('click',e=>copyText(e.currentTarget,'#prompt','Copy prompt'));
document.querySelector('#copy-citation').addEventListener('click',e=>copyText(e.currentTarget,'#bibtex','Copy BibTeX'));
