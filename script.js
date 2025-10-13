/* script.js — Combined Part A + Part B
   - Login/Register/Profile/Lessons (Part A)
   - Deck Builder (Part B)
   - Quiz (Part B)
   - Upgraded Battle (Part B)
   Data persisted in localStorage.
*/

/* ------------------------
   Storage keys & utils
   ------------------------ */
const LS_USERS = 'ptcg_users_v2';
const LS_CURRENT = 'ptcg_current_user_v2';
const LS_SAVED_DECKS = 'ptcg_saved_decks_v2'; // optional global store
const LS_IMG_MAP = 'ptcg_imgmap_v2';

function getUsers(){ try{ return JSON.parse(localStorage.getItem(LS_USERS) || '{}'); } catch(e){ return {}; } }
function saveUsers(u){ localStorage.setItem(LS_USERS, JSON.stringify(u)); }
function getCurrentUser(){ return localStorage.getItem(LS_CURRENT); }
function setCurrentUser(u){ if(u) localStorage.setItem(LS_CURRENT, u); else localStorage.removeItem(LS_CURRENT); updateNav(); }
function getSavedDecks(){ try{ return JSON.parse(localStorage.getItem(LS_SAVED_DECKS) || '[]'); }catch(e){ return []; } }
function setSavedDecks(arr){ localStorage.setItem(LS_SAVED_DECKS, JSON.stringify(arr)); }
function getImgMap(){ try{ return JSON.parse(localStorage.getItem(LS_IMG_MAP) || '{}'); }catch(e){ return {}; } }
function setImgMap(m){ localStorage.setItem(LS_IMG_MAP, JSON.stringify(m)); }

/* small DOM helpers */
function $id(id){ return document.getElementById(id); }
function $qs(sel){ return document.querySelector(sel); }
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a; }

/* ------------------------
   Embedded sample card DB
   (same as earlier; includes evolutions, energy, trainer)
   ------------------------ */
const CARD_DB = [
  {id:'G1', name:'Charmander', type:'Pokémon', hp:60, atk:20, evolves_to:'G2', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/POP1/POP1_EN_1.png'},
  {id:'G2', name:'Charmeleon', type:'Pokémon', hp:90, atk:40, evolves_to:'G3', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/POP1/POP1_EN_2.png'},
  {id:'G3', name:'Charizard', type:'Pokémon', hp:160, atk:130, img:'https://archives.bulbagarden.net/media/upload/3/39/Base_Set_Charizard.jpg'},
  {id:'G4', name:'Pikachu', type:'Pokémon', hp:60, atk:30, evolves_to:'G5', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/SM12/SM12_EN_1.png'},
  {id:'G5', name:'Raichu', type:'Pokémon', hp:110, atk:70, img:'https://assets.pokemon.com/assets/cms2/img/cards/web/SM12/SM12_EN_2.png'},
  {id:'P11', name:'Bulbasaur', type:'Pokémon', hp:60, atk:20, evolves_to:'P12', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/POP6/POP6_EN_01.png'},
  {id:'P12', name:'Ivysaur', type:'Pokémon', hp:90, atk:40, evolves_to:'P13', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/SWSH/SM11_EN_02.png'},
  {id:'P13', name:'Venusaur', type:'Pokémon', hp:160, atk:120, img:'https://archives.bulbagarden.net/media/upload/c/c6/Venusaur_EX_FireRed_LeafGreen.png'},
  {id:'P21', name:'Squirtle', type:'Pokémon', hp:60, atk:20, evolves_to:'P22', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/XY12/XY12_EN_03.png'},
  {id:'P22', name:'Wartortle', type:'Pokémon', hp:90, atk:40, evolves_to:'P23', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/POP6/POP6_EN_08.png'},
  {id:'P23', name:'Blastoise', type:'Pokémon', hp:150, atk:100, img:'https://archives.bulbagarden.net/media/upload/4/41/Blastoise_BaseSet.png'},
  {id:'T1', name:"Professor's Research", type:'Trainer', img:'https://archives.bulbagarden.net/media/upload/5/5b/Professor%27s_Research_Sword_%26_Shield_178.jpg'},
  {id:'T2', name:'Quick Ball', type:'Trainer', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/SM12/SM12_EN_157.png'},
  {id:'T3', name:'Switch', type:'Trainer', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/SM35/SM35_EN_78.png'},
  {id:'T4', name:'Catching Tool', type:'Trainer', img:'https://assets.pokemon.com/assets/cms2/img/cards/web/SWSH/SM3_EN_143.png'},
  {id:'E1', name:'Fire Energy', type:'Energy', img:'https://archives.bulbagarden.net/media/upload/2/26/Fire_energy.jpg'},
  {id:'E2', name:'Water Energy', type:'Energy', img:'https://archives.bulbagarden.net/media/upload/d/df/Water_energy.jpg'},
  {id:'E3', name:'Grass Energy', type:'Energy', img:'https://archives.bulbagarden.net/media/upload/7/7b/Grass_energy.jpg'},
  {id:'E4', name:'Lightning Energy', type:'Energy', img:'https://archives.bulbagarden.net/media/upload/7/7f/Lightning_energy.jpg'},
  {id:'E5', name:'Psychic Energy', type:'Energy', img:'https://archives.bulbagarden.net/media/upload/0/01/Psychic_energy.jpg'},
  {id:'E6', name:'Fighting Energy', type:'Energy', img:'https://archives.bulbagarden.net/media/upload/4/4f/Fighting_energy.jpg'}
];

/* ------------------------
   NAV update & initial UI
   ------------------------ */
function updateNav(){
  const user = getCurrentUser();
  const navLogin = $qs('#nav-login');
  const navProfile = $qs('#nav-profile');
  if(navLogin) navLogin.style.display = user ? 'none' : 'inline-block';
  if(navProfile) navProfile.style.display = user ? 'inline-block' : 'none';
  // quickStatus on index
  const quick = $id('quickStatus');
  if(quick) quick.innerText = user ? `Logged in as ${user}` : 'Not logged in';
}
document.addEventListener('DOMContentLoaded', ()=> {
  updateNav();
  // route-specific hooks
  const path = window.location.pathname.split('/').pop();
  if(path === '' || path === 'index.html') { /* nothing extra */ }
  if(path === 'learn.html') initLessons(); // Part A
  if(path === 'profile.html') renderProfile();
  if(path === 'login.html') bindLogin();
  if(path === 'builder.html') initBuilder();
  if(path === 'quiz.html') initQuiz();
  if(path === 'battle.html') initBattle();
});

/* ------------------------
   LOGIN / PROFILE (Part A)
   ------------------------ */
function bindLogin(){
  const btnReg = $id('btnRegister'); if(btnReg) btnReg.onclick = handleRegister;
  const btnLogin = $id('btnLogin'); if(btnLogin) btnLogin.onclick = handleLogin;
  const btnLogout = $id('btnLogout'); if(btnLogout) btnLogout.onclick = ()=> { setCurrentUser(null); alert('Logged out'); updateNav(); };
}
function handleRegister(){
  const username = ($id('reg_user').value||'').trim();
  const pass = ($id('reg_pass').value||'').trim();
  const displayName = ($id('reg_name').value||'').trim() || username;
  const msg = $id('regMsg'); msg.innerText = '';
  if(!username||!pass){ msg.innerText='Enter username & password'; return; }
  const users = getUsers();
  if(users[username]){ msg.innerText='Username exists'; return; }
  users[username] = { pass, displayName, badges:[], lessonsDone:[], decks:[], quizScores:[] };
  saveUsers(users);
  setCurrentUser(username);
  msg.innerText = 'Registered & logged in';
  setTimeout(()=> location.href='profile.html',700);
}
function handleLogin(){
  const username = ($id('login_user').value||'').trim();
  const pass = ($id('login_pass').value||'').trim();
  const msg = $id('loginMsg'); msg.innerText='';
  const users = getUsers();
  if(!users[username] || users[username].pass !== pass){ msg.innerText='Invalid credentials'; return; }
  setCurrentUser(username);
  msg.innerText = 'Welcome back ' + (users[username].displayName||username);
  setTimeout(()=> location.href='profile.html',700);
}
function renderProfile(){
  const area = $id('profileArea'); if(!area) return;
  const username = getCurrentUser();
  if(!username){ area.innerHTML = '<div class="muted">Please <a href="login.html" style="color:var(--accent)">login</a></div>'; return; }
  const users = getUsers(); const user = users[username];
  area.innerHTML = `<div><strong>${user.displayName || username}</strong> <div class="muted">(${username})</div></div><div style="margin-top:8px"><button class="btn btn-ghost" onclick="setCurrentUser(null);location.reload()">Logout</button></div>`;
  // badges
  const badges = $id('badges'); if(badges){ badges.innerHTML=''; if(user.badges && user.badges.length>0) user.badges.forEach(b=>{ const d=document.createElement('div'); d.className='card-thumb'; d.innerText=b; badges.appendChild(d); }); else badges.innerHTML='<div class="muted">No badges yet</div>'; }
  // decks
  const deckArea = $id('profileDecks'); if(deckArea){ deckArea.innerHTML=''; if(user.decks && user.decks.length>0){ user.decks.forEach((d, idx)=>{ const wrap=document.createElement('div'); wrap.style.display='flex'; wrap.style.justifyContent='space-between'; wrap.style.marginBottom='8px'; wrap.innerHTML=`<div><strong>${d.name}</strong><div class="muted">${d.cards.length} cards</div></div>`; const btnLoad=document.createElement('button'); btnLoad.className='btn btn-ghost'; btnLoad.innerText='Load'; btnLoad.onclick=()=>{ if(confirm('Load deck into builder?')){ localStorage.setItem('ptcg_builder_temp', JSON.stringify(d.cards)); alert('Loaded to builder temp'); location.href='builder.html'; } }; const btnDel=document.createElement('button'); btnDel.className='btn btn-ghost'; btnDel.innerText='Delete'; btnDel.onclick=()=>{ if(confirm('Delete deck?')){ user.decks.splice(idx,1); users[username]=user; saveUsers(users); renderProfile(); } }; wrap.appendChild(btnLoad); wrap.appendChild(btnDel); deckArea.appendChild(wrap); }); } else deckArea.innerText='No saved decks'; }
  // quiz
  const qArea = $id('quizScores'); if(qArea){ qArea.innerHTML=''; if(user.quizScores && user.quizScores.length>0){ user.quizScores.forEach(q=>{ const d=document.createElement('div'); d.className='muted'; d.innerText=`Score ${q.score}/${q.total} — ${new Date(q.at).toLocaleString()}`; qArea.appendChild(d); }); } else qArea.innerText='No quiz attempts'; }
}

/* ------------------------
   LESSONS (Part A) — kept same
   ------------------------ */
const LESSONS = [
  {id:'l1', title:'Intro — What is Pokémon TCG?', body: `Pokémon TCG ek trading card game hai jisme tum Pokémon cards use kar ke opponent ko KO karte ho. Objective: opponent ke prize cards lena.`},
  {id:'l2', title:'Card Types', body: `3 main types: Pokémon, Energy, Trainer. Pokémon have HP & attacks. Energy attach karke attack pay karo. Trainers provide search/heal/draw.`},
  {id:'l3', title:'Setup & Turn Order', body: `Setup: shuffle deck, draw 7, set Active Basic Pokémon and Bench up to 5. Turn order: Draw → Play → Attach Energy (1) → Play Trainer → Attack → End.`},
  {id:'l4', title:'Evolutions', body: `Some Pokémon evolve: Basic → Stage1 → Stage2 (e.g., Charmander → Charmeleon → Charizard). Evolving usually requires card in hand and turn constraints.`},
  {id:'l5', title:'Knock Outs & Prize', body: `When a Pokémon's HP reaches 0, it's Knocked Out and opponent takes a Prize card. Prize count usually 6 for standard 60-card deck (or 3 for quick 30-card).`},
  {id:'l6', title:'Deck Building Basics', body: `For a 60-card deck: balance Pokémon / Trainers / Energy. Typical casual split: 20 Pokémon, 28 Trainers, 12 Energy — but adjust by strategy.`}
];
function initLessons(){
  const list = $id('lessonList'); if(!list) return;
  const title = $id('lessonTitle'); const body = $id('lessonBody'); const markBtn = $id('markDone');
  list.innerHTML=''; LESSONS.forEach(les=>{ const el=document.createElement('div'); el.className='card-thumb'; el.innerHTML=`<strong>${les.title}</strong><div class="muted" style="font-size:12px">${les.id}</div>`; el.onclick=()=>{ showLesson(les.id); }; list.appendChild(el); });
  showLesson(LESSONS[0].id);
  if(markBtn) markBtn.onclick = ()=> toggleLessonDone();
}
function showLesson(id){
  const les = LESSONS.find(l=>l.id===id); if(!les) return;
  const title = $id('lessonTitle'); const body = $id('lessonBody'); title.innerText = les.title; body.innerHTML = `<p class="muted">${les.body}</p>`;
  const user = getCurrentUser();
  const markBtn = $id('markDone'); const status = $id('lessonStatus');
  if(!markBtn || !status) return;
  if(!user){ markBtn.style.display='none'; status.innerText='Login to save progress'; return;}
  markBtn.style.display='inline-block';
  const users = getUsers(); const u = users[user];
  const done = u.lessonsDone && u.lessonsDone.includes(id);
  status.innerText = done ? 'Lesson completed ✅' : 'Not done yet';
  markBtn.innerText = done ? 'Mark as Not Done' : 'Mark Lesson Done';
  markBtn.dataset.lesson = id;
}
function toggleLessonDone(){
  const user = getCurrentUser(); if(!user) return alert('Login first');
  const users = getUsers(); const u = users[user]; const id = $id('markDone').dataset.lesson;
  if(!u.lessonsDone) u.lessonsDone = [];
  const idx = u.lessonsDone.indexOf(id); if(idx>=0) u.lessonsDone.splice(idx,1); else u.lessonsDone.push(id);
  users[user] = u; saveUsers(users); showLesson(id);
  if(u.lessonsDone.length >= 3 && (!u.badges || !u.badges.includes('Learner'))){ u.badges = u.badges || []; u.badges.push('Learner'); users[user]=u; saveUsers(users); alert('Badge unlocked: Learner'); }
}

/* ------------------------
   DECK BUILDER (Part B)
   ------------------------ */
let builderState = { deck: [], target:60 };

function initBuilder(){
  // wire elements
  const catalog = $id('builder_catalog'); if(!catalog) return;
  $id('builder_target_display').innerText = $id('builder_target').value;
  // load temp deck from profile or session
  const temp = JSON.parse(localStorage.getItem('ptcg_builder_temp') || 'null');
  if(temp && Array.isArray(temp)) { builderState.deck = temp.slice(); localStorage.removeItem('ptcg_builder_temp'); }
  // bind search and catalog rendering
  $id('builder_search').addEventListener('input', ()=> renderCatalog($id('builder_search').value.trim()));
  $id('builder_target').addEventListener('change', ()=> { builderState.target = parseInt($id('builder_target').value,10); $id('builder_target_display').innerText = builderState.target; updateBuilderUI(); });
  $id('builder_validate').addEventListener('click', validateBuilderDeck);
  $id('builder_save').addEventListener('click', saveBuilderDeckToProfile);
  renderCatalog('');
  updateBuilderUI();
  renderSavedBuilderList();
}

// render catalog
function renderCatalog(query){
  const cont = $id('builder_catalog'); cont.innerHTML='';
  const q = (query||'').toLowerCase();
  const imgMap = getImgMap();
  CARD_DB.forEach(card=>{
    if(q && !card.name.toLowerCase().includes(q)) return;
    const d = document.createElement('div'); d.className='card-thumb';
    const img = imgMap[card.id] || card.img || '';
    d.innerHTML = `${img?`<img src="${img}" alt="${card.name}">`:`<div style="font-weight:700">${card.type==='Pokémon'?'P':card.type==='Energy'?'E':'T'}</div>`}<div style="font-size:12px;margin-top:6px">${card.name}<div class="muted" style="font-size:11px">${card.id}</div></div>`;
    d.onclick = ()=> { addCardToBuilder(card.id); showEvoInBuilder(card.id); };
    cont.appendChild(d);
  });
}

// show evolution in helper
function showEvoInBuilder(id){
  const el = $id('builder_evo'); const c = CARD_DB.find(x=>x.id===id);
  if(!c) { el.innerText = 'Select a Pokémon'; return; }
  if(c.type !== 'Pokémon'){ el.innerText = `${c.name} is ${c.type}`; return; }
  const chain = [c]; let cur = c;
  while(cur && cur.evolves_to){ const nxt = CARD_DB.find(x=>x.id === cur.evolves_to); if(!nxt) break; chain.push(nxt); cur = nxt; }
  el.innerText = `Evolution: ${chain.map(x=>x.name+' ('+x.id+')').join(' → ')}`;
}

function addCardToBuilder(id){
  if(builderState.deck.length >= builderState.target){ alert('Deck full'); return; }
  builderState.deck.push(id); updateBuilderUI();
}
function removeCardFromBuilderAt(i){
  builderState.deck.splice(i,1); updateBuilderUI();
}
function updateBuilderUI(){
  $id('builder_total').innerText = builderState.deck.length;
  const counts = {Pokémon:0,Trainer:0,Energy:0};
  const list = $id('builder_list'); list.innerHTML='';
  const imgMap = getImgMap();
  builderState.deck.forEach((id, idx)=> {
    const c = CARD_DB.find(x=>x.id===id) || {id:id,name:id,type:'Unknown'};
    counts[c.type] = (counts[c.type]||0) + 1;
    const d = document.createElement('div'); d.className='card-thumb';
    const img = imgMap[c.id] || c.img || '';
    d.innerHTML = `${img?`<img src="${img}">`:`<div style="font-weight:700">${c.type==='Pokémon'?'P':c.type==='Energy'?'E':'T'}</div>`}<div style="font-size:12px;margin-top:6px">${c.name}<div class="muted" style="font-size:11px">${c.id}</div></div>`;
    d.onclick = ()=> { if(confirm('Remove one copy?')){ removeCardFromBuilderAt(idx); } };
    list.appendChild(d);
  });
  $id('builder_countP').innerText = counts['Pokémon']||0;
  $id('builder_countT').innerText = counts['Trainer']||0;
  $id('builder_countE').innerText = counts['Energy']||0;
  $id('builder_msg').innerText = '';
}

// validation rules
function validateBuilderDeck(){
  const target = parseInt($id('builder_target').value,10);
  builderState.target = target;
  $id('builder_target_display').innerText = target;
  if(builderState.deck.length !== target){
    $id('builder_msg').innerHTML = `<span style="color:orange">Deck must be exactly ${target} cards. Current: ${builderState.deck.length}</span>`;
    return;
  }
  const counts = builderState.deck.reduce((acc,id)=>{ const c = CARD_DB.find(x=>x.id===id) || {type:'Unknown'}; acc[c.type] = (acc[c.type]||0)+1; return acc; }, {});
  if((counts['Pokémon']||0) < 1){ $id('builder_msg').innerHTML = `<span style="color:orange">At least 1 Pokémon required</span>`; return; }
  $id('builder_msg').innerHTML = `<span style="color:var(--good)">Deck validated (basic checks)</span>`;
}

// save to profile
function saveBuilderDeckToProfile(){
  const user = getCurrentUser();
  if(!user) return alert('Login first to save deck to your profile');
  if(builderState.deck.length === 0) return alert('Deck empty');
  const name = ($id('builder_name').value||`Deck ${new Date().toLocaleString()}`).trim();
  const users = getUsers();
  users[user].decks = users[user].decks || [];
  users[user].decks.push({name, cards: builderState.deck.slice()});
  saveUsers(users);
  alert('Deck saved to your profile');
  renderProfile(); renderSavedBuilderList();
}
function renderSavedBuilderList(){
  const area = $id('builder_saved_list'); if(!area) return;
  const user = getCurrentUser();
  if(!user){ area.innerHTML = '<div class="muted">Login to show saved decks</div>'; return; }
  const users = getUsers(); const u = users[user];
  if(!u.decks || u.decks.length===0) { area.innerText = 'No saved decks'; return; }
  area.innerHTML = '';
  u.decks.forEach((d, idx)=> {
    const el = document.createElement('div'); el.style.display='flex'; el.style.justifyContent='space-between'; el.style.marginBottom='8px';
    el.innerHTML = `<div><strong>${d.name}</strong><div class="muted">${d.cards.length} cards</div></div>`;
    const btnLoad = document.createElement('button'); btnLoad.className='btn btn-ghost'; btnLoad.innerText='Load'; btnLoad.onclick = ()=> { if(confirm('Load this deck into builder?')){ builderState.deck = d.cards.slice(); updateBuilderUI(); } };
    const btnDel = document.createElement('button'); btnDel.className='btn btn-ghost'; btnDel.innerText='Delete'; btnDel.onclick = ()=> { if(confirm('Delete deck?')){ u.decks.splice(idx,1); saveUsers(getUsers()); renderSavedBuilderList(); renderProfile(); } };
    el.appendChild(btnLoad); el.appendChild(btnDel);
    area.appendChild(el);
  });
}

/* ------------------------
   QUIZ (Part B)
   ------------------------ */
const QUIZ_QUESTIONS = [
  {q:'How many cards in a standard tournament deck?', choices:['40','50','60','30'], correct:2},
  {q:'How many Prize cards normally set?', choices:['3','6','5','2'], correct:1},
  {q:'How many Energy can you usually attach per turn?', choices:['No limit','1','2','3'], correct:1},
  {q:'Which Trainer type limits to usually 1 per turn?', choices:['Item','Supporter','Stadium','Tool'], correct:1},
  {q:'What happens when a Pokémon HP reaches 0?', choices:['Evolves','Knocked Out','Gains prize','Nothing'], correct:1}
];
let quizState = {idx:-1,score:0,total:QUIZ_QUESTIONS.length};

function initQuiz(){
  const start = $id('quiz_start'); const next = $id('quiz_next');
  if(start) start.onclick = ()=> { quizStart(); };
  if(next) next.onclick = ()=> { quizNext(); };
  // show initial
  $id('quiz_question').innerText = 'Click Start Quiz to begin';
  $id('quiz_options').innerHTML = '';
  $id('quiz_score').innerText = 'Score: 0 / ' + QUIZ_QUESTIONS.length;
}

function quizStart(){
  quizState = {idx:0, score:0, total: QUIZ_QUESTIONS.length};
  renderQuizQuestion();
}
function renderQuizQuestion(){
  const i = quizState.idx; if(i<0 || i>=quizState.total) return;
  const Q = QUIZ_QUESTIONS[i];
  $id('quiz_question').innerText = `Q${i+1}. ${Q.q}`;
  const opts = $id('quiz_options'); opts.innerHTML = '';
  Q.choices.forEach((ch, j)=> {
    const b = document.createElement('div'); b.className='card-thumb'; b.style.cursor='pointer'; b.innerText = ch;
    b.onclick = ()=> { checkQuizAnswer(j); };
    opts.appendChild(b);
  });
  $id('quiz_score').innerText = `Score: ${quizState.score} / ${quizState.total}`;
}
function checkQuizAnswer(choice){
  const i = quizState.idx; const Q = QUIZ_QUESTIONS[i];
  if(choice === Q.correct){ quizState.score++; $id('quiz_msg').innerText = 'Correct ✅'; }
  else { $id('quiz_msg').innerText = `Wrong — correct: ${Q.choices[Q.correct]}`; }
  // disable options
  Array.from($id('quiz_options').children).forEach(ch=> ch.style.pointerEvents='none');
  // record if last
  if(i === quizState.total - 1){ // finish
    $id('quiz_score').innerText = `Score: ${quizState.score} / ${quizState.total}`;
    // save to profile if logged in
    const user = getCurrentUser();
    if(user){
      const users = getUsers(); users[user].quizScores = users[user].quizScores || []; users[user].quizScores.push({score:quizState.score, total:quizState.total, at: Date.now()}); saveUsers(users);
      // award badge for perfect or good score
      if(quizState.score === quizState.total && (!users[user].badges || !users[user].badges.includes('Quiz Master'))){
        users[user].badges = users[user].badges || []; users[user].badges.push('Quiz Master'); saveUsers(users); alert('Badge unlocked: Quiz Master');
      }
    } else { console.log('Log in to save quiz score'); }
  }
}
function quizNext(){
  if(quizState.idx < 0) return alert('Start quiz first');
  const next = quizState.idx + 1;
  if(next >= quizState.total){ $id('quiz_question').innerText = `Final score: ${quizState.score} / ${quizState.total}`; $id('quiz_options').innerHTML=''; quizState.idx = -1; }
  else { quizState.idx = next; renderQuizQuestion(); }
}

/* ------------------------
   BATTLE (Part B improved)
   - state: appBattle
   - supports ai and local
   ------------------------ */
let appBattle = null; // will hold battle state

function initBattle(){
  // wire up buttons
  const startBtn = $id('battle_start'); if(startBtn) startBtn.onclick = ()=> { startBattleFlow(); };
  const stopBtn = $id('battle_stop'); if(stopBtn) stopBtn.onclick = ()=> { stopBattle(); };
  const exportBtn = $id('battle_export'); if(exportBtn) exportBtn.onclick = ()=> exportBattleLog();
  // action buttons
  const drawBtn = $id('btn_draw'); if(drawBtn) drawBtn.onclick = ()=> battleDraw();
  const playBtn = $id('btn_playbench'); if(playBtn) playBtn.onclick = ()=> battlePlayToBench();
  const promoteBtn = $id('btn_promote'); if(promoteBtn) promoteBtn.onclick = ()=> battlePromote();
  const attachBtn = $id('btn_attach'); if(attachBtn) attachBtn.onclick = ()=> battleAttach();
  const attackBtn = $id('btn_attack'); if(attackBtn) attackBtn.onclick = ()=> battleAttack();
  const endBtn = $id('btn_end'); if(endBtn) endBtn.onclick = ()=> battleEndTurn();

  // set select options
  const src = $id('battle_deck_source'); if(src){
    const opt = document.createElement('option'); opt.value='profile_saved'; opt.innerText='Use my saved deck (if any)'; src.appendChild(opt);
  }
}

function startBattleFlow(){
  const mode = $id('battle_mode').value;
  const src = $id('battle_deck_source').value;
  // build decks
  let deckA = [];
  let deckB = [];
  // If user has saved deck and choose that, try to use first saved deck from profile
  if(src === 'profile_saved'){
    const user = getCurrentUser();
    if(user){
      const users = getUsers(); const u = users[user];
      if(u.decks && u.decks.length>0){
        deckA = shuffle(u.decks[0].cards.slice());
        deckB = shuffle(u.decks[0].cards.slice());
      } else { alert('No saved deck in profile — using sample'); deckA = buildSampleDeck(60); deckB = buildSampleDeck(60); }
    } else { alert('Login to use saved deck — using sample instead'); deckA = buildSampleDeck(60); deckB = buildSampleDeck(60); }
  } else {
    deckA = buildSampleDeck(60); deckB = buildSampleDeck(60);
  }

  // initialize battle state
  appBattle = {
    mode,
    turn: 'A',
    A: { deck:deckA, hand:[], bench:[], active:null, prizes:0, energyAttachedThisTurn:0 },
    B: { deck:deckB, hand:[], bench:[], active:null, prizes:0, energyAttachedThisTurn:0 },
    prizeCount: 3,
    started: true,
    log: []
  };
  // draw 7 each
  for(let i=0;i<7;i++){ battleDrawFor('A',false); battleDrawFor('B',false); }
  // auto set active basic
  autoSetActive('A'); autoSetActive('B');
  battleLog('Battle started. Player A to play.');
  updateBattleUI();
  // if AI and AI starts, schedule AI step after delay
  if(mode==='ai' && appBattle.turn==='B'){ setTimeout(()=> aiBattleStep(), 700); }
}

function stopBattle(){
  appBattle = null;
  updateBattleUI();
  $id('battle_console').innerText = 'Battle stopped.';
}

function exportBattleLog(){
  if(!appBattle || !appBattle.log) return alert('No log to export');
  const txt = appBattle.log.join('\n');
  const blob = new Blob([txt], {type:'text/plain'}); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `battle_log_${Date.now()}.txt`; a.click(); URL.revokeObjectURL(url);
}

/* helper to build a sample deck (balanced) */
function buildSampleDeck(size){
  const pokes = CARD_DB.filter(c=>c.type==='Pokémon');
  const trainers = CARD_DB.filter(c=>c.type==='Trainer');
  const energies = CARD_DB.filter(c=>c.type==='Energy');
  const deck = [];
  const wantP = Math.max(10, Math.floor(size*0.45));
  const wantT = Math.max(12, Math.floor(size*0.35));
  const wantE = size - wantP - wantT;
  for(let i=0;i<wantP;i++) deck.push(pokes[i % pokes.length].id);
  for(let i=0;i<wantT;i++) deck.push(trainers[i % trainers.length].id);
  for(let i=0;i<wantE;i++) deck.push(energies[i % energies.length].id);
  return shuffle(deck);
}

/* draw helpers */
function battleDraw(){
  if(!appBattle) return alert('Start battle first');
  const p = appBattle.turn;
  const c = battleDrawFor(p, true);
  if(c) battleLog(`${p} drew ${c}`);
}
function battleDrawFor(player, announce=true){
  const P = appBattle[player];
  if(!P) return null;
  if(P.deck.length === 0){ battleLog(`${player} cannot draw — deck empty`); return null; }
  const c = P.deck.shift(); P.hand.push(c);
  if(announce) updateBattleUI();
  return c;
}

/* autoSetActive */
function autoSetActive(player){
  const P = appBattle[player];
  const idx = P.hand.findIndex(id => (CARD_DB.find(c=>c.id===id && c.type==='Pokémon')));
  if(idx>=0){ P.active = P.hand.splice(idx,1)[0]; battleLog(`${player} set ${P.active} as Active`); }
}

/* play to bench */
function battlePlayToBench(){
  if(!appBattle) return alert('Start battle first');
  const p = appBattle.turn; const P = appBattle[p];
  const idx = P.hand.findIndex(id => CARD_DB.find(c=>c.id===id && c.type==='Pokémon'));
  if(idx<0) return alert('No Pokémon in hand to play');
  if(P.bench.length>=5) return alert('Bench full (5)');
  const id = P.hand.splice(idx,1)[0]; P.bench.push(id); battleLog(`${p} played ${id} to bench`); updateBattleUI();
}

/* promote bench to active (manual) */
function battlePromote(){
  if(!appBattle) return alert('Start battle first');
  const p = appBattle.turn; const P = appBattle[p];
  if(P.bench.length === 0) return alert('Bench empty');
  if(P.active){ P.bench.push(P.active); }
  P.active = P.bench.shift();
  battleLog(`${p} promoted ${P.active} to Active`);
  updateBattleUI();
}

/* attach energy (requires energy card in hand) */
function battleAttach(){
  if(!appBattle) return alert('Start battle first');
  const p = appBattle.turn; const P = appBattle[p];
  const idx = P.hand.findIndex(id => CARD_DB.find(c=>c.id===id && c.type==='Energy'));
  if(idx<0) return alert('No Energy in hand');
  if(P.energyAttachedThisTurn >= 1) return alert('You can attach only 1 Energy per turn (unless effect)');
  const energyId = P.hand.splice(idx,1)[0];
  // attach to active if exists else to bench first slot
  const target = P.active || P.bench[0];
  if(!target) return alert('No Pokémon to attach to');
  // record in energyMap: key player_targetId
  appBattle.energyMap = appBattle.energyMap || {};
  const key = `${p}_${target}`;
  appBattle.energyMap[key] = (appBattle.energyMap[key]||0) + 1;
  P.energyAttachedThisTurn++;
  battleLog(`${p} attached ${energyId} to ${target} (E:${appBattle.energyMap[key]})`);
  updateBattleUI();
}

/* attack action */
function battleAttack(){
  if(!appBattle) return alert('Start battle first');
  const p = appBattle.turn; const o = (p==='A'?'B':'A');
  const P = appBattle[p]; const O = appBattle[o];
  if(!P.active) return alert('No Active Pokémon to attack with');
  if(!O.active) return alert('Opponent has no Active Pokémon');
  const key = `${p}_${P.active}`; const energy = (appBattle.energyMap && appBattle.energyMap[key]) || 0;
  if(energy < 1) return alert('Active Pokémon needs at least 1 Energy to attack');
  const atk = CARD_DB.find(c=>c.id===P.active)?.atk || 10;
  // hp map
  appBattle.hp = appBattle.hp || {};
  const oKey = `${o}_${O.active}`;
  const remaining = (appBattle.hp[oKey] !== undefined) ? appBattle.hp[oKey] - atk : (CARD_DB.find(c=>c.id===O.active)?.hp || 0) - atk;
  appBattle.hp[oKey] = remaining;
  battleLog(`${p}'s ${P.active} attacks for ${atk}. ${o}'s ${O.active} HP now ${Math.max(remaining,0)}`);
  if(remaining <= 0){
    battleLog(`${o}'s ${O.active} got Knocked Out!`);
    // remove active
    O.active = null;
    // attacker takes prize
    P.prizes++; if(p==='A') $id('pA_prize').innerText = P.prizes; else $id('pB_prize').innerText = P.prizes;
    // promote bench if any
    if(O.bench.length>0){ O.active = O.bench.shift(); battleLog(`${o} promotes ${O.active}`); } else battleLog(`${o} has no bench to promote.`);
    // check win
    if(P.prizes >= appBattle.prizeCount){ battleLog(`${p} wins by taking ${appBattle.prizeCount} prizes!`); // award badge to profile if logged in
      const user = getCurrentUser(); if(user){ const users = getUsers(); users[user].badges = users[user].badges || []; if(!users[user].badges.includes('Battle Winner')){ users[user].badges.push('Battle Winner'); saveUsers(users); } } stopBattle(); updateBattleUI(); return; }
  }
  updateBattleUI();
}

/* end turn */
function battleEndTurn(){
  if(!appBattle) return;
  const p = appBattle.turn; appBattle[p].energyAttachedThisTurn = 0;
  appBattle.turn = (p==='A'?'B':'A');
  battleLog(`Turn ended. Now ${appBattle.turn}`);
  updateBattleUI();
  // AI response if in AI mode and it's B's turn
  if(appBattle.mode === 'ai' && appBattle.turn === 'B') setTimeout(()=> aiBattleStep(), 700);
}

/* basic AI step with priorities */
function aiBattleStep(){
  if(!appBattle) return;
  const p = 'B'; const P = appBattle[p]; if(!P) return;
  // draw if possible
  if(P.deck.length>0){ battleDrawFor('B', true); }
  // attach if energy in hand and no attach yet
  const eidx = P.hand.findIndex(id => CARD_DB.find(c=>c.id===id && c.type==='Energy'));
  if(eidx>=0 && P.energyAttachedThisTurn < 1){
    const energyId = P.hand.splice(eidx,1)[0];
    const target = P.active || P.bench[0];
    if(target){
      appBattle.energyMap = appBattle.energyMap || {};
      const key = `${p}_${target}`; appBattle.energyMap[key] = (appBattle.energyMap[key]||0) + 1;
      P.energyAttachedThisTurn++;
      battleLog(`B (AI) attached ${energyId} to ${target}`);
      updateBattleUI(); return;
    }
  }
  // play pokemon to bench
  const pidx = P.hand.findIndex(id => CARD_DB.find(c=>c.id===id && c.type==='Pokémon'));
  if(pidx>=0 && P.bench.length<5){ const id = P.hand.splice(pidx,1)[0]; P.bench.push(id); battleLog(`B (AI) played ${id} to Bench`); updateBattleUI(); return; }
  // set active if none
  if(!P.active && P.bench.length>0){ P.active = P.bench.shift(); battleLog(`B (AI) set ${P.active} as Active`); updateBattleUI(); return; }
  // if trainer, play to draw 2 (simulate)
  const tidx = P.hand.findIndex(id => CARD_DB.find(c=>c.id===id && c.type==='Trainer'));
  if(tidx>=0){ const t = P.hand.splice(tidx,1)[0]; battleLog(`B (AI) played Trainer ${t} (draw 2)`); for(let i=0;i<2;i++){ battleDrawFor('B', true); } updateBattleUI(); return; }
  // attack if possible
  if(P.active && ((appBattle.energyMap && appBattle.energyMap[`${p}_${P.active}`]) || 0) >= 1 && appBattle.A.active){
    const atk = CARD_DB.find(c=>c.id===P.active)?.atk || 10;
    appBattle.hp = appBattle.hp || {};
    const aKey = `A_${appBattle.A.active}`;
    appBattle.hp[aKey] = (appBattle.hp[aKey] !== undefined) ? appBattle.hp[aKey] - atk : (CARD_DB.find(c=>c.id===appBattle.A.active)?.hp || 0) - atk;
    battleLog(`B (AI) ${P.active} attacks for ${atk}. A's ${appBattle.A.active} HP now ${Math.max(appBattle.hp[aKey],0)}`);
    if(appBattle.hp[aKey] <= 0){ battleLog(`A's ${appBattle.A.active} KO'd by AI`); appBattle.A.active = null; P.prizes++; if(P.prizes >= appBattle.prizeCount){ battleLog('B (AI) wins!'); stopBattle(); return; } if(appBattle.A.bench.length>0){ appBattle.A.active = appBattle.A.bench.shift(); battleLog(`A promotes ${appBattle.A.active}`); } }
    updateBattleUI(); return;
  }
  // end turn
  P.energyAttachedThisTurn = 0; appBattle.turn = 'A'; battleLog('B (AI) ends turn — now A'); updateBattleUI();
}

/* logging & UI update */
function battleLog(msg){
  if(!appBattle) appBattle = {log:[]};
  appBattle.log.unshift(`[${new Date().toLocaleTimeString()}] ${msg}`);
  const el = $id('battle_console');
  if(el) el.innerHTML = appBattle.log.join('<br>');
}

/* update UI values */
function updateBattleUI(){
  // if no battle, clear
  if(!appBattle){
    ['pA_deck','pB_deck','pA_hand','pB_hand','pA_bench','pB_bench'].forEach(id=>{ if($id(id)) $id(id).innerText = '0'; });
    ['pA_active','pB_active','pA_bench_list','pB_bench_list','pA_hand_list','pB_hand_list'].forEach(id => { if($id(id)) $id(id).innerHTML = '—'; });
    if($id('battle_turn')) $id('battle_turn').innerText = '-';
    if($id('pA_prize')) $id('pA_prize').innerText = '0';
    if($id('pB_prize')) $id('pB_prize').innerText = '0';
    return;
  }
  const A = appBattle.A, B = appBattle.B;
  if($id('pA_deck')) $id('pA_deck').innerText = A.deck.length;
  if($id('pB_deck')) $id('pB_deck').innerText = B.deck.length;
  if($id('pA_hand')) $id('pA_hand').innerText = A.hand.length;
  if($id('pB_hand')) $id('pB_hand').innerText = B.hand.length;
  if($id('pA_bench')) $id('pA_bench').innerText = A.bench.length;
  if($id('pB_bench')) $id('pB_bench').innerText = B.bench.length;
  if($id('battle_turn')) $id('battle_turn').innerText = appBattle.turn;
  if($id('pA_prize')) $id('pA_prize').innerText = A.prizes;
  if($id('pB_prize')) $id('pB_prize').innerText = B.prizes;
  const imgMap = getImgMap();

  // Active render helper
  function renderActive(elId, activeId, player){
    const container = $id(elId);
    if(!container) return;
    if(!activeId){ container.innerHTML = '—'; return; }
    const card = CARD_DB.find(c=>c.id===activeId) || {id:activeId,name:activeId,type:'Unknown'};
    const img = imgMap[card.id] || card.img || '';
    const hpKey = `${player}_${activeId}`;
    const hpLeft = (appBattle.hp && appBattle.hp[hpKey] !== undefined) ? appBattle.hp[hpKey] : (card.hp || '-');
    container.innerHTML = `<div class="card-thumb" style="min-width:120px">${img?`<img src="${img}">`:`<div style="font-weight:700">${card.type==='Pokémon'?'P':card.type==='Energy'?'E':'T'}</div>`}<div style="font-size:12px;margin-top:6px">${card.name}<div class="muted" style="font-size:11px">${card.id}</div><div class="muted">HP:${hpLeft}</div></div></div>`;
  }
  renderActive('pA_active', A.active, 'A');
  renderActive('pB_active', B.active, 'B');

  // bench and hand lists
  function renderList(elId, arr){
    const c = $id(elId); if(!c) return; c.innerHTML = '';
    const imgMap = getImgMap();
    arr.forEach(id => {
      const card = CARD_DB.find(x=>x.id===id) || {id:id,name:id,type:'Unknown'};
      const div = document.createElement('div'); div.className='card-thumb';
      const img = imgMap[card.id] || card.img || '';
      div.innerHTML = `${img?`<img src="${img}">`:`<div style="font-weight:700">${card.type==='Pokémon'?'P':card.type==='Energy'?'E':'T'}</div>`}<div style="font-size:12px;margin-top:6px">${card.name}<div class="muted" style="font-size:11px">${card.id}</div></div>`;
      c.appendChild(div);
    });
  }
  renderList('pA_bench_list', A.bench); renderList('pB_bench_list', B.bench);
  renderList('pA_hand_list', A.hand); renderList('pB_hand_list', B.hand);
}

/* battle button wrappers for drawFor etc */
function battleDrawFor(player, announce=true){
  if(!appBattle) return null;
  const P = appBattle[player];
  if(P.deck.length === 0){ battleLog(`${player} cannot draw — deck empty`); return null; }
  const c = P.deck.shift(); P.hand.push(c);
  if(announce) battleLog(`${player} draws ${c}`);
  updateBattleUI();
  return c;
}
 
/* ========== CARD GALLERY & EVOLUTION ========== */
function initGallery(){
  if(!$id('galleryGrid')) return;
  const search = $id('gallerySearch'); const filter = $id('galleryFilter'); const refresh = $id('galleryRefresh');
  renderGallery();
  search.addEventListener('input', ()=> renderGallery());
  filter.addEventListener('change', ()=> renderGallery());
  refresh.addEventListener('click', ()=> { renderGallery(); });
  // modal close
  $id('closeEvoModal')?.addEventListener('click', ()=> { $id('evoModal').style.display='none'; });
  // click outside modal to close
  $id('evoModal')?.addEventListener('click', (ev)=> { if(ev.target.id === 'evoModal') $id('evoModal').style.display='none'; });
}

function renderGallery(){
  const grid = $id('galleryGrid'); if(!grid) return;
  const q = ($id('gallerySearch')?.value||'').trim().toLowerCase();
  const filter = $id('galleryFilter')?.value || 'all';
  grid.innerHTML = '';
  const imgMap = getImgMap();
  // make responsive grid using cards-row class; we want consistent layout
  CARD_DB.forEach(card => {
    if(filter !== 'all' && card.type !== filter) return;
    if(q && !card.name.toLowerCase().includes(q)) return;
    const div = document.createElement('div'); div.className = 'card-thumb';
    const img = imgMap[card.id] || card.img || '';
    div.innerHTML = `${img?`<img src="${img}" alt="${card.name}">`:`<div style="font-weight:700;padding:20px">${card.type==='Pokémon'?'P':card.type==='Energy'?'E':'T'}</div>`}<div style="margin-top:8px;font-size:14px">${card.name}<div class="muted" style="font-size:11px">${card.id} • ${card.type}</div></div>`;
    // if Pokémon, clickable to open evolution modal
    if(card.type === 'Pokémon'){
      div.style.cursor = 'pointer';
      div.addEventListener('click', ()=> showEvolutionModal(card.id));
    }
    grid.appendChild(div);
  });
}

/* Build evolution chain: back chain + current + forward chain */
function getEvolutionChain(id){
  const card = CARD_DB.find(c=>c.id === id); if(!card) return [];
  // back chain
  const back = [];
  let prev = CARD_DB.find(c=>c.evolves_to === card.id);
  while(prev){ back.unshift(prev); prev = CARD_DB.find(c=>c.evolves_to === prev.id); }
  // forward chain
  const forward = [card];
  let cur = card;
  while(cur && cur.evolves_to){ const nxt = CARD_DB.find(c=>c.id === cur.evolves_to); if(!nxt) break; forward.push(nxt); cur = nxt; }
  return back.concat(forward);
}

function showEvolutionModal(id){
  const modal = $id('evoModal'); const title = $id('evoTitle'); const body = $id('evoBody'); const chainDiv = $id('evoChain');
  const chain = getEvolutionChain(id);
  if(chain.length === 0) return;
  title.innerText = `Evolution Chain — ${chain.map(c=>c.name).join(' → ')}`;
  body.innerHTML = `Click any stage to <strong>add</strong> it to builder or view details.`;
  chainDiv.innerHTML = '';
  const imgMap = getImgMap();
  chain.forEach(c=>{
    const item = document.createElement('div'); item.className='evo-chain-item';
    const img = imgMap[c.id] || c.img || '';
    item.innerHTML = `${img?`<img src="${img}" alt="${c.name}">`:`<div style="height:120px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.03);border-radius:8px">${c.name}</div>`}<div style="margin-top:6px"><strong>${c.name}</strong><div class="muted">${c.id} • HP:${c.hp||'-'} ATK:${c.atk||'-'}</div></div>`;
    // clicking a stage will add to builder deck (if builder exists) or show its details
    item.addEventListener('click', ()=>{
      // if builder present, add card to builderState
      if(typeof addCardToBuilder === 'function'){
        addCardToBuilder(c.id);
        alert(`${c.name} added to builder deck (temp)`);
      } else {
        alert(`${c.name} selected`);
      }
    });
    chainDiv.appendChild(item);
  });
  modal.style.display = 'flex';
}

/* ------------------------
   Image mapping helpers (used also in builder)
   ------------------------ */
function applyImageMapping(files, idToMap){
  // files: FileList, idToMap string is target card id
  // We'll read first file and map to id
  if(!files || files.length === 0) return;
  const reader = new FileReader();
  reader.onload = e => {
    const imgMap = getImgMap(); imgMap[idToMap] = e.target.result; setImgMap(imgMap);
    alert(`Mapped image to ${idToMap}`);
  };
  reader.readAsDataURL(files[0]);
}

/* ------------------------
   Helper: show which page is active (optional)
   ------------------------ */
updateNav();

/* ------------------------
   Exported small helpers to global for inline onclicks in HTML where used
   (not ideal but simple)
   ------------------------ */
window.startBattleFlow = startBattleFlow;
window.stopBattle = stopBattle;
window.addCardToBuilder = addCardToBuilder;
window.setCurrentUser = setCurrentUser;
window.recordQuizScore = function(score,total){ const user = getCurrentUser(); if(!user) return; const users=getUsers(); users[user].quizScores = users[user].quizScores||[]; users[user].quizScores.push({score,total,at:Date.now()}); saveUsers(users); };

// ---------- Real vs Fake interactive logic (add to script.js) ----------
const RVF_EXAMPLES = [
  // each item: {id, imgReal, imgFake, correctIsRealIndex} -> 0 means left is real, 1 means right is real
  {
    id: 'ex1',
    imgLeft: 'https://archives.bulbagarden.net/media/upload/3/39/Base_Set_Charizard.jpg', // left
    imgRight: 'https://i.imgur.com/1BfEumL.png', // right
    correct: 0
  },
  {
    id: 'ex2',
    imgLeft: 'https://assets.pokemon.com/assets/cms2/img/cards/web/SM12/SM12_EN_157.png',
    imgRight: 'https://i.imgur.com/4kKz2vP.png', // fake-sample placeholder
    correct: 0
  },
  {
    id: 'ex3',
    imgLeft: 'https://assets.pokemon.com/assets/cms2/img/cards/web/POP1/POP1_EN_1.png',
    imgRight: 'https://i.imgur.com/8Y7dM8Q.png',
    correct: 0
  }
];

let rvfIndex = 0;
let rvfScore = parseInt(localStorage.getItem('rvf_score') || '0', 10) || 0;

function renderRVF(){
  const container = document.getElementById('rvf_quiz');
  const res = document.getElementById('rvf_result');
  if(!container || !res) return;
  container.innerHTML = '';
  const ex = RVF_EXAMPLES[rvfIndex % RVF_EXAMPLES.length];
  // left card
  const left = document.createElement('div'); left.className='card-thumb';
  left.innerHTML = `<img src="${ex.imgLeft}" alt="left"><div class="small">Left</div>`;
  left.onclick = ()=> handleRVFClick(0, ex);
  // right card
  const right = document.createElement('div'); right.className='card-thumb';
  right.innerHTML = `<img src="${ex.imgRight}" alt="right"><div class="small">Right</div>`;
  right.onclick = ()=> handleRVFClick(1, ex);
  container.appendChild(left); container.appendChild(right);
  res.innerText = `Score: ${rvfScore} (saved locally)`;
}

// handle click
function handleRVFClick(choice, ex){
  const res = document.getElementById('rvf_result');
  if(choice === ex.correct){
    rvfScore++; res.innerText = `Correct! Score: ${rvfScore}`; localStorage.setItem('rvf_score', rvfScore);
  } else {
    res.innerText = `Wrong — that was ${ex.correct === 0 ? 'Left' : 'Right'} (real-ish). Score: ${rvfScore}`;
  }
  // show short explanation (non-graphic)
  const explanation = document.createElement('div'); explanation.className='muted small'; explanation.style.marginTop='8px';
  explanation.innerHTML = `Quick check: Look at color balance, back-center & holo pattern. If still unsure, ask seller for close-up photos of card back and edges.`;
  res.appendChild(explanation);
  // disable clicks briefly
  Array.from(document.getElementById('rvf_quiz').children).forEach(c => c.style.pointerEvents='none');
}

// next & tips buttons
document.addEventListener('click', (e)=>{
  if(e.target && e.target.id === 'rvf_next'){ rvfIndex++; renderRVF(); Array.from(document.getElementById('rvf_quiz').children).forEach(c => c.style.pointerEvents='auto'); }
  if(e.target && e.target.id === 'rvf_view_tips'){ const t = document.getElementById('rvf_tips'); if(t) t.style.display = t.style.display === 'none' ? 'block' : 'none'; }
});

// init render on pages where present
document.addEventListener('DOMContentLoaded', ()=>{
  if(document.getElementById('rvf_quiz')) renderRVF();
});

/* End of script.js */

