'use strict';

// This page also works without the launcher, including directly from the extracted site.
const $ = id => document.getElementById(id);
const local = location.hostname === '127.0.0.1' && location.pathname === '/';
const {options, editable} = studio;
const defaults = Object.fromEntries(Object.entries(options).map(([k,v]) => [k, Object.keys(v)[0]]));
const labels = {
  View:'What’s the game view?', 'Art style':'What’s the art style?',
  Plan:'Codex plan · usage guidance only',
  Destination:'Where should people play the finished game?', Engine:'Which game engine should we use?',
  Team:'Team structure', Interview:'Interview length',
  'First goal':'First build', Reasoning:'Reasoning guidance',
  'Fast mode advice':'Fast mode advice', 'Playtest evidence':'Playtest evidence'
};
const help = {
  View:'Choose the dimensions and where the player looks from. The camera affects aiming, controls, navigation and how much of the world fits on screen.',
  'Art style':'Choose how the world and characters are drawn or rendered. The style affects your assets, animation, lighting and performance. It is separate from the camera.',
  visuals:'Add a custom view or style, plus any preferences for colors, mood, lighting, movement or the amount of detail on screen.',
  Plan:'Choose how you access Codex. This helps tailor the advice. We never check your account or request payment details.',
  Destination:'Think about the final release, even if the first demo is different. If unsure, let the director ask how you picture players launching the game.',
  Engine:'An engine supplies tools for visuals, game rules and publishing. Your choice is a preference until you approve a plan.',
  Team:'The director is your main chat. One lead assigns separate work and integrates results. Each active chat or agent can consume allowance. Chat creation depends on your app and approval.',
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
  View:{
    'Help me choose':'Get a view that fits the controls and action.',
    '2D':'Use flat artwork. Decide the camera with the director.',
    '2D top-down':'Look down on a flat map. Good for reading rooms and routes.',
    '2D side view':'See the action from the side, like a platformer or fighting game.',
    '2D isometric':'Use angled artwork to show depth on a flat map.',
    '2D fixed screen':'Keep a board, puzzle or single scene in view.',
    '2.5D':'Combine flat and 3D elements, such as 3D models moving along a 2D path.',
    '3D':'Use a three-dimensional world. Decide the camera later.',
    '3D first-person':'See through the character’s eyes.',
    '3D third-person':'Follow the character from behind or over the shoulder.',
    '3D top-down':'Look down into a 3D world from above.',
    '3D isometric':'View a 3D world at an angle without objects shrinking in the distance.',
    '3D free camera':'Let players pan, orbit or zoom through a scene.',
    '3D fixed camera':'Control the framing with fixed viewpoints.',
    VR:'Plan around a headset, tracked movement and comfort.',
    Custom:'Describe another view or a mix of cameras in Visual details.'
  },
  'Art style':{
    'Help me choose':'Get a style that fits your game and scope.',
    'Pixel art':'Build sprites or textures from deliberate blocks of color.',
    'Hand-drawn':'Keep visible lines and shapes with a drawn feel.',
    Painted:'Use brush texture, layered colors and atmospheric lighting.',
    'Flat vector':'Use clean geometric shapes with sharp edges.',
    Cartoon:'Use exaggerated shapes and expressive animation.',
    'Comic book':'Use ink outlines, bold contrast or printed shading.',
    'Low-poly':'Emphasize simple 3D forms with visible facets.',
    Voxel:'Build the world from small 3D blocks.',
    'Cel-shaded':'Use distinct bands of light and shadow for an illustrated look.',
    'Stylized 3D':'Use expressive models and intentional proportions and colors.',
    'Retro 3D':'Use older console-inspired shapes, limited textures and lighting.',
    Realistic:'Aim for believable scale, materials and lighting.',
    Minimalist:'Keep only essential shapes, colors and effects.',
    Custom:'Describe a unique style or combination in Visual details.'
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
    'Studio chats':'One director reuses department chats for recurring work and adds temporary worker chats for independent jobs. No subagents.',
    'One chat':'Keep planning, development and testing in the same chat. No delegation.',
    Departments:'Use persistent departments only. Reuse the same chat for related work.',
    'Specialists as needed':'Let the director use temporary subagents instead of separate chats for focused tasks.',
    Hybrid:'Use department chats and let the director assign bounded tasks to subagents.'
  },
  Interview:{
    Guided:'Answer a few questions at a time. Stop early or hand off by question 10.',
    Quick:'Answer up to three important questions. Codex proposes the remaining decisions.',
    'Draft for me':'Go straight to a proposal. Review assumptions and revise before approving.'
  },
  'First goal':{
    'Director recommends':'Let the director choose the smallest build that answers the biggest open question and explain how to test it.',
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
    'No suggestions':'Keep your speed setting. Use focused tasks and shorter handoffs to move faster.'
  },
  'Playtest evidence':{
    'Playable milestones':'Use quick checks while editing. Require proof when handing over a playable build.',
    'Every verification':'Block full verification without a recorded playtest on supported runners. Allow more test time.'
  }
};
const detail = {
  'Studio chats':'Keep recurring context with the right department. The director gives each independent job one owner, a test and a clear handoff. Nobody delegates again. More chats are not automatically cheaper.',
  'One chat':'A good fit when tasks depend on one another. A single chat does the work and checks the result.',
  Departments:'Use long-lived chats for areas like gameplay and art. The director approves ownership and integrates related changes. No subagents.',
  'Specialists as needed':'Only the director may use subagents after approval. They do separate model and tool work and count toward usage.',
  Hybrid:'The director keeps ongoing work in departments and may use subagents for independent assignments. No department can delegate.',
  'Help me choose':'The director asks about gameplay, art, devices and budget, compares credible options using official documentation, and proposes a test before you commit.'
};
const teamLabels = {'Studio chats':'Departments + worker chats', Departments:'Departments only','Specialists as needed':'Director + subagents', Hybrid:'Departments + subagents'};
const choose = (key,value) => key==='Team' ? teamLabels[value] : names[value] || value;
const keyId = key => key.toLowerCase().replaceAll(' ','-');
const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if(text !== undefined) e.textContent = text;
  if(cls) e.className = cls;
  return e;
};
let step=0, plan='Unknown', choices={...defaults}, project=null, token='', busy=false;
const config=$('config');
let backup;
const locked = () => !!project && project.phase !== 'questionnaire';
const frozen = key => locked() && !editable.includes(key);
const managed = () => ['Business','Enterprise','Edu'].includes(plan);

function recommendation(){
  return {
    model:'Your current model',
    effort:choices.Reasoning==='Follow my settings'?'Keep your effort':'Default for the interview',
    speed:'Standard'
  };
}
function cost(){
  if(plan==='API') return 'Setup uses no tokens. With API key billing, model calls after Send can cost money. Check API prices and budget controls. This guidance cannot cap spending.';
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
  const modified=editableSettings().some(k=>choices[k]!==defaults[k]);
  $('settings').classList.toggle('modified',modified);
  $('tag').textContent=modified?'Custom settings':'Studio workflow';
  $('summaryTitle').textContent=locked()?'Continue your project':'From idea to release';
  $('explain').textContent=locked()?'The director follows the current scope and approved team.':'Review a complete game bible and a roadmap from M0 to M100. Every feature gets a milestone and a test. Building waits for your approval.';
  const list=[];
  if(!locked()) list.push(['Interview',choices.Interview],['First build',choices['First goal']],['Team',choose('Team',choices.Team)]);
  list.push(['Reasoning',choices.Reasoning],['Speed','Standard advised'],['Playtest',choices['Playtest evidence']]);
  if(choices.Priority!==defaults.Priority)list.push(['Saved priority',choices.Priority]);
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
    const parent=config.open?config:document.body;
    if(tip.parentElement!==parent)parent.append(tip);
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
for(const id of ['name','parent','idea','visuals']){
  const label=document.querySelector('label[for="'+id+'"]');
  const group=el('div',undefined,'fieldname');
  label.replaceWith(group);group.append(label,question(label.textContent,help[id]));
}
function recommended(key,value){
  if(key==='Plan')return false;
  if(key==='Destination')return value==='Undecided';
  return defaults[key]===value;
}
function selected(key){ return key==='Plan'?plan:choices[key]; }
function change(key,value){
  if(key==='Plan')plan=value;
  else choices[key]=value;
  if((key==='View'||key==='Art style')&&value==='Custom')$('art-details').open=true;
  if(config.open)$('plan-note').textContent=cost();
  else summary();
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
    label.append(input,body);row.append(label,question(word,['View','Art style'].includes(key)?meaning[value]:detail[value]||values[value]));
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
    fold.ontoggle=()=>{
      if(!fold.open)return;
      document.querySelectorAll('.picker[open]').forEach(e=>{if(e!==fold)e.open=false;});
      if(config.open)legend.scrollIntoView({block:'start'});
    };
  }
  $(target).append(group);
  fields.push(()=>{
    group.hidden=frozen(key) || (key==='Destination' && choices.Engine!=='Help me choose');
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
const customArt=()=>choices.View==='Custom'||choices['Art style']==='Custom';
function updateFields(){
  fields.forEach(update=>update());
  $('visuals-group').hidden=locked();
  $('custom-label').textContent=customArt()?'Describe your custom choice':'Optional';
}
field('View','art-choices');
field('Art style','art-choices');
field('Engine','targets');
field('Destination','targets');
field('Interview','basics');
field('First goal','basics');
field('Team','team');
for(const key of ['Reasoning','Fast mode advice','Playtest evidence']) field(key,'tuning');
field('Plan','plans');

function editableSettings(){
  return Object.keys(choices).filter(k=>!frozen(k) && !['Engine','Destination','Reports'].includes(k));
}
function settings(){
  if(busy)return;
  dismiss();
  backup={choices:{...choices},plan};
  updateFields();
  $('plan-note').textContent=cost();
  document.querySelectorAll('.picker').forEach(f=>f.open=false);
  config.showModal();
  config.querySelector('.config-content').scrollTop=0;
}
function finishSettings(apply){
  dismiss();
  if(!apply){choices=backup.choices;plan=backup.plan;}
  config.close();
  updateFields();summary();
  if(step===1){
    if(apply)$('result').hidden=true;
    renderReview();
  }
}
$('settings').onclick=settings;
$('close').onclick=$('cancel').onclick=()=>finishSettings(false);
$('apply').onclick=()=>finishSettings(true);
config.oncancel=ev=>{ev.preventDefault();finishSettings(false);};
config.querySelector('.config-content').addEventListener('scroll',dismiss);
$('reset').onclick=()=>{
  for(const key of editableSettings())choices[key]=defaults[key];
  plan='Unknown';$('plan-note').textContent=cost();
  updateFields();
  config.querySelector('.config-content').scrollTop=0;
};
function draft(){
  const line = k=>options[k][choices[k]];
  if(locked()){
    const previous=editable.map(k=>options[k][project.choices[k]]).join(' ');
    return project.draft.replace(previous,()=>editable.map(line).join(' '));
  }
  return '$new-game\n'+Object.keys(options).filter(key=>key!=='Destination'||choices.Engine==='Help me choose').map(line).join(' ')+' '+studio.bible+' '+studio.guard+' '+studio.approval+
    '\n\n'+($('visuals').value.trim()?'Visual direction: '+$('visuals').value.trim()+'\n':'')+($('idea').value.trim() || 'Resume my interview or ask for my game idea.');
}
function copyButton(id,label){
  const button=el('button',label,'link');button.dataset.copy=id;return button;
}
function renderReview(){
  const name=$('name').value.trim() || 'My game';
  const header=el('div',undefined,'between');
  const edit=el('button','Edit','link');edit.onclick=locked()?settings:()=>navigate(0);
  header.append(el('h2',name),edit);
  const dl=el('dl');
  const info=[];
  if(locked())info.push(['Status',project.phase],['Scope & team','Keep existing plan']);
  else {
    info.push(['Game view',choices.View],['Art style',choices['Art style']],['Engine',choices.Engine]);
    if(choices.Engine==='Help me choose')info.push(['Release',choose('Destination',choices.Destination)]);
    info.push(['First build',choices['First goal']],['Interview',choices.Interview],['Team',choose('Team',choices.Team)]);
  }
  if(choices.Priority!==defaults.Priority)info.push(['Saved priority',choices.Priority]);
  info.push(...['Reasoning','Fast mode advice','Playtest evidence'].map(k=>[k,choices[k]]));
  dl.append(rows(info));
  $('overview').replaceChildren(header);
  if(local)$('overview').append(el('p',project?.path || 'Create inside '+$('parent').value));
  if(!locked())$('overview').append(el('p',$('idea').value.trim() || 'Ask for my idea in chat.'));
  if(!locked() && $('visuals').value.trim())$('overview').append(el('p','Visual direction · '+$('visuals').value.trim()));
  $('overview').append(dl);
  if(!locked()){
    const optIn=['Hybrid','Specialists as needed'].includes(choices.Team);
    if(local && !project)$('overview').append(el('p',optIn?'This new project will enable Codex subagent tools. Only the director should assign them after approval.':'Subagent tools will be disabled in the new project. Separate chat tools depend on your client.'));
    else if(optIn)$('overview').append(el('p','This draft proposes subagents. Check that the project allows them in Codex. Existing configuration is unchanged.'));
  }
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
    locked()?'Follow approved staffing.':options.Team[choices.Team],
    'Give each task one owner. Verify actual behavior and report what passed, failed or remains untested. Never invent capabilities or results.'
  ].join(' ');
  $('draft').textContent=draft();
  const why=$('why');why.replaceChildren(el('h2','Why these recommendations?'));
  const reason=(key,text)=>{const p=el('p');p.append(el('strong',key+'  '),text);why.append(p);};
  if(!locked()){
    reason('Feature coverage.', 'The game bible defines the intended release. Each feature maps to one checkpoint and an acceptance test. M0 tests an early risk and M100 checks release readiness. These numbers do not measure progress.');
    reason('First build.', tips['First goal'][choices['First goal']]);
  }
  reason('Speed.', 'Each worker gets the relevant requirements, owned files and a focused test. A single integration owner checks the combined build. Repeat checks when inputs change or evidence is missing.');
  if(choices.Reasoning!=='Follow my settings'){
    reason('Model & effort.',choices.Priority==='Save usage'
      ? 'Start with an efficient option in your model picker. Increase effort only when the task requires it.'
      : 'Start the interview at default effort. For hard engine or architecture choices, consider GPT-6.3 Astra if available. Increase effort for difficult tradeoffs. Ultra can add agents and use more allowance, so skip it for routine edits.');
  }
  reason('Account & speed.',plans[plan]+' '+tips['Fast mode advice'][choices['Fast mode advice']]);
  if(!locked()){
    reason('Release fit.',choices.Engine==='Help me choose'?detail['Help me choose']:'Check the preferred engine against the intended release, controls, art and scope before committing.');
    reason('Coordination.',detail[choices.Team]);
  }
  reason('Quality checks.',tips.Reasoning[choices.Reasoning]+' '+tips['Playtest evidence'][choices['Playtest evidence']]);
  reason('Accuracy.','The draft asks Codex to follow your instructions, label assumptions and show evidence. Check the evidence and approve scope separately.');
}
function displayError(message){
  $('error').hidden=!message;$('error').textContent=message;
  if(message)$('error').focus();
}
function navigate(n){
  dismiss();displayError('');
  if(n===1 && local && !project){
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
  if(n===1 && !locked() && customArt() && !$('visuals').value.trim()){
    $('art-details').open=true;
    $('visuals').setCustomValidity('Describe your custom view or art style. You can also select Help me choose.');
    $('visuals').reportValidity();
    $('visuals').oninput=()=>$('visuals').setCustomValidity('');
    return;
  }
  $('visuals').setCustomValidity('');
  step=n;
  const pages=['game','review'];
  $('steps').replaceChildren();
  ['Game','Review'].forEach((label,i)=>{
    $(pages[i]).hidden=n!==i;
    const b=el('button',label,'step'+(n>i?' done':''));
    b.dataset.number=n>i?'✓':i+1;
    if(i===n)b.setAttribute('aria-current','step');
    b.disabled=i>n || (locked()&&i===0);b.onclick=()=>navigate(i);
    if(i)$('steps').append(el('i'));
    $('steps').append(b);
  });
  $('heading').textContent=[locked()?'Adjust your workflow':'Describe your game','Review your setup'][step];
  $('subtitle').textContent=[
    locked()?'Keep the existing plan and adjust your working preferences.':'Start with a sentence. Your director will help turn it into a game plan.',
    local?'The launcher prepares a draft. Set the model, effort and chat title yourself in Codex.':'Copy a draft for your game folder. This page cannot create files or change Codex settings.'
  ][n];
  $('next').hidden=n===1;
  $('next').textContent='Review setup →';
  $('save').hidden=$('launch').hidden=n!==1 || !local;
  $('copy').hidden=n!==1;
  $('copy').className= local?'secondary':'primary';
  $('name').readOnly=$('parent').readOnly=!!project;
  $('folder').hidden=!local || !!project;
  document.querySelector('label[for="name"]').textContent=local?'Game folder name':'Game name (optional)';
  $('name').placeholder=local?'e.g. Beacon Bay':'Used for your suggested chat title';
  $('name').required=local;
  $('concept').hidden=locked(); $('locked').hidden=!locked();
  $('project').hidden=!project;
  $('notice').textContent='';
  $('back').hidden=!n||locked();
  $('result').hidden=$('manual').hidden=true;
  updateFields();summary();
  if(n===1)renderReview();
  $('heading').focus({preventScroll:true});window.scrollTo(0,0);
}
function loadProject(data){
  project=data;
  choices={...data.choices};
  for(const key of ['name','parent','idea','visuals'])$(key).value=data[key]||'';
  $('art-details').open=!!data.visuals;
  $('brief').textContent=data.brief;
  $('current').textContent=data.name+' · '+data.phase;
  const pin=data.brief.split('\n').find(row=>row.startsWith('Project overrides:'));
  $('pins').hidden=!pin;
  $('pins').textContent=pin?pin+'. Check your active Codex settings before sending.':'';
  navigate(1);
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
  return request('save',{name:$('name').value.trim(),parent:$('parent').value.trim(),path:project?.path||'',phase:project?.phase,idea:$('idea').value,visuals:$('visuals').value,choices,openChat});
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
