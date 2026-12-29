// Shardlings X: modes, battle extras, collection, packs, creatures, sounds and rewards layered on shardlings.html.
// It shares the page's global scope (G, B, CR, render, strike...) and swaps in wrapped versions of a few functions.
(()=>{
const XK='shardlings_x';
const XD={elo:1000,season:0,best:1000,raid:{wk:-1,hp:0,dmg:0},camp:{},puz:{},tower:{best:0},tour:{},diff:1,auto:false,fast:false,
  replays:[],trade:{used:{}},wish:{},grade:{},binder:[[]],show:[],backs:['plain'],back:'plain',sleeve:'none',
  wkPick:-1,cotd:-1,auc:[],charm:0,lvl:{},xp:{},star:{},hats:{},hatOwn:[],pet:'',eggs:[],fus:[],traits:{},mast:{},ach:{},eq:{day:-1,el:0,n:0,done:false},emotes:0,boxes:0};
let X;try{X=Object.assign({},XD,JSON.parse(localStorage.getItem(XK)||'{}'))}catch(e){X=Object.assign({},XD)}
const xs=()=>{try{localStorage.setItem(XK,JSON.stringify(X))}catch(e){}};
const week=()=>Math.floor((today()+3)/7),month=()=>{const d=new Date();return d.getFullYear()*12+d.getMonth()};
const own=()=>CRL.filter(c=>ownsCreature(c.key));
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const btn=(a,t,o='')=>`<button class="btn sm ${o}" data-a="${a}">${t}</button>`;
const modal=h=>{$('mbox').innerHTML=h+'<div class="row" style="margin-top:14px">'+btn('mclose','Close','ghost')+'</div>';$('modal').classList.add('on');$('modal').dataset.id=''};
const elOf=i=>EL[i][5]+' '+EL[i][0];

// ---------- CSS ----------
const css=document.createElement('style');css.textContent=`
.xsub{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}.xsub button{padding:7px 12px;border-radius:999px;border:1px solid #ffffff22;background:#ffffff0d;color:inherit;font:inherit;cursor:pointer}.xsub button.on{background:var(--acc,#7c6cff);border-color:transparent}
.xg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}.xg .panel h3{font-size:15px;margin-bottom:4px}
.card.r4:not(.miss) .art,.card.r5:not(.miss) .art{height:auto;flex:1}.card.r4:not(.miss) .fl,.card.r5:not(.miss) .fl{display:none}
.card.holo,.card.gold{background-image:radial-gradient(circle at var(--mx,50%) var(--my,50%),#ffffff55,transparent 45%)!important}
.grid .card:not(.miss){animation:xbob 4s ease-in-out infinite}.grid .card:nth-child(3n){animation-delay:-1.3s}.grid .card:nth-child(3n+1){animation-delay:-2.6s}
@keyframes xbob{50%{transform:translateY(-3px)}}
.pk .emb{animation:xemb 3s ease-in-out infinite}@keyframes xemb{50%{transform:scale(1.08) rotate(-4deg);filter:drop-shadow(0 0 14px #fff8)}}
.xhat{position:absolute;top:-14px;left:50%;transform:translateX(-50%);font-size:26px;z-index:3;pointer-events:none}.card{position:relative}
.xstars{position:absolute;bottom:4px;left:6px;font-size:11px;z-index:3;color:#ffd166;text-shadow:0 1px 2px #000}
.card.xmyth{box-shadow:0 0 0 3px transparent,0 0 18px #f0f;outline:3px solid;outline-color:#f0f;animation:xmyth 3s linear infinite}@keyframes xmyth{0%{outline-color:#f55}33%{outline-color:#5f5}66%{outline-color:#59f}100%{outline-color:#f55}}
.sl-gold .card{outline:2px solid #ffd166}.sl-neon .card{box-shadow:0 0 14px #5ff}.sl-ember .card{box-shadow:0 0 14px #ff6a3d}
.arena.xcrit{animation:xzoom .5s}@keyframes xzoom{40%{transform:scale(1.12)}}
.xstat{display:inline-block;font-size:12px;padding:1px 6px;border-radius:6px;background:#0006;margin:2px}
.xbar{height:14px;border-radius:7px;background:#ffffff14;overflow:hidden}.xbar i{display:block;height:100%;background:linear-gradient(90deg,#ff5f7a,#ffb347)}
.xtc{border-collapse:collapse;font-size:12px}.xtc td,.xtc th{border:1px solid #fff2;padding:3px;text-align:center}
#xpet{position:fixed;right:14px;bottom:14px;width:74px;z-index:40;cursor:pointer;animation:xbob 2.4s ease-in-out infinite;filter:drop-shadow(0 4px 8px #0008)}
#xcine{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:#000d;color:#fff;text-align:center;font-size:28px}
.xegg{font-size:90px;cursor:pointer;user-select:none;transition:transform .08s}.xegg:active{transform:scale(.9) rotate(8deg)}
.xmap{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.xmap div{padding:12px;border-radius:12px;text-align:center}
.xbind{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:420px}.xbind>div{min-height:120px;border:1px dashed #fff3;border-radius:10px;display:grid;place-items:center}
`;document.head.appendChild(css);

// ---------- difficulty, weather, arenas ----------
const WEATHER=()=>{const R=rng(today()*53);return Math.floor(R()*12)};
const DIFF=[['Easy',.8],['Normal',1],['Hard',1.25]];
const _bot=botTeam;botTeam=function(L){const t=_bot(L);const m=DIFF[X.diff][1];t.forEach(f=>{f.mult*=m;f.max=Math.round(f.max*m);f.hp=f.max});return t};

// ---------- levels, prestige, traits ----------
const lv=k=>X.lvl[k]||1,stars=k=>X.star[k]||0,mythic=k=>stars(k)>=5;
const bonus=k=>1+(lv(k)-1)*.02+stars(k)*.05+((X.traits[k]||{}).p||0);
function boostTeam(){if(!B||B.xb)return;B.xb=1;B.me.forEach(f=>{const m=bonus(f.c.key);f.max=Math.round(f.max*m);f.hp=f.max;f.st={};f.ab=1});B.bot.forEach(f=>{f.st={};f.ab=1});B.wx=WEATHER();B.rec=[];B.turn=0}
const _sb=startBattle;startBattle=function(){_sb();boostTeam();render()};
const _fb=friendBattle;friendBattle=function(){_fb();boostTeam();render()};
function giveXp(){if(!B)return;B.me.forEach(f=>{const k=f.c.key;X.xp[k]=(X.xp[k]||0)+(f.hp>0?30:15);while(X.xp[k]>=lv(k)*40&&lv(k)<20){X.xp[k]-=lv(k)*40;X.lvl[k]=lv(k)+1;toast('⬆️ '+esc(f.c.name)+' reached level '+lv(k))}});xs()}

// ---------- status effects, abilities, crits, combos ----------
const STATUS={Ember:'burn',Volt:'stun',Frost:'freeze',Toxin:'poison',Shade:'stun',Tide:'freeze'};
const ICON={burn:'🔥',freeze:'🧊',poison:'☠️',stun:'💫',shield:'🛡️',buff:'💪'};
const ABIL=['heal','shield','buff'];const abilOf=c=>ABIL[c.seed%3];
const ACRY={heal:'💚 heal 35%',shield:'🛡️ shield (half damage for 2 hits)',buff:'💪 +40% damage for 3 turns'};
const _strike=strike;
strike=function(side){const me=side==='me',att=me?B.me[B.a]:B.bot[B.b],def=me?B.bot[B.b]:B.me[B.a];
  if(!att.st)att.st={};if(!def.st)def.st={};B.turn=(B.turn||0)+1;X.lastEl=att.c.ei;
  let pre='';
  // damage-over-time on the attacker first
  for(const s of ['burn','poison'])if(att.st[s]>0){const d=Math.max(1,Math.round(att.max*(s==='burn'?.06:.08)));att.hp=Math.max(1,att.hp-d);att.st[s]--;pre+=`${ICON[s]} ${esc(att.c.name)} takes ${d}. `}
  for(const s of ['freeze','stun'])if(att.st[s]>0){att.st[s]--;B.log=pre+`${ICON[s]} ${esc(att.c.name)} is ${s==='freeze'?'frozen':'stunned'} and can't move!`;rec();return{d:0,weak:false,ko:false,att}}
  const useAb=me?B.ab:B.abBot;B.ab=B.abBot=false;
  if(useAb&&att.ab>0){att.ab--;const k=abilOf(att.c);
    if(k==='heal')att.hp=Math.min(att.max,att.hp+Math.round(att.max*.35));if(k==='shield')att.st.shield=2;if(k==='buff')att.st.buff=3;
    B.log=pre+`${esc(att.c.name)} used ${ACRY[k]}!`;SFX.flip(2);rec();return{d:0,weak:false,ko:false,att}}
  const hp0=def.hp,r=_strike(side);let d=r.d;def.hp=hp0;
  let m=1,tags=[];
  if(att.st.buff>0){m*=1.4;att.st.buff--;tags.push('💪')}
  if(B.wx===att.c.ei){m*=1.25;tags.push('☀️ weather')}
  if(me){const nx=B.me[B.a+1];if(nx&&nx.hp>0&&nx.c.ei===att.c.ei){m*=1.3;tags.push('🔗 combo')}m*=1+(stars(att.c.key)*.05)+(lv(att.c.key)-1)*.02+((X.traits[att.c.key]||{}).d||0)}
  const crit=Math.random()<.1;if(crit){m*=1.5;tags.push('💥 CRIT');const a=document.querySelector('.arena');a&&(a.classList.remove('xcrit'),void a.offsetWidth,a.classList.add('xcrit'))}
  if(def.st.shield>0){m*=.5;def.st.shield--;tags.push('🛡️')}
  d=Math.max(1,Math.round(d*m));def.hp=Math.max(0,hp0-d);def.ghost=def.hp+d;
  const st=STATUS[EL[att.c.ei][0]];if(st&&def.hp>0&&Math.random()<.2&&!def.st[st]){def.st[st]=st==='burn'||st==='poison'?3:1;tags.push(ICON[st]+' '+st)}
  B.log=pre+`${esc(att.c.name)} used ${esc(att.c.move)}: ${d} damage${r.weak?' · <b style="color:var(--gold)">super effective!</b>':''}${tags.length?' · '+tags.join(' · '):''}`;
  rec();return{d,weak:r.weak,ko:def.hp<=0,att}};
function rec(){if(B&&B.rec)B.rec.push(B.log.replace(/<[^>]+>/g,''))}

// ---------- hot-seat: player 2 picks the foe's moves ----------
const _ht=hitTurn;hitTurn=async function(side){if(B&&B.hot&&side==='bot'&&!B.over){B.p2wait=true;render();await new Promise(r=>B.p2=r);B.p2wait=false}return _ht(side)};

// ---------- sounds: element hits and creature cries ----------
const HITF=[[220,'sawtooth'],[330,'sine'],[180,'triangle'],[880,'square'],[1200,'sine'],[90,'square'],[500,'triangle'],[120,'sawtooth'],[1400,'sine'],[260,'sawtooth'],[700,'square'],[600,'sine']];
SFX.hit=()=>{const[f,t]=HITF[X.lastEl||0];tone(f,0,.15,t,.08);tone(f*.6,.04,.2,t,.05)};
const cry=c=>{const R=rng(c.seed);const b=200+R()*500;for(let i=0;i<3;i++)tone(b*(1+R()*.6),i*.09,.12,['sine','triangle','square'][Math.floor(R()*3)],.06)};

// ---------- end of battle: modes, mastery, replays, xp ----------
const TIERS=[[0,'Bronze'],[1100,'Silver'],[1250,'Gold'],[1400,'Platinum'],[1600,'Diamond'],[1850,'Champion']];
const tier=e=>TIERS.filter(t=>e>=t[0]).pop()[1];
const _end=endBattle;endBattle=function(win){if(!B)return;const md=B.mode;
  if(md&&!B.friend){B.over=true;B.busy=false;const R=MODE_END[md];R&&R(win);win?SFX.win():SFX.lose()}else _end(win);
  if(win){const els={};B.me.forEach(f=>els[f.c.ei]=1);for(const e in els){X.mast[e]=(X.mast[e]||0)+1;
      if(X.eq.day===today()&&+e===X.eq.el&&!X.eq.done){X.eq.n++;if(X.eq.n>=2){X.eq.done=true;addCoins(200,'Element quest')}}}}
  giveXp();X.replays.unshift({t:Date.now(),win,mode:md||'ladder',me:B.me.map(f=>f.c.key),bot:B.bot.map(f=>f.c.key),log:(B.rec||[]).slice(0,80)});X.replays=X.replays.slice(0,8);
  checkAch();xs();save();hud();render()};
const MODE_END={
 ranked(w){const d=w?24:-18;X.elo=Math.max(0,X.elo+d);X.best=Math.max(X.best,X.elo);if(w)addCoins(60,'Ranked win');B.log=(w?'🏆 Ranked win! ':'Ranked loss. ')+`Rating ${X.elo} (${d>0?'+':''}${d}) · ${tier(X.elo)}`},
 raid(w){const dealt=B.bot.reduce((s,f)=>s+f.max-Math.max(0,f.hp),0);X.raid.hp=Math.max(0,X.raid.hp-dealt);X.raid.dmg+=dealt;addCoins(Math.round(dealt/4),'Raid damage');
   B.log=`You dealt ${fmt(dealt)} to the raid boss. ${X.raid.hp<=0?'🏆 The boss is down! A Premium Pack is yours.':fmt(X.raid.hp)+' HP left this week.'}`;if(X.raid.hp<=0&&!X.raid.won){X.raid.won=1;G.packs.push('prem')}},
 camp(w){const k=B.node;if(w&&!X.camp[k]){X.camp[k]=1;const gym=k.endsWith('-2');addCoins(gym?400:150,gym?'Gym badge':'Campaign');if(gym)G.packs.push('e'+k.split('-')[0])}B.log=w?(k.endsWith('-2')?'🏅 Gym leader beaten! Badge earned.':'🏆 Area cleared!'):'The trail beat you this time.'},
 puzzle(w){const ok=w&&B.turn<=B.limit*2;if(ok&&!X.puz[today()]){X.puz[today()]=1;addCoins(250,'Puzzle solved')}B.log=ok?'🧩 Puzzle solved!':w?`Won, but it took too long (limit ${B.limit} of your moves). Try again.`:'Puzzle failed. Think about weaknesses.'},
 draft(w){if(w){addCoins(200,'Draft win');G.packs.push('mix')}B.log=w?'🏆 Draft win! +200 and a Mixed Pack.':'Your draft lost. Draft again!'},
 tower(w){if(w){X.tower.cur=(X.tower.cur||0)+1;X.tower.best=Math.max(X.tower.best,X.tower.cur);addCoins(40*X.tower.cur,'Tower floor');X.tower.hp=B.me.map(f=>Math.max(0,f.hp)/f.max);B.log=`🗼 Floor ${X.tower.cur} cleared! Your team keeps its wounds.`}else{B.log=`The tower stopped you at floor ${(X.tower.cur||0)+1}. Best: ${X.tower.best}.`;X.tower.cur=0;X.tower.hp=null}},
 tour(w){const T=X.tour;if(w){T.r=(T.r||0)+1;if(T.r>=3){addCoins(600,'Tournament champion');G.packs.push('prem');B.log='🏆 Tournament champion!';X.tour={}}else B.log=`Through to the ${['','semi-final','final'][T.r]}!`}else{B.log='Knocked out of the tournament.';X.tour={}}},
 hot(w){B.log=w?'🎉 Player 1 wins!':'🎉 Player 2 wins!'}};
function setB(team,foe,mode,extra){B=Object.assign({me:team,bot:foe,a:0,b:0,log:'Your move!',busy:false,L:G.boss,mode},extra||{});G.stats.battles++;boostTeam();save();TAB='battle';navOn('battle');render()}
const navOn=t=>[...$('nav').children].forEach(x=>x.classList.toggle('on',x.dataset.t===t));
const myTeam=()=>G.team.filter(k=>ownsCreature(k)).map(k=>fighter(CR[k]));
const seededTeam=(seed,n,s,m)=>{const R=rng(seed),L=CRL.filter(c=>c.s===s);return Array.from({length:n},()=>fighter(pick(R,L),m))};
const MODES={
 ranked(){const t=myTeam();if(!t.length)return toast('Pick a team in Battle first');const lvl=Math.max(1,Math.round((X.elo-800)/40));setB(t,botTeam(lvl),'ranked',{log:`Ranked · ${tier(X.elo)} ${X.elo}. Your move!`})},
 raid(){const t=myTeam();if(!t.length)return toast('Pick a team first');raidCheck();if(X.raid.hp<=0)return toast('This week\'s boss is down. A new one comes Monday.');
   const R=rng(week()*31),c=pick(R,CRL.filter(c=>c.rar>=4&&c.s===2)),f=fighter(c,4);f.hp=Math.min(f.max,X.raid.hp);setB(t,[f],'raid',{log:`Raid: ${esc(c.name)}! Every hit counts toward the weekly HP bar.`})},
 camp(k){const t=myTeam();if(!t.length)return toast('Pick a team first');const[e,n]=k.split('-').map(Number);const R=rng(e*97+n);const s=Math.min(2,n),L=CRL.filter(c=>c.ei===e&&c.s===s);
   const foe=Array.from({length:3+n},()=>fighter(pick(R,L),1+e*.08+n*.15));setB(t,foe,'camp',{node:k,log:n===2?`Gym leader of ${elOf(e)}!`:`Trail of ${elOf(e)}, stop ${n+1}.`})},
 puzzle(){const d=today(),R=rng(d*7);const me=seededTeam(d*11,3,1,1),foe=seededTeam(d*13,3,1,1.1);setB(me,foe,'puzzle',{limit:5+Math.floor(R()*3),log:'Daily puzzle: win with this exact team in few moves.'})},
 tower(){const t=myTeam();if(!t.length)return toast('Pick a team first');const f=(X.tower.cur||0)+1;if(X.tower.hp)t.forEach((x,i)=>{if(X.tower.hp[i]!=null)x.hp=Math.max(1,Math.round(x.max*X.tower.hp[i]))});setB(t,botTeam(f*2),'tower',{log:`Survival tower, floor ${f}.`})},
 tour(){const t=myTeam();if(!t.length)return toast('Pick a team first');const r=X.tour.r||0,seed=X.tour.seed||(X.tour.seed=Date.now()%1e6);xs();setB(t,botTeam(G.boss+2+r*3).map(f=>f),'tour',{log:['Quarter-final','Semi-final','Final'][r]+'!'})},
 hot(){const t=myTeam();if(!t.length)return toast('Player 1: pick a team in Battle first');const c=prompt('Player 2: paste a team code (or leave empty for a random team)');const ks=c?readCode(c):null;
   setB(t,ks?ks.map(k=>fighter(CR[k])):seededTeam(Date.now(),Math.min(6,t.length),1,1),'hot',{hot:true,log:'Hot-seat: Player 1 (left) vs Player 2 (right). Pass the device each turn.'})}};
function raidCheck(){if(X.raid.wk!==week()){X.raid={wk:week(),hp:12000,dmg:0};xs()}}
// draft
let DR=null;function draftNext(){const R=Math.random;DR.offer=Array.from({length:3},()=>pick(R,CRL.filter(c=>c.s===(DR.picks.length<2?2:1))));render()}

// ---------- battle view add-ons ----------
const _vB=vBattle;vBattle=function(){let h=_vB();if(B&&!B.closed){const me=B.me[B.a],bo=B.bot[B.b];
   const sts=f=>Object.entries(f.st||{}).filter(([k,v])=>v>0).map(([k,v])=>`<span class="xstat">${ICON[k]} ${v}</span>`).join('');
   const raid=B.mode==='raid'?`<div style="margin:8px 0"><div class="muted">Weekly raid HP</div><div class="xbar"><i style="width:${Math.max(0,(X.raid.hp-(bo.max-bo.hp)))/12000*100}%"></i></div></div>`:'';
   const ar=`linear-gradient(135deg,${EL[me.c.ei][2]}cc,${EL[bo.c.ei][2]}cc)`;
   h=h.replace('<div class="arena">',`${raid}<div class="muted" style="margin:6px 0">Weather: ${elOf(B.wx??WEATHER())} boost ×1.25 · Level ${lv(me.c.key)}${stars(me.c.key)?' · '+'⭐'.repeat(stars(me.c.key)):''} · You ${sts(me)} · Foe ${sts(bo)}</div><div class="arena" style="background:${ar};border-radius:16px">`);
   if(!B.over){const ab=me.ab>0&&me.hp>0;
     h=h.replace('<button class="btn ghost" data-a="forfeit">',`<button class="btn ghost" data-a="xabil" ${B.busy||!ab?'disabled':''}>${ACRY[abilOf(me.c)].split(' ')[0]} Ability (${ab?1:0})</button><button class="btn ghost" data-a="forfeit">`);
     h=h.replace('<div style="margin-top:14px" class="muted">Switch',`<div class="row" style="margin-top:10px;gap:6px">${btn('xauto',(X.auto?'⏸ Auto on':'▶ Auto-battle'),'ghost')}${btn('xfast',(X.fast?'⏩ Fast on':'⏩ Speed up'),'ghost')}${['😀','😮','😤','🎉','👍'].map(e=>btn('xemo:'+e,e,'ghost')).join('')}</div><div style="margin-top:14px" class="muted">Switch`);
     if(B.p2wait)h=h.replace('<div class="blog">',`<div class="panel" style="border:2px solid var(--r5);margin:8px 0"><b>Player 2's turn</b><div class="row" style="margin-top:6px">${btn('xp2:atk','Attack with '+esc(bo.c.move))}${bo.ab>0?btn('xp2:ab',ACRY[abilOf(bo.c)].split(' ')[0]+' Ability','ghost'):''}</div></div><div class="blog">`)}
   return h}
 if(DR)return draftView();
 return modesPanel()+h};
function modesPanel(){raidCheck();const pz=X.puz[today()];
 return `<div class="panel" style="margin-bottom:14px"><h2 style="font-size:18px">Modes</h2><div class="xg" style="margin-top:10px">
  ${[['🏆 Ranked ladder',`${tier(X.elo)} · ${X.elo} (best ${X.best}). Season resets monthly.`,'xm:ranked'],['🐉 Weekly raid',`Boss HP ${fmt(X.raid.hp)} / 12,000. Your attempts chip it down.`,'xm:raid'],
    ['🗺️ Campaign','12 element trails with a gym leader at the end of each.','xv:camp'],['🧩 Daily puzzle',pz?'Solved today ✅':'Win with a set team in few moves.','xm:puzzle'],
    ['🎲 Draft','Pick 6 from random offers, then fight.','xdraft'],['🗼 Survival tower',`Wounds carry over. Floor ${(X.tower.cur||0)+1} · best ${X.tower.best}`,'xm:tower'],
    ['🏟️ Tournament',`Win 3 in a row. ${X.tour.r?'Round '+(X.tour.r+1):'Bracket of 8'}`,'xm:tour'],['👥 Hot-seat','Two players, one device.','xm:hot'],
    ['📼 Replays',`${X.replays.length} saved battles`,'xv:replays']].map(([t,d,a])=>`<div class="panel"><h3>${t}</h3><div class="muted" style="font-size:13px;min-height:34px">${d}</div><button class="btn sm" data-a="${a}" style="margin-top:8px">Go</button></div>`).join('')}</div>
  <div class="row" style="margin-top:12px;gap:6px"><span class="muted">AI difficulty:</span>${DIFF.map((d,i)=>btn('xdiff:'+i,d[0],X.diff===i?'':'ghost')).join('')}<span class="muted" style="margin-left:10px">Today's weather boosts <b>${elOf(WEATHER())}</b></span></div></div>`}
function draftView(){return `<div class="panel"><h2 style="font-size:18px">Draft · pick ${DR.picks.length+1} of 6</h2><div class="team" style="margin:10px 0">${DR.picks.map(c=>cardHTML(c,0,{mini:1})).join('')}</div>
 <div class="row" style="gap:12px">${DR.offer.map((c,i)=>cardHTML(c,0,{attr:`data-a="xdp:${i}"`})).join('')}</div><div class="row" style="margin-top:12px">${btn('xdq','Quit draft','ghost')}</div></div>`}

// ---------- extra tab ----------
const nav=$('nav');nav.insertAdjacentHTML('beforeend','<button data-t="more">More</button>');
let XV='album';
const _render=render;render=function(){if(TAB!=='more')return _render();$('main').innerHTML='<div class="sec">'+moreView()+'</div>';hud()};
function moreView(){const tabs=[['album','📒 Album'],['creatures','🐣 Creatures'],['shop','🛍️ Shop+'],['rewards','🏅 Rewards'],['camp','🗺️ Campaign'],['replays','📼 Replays'],['help','❓ Type chart']];
 return `<div class="xsub">${tabs.map(([k,t])=>`<button class="${XV===k?'on':''}" data-a="xv:${k}">${t}</button>`).join('')}</div>`+(VIEWS[XV]||VIEWS.album)()}
const myCards=()=>Object.keys(G.cards).filter(id=>G.cards[id]>0);
const VIEWS={
 album(){const sw=X.show.filter(id=>owned(id)),pg=X.binder;
  return `<div class="panel" style="margin-bottom:12px"><h3>🖼️ Showcase wall</h3><div class="muted">Your 6 proudest cards. Use “Showcase” on any card.</div><div class="row" style="gap:10px;margin-top:10px">${sw.map(id=>{const{c,v}=parse(id);return cardHTML(c,v,{mini:1,attr:`data-a="card:${id}"`})}).join('')||'<span class="muted">Empty</span>'}</div></div>
  <div class="panel" style="margin-bottom:12px"><h3>📒 Binder</h3><div class="muted">Fill 9-slot pages with “Add to binder”. A full page pays 300 coins once.</div>${pg.map((p,i)=>`<div style="margin-top:10px"><b>Page ${i+1}</b>${p.length>=9&&!X.ach['bp'+i]?' '+btn('xbp:'+i,'Claim 300'):''}<div class="xbind" style="margin-top:6px">${Array.from({length:9},(_,j)=>{const id=p[j];if(!id)return '<div class="muted">—</div>';const{c,v}=parse(id);return '<div>'+cardHTML(c,v,{mini:1,w:80,attr:`data-a="card:${id}"`})+'</div>'}).join('')}</div></div>`).join('')}</div>
  <div class="panel" style="margin-bottom:12px"><h3>💖 Wishlist</h3><div class="row" style="gap:8px;margin-top:8px">${Object.keys(X.wish).map(k=>cardHTML(CR[k],0,{mini:1,w:80,miss:!ownsCreature(k)})).join('')||'<span class="muted">Mark missing cards with “Wishlist” in the book. Pulls from your wishlist get a fanfare.</span>'}</div></div>
  <div class="panel"><h3>📜 Lore</h3>${EL.map((e,i)=>`<details style="margin-top:6px"><summary>${elOf(i)} · ${Math.round(elemPct(i)*100)}%</summary><p class="muted" style="margin:6px 0">${LORE(i)}</p></details>`).join('')}</div>`},
 creatures(){const pet=X.pet&&CR[X.pet];const ready=X.eggs.filter(e=>Date.now()>=e.t);
  return `<div class="xg">
  <div class="panel"><h3>🐾 Pet</h3><div class="muted">A creature that follows you around the screen.</div><div style="margin-top:8px">${pet?esc(pet.name)+' '+btn('xpet:','Send home','ghost'):'Pick “Make pet” on any card you own.'}</div></div>
  <div class="panel"><h3>🥚 Breeding</h3><div class="muted">Two creatures you own make an egg with a random trait. Eggs hatch in 20 minutes.</div><div class="row" style="margin-top:8px;gap:6px"><select id="xb1">${own().slice(0,300).map(c=>`<option value="${c.key}">${esc(c.name)}</option>`)}</select><select id="xb2">${own().slice(0,300).map(c=>`<option value="${c.key}">${esc(c.name)}</option>`)}</select>${btn('xbreed','Breed (100)')}</div>
   ${X.eggs.map((e,i)=>`<div style="margin-top:6px">🥚 ${elOf(e.el)} egg · ${Date.now()>=e.t?btn('xhatch:'+i,'Hatch!'):'ready in '+fmtT(e.t-Date.now())}</div>`).join('')}</div>
  <div class="panel"><h3>🧬 Fusion</h3><div class="muted">Fuse two Final forms of different elements into a one-of-a-kind hybrid you can battle with (uses one copy of each).</div><div class="row" style="margin-top:8px;gap:6px"><select id="xf1">${own().filter(c=>c.s===2).map(c=>`<option value="${c.key}">${esc(c.name)}</option>`)}</select><select id="xf2">${own().filter(c=>c.s===2).map(c=>`<option value="${c.key}">${esc(c.name)}</option>`)}</select>${btn('xfuse','Fuse')}</div>
   <div class="row" style="gap:8px;margin-top:8px">${X.fus.map(f=>`<div style="text-align:center;width:120px"><div style="display:flex"><img src="${art(CR[f.a],0)}" style="width:60px"><img src="${art(CR[f.b],0)}" style="width:60px"></div><b style="font-size:12px">${esc(f.n)}</b></div>`).join('')}</div></div>
  <div class="panel"><h3>🎩 Hats</h3><div class="muted">Buy a hat, then use “Hat” on a card.</div><div class="row" style="gap:6px;margin-top:8px">${HATS.map(h=>X.hatOwn.includes(h)?`<span style="font-size:24px">${h}</span>`:btn('xhat:'+h,h+' 150','ghost')).join('')}</div></div>
  <div class="panel"><h3>📈 Levels and prestige</h3><div class="muted">Cards gain XP in every battle (+2% stats per level, max 20). At 20 you can prestige for a star (+5% each). Five stars make a card Mythic.</div>
   ${Object.keys(X.lvl).sort((a,b)=>lv(b)-lv(a)).slice(0,10).map(k=>`<div class="kv"><span>${esc(CR[k].name)}</span><b>Lv ${lv(k)} ${'⭐'.repeat(stars(k))}${lv(k)>=20&&stars(k)<5?' '+btn('xprest:'+k,'Prestige'):''}</b></div>`).join('')||'<p class="muted">Battle to level up.</p>'}</div>
  <div class="panel"><h3>🗺️ Habitat map</h3><div class="xmap" style="margin-top:8px">${EL.map((e,i)=>`<div style="background:linear-gradient(135deg,${e[1]}55,${e[2]})">${e[5]}<br><b style="font-size:12px">${e[0]} wilds</b><br><small>${own().filter(c=>c.ei===i).length}/75</small></div>`).join('')}</div></div></div>`},
 shop(){const d=today(),wk=week(),we=WK_EL(),cotd=CRL[rng(d*17)()*CRL.length|0],picks=WKPICKS(),wkd=new Date().getDay(),shinyEv=wkd===0||wkd===6;
  return `<div class="xg">
  <div class="panel"><h3>${EL[we][5]} Limited: ${EL[we][0]} Star Pack</h3><div class="muted">This week only. Premium odds, all ${EL[we][0]}.</div>${btn('buy:wk','🪙 300')}</div>
  <div class="panel"><h3>📦 Booster box</h3><div class="muted">10 Mixed Packs for 850 (save 150), with an opening cinematic.</div>${btn('xbox','🪙 850')}</div>
  <div class="panel"><h3>🎯 Pick one (weekly, free)</h3><div class="muted">${X.wkPick===wk?'Picked this week ✅':'Choose one card to keep. No luck involved.'}</div>${X.wkPick===wk?'':`<div class="row" style="gap:6px;margin-top:8px">${picks.map(c=>cardHTML(c,0,{mini:1,w:80,attr:`data-a="xwpk:${c.key}"`})).join('')}</div>`}</div>
  <div class="panel"><h3>🌟 Card of the day</h3><div style="margin:6px 0">${cardHTML(cotd,0,{mini:1,w:90,miss:!ownsCreature(cotd.key)})}</div>${X.cotd===d?'<span class="muted">Claimed</span>':btn('xcotd','Claim 30 dust')}</div>
  <div class="panel"><h3>✨ Shiny event</h3><div class="muted">${shinyEv?'<b>On now!</b> Shiny, Holo and Gold odds are tripled this weekend.':'Every weekend, variant odds triple.'}</div></div>
  <div class="panel"><h3>🍀 Lucky charm</h3><div class="muted">Your next pack's last card is rolled with Premium odds. You have ${X.charm}.</div>${btn('xcharm','🪙 250')}</div>
  <div class="panel"><h3>🔨 Auction house</h3><div class="muted">List a spare card. Bidders raise the price over an hour.</div><div class="row" style="gap:6px;margin-top:8px"><select id="xauc">${myCards().filter(id=>G.cards[id]>1).slice(0,200).map(id=>`<option value="${id}">${esc(parse(id).c.name)} (${VAR[parse(id).v]})</option>`)}</select>${btn('xlist','List')}</div>
   ${X.auc.map((a,i)=>{const p=aucPrice(a),done=Date.now()>=a.t+36e5;return `<div class="kv"><span>${esc(parse(a.id).c.name)}</span><b>🪙 ${p} ${done?btn('xsold:'+i,'Collect'):'· '+fmtT(a.t+36e5-Date.now())}</b></div>`}).join('')}</div>
  <div class="panel"><h3>🔁 Trade by code</h3><div class="muted">Make a code for a spare card (it leaves your collection), or redeem a friend's code.</div><div class="row" style="gap:6px;margin-top:8px"><select id="xtr">${myCards().filter(id=>G.cards[id]>1).slice(0,200).map(id=>`<option value="${id}">${esc(parse(id).c.name)} (${VAR[parse(id).v]})</option>`)}</select>${btn('xtrade','Make code')}</div>
   <div class="row" style="gap:6px;margin-top:6px"><input id="xtin" placeholder="SHT1:..." style="flex:1">${btn('xredeem','Redeem')}</div></div>
  <div class="panel"><h3>🃏 Card backs and sleeves</h3><div class="muted">Backs unlock at collection milestones. Sleeves frame your cards.</div><div class="row" style="gap:6px;margin-top:8px">${BACKS.map(([k,n,p])=>X.backs.includes(k)?btn('xback:'+k,n,X.back===k?'':'ghost'):`<span class="muted" style="font-size:12px">🔒 ${n} (${p}%)</span>`).join('')}</div>
   <div class="row" style="gap:6px;margin-top:8px">${['none','gold','neon','ember'].map(s=>btn('xsleeve:'+s,s,X.sleeve===s?'':'ghost')).join('')}</div></div></div>`},
 rewards(){const tp=totalPct()*100;
  return `<div class="panel" style="margin-bottom:12px"><h3>🎯 Element daily quest</h3>${eqCheck()}<div class="muted">Win 2 battles with a ${elOf(X.eq.el)} creature on your team: ${Math.min(2,X.eq.n)}/2 ${X.eq.done?'✅':'(200 coins)'}</div></div>
  <div class="panel" style="margin-bottom:12px"><h3>🏅 Element mastery</h3><div class="xg" style="margin-top:8px">${EL.map((e,i)=>{const n=X.mast[i]||0,t=n>=100?'Master':n>=50?'Expert':n>=10?'Adept':'Novice';return `<div class="kv"><span>${elOf(i)}</span><b>${t} · ${n} wins</b></div>`}).join('')}</div></div>
  <div class="panel"><h3>🏆 Achievements</h3>${ACH.map(a=>`<div class="kv"><span>${X.ach[a[0]]?'✅':'⬜'} ${a[1]}</span><b class="muted">${a[2]}</b></div>`).join('')}<div class="muted" style="margin-top:8px">Collection ${tp.toFixed(1)}%</div></div>`},
 camp(){return `<div class="panel"><h3>🗺️ Campaign map</h3><div class="muted">Clear two trail stops to face each element's gym leader.</div><div class="xmap" style="margin-top:10px">${EL.map((e,i)=>`<div style="background:linear-gradient(160deg,${e[1]}66,${e[2]})"><div style="font-size:24px">${e[5]}</div><b>${e[0]}</b><div class="row" style="justify-content:center;gap:4px;margin-top:6px">${[0,1,2].map(n=>{const k=i+'-'+n,open=n===0||X.camp[i+'-'+(n-1)];return `<button class="btn sm ${X.camp[k]?'':'ghost'}" data-a="xm:camp:${k}" ${open?'':'disabled'}>${X.camp[k]?'✅':n===2?'🏅':n+1}</button>`}).join('')}</div></div>`).join('')}</div></div>`},
 replays(){return X.replays.map((r,i)=>`<div class="panel" style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><b>${r.win?'🏆 Win':'Loss'} · ${r.mode} · ${new Date(r.t).toLocaleString()}</b>${btn('xrep:'+i,'Watch')}</div></div>`).join('')||'<p class="muted">Battles you play are saved here.</p>'},
 help(){const short=e=>e[5];return `<div class="panel"><h3>Type chart</h3><div class="muted">Row attacks column. ×2 means double damage.</div><div style="overflow:auto;margin-top:8px"><table class="xtc"><tr><th></th>${EL.map(e=>`<th>${short(e)}</th>`).join('')}</tr>${EL.map(a=>`<tr><th>${short(a)}</th>${EL.map(d=>`<td style="${d[4]===a[0]?'background:#5ed68a55':''}">${d[4]===a[0]?'×2':''}</td>`).join('')}</tr>`).join('')}</table></div>
  <h3 style="margin-top:14px">Battle extras</h3><p class="muted">Status: 🔥 burn and ☠️ poison hurt each turn, 🧊 freeze and 💫 stun skip a turn. Every card has one ability per battle (heal, shield or buff). 10% of hits are crits (×1.5). Two cards of the same element next to each other in your team make combo attacks (×1.3). The day's weather boosts one element (×1.25).</p></div>`}};
const HATS=['🎩','👑','🎓','🧢','🎀','⛑️','🤠'];
const BACKS=[['plain','Plain',0],['bronze','Bronze',10],['silver','Silver',25],['gold','Gold',50],['prism','Prism',75],['crown','Crown',100]];
const WK_EL=()=>week()%12;
const WKPICKS=()=>{const R=rng(week()*71);return Array.from({length:3},()=>pick(R,CRL.filter(c=>c.rar>=2)))};
const aucPrice=a=>Math.round(a.p*(1+Math.min(1,(Date.now()-a.t)/36e5)*(.2+rng(a.t)()*.5)));
const LORE=i=>{const e=EL[i];return `Long ago the ${e[0]} shard fell where ${['a volcano still smoulders','the tide meets the cliffs','the old forest grows','storms gather','the glacier sings','the mountains sleep','the winds never stop','night lasts longest','dawn breaks first','the marsh bubbles','the old forges stand','dreams drift at night'][i]}. Its creatures still gather there, weak only to ${e[4]}, and they say whoever completes the ${e[0]} pages will hear the shard hum.`};
const ACH=[['w10','Win 10 battles','Battle ladder'],['e1500','Reach 1500 rating','Ranked'],['raid','Down a raid boss','Raid'],['gym12','Earn all 12 gym badges','Campaign'],['tw10','Reach tower floor 10','Tower'],['myth','Make a Mythic card','Prestige'],['egg','Hatch an egg','Breeding'],['fuse','Fuse a hybrid','Fusion'],['bind','Fill a binder page','Album']];
function checkAch(){const c=(k,ok)=>{if(ok&&!X.ach[k]){X.ach[k]=1;toast('🏆 '+ACH.find(a=>a[0]===k)[1])}};
 c('w10',G.stats.wins>=10);c('e1500',X.best>=1500);c('raid',X.raid.won);c('gym12',EL.every((e,i)=>X.camp[i+'-2']));c('tw10',X.tower.best>=10);c('myth',Object.values(X.star).some(s=>s>=5));c('egg',X.hatched);c('fuse',X.fus.length);c('bind',X.binder.some(p=>p.length>=9));
 const tp=totalPct()*100;BACKS.forEach(([k,,p])=>{if(tp>=p&&!X.backs.includes(k)){X.backs.push(k);if(p)toast('🃏 New card back: '+k)}});xs()}
function eqCheck(){if(X.eq.day!==today()){X.eq={day:today(),el:rng(today()*5)()*12|0,n:0,done:false};xs()}return ''}

// limited pack and shiny weekends
PACKS.push({id:'wk',name:EL[WK_EL()][0]+' Star Pack',cost:300,emb:'🌟',a:EL[WK_EL()][1],b:EL[WK_EL()][2],odds:'prem',el:WK_EL()});
const _rv=rollV;rollV=function(o){const d=new Date().getDay();if(d===0||d===6){const r=_rv(o);return r||(Math.random()<.1?1+(Math.random()*3|0):0)}return _rv(o)};
const _mp=makePack;makePack=function(p){const out=_mp(p);if(X.charm>0){X.charm--;xs();const r=rollR('prem',2);out[4]={c:pickC(r,p.el),v:out[4].v};toast('🍀 Lucky charm used')}return out};
// rarity-building pack sounds, wishlist fanfare, unique legendary reveal
const _rfx=revealFX;revealFX=function(el,r){_rfx(el,r);const rar=r.c.rar;for(let i=0;i<=rar;i++)tone(300*Math.pow(1.19,i),i*.07,.2,'triangle',.05);
 if(X.wish[r.c.key]){toast('💖 Wishlist pull: '+esc(r.c.name));delete X.wish[r.c.key];xs()}
 if(rar>=4&&!FX.calm())cine(`<div><div style="font-size:90px">${EL[r.c.ei][5]}</div><div style="color:${RCOL[rar]};font-weight:800;letter-spacing:.2em">${RAR[rar].toUpperCase()}</div><div style="font-size:40px">${esc(r.c.name)}</div><div style="font-size:16px;opacity:.7">${esc(r.c.flav)}</div></div>`,1800)};
function cine(h,ms){const d=document.createElement('div');d.id='xcine';d.innerHTML=h;d.onclick=()=>d.remove();document.body.appendChild(d);d.animate([{opacity:0,transform:'scale(1.2)'},{opacity:1,transform:'none'}],{duration:400});setTimeout(()=>d.remove(),ms)}

// card markup: rarity class, hats, stars, mythic, sleeves
const _ch=cardHTML;cardHTML=function(c,v,o={}){let h=_ch(c,v,o);h=h.replace('class="card ',`class="card r${c.rar} ${mythic(c.key)?'xmyth ':''}`);
 const extra=(X.hats[c.key]&&!o.miss?`<div class="xhat">${X.hats[c.key]}</div>`:'')+(stars(c.key)&&!o.miss?`<div class="xstars">${'★'.repeat(stars(c.key))}</div>`:'');
 return extra?h.replace(/<\/div>$/,extra+'</div>'):h};
document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card.holo,.card.gold,#mbox .card');if(!c)return;const b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
 c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');if(c.closest('#mbox'))c.style.transform=`perspective(700px) rotateY(${(x-.5)*30}deg) rotateX(${(.5-y)*30}deg)`});
const applySleeve=()=>{document.body.classList.remove('sl-gold','sl-neon','sl-ember');if(X.sleeve!=='none')document.body.classList.add('sl-'+X.sleeve)};applySleeve();

// card modal extras
const _cm=cardModal;cardModal=function(id){_cm(id);const{c,v}=parse(id),n=owned(id),row=$('mbox').querySelector('.row');if(!row)return;
 if(n){cry(c);row.insertAdjacentHTML('beforeend',btn('xshow:'+id,X.show.includes(id)?'Unshowcase':'🖼️ Showcase','ghost')+btn('xbind:'+id,'📒 Add to binder','ghost')+btn('xgrade:'+id,X.grade[id]?'Graded '+X.grade[id]+'/10':'🔎 Grade (50)','ghost')+btn('xpet:'+c.key,'🐾 Make pet','ghost')+(X.hatOwn.length?btn('xhatp:'+c.key,'🎩 Hat','ghost'):'')+(c.s<2?btn('xevo:'+c.key,'🎬 Evolution','ghost'):''))}
 else row.insertAdjacentHTML('beforeend',btn('xwish:'+c.key,X.wish[c.key]?'💔 Unwish':'💖 Wishlist','ghost'));
 const d=today(),pts=[];for(let i=29;i>=0;i--)pts.push(price(id,d-i));const mn=Math.min(...pts),mx=Math.max(...pts);
 row.insertAdjacentHTML('afterend',`<div class="muted" style="margin-top:10px;font-size:12px">30-day price · 🪙 ${mn}–${mx}${X.traits[c.key]?' · Trait: '+X.traits[c.key].n:''}${lv(c.key)>1?' · Level '+lv(c.key):''}</div><svg width="100%" height="60" viewBox="0 0 300 60" preserveAspectRatio="none"><polyline fill="none" stroke="#7c6cff" stroke-width="2" points="${pts.map((p,i)=>`${i*10.3},${58-(p-mn)/(mx-mn||1)*54}`).join(' ')}"/></svg>`)};

// pet
function petDraw(){let p=$('xpet');if(!X.pet||!CR[X.pet]){p&&p.remove();return}if(!p){p=document.createElement('img');p.id='xpet';p.alt='Your pet';p.onclick=()=>{cry(CR[X.pet]);FX.text&&FX.text(innerWidth-50,innerHeight-100,'❤️','#ff6b8a',36,1,40)};document.body.appendChild(p)}p.src=art(CR[X.pet],0)}petDraw();

// speed-up and auto-battle
const _calm=FX.calm;FX.calm=()=>_calm()||X.fast;
setInterval(()=>{if(X.auto&&B&&!B.over&&!B.busy&&!B.hot&&TAB==='battle')act('atk')},700);

// ---------- clicks ----------
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const[a,arg]=el.dataset.a.split(/:(.*)/);if(a[0]!=='x')return;e.stopImmediatePropagation();
 const R=()=>{xs();save();hud();if($('modal').classList.contains('on')&&$('modal').dataset.id)cardModal($('modal').dataset.id);render()};
 switch(a){
  case 'xv':TAB=arg==='camp'||arg==='replays'?'more':TAB;if(TAB==='more')navOn('more');XV=arg;render();break;
  case 'xm':{const[m,k]=arg.split(/:(.*)/);MODES[m](k);break}
  case 'xdiff':X.diff=+arg;R();break;
  case 'xabil':if(B){B.ab=true;act('atk')}break;
  case 'xp2':if(B&&B.p2){if(arg==='ab')B.abBot=true;const f=B.p2;B.p2=null;f()}break;
  case 'xauto':X.auto=!X.auto;R();break;case 'xfast':X.fast=!X.fast;R();break;
  case 'xemo':{const c=document.querySelector('.arena .fighter.me');if(c){const b=c.getBoundingClientRect();FX.text(b.left+b.width/2,b.top,arg,'#fff',54,1.2,60)}X.emotes++;xs();break}
  case 'xdraft':DR={picks:[]};draftNext();break;
  case 'xdp':DR.picks.push(DR.offer[+arg]);if(DR.picks.length>=6){const t=DR.picks.map(c=>fighter(c));DR=null;setB(t,botTeam(G.boss+1),'draft',{log:'Draft battle!'})}else draftNext();break;
  case 'xdq':DR=null;render();break;
  case 'xrep':{const r=X.replays[+arg];let i=0;modal(`<h2 style="font-size:18px">Replay</h2><div class="row" style="gap:4px;margin:8px 0">${r.me.map(k=>cardHTML(CR[k],0,{mini:1,w:60})).join('')} <b>vs</b> ${r.bot.map(k=>cardHTML(CR[k],0,{mini:1,w:60})).join('')}</div><div id="xrl" class="blog" style="min-height:60px"></div>`);
    const tick=()=>{const L=$('xrl');if(!L||i>=r.log.length)return;L.textContent=r.log[i++];setTimeout(tick,900)};tick();break}
  case 'xbp':if((X.binder[+arg]||[]).length>=9&&!X.ach['bp'+arg]){X.ach['bp'+arg]=1;addCoins(300,'Binder page')}R();break;
  case 'xshow':{const i=X.show.indexOf(arg);if(i>=0)X.show.splice(i,1);else{X.show.push(arg);X.show=X.show.slice(-6)}toast('Showcase updated');R();break}
  case 'xbind':{let p=X.binder[X.binder.length-1];if(p.includes(arg))return toast('Already on this page');if(p.length>=9){p=[];X.binder.push(p)}p.push(arg);toast('Added to binder page '+X.binder.length);checkAch();R();break}
  case 'xgrade':if(X.grade[arg])return;if(G.coins<50)return toast('Not enough coins');G.coins-=50;{const r=Math.random();X.grade[arg]=r<.05?10:r<.2?9:r<.45?8:r<.75?7:5+(Math.random()*2|0)}toast('🔎 Graded '+X.grade[arg]+'/10'+(X.grade[arg]===10?' · GEM MINT!':''));R();break;
  case 'xwish':if(X.wish[arg])delete X.wish[arg];else X.wish[arg]=1;R();break;
  case 'xpet':X.pet=arg;petDraw();toast(arg?'🐾 '+esc(CR[arg].name)+' is now your pet':'Pet sent home');R();break;
  case 'xhat':if(G.coins<150)return toast('Not enough coins');G.coins-=150;X.hatOwn.push(arg);R();break;
  case 'xhatp':{const cur=X.hats[arg],i=cur?X.hatOwn.indexOf(cur):-1,nx=X.hatOwn[i+1];if(nx)X.hats[arg]=nx;else delete X.hats[arg];R();break}
  case 'xevo':{const c=CR[arg],L=[0,1,2].map(s=>CR[c.ei+'-'+c.bi+'-'+s]);$('modal').classList.remove('on');let s=0;const show=()=>{if(s>2)return;cine(`<div><img src="${art(L[s],0,!ownsCreature(L[s].key))}" style="width:220px;filter:drop-shadow(0 0 30px ${EL[c.ei][1]})"><div>${ownsCreature(L[s].key)?esc(L[s].name):'???'}</div></div>`,1300);SFX.flip(s+2);s++;setTimeout(show,1350)};show();break}
  case 'xprest':if(lv(arg)>=20){X.lvl[arg]=1;X.xp[arg]=0;X.star[arg]=Math.min(5,stars(arg)+1);toast('⭐ Prestige! '+(mythic(arg)?'MYTHIC unlocked!':''));checkAch()}R();break;
  case 'xbreed':{const a1=$('xb1').value,a2=$('xb2').value;if(!a1||!a2)return;if(G.coins<100)return toast('Not enough coins');G.coins-=100;const el=Math.random()<.5?CR[a1].ei:CR[a2].ei;X.eggs.push({el,t:Date.now()+20*6e4});toast('🥚 An egg appeared!');R();break}
  case 'xhatch':{const egg=X.eggs[+arg];let taps=0;modal(`<h2 style="font-size:18px">Hatch it!</h2><p class="muted">Tap the egg 15 times, fast.</p><div style="text-align:center"><div class="xegg" id="xeg">🥚</div><div id="xec">0 / 15</div></div>`);
    $('xeg').onclick=()=>{taps++;$('xec').textContent=taps+' / 15';tone(400+taps*40,0,.06,'triangle',.06);$('xeg').style.transform=`rotate(${(taps%2?1:-1)*taps}deg)`;if(taps>=15){X.eggs.splice(+arg,1);const L=CRL.filter(c=>c.ei===egg.el&&c.s===0),c=L[Math.random()*L.length|0];give(cid(c,Math.random()<.15?1:0));
      const T=[['Tough','+8% HP',{p:.08}],['Fierce','+8% damage',{d:.08}],['Lucky','+4% all',{p:.04,d:.04}]][Math.random()*3|0];X.traits[c.key]=Object.assign({n:T[0]+' ('+T[1]+')'},T[2]);X.hatched=1;checkAch();
      $('mbox').innerHTML=`<div style="text-align:center"><h2>It hatched!</h2>${cardHTML(c,0)}<p>${esc(c.name)} · trait <b>${T[0]}</b> (${T[1]})</p>${btn('mclose','Yay')}</div>`;cry(c);xs();save()}};break}
  case 'xfuse':{const a1=$('xf1').value,a2=$('xf2').value;if(!a1||!a2||CR[a1].ei===CR[a2].ei)return toast('Pick two Final forms of different elements');
    const id1=cid(CR[a1],0),id2=cid(CR[a2],0);if(owned(id1)<1||owned(id2)<1)return toast('You need a Normal copy of each');G.cards[id1]--;G.cards[id2]--;
    const n=CR[a1].root[0]+CR[a2].base.slice(CR[a2].root[0].length).replace(/^\w/,x=>x);X.fus.push({a:a1,b:a2,n});SFX.flip(5);cine(`<div><div style="font-size:70px">${EL[CR[a1].ei][5]} + ${EL[CR[a2].ei][5]}</div><div>${esc(n)}</div></div>`,1800);checkAch();R();break}
  case 'xbox':if(G.coins<850)return toast('Not enough coins');G.coins-=850;for(let i=0;i<10;i++)G.packs.push('mix');X.boxes++;cine('<div><div style="font-size:120px">📦</div><div>Booster box!</div><div style="font-size:16px">10 Mixed Packs added to Your packs</div></div>',2200);for(let i=0;i<10;i++)tone(300+i*60,i*.12,.15,'triangle',.05);R();break;
  case 'xwpk':if(X.wkPick===week())return;X.wkPick=week();give(cid(CR[arg],0));toast('🎯 '+esc(CR[arg].name)+' added');R();break;
  case 'xcotd':X.cotd=today();G.dust+=30;toast('✨ +30 dust');R();break;
  case 'xcharm':if(G.coins<250)return toast('Not enough coins');G.coins-=250;X.charm++;R();break;
  case 'xlist':{const id=$('xauc').value;if(!id||owned(id)<2)return;G.cards[id]--;X.auc.push({id,p:sellPrice(id),t:Date.now()});toast('🔨 Listed');R();break}
  case 'xsold':{const a2=X.auc[+arg];addCoins(aucPrice(a2),'Auction sold');X.auc.splice(+arg,1);R();break}
  case 'xtrade':{const id=$('xtr').value;if(!id||owned(id)<2)return;G.cards[id]--;const n=Math.random().toString(36).slice(2,8),code='SHT1:'+id+':'+n+':'+(hs(id+n)%9973);navigator.clipboard&&navigator.clipboard.writeText(code);modal(`<h2 style="font-size:18px">Trade code</h2><p class="muted">Copied. Send it to a friend; it works once.</p><input value="${code}" style="width:100%" readonly>`);R();break}
  case 'xredeem':{const m=($('xtin').value||'').trim().match(/^SHT1:([\d-]+):(\w+):(\d+)$/);if(!m||hs(m[1]+m[2])%9973!==+m[3]||!parse(m[1]).c)return toast('That trade code is not valid');if(X.trade.used[m[2]])return toast('Already redeemed');X.trade.used[m[2]]=1;give(m[1]);toast('🔁 Got '+esc(parse(m[1]).c.name));R();break}
  case 'xback':X.back=arg;R();break;case 'xsleeve':X.sleeve=arg;applySleeve();R();break}
},true);
// book quick filter: "missing only" button
const _vb=vBook;vBook=function(){return _vb().replace('<div class="row" style="margin:12px 0">',`<div class="row" style="margin:12px 0"><button class="btn sm ${BV.own==='miss'?'':'ghost'}" data-a="xmiss">Missing only</button>`)};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a="xmiss"]');if(el){e.stopImmediatePropagation();BV.own=BV.own==='miss'?'all':'miss';BV.page=0;render()}},true);
// new monthly ranked season
if(X.season!==month()){if(X.season)X.elo=Math.round((X.elo+1000)/2);X.season=month();xs()}

// ---------- real fusion hybrids, Mythic rarity, card backs and 3D card view ----------
RAR.push('Mythic');RMARK.push('✺');RCOL.push('#ff3b3b');BASEP.push(1500);DUSTV.push(700);CRAFT.push(99999);POOL.push([]);
document.head.insertAdjacentHTML('beforeend','<style>.card.r6{box-shadow:0 0 0 2px #ff3b3b,0 0 26px #ff3b3b88!important;background-image:conic-gradient(from var(--ma,0deg),#ff3b3b22,#ffb34722,#7a5cff22,#ff3b3b22)!important;animation:xma 4s linear infinite}@property --ma{syntax:"<angle>";inherits:false;initial-value:0deg}@keyframes xma{to{--ma:360deg}}'+
 '.back.bk-bronze{background:linear-gradient(160deg,#a8673a,#3b2214)}.back.bk-silver{background:linear-gradient(160deg,#c9d1dc,#4b5563)}.back.bk-gold{background:linear-gradient(160deg,#ffd76b,#7a5410)}.back.bk-prism{background:conic-gradient(#ff5f7a,#ffd36b,#5ed68a,#4fa8ff,#b46bff,#ff5f7a)}.back.bk-crown{background:radial-gradient(circle,#7a1fa2,#1a0630)}'+
 '#x3d{position:fixed;inset:0;z-index:95;background:#000c;display:grid;place-items:center;perspective:1200px;touch-action:none}#x3d .c3{width:min(300px,70vw);aspect-ratio:5/7;position:relative;transform-style:preserve-3d;cursor:grab}#x3d .c3>*{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}#x3d .c3 .card{width:100%;--w:100%}#x3d .c3 .back{transform:rotateY(180deg);font-size:80px}#x3d .hint{position:absolute;bottom:24px;color:#fff9;font-size:14px;text-align:center}</style>');
const BACKICON={plain:'✦',bronze:'🥉',silver:'🥈',gold:'🥇',prism:'🌈',crown:'👑'};
function backHTML(){return `<div class="back bk-${X.back}">${BACKICON[X.back]||'✦'}</div>`}
// every face-down card in a pack uses your chosen back
new MutationObserver(()=>{document.querySelectorAll('.flip>.back:not([data-bk="'+X.back+'"])').forEach(b=>{b.className='back bk-'+X.back;b.dataset.bk=X.back;if(!b.dataset.keep)b.textContent=BACKICON[X.back]||'✦'})}).observe(document.body,{childList:true,subtree:true});
function makeFusion(f,i){const a=CR[f.a],b=CR[f.b];if(!a||!b)return;const key='F-'+i+'-2';if(CR[key])return;
 const c={...b,key,ei:a.ei,bi:b.bi,s:2,rar:Math.max(a.rar,b.rar,4),name:f.n,hp:Math.round((a.hp+b.hp)/2*1.15/5)*5,dmg:Math.round((a.dmg+b.dmg)/2*1.15),move:a.move.split(' ')[0]+' '+b.move.split(' ').slice(1).join(' '),weak:a.weak,no:900+i,flav:'A one-of-a-kind hybrid of '+a.name+' and '+b.name+'.',seed:(a.seed^b.seed)>>>0,tr:[...new Set([...(a.tr||[]),...(b.tr||[])])],fusion:1};
 CR[key]=c;CRL.push(c);if(!owned(cid(c,0)))give(cid(c,0))}
function makeMythic(k){const o=CR[k];if(!o||o.fusion||o.myth)return;const i=CRL.indexOf(o),key='M-'+i+'-2';if(CR[key])return;
 const c={...o,key,rar:6,name:'Mythic '+o.name.replace(/^Mythic /,''),hp:Math.round(o.hp*1.25/5)*5,dmg:Math.round(o.dmg*1.25),no:1000+i,flav:'Five prestige stars awakened its true form. '+o.flav,seed:(o.seed^0x5eed)>>>0,myth:1};
 CR[key]=c;CRL.push(c);POOL[6].push(c);if(!owned(cid(c,0))){give(cid(c,0));return 1}}
X.fus.forEach(makeFusion);Object.keys(X.star).forEach(k=>stars(k)>=5&&makeMythic(k));save();
const _xa=window.__shxAct;
window.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;
 if(a==='xfuse')setTimeout(()=>{const i=X.fus.length-1;if(i>=0&&!CR['F-'+i+'-2']){makeFusion(X.fus[i],i);save();toast('🧬 Your hybrid joined your creatures. Add it to your team!')}},50);
 if(a.startsWith('xprest:'))setTimeout(()=>{const k=a.slice(7);if(stars(k)>=5&&makeMythic(k)){save();cine(`<div><div style="font-size:24px;color:#ff3b3b">✺ MYTHIC ✺</div>${cardHTML(CR['M-'+CRL.indexOf(CR[k])+'-2'],0)}</div>`,2600)}},50);
 if(a.startsWith('x3d:'))view3d(a.slice(4));},true);
function view3d(id){const{c,v}=parse(id);const o=document.createElement('div');o.id='x3d';o.innerHTML='<div class="c3">'+cardHTML(c,v)+backHTML()+'</div><div class="hint">Drag to turn the card · tap outside to close</div>';document.body.appendChild(o);
 const C=o.querySelector('.c3');let ry=-20,rx=8,vy=0.4,drag=null,raf;const step=()=>{if(!drag){ry+=vy;vy*=0.995;if(Math.abs(vy)<0.15)vy=0.15*Math.sign(vy||1)}C.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;const sh=((ry%360)+360)%360;C.querySelector('.card').style.setProperty('--mx',(50+Math.sin(ry*Math.PI/180)*50)+'%');raf=requestAnimationFrame(step)};step();
 C.onpointerdown=e=>{drag=[e.clientX,e.clientY];C.setPointerCapture(e.pointerId)};C.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];ry+=dx*0.5;rx=Math.max(-40,Math.min(40,rx-dy*0.3));vy=dx*0.3;drag=[e.clientX,e.clientY]};C.onpointerup=()=>drag=null;
 o.onclick=e=>{if(e.target===o){cancelAnimationFrame(raf);o.remove()}}}
const _cm2=cardModal;cardModal=function(id){_cm2(id);const row=$('mbox')&&$('mbox').querySelector('.row');if(row&&owned(id))row.insertAdjacentHTML('beforeend',btn('x3d:'+id,'🔄 3D view','ghost'))};
eqCheck();checkAch();window.SHX={X,MODES,VIEWS,makeFusion,makeMythic};
})();
