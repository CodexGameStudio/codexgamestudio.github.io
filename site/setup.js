'use strict';

// This page also works without the launcher, including directly from the extracted site.
const $ = id => document.getElementById(id);
const local = location.hostname === '127.0.0.1' && location.pathname === '/';
const {options, editable} = studio;
const defaults = Object.fromEntries(Object.entries(options).map(([k,v]) => [k, Object.keys(v)[0]]));
const labels = {
  Plan:'Which Codex plan do you use?', Priority:'What matters most to you?',
  Destination:'Where should people play the finished game?', Engine:'Which game engine should we use?',
  Team:'Who should work on your game?', Interview:'How much do you want to decide?',
  'First goal':'What should the first build prove?', Reasoning:'How deeply should Codex think?',
  'Fast mode advice':'When should Codex suggest Fast mode?', 'Playtest evidence':'When should we require a playtest?'
};
const help = {
  Plan:'Choose how you access Codex. This helps tailor the advice. We never check your account or request payment details.',
  Priority:'Pick one goal to start. The next page lets you change individual settings. Custom choices stay in place when you switch goals.',
  Destination:'Think about the final release, even if the first demo is different. If unsure, let the director ask how you picture players launching the game.',
  Engine:'An engine supplies tools for visuals, game rules and publishing. Your choice is a preference until you approve a plan.',
  Team:'The director is your main chat. Extra agents can work in parallel, but each uses allowance and needs coordination. Codex controls capacity.',
  Interview:'This changes how many choices you make before seeing a proposal. All three paths wait for your approval.',
  'First goal':'A small, testable build helps discover problems before producing all the levels and assets.',
  Reasoning:'More reasoning can help on hard problems and uses more time and tokens. This guides the director. Choose the actual effort in Codex.',
  'Fast mode advice':'Fast can reduce the wait for a model response and use more allowance. It cannot speed up compiling or a game engine. Change speed yourself in Codex.',
  'Playtest evidence':'A playtest runs the game and records evidence such as screenshots or a test log. A code check alone cannot show how it feels to play.',
  name:'Give the project a short working name. This suggests a chat title too. You can decide the final game title later.',
  parent:'Choose an existing folder. A new folder with the game name will be created inside it when you save. Existing folders cannot be overwritten.',
  idea:'Tell us what the player does, the look you want and any constraints. Leave it blank if you want to discuss the idea in chat. Keep passwords and keys out.'
};
const plans = {
  Unknown:'Use this if you’re unsure. Start on Standard and check Settings → Usage in Codex.',
  Free:'Start with short decisions and focused work to make your available allowance go further.',
  Go:'Use focused tasks and a short interview. Check your available allowance before long sessions.',
  Plus:'Use task-based reasoning and add help when it saves time or catches a risk.',
  Pro:'Use extra capacity where it helps. Keep routine work direct and reserve more effort for hard problems.',
  Business:'Check workspace permissions and usage rules before using additional agents or credits.',
  Enterprise:'Ask your workspace admin about model access, data policies and billing limits.',
  Edu:'Use your institution’s allowed tools and check workspace limits before starting large tasks.',
  API:'For API key billing, check API prices and budget controls. Never paste your key here.'
};
const names = {Unknown:'I’m not sure', API:'API key · pay as you go', 'PC or Steam':'PC download or Steam', 'Other':'Other · describe in your idea'};
const tips = {
  Priority:{
    Balanced:'Move quickly, with extra care on the decisions that matter.',
    Speed:'Reach a playable build sooner. Leave optional polish for later.',
    Quality:'Spend more time on game feel, visuals and difficult decisions.',
    'Full review':'Check every change and require evidence at each full test.',
    'Save usage':'Use one chat and short answers. Keep essential checks.'
  },
  Destination:{
    Undecided:'Ask me about the release before recommending an engine.',
    'PC or Steam':'Plan an installable desktop game and check which systems it must support.',
    Website:'Play from a link without a separate install. Check download size and browser support.',
    Mobile:'Plan around phone or tablet controls and app store requirements.',
    Console:'Check hardware, developer access and publishing requirements early.',
    'Multiple platforms':'Decide which devices come first and check export support for each.',
    'Private prototype':'Test an idea for yourself or friends before committing to a release.',
    Other:'Describe your target in the idea, such as a VR headset or arcade cabinet.'
  },
  Engine:{
    'Help me choose':'Recommended for beginners. Codex compares engines after it understands your game and release plans.',
    Unity:'Use Unity as the starting point. Check editor setup, export tools and licensing.',
    Godot:'Consider the open-source Godot editor. Check the target devices and export options.',
    'Unreal Engine':'Consider Unreal’s editor and rendering tools. Check hardware needs and packaging.',
    Web:'Prefer a browser-based game. Confirm that a web build fits the final release.',
    Other:'Name the engine in your idea. The director checks setup, building and testing support.'
  },
  Team:{
    'Specialists as needed':'One lead brings in help for independent jobs, like testing combat while building menus.',
    'One chat':'The director designs, builds and tests in sequence. Simple to follow for a small game.',
    Departments:'Keep recurring work in dedicated chats, like art and gameplay. More planning and handoffs.',
    Hybrid:'Keep long-term leads and add short-term help for busy milestones. Most coordination.'
  },
  Interview:{
    Guided:'Answer a few questions at a time. Stop early or hand off by question 10.',
    Quick:'Answer up to three important questions. Codex proposes the remaining decisions.',
    'Draft for me':'Go straight to a proposal. Review assumptions and revise before approving.'
  },
  'First goal':{
    'Playable loop':'Try the core action, fail and retry. Find out early whether it’s fun.',
    'Visual prototype':'Control one scene to check style, lighting and movement before building more.',
    'Technical prototype':'Test one risky requirement first, like running a city with 1,000 characters.'
  },
  Reasoning:{
    'Match the task':'Keep routine edits quick. Think harder about complicated systems and repeated failures.',
    'Extra risk review':'Compare alternatives and failure cases before big changes. Allow extra time.',
    'Follow my settings':'Keep the effort you chose in Codex. Skip suggestions to change it.'
  },
  'Fast mode advice':{
    'When it helps':'Only suggest Fast when waiting for responses is slowing progress.',
    'During iteration':'Consider Fast for quick rounds of edits and feedback if available.',
    'No suggestions':'Leave speed entirely to you. Skip Fast reminders.'
  },
  'Playtest evidence':{
    'Playable milestones':'Use quick checks while editing. Require proof when handing over a playable build.',
    'Every verification':'Block full verification without a recorded playtest on supported runners. Allow more test time.'
  }
};
const detail = {
  Balanced:'Handle simple work directly. Spend extra effort on risky decisions. Avoid duplicating the same work across chats.',
  Speed:'Shorten the interview and consider Fast when useful. It can use more allowance. Gameplay checks still apply.',
  Quality:'Review alternatives for complex changes and check feel and presentation in the running game. Expect more iteration.',
  'Full review':'Trace changes back to the plan. Look for regressions and record what passed, failed or was skipped. This usually takes longer.',
  'Save usage':'Avoid parallel agents and speed upgrades by default. Reuse verified work and keep context small. Work may take longer.',
  'Specialists as needed':'Your director integrates each result. A second reviewer can catch mistakes. Parallel tasks use additional allowance, so simple changes stay with the lead.',
  'One chat':'Choose this for a short prototype or tight allowance. No extra agents. The same chat checks its own work, so there is less independent review.',
  Departments:'Useful for repeated art, design or engineering work. Dedicated chats preserve their own context. Confirm chat access and permissions before delegating.',
  Hybrid:'Useful for a long project with busy periods. The director assigns each task one owner. More messages, checks and integration can use more allowance.',
  'Help me choose':'The director asks about gameplay, art, devices and budget, compares credible options using official documentation, and proposes a test before you commit.'
};
const choose = (a,b) => names[b] || b;
const keyId = key => key.toLowerCase().replaceAll(' ','-');
const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if(text !== undefined) e.textContent = text;
  if(cls) e.className = cls;
  return e;
};
let step=0, plan='Unknown', choices={...defaults}, project=null, token='', busy=false;
const manual = new Set();
const locked = () => !!project && project.phase !== 'questionnaire';
const frozen = key => locked() && !editable.includes(key);
const tight = () => ['Free','Go','API'].includes(plan);
const managed = () => ['Business','Enterprise','Edu'].includes(plan);

function preset(){
  const p = choices.Priority;
  const review = ['Quality','Full review'].includes(p);
  const save = p === 'Save usage';
  const fast = p === 'Speed';
  const focused = tight() && !review;
  return {
    ...defaults, Priority:p, Team:save || (plan==='API' && p==='Balanced') ? 'One chat' : defaults.Team,
    Interview: fast || save || focused ? 'Quick' : 'Guided',
    Reasoning: review ? 'Extra risk review' : defaults.Reasoning,
    'Fast mode advice': save || tight() ? 'No suggestions' : fast ? 'During iteration' : defaults['Fast mode advice'],
    'Playtest evidence': p==='Full review' ? 'Every verification' : defaults['Playtest evidence']
  };
}
function applyDefaults(){
  Object.entries(preset()).forEach(([k,v])=>{
    if(!manual.has(k) && !frozen(k) && !['Reports','Destination'].includes(k)) choices[k]=v;
  });
}
function recommendation(){
  const p = choices.Priority;
  const detailed = ['Quality','Full review'].includes(p);
  const userEffort = choices.Reasoning === 'Follow my settings';
  const fast = choices['Fast mode advice'] === 'During iteration';
  const model = detailed || (p==='Balanced' && plan==='Pro') ? 'GPT-6.3 Astra if available' : p==='Save usage' ? 'An efficient model' : 'Your current model';
  const effort = userEffort ? 'Keep your effort' : p==='Save usage' || p==='Speed' ? 'Default effort'
    : p==='Full review' ? 'Higher for complex reviews' : 'Medium if available';
  const speed = choices['Fast mode advice']==='No suggestions' ? 'Keep your speed' : fast ? 'Fast if useful' : 'Standard';
  return {model, effort, speed};
}
function cost(){
  if(plan==='API') return 'Setup uses no tokens. With API key billing, model calls after Send can cost money. Check API prices and budget controls. This preset is not a spending cap.';
  const scope = managed() ? 'Your workspace sets access and billing. Check with your admin before using paid capacity.' :
    'Extra credits or automatic reloads may cost money if enabled. Check Settings → Usage.';
  return 'Setup uses no Codex allowance. Sending work and running agents can use it. ' + scope;
}
function rows(values){
  const dl = document.createDocumentFragment();
  values.forEach(([title,text])=>{
    const line=el('div');
    line.append(el('dt',title),el('dd',text)); dl.append(line);
  });
  return dl;
}
function summary(){
  const {model,effort,speed} = recommendation();
  $('tag').textContent = step===0 && !manual.size ? 'Recommended setup' : 'Your setup';
  $('summaryTitle').textContent = choices.Priority;
  $('explain').textContent = step===0 ? detail[choices.Priority] : tips.Priority[choices.Priority];
  const list = [['Model',model],['Reasoning',effort],['Speed',speed]];
  if(!locked()) list.push(['Interview',choices.Interview],['Team',choices.Team]);
  list.push(['Playtest',choices['Playtest evidence']]);
  $('summary').replaceChildren(rows(list));
  $('billing').textContent = cost();
  $('usage').href = plan==='API' ? 'https://openai.com/api/pricing/' : 'https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan';
  $('mode').textContent = local ? 'Local launcher · Your plan stays in this tab. No account settings are changed.' :
    'Online planner · Copy a draft for an initialized game folder. Use the downloaded launcher to create a project.';
}

// Tooltip text remains reachable from the pointer, keyboard and a touch screen.
let activeHelp=null, hideTimer;
const tip=$('tooltip');
function dismiss(){
  clearTimeout(hideTimer);
  if(activeHelp) activeHelp.removeAttribute('aria-describedby');
  tip.hidden=true; activeHelp=null;
}
function hideLater(){ clearTimeout(hideTimer); hideTimer=setTimeout(dismiss,240); }
tip.onpointerenter=()=>clearTimeout(hideTimer);
tip.onpointerleave=hideLater;
document.addEventListener('keydown',ev=>{ if(ev.key==='Escape') dismiss(); });
document.addEventListener('pointerdown',ev=>{ if(ev.target!==activeHelp && !tip.contains(ev.target)) dismiss(); });
window.addEventListener('resize',dismiss);
window.addEventListener('scroll',dismiss);
function question(label,text){
  const button=el('button','?','help');
  button.type='button';
  button.setAttribute('aria-label','About '+label);
  const show=()=>{
    dismiss();
    activeHelp=button;
    button.setAttribute('aria-describedby','tooltip');
    tip.textContent=text;
    tip.hidden=false;
    const b=button.getBoundingClientRect();
    const top=b.top-tip.offsetHeight-5;
    tip.style.top=Math.max(6,top>6?top:Math.min(innerHeight-tip.offsetHeight-6,b.bottom+5))+'px';
    tip.style.left=Math.max(10,Math.min(innerWidth-tip.offsetWidth-10,b.left-25))+'px';
  };
  button.onpointerenter=button.onfocus=button.onclick=show;
  button.onpointerleave=hideLater;
  button.onblur=dismiss;
  return button;
}
for(const id of ['name','parent','idea']){
  const label=document.querySelector('label[for="'+id+'"]');
  const group=el('div',undefined,'fieldname');
  label.replaceWith(group);group.append(label,question(label.textContent,help[id]));
}
function recommended(key,value){
  if(key==='Plan')return false;
  if(key==='Destination')return value==='Undecided';
  return (key==='Priority' ? 'Balanced' : preset()[key])===value;
}
function selected(key){ return key==='Plan'?plan:choices[key]; }
function change(key,value){
  if(key==='Plan')plan=value;
  else {
    choices[key]=value;
    if(key!=='Priority')manual.add(key);
  }
  if(['Priority','Plan'].includes(key)) applyDefaults();
  summary();
  updateFields();
}
const fields=[];
function field(key,target,expanded=false){
  const group = el('fieldset');group.id='field-'+keyId(key);
  const legend=el('legend',labels[key]);legend.append(question(labels[key],help[key]));group.append(legend);
  const values=key==='Plan'?plans:options[key];
  const meaning=key==='Plan'?plans:tips[key];
  const list=el('div');
  const fold=el('details',undefined,'picker');
  const title=el('summary'); const intro=el('p',undefined,'tip');
  if(!expanded){fold.append(title,list);group.append(fold,intro);}
  else group.append(list);
  const entries=[];
  for(const value of Object.keys(values)){
    const row=el('div',undefined,'pick');
    const label=el('label'); const word=choose(key,value);
    const input=el('input');input.type='radio';input.name=key;input.value=value;
    const name=el('span',word,'row-title');
    const badge=el('span',key==='Destination'?'If unsure':'Recommended','badge');name.append(badge);
    const body=el('span');body.append(name,el('small',meaning[value]));
    label.append(input,body);row.append(label,question(word,detail[value]||values[value]));
    list.append(row);entries.push({input,badge,value});
    input.onchange=()=>change(key,value);
    let pointer=false;
    label.onpointerdown=()=>{pointer=true;};
    label.addEventListener('click',e=>{
      if(expanded || e.target!==input || !pointer) return;
      pointer=false;
      fold.open=false;title.focus({preventScroll:true});
    });
  }
  if(!expanded){
    fold.addEventListener('keydown',ev=>{
      if(fold.open && (ev.key==='Escape' || (ev.key==='Enter' && ev.target.tagName==='INPUT'))){
        ev.preventDefault();fold.open=false;title.focus();
      }
    });
    fold.ontoggle=()=>{if(fold.open)document.querySelectorAll('.picker[open]').forEach(e=>{if(e!==fold)e.open=false;});};
  }
  $(target).append(group);
  fields.push(()=>{
    group.hidden=frozen(key);
    const v=selected(key);
    for(const item of entries){
      item.input.checked=item.value===v;
      item.badge.hidden=!recommended(key,item.value);
    }
    title.replaceChildren(el('span',choose(key,v)));
    if(recommended(key,v)) title.append(el('span',key==='Destination'?'If unsure':'Recommended','badge'));
    intro.textContent = key==='Plan'?(plan==='Unknown'?'Choose your actual plan. No sign-in or payment needed here.':plans[plan]):meaning[v];
  });
}
function updateFields(){fields.forEach(update=>update());}
field('Plan','plans');
field('Priority','priorities',true);
field('Destination','targets');
field('Engine','targets');
field('Team','team',true);
field('Interview','basics');
field('First goal','basics');
for(const key of ['Reasoning','Fast mode advice','Playtest evidence']) field(key,'tuning');

function draft(){
  const line = k=>options[k][choices[k]];
  if(locked()){
    const previous=editable.map(k=>options[k][project.choices[k]]).join(' ');
    return project.draft.replace(previous,()=>editable.map(line).join(' '));
  }
  return '$new-game\n'+Object.keys(options).map(line).join(' ')+' '+studio.guard+' '+studio.approval+
    '\n\n'+($('idea').value.trim() || 'Resume my interview or ask for my game idea.');
}
function copyButton(id,label){
  const button=el('button',label,'link');button.dataset.copy=id;return button;
}
function renderReview(){
  const name=$('name').value.trim() || 'My game';
  const header=el('div',undefined,'between');
  const edit=el('button','Edit','link');edit.onclick=()=>navigate(1);
  header.append(el('h2',name),edit);
  const dl=el('dl');
  const info=[['Priority',choices.Priority]];
  if(locked())info.push(['Status',project.phase],['Scope & team','Keep existing plan']);
  else info.push(['Release',choose('Destination',choices.Destination)],['Engine',choices.Engine],['First build',choices['First goal']],['Interview',choices.Interview],['Team',choices.Team]);
  info.push(...['Reasoning','Fast mode advice','Playtest evidence'].map(k=>[k,choices[k]]));
  dl.append(rows(info));
  $('overview').replaceChildren(header);
  if(local)$('overview').append(el('p',project?.path || 'Create inside '+$('parent').value));
  if(!locked())$('overview').append(el('p',$('idea').value.trim() || 'Ask for my idea in chat.'));
  $('overview').append(dl);
  const {model,effort,speed}=recommendation();
  const codex=el('li');
  codex.append(el('strong',model+' · '+effort+' · '+speed+'. '),
    'Check the controls under the Codex message box. If you see Power, open Advanced. Use your available defaults if an option is missing. ');
  const link=el('a','Model guide ↗');link.href='https://learn.chatgpt.com/docs/models?surface=app';link.target='_blank';link.rel='noopener';codex.append(link);
  const title=el('span',project?.chatTitle || name+' - Studio Director');title.id='title';
  const rename=el('li','After sending, use Rename chat and paste ');rename.append(title,'  ',copyButton('title','Copy title'));
  const folder=local?'Check the active folder and the draft before pressing Send. ':'Open an initialized game folder in Codex, paste your draft and review it before pressing Send. ';
  const approval=project?.phase==='production'?'Keep the approved scope.':'Building still requires your approval of the plan.';
  $('checklist').replaceChildren(codex,el('li',folder+approval),rename);
  $('instructions').textContent = [
    'Follow my instructions and preserve existing work. Ask about genuine blockers. Label assumptions and explain important tradeoffs in plain language.',
    options.Priority[choices.Priority], options.Reasoning[choices.Reasoning],options['Fast mode advice'][choices['Fast mode advice']],
    !locked() && choices.Team==='One chat'?'Keep work in this chat.': 'Use extra agents only when authorized and useful for independent tasks or a distinct risk.',
    'Give each task one owner. Verify actual behavior and report what passed, failed or remains untested. Never invent capabilities or results.'
  ].join(' ');
  $('draft').textContent=draft();
  const why=$('why');why.replaceChildren(el('h2','Why these recommendations?'));
  const reason=(key,text)=>{const p=el('p');p.append(el('strong',key+'  '),text);why.append(p);};
  reason('Your priority.', detail[choices.Priority]);
  if(choices.Reasoning!=='Follow my settings'){
    reason('Model & effort.',choices.Priority==='Save usage'
      ? 'Start with an efficient option in your model picker. Increase effort only when the task requires it.'
      : 'Start the interview at normal effort. For hard engine or architecture choices, consider GPT-6.3 Astra if available. Increase effort for difficult tradeoffs. Ultra can add agents and use more allowance, so skip it for routine edits.');
  }
  reason('Account & speed.',plans[plan]+' '+tips['Fast mode advice'][choices['Fast mode advice']]);
  if(!locked()){
    reason('Release fit.',choices.Engine==='Help me choose'?detail['Help me choose']:'Check the preferred engine against the intended release, controls, art and scope before committing.');
    reason('Coordination.',detail[choices.Team]);
  }
  reason('Quality checks.',tips.Reasoning[choices.Reasoning]+' '+tips['Playtest evidence'][choices['Playtest evidence']]);
  reason('Accuracy.','The draft asks Codex to follow your instructions, label assumptions and show evidence. Review the results yourself. No preset guarantees accuracy.');
}
function displayError(message){
  $('error').hidden=!message;$('error').textContent=message;
  if(message)$('error').focus();
}
function navigate(n){
  dismiss();displayError('');
  if(n===2 && local && !project){
    for(const id of ['name','parent']){
      if(!$(id).value.trim()){
        $(id).setCustomValidity(id==='name'?'Choose a name for your new folder.':'Enter a parent folder.');
        $(id).reportValidity();$(id).oninput=()=>$(id).setCustomValidity('');return;
      }
    }
    const name=$('name').value.trim();
    if(/[<>:"/\\|?*\u0000-\u001f]|\.$/.test(name)){
      $('name').setCustomValidity('Use a short name without slashes, special path characters or a final period.');
      $('name').reportValidity();$('name').oninput=()=>$('name').setCustomValidity('');return;
    }
  }
  step=n;
  const pages=['prefs','game','review'];
  $('steps').replaceChildren();
  ['Preferences','Game','Review'].forEach((label,i)=>{
    $(pages[i]).hidden=n!==i;
    const b=el('button',label,'step'+(n>i?' done':''));
    b.dataset.number=n>i?'✓':i+1;
    if(i===n)b.setAttribute('aria-current','step');
    b.disabled=i>n;b.onclick=()=>navigate(i);
    if(i)$('steps').append(el('i'));
    $('steps').append(b);
  });
  $('heading').textContent=['Set up your studio',locked()?'Adjust your workflow':'Describe your game','Review your setup'][step];
  $('subtitle').textContent=[
    'Choose a starting point. You can change each suggestion before you start.',
    locked()?'Keep the existing plan and adjust your working preferences.':'Start with the finished game in mind. Your director will fill in the gaps with you.',
    local?'The launcher prepares a draft. Set the model, effort and chat title yourself in Codex.':'Copy a draft for your game folder. This page cannot create files or change Codex settings.'
  ][n];
  $('back').hidden=!n;$('next').hidden=n===2;
  $('next').textContent=n?'Review setup →':locked()?'Adjust workflow →':'Describe your game →';
  $('save').hidden=$('launch').hidden=n!==2 || !local;
  $('copy').hidden=n!==2;
  $('copy').className= local?'secondary':'primary';
  $('name').readOnly=$('parent').readOnly=!!project;
  $('folder').hidden=!local || !!project;
  document.querySelector('label[for="name"]').textContent=local?'Game folder name':'Game name (optional)';
  $('name').placeholder=local?'e.g. Beacon Bay':'Used for your suggested chat title';
  $('name').required=local;
  $('concept').hidden=locked(); $('locked').hidden=!locked();
  $('project').hidden=!project;
  $('notice').textContent='';
  $('result').hidden=$('manual').hidden=true;
  updateFields();summary();
  if(n===2)renderReview();
  $('heading').focus({preventScroll:true});window.scrollTo(0,0);
}
function loadProject(data){
  project=data;
  choices={...data.choices};
  manual.clear();
  const baseline=preset();
  for(const key of Object.keys(choices)) if(choices[key]!==baseline[key])manual.add(key);
  for(const key of ['name','parent','idea'])$(key).value=data[key];
  $('brief').textContent=data.brief;
  $('current').textContent=data.name+' · '+data.phase;
  const pin=data.brief.split('\n').find(row=>row.startsWith('Project overrides:'));
  $('pins').hidden=!pin;
  $('pins').textContent=pin?pin+'. Check your active Codex settings before sending.':'';
  navigate(2);
}
async function api(action,data={}){
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json','X-Studio-Token':token},body:JSON.stringify({action,...data})});
  const result=await res.json();
  if(!res.ok || result.error)throw Error(result.error || 'Please restart your launcher.');
  return result;
}
async function request(action,data={}){
  if(busy)return;
  busy=true;
  displayError('');$('notice').textContent='Working…';
  document.querySelector('main').inert=true;$('open').disabled=true;
  try{
    const result=await api(action,data);
    $('notice').textContent='';
    document.querySelector('main').inert=false;
    if(result.path){
      loadProject(result);
      if(action==='save'){
        $('result').hidden=false;
        $('result').textContent=result.warning || (data.openChat ? 'Saved. Check Codex for your draft. If it didn’t open, copy the draft below and paste it in your game folder’s chat.' : 'Saved locally. Open Codex when you’re ready.');
      }
    } else if(result.parent) $('parent').value=result.parent;
  }catch(error){
    $('notice').textContent='';
    document.querySelector('main').inert=false;
    displayError(error instanceof TypeError?'Connection lost. Reopen Studio Launcher and use Open project to resume a saved game.':error.message);
  }finally{
    document.querySelector('main').inert=false;$('open').disabled=false;busy=false;
  }
}
function save(openChat){
  return request('save',{name:$('name').value.trim(),parent:$('parent').value.trim(),path:project?.path||'',phase:project?.phase,idea:$('idea').value,choices,openChat});
}
let toastTimer;
async function copyText(id){
  const text=$(id).textContent;
  try{
    await navigator.clipboard.writeText(text);
    $('manual').hidden=true;
    $('toast').textContent=({draft:'Draft',instructions:'Instructions',title:'Chat title'})[id]+' copied';
    $('toast').hidden=false;clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('toast').hidden=true,2200);
  }catch{
    $('notice').textContent='Use Ctrl+C or ⌘C to copy the selected text.';
    $('manual').hidden=false;$('manual').value=text;$('manual').focus();$('manual').select();
  }
}
document.addEventListener('click',e=>{const id=e.target.dataset.copy;if(id)copyText(id);});
$('open').onclick=()=>request('open');
$('browse').onclick=()=>request('browse');
$('refresh').onclick=()=>request('refresh');
$('save').onclick=()=>save(false);
$('launch').onclick=()=>save(true);
$('reset').onclick=()=>{manual.clear();applyDefaults();summary();updateFields();$('notice').textContent='Recommendations restored. Your release target and game idea are unchanged.';};
$('next').onclick=()=>navigate(step+1);
$('back').onclick=()=>navigate(step-1);
$('open').hidden=!local;$('home').hidden=local;
navigate(0);
if(local){
  token=location.hash.slice(1);
  try{
    if(token)sessionStorage.setItem('studio-token',token);
    else token=sessionStorage.getItem('studio-token') || '';
  }catch{ /* Storage can be disabled. The current page can still use the link. */ }
  history.replaceState(null,'','/');
  request('hello');
  let lastActivity=Date.now();
  for(const event of ['pointerdown','input','keydown','scroll'])window.addEventListener(event,()=>lastActivity=Date.now(),{passive:true});
  setInterval(()=>{
    if(!busy && Date.now()-lastActivity<100000 && !document.hidden)api('ping').catch(()=>displayError('Session expired. Restart the launcher. Copy your draft before closing this tab.'));
  },60000);
}
