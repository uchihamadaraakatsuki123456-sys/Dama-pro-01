const $=q=>document.querySelector(q),app=$('#app');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('dp_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('dp_'+k,JSON.stringify(v))}catch(e){}}};
const DEF={vol:80,music:30,sfx:90,sound:true,vib:true,gfx:2,lang:'pt',light:false,speed:1,theme:0,level:1,clock:0};
let cfg={...DEF,...store.get('cfg',{})};
let prof=store.get('prof',null)||{nick:'Jogador',id:'DP-'+Math.random().toString(36).slice(2,8).toUpperCase(),photo:'',w:0,l:0,d:0,pts:0,hist:[]};
const save=()=>{store.set('cfg',cfg);store.set('prof',prof)};save();

const TXT={
pt:['JOGAR','Contra a IA','2 jogadores','Continuar','Perfil','Loja','Configurações','Online','Voltar','Fácil','Médio','Difícil','Especialista','Brancas','Pretas','Vitória!','Derrota','Empate','Nova partida','Menu','Desistir'],
en:['PLAY','vs Computer','2 players','Resume','Profile','Shop','Settings','Online','Back','Easy','Medium','Hard','Expert','White','Black','You win!','You lose','Draw','New game','Menu','Resign'],
es:['JUGAR','Contra la IA','2 jugadores','Continuar','Perfil','Tienda','Ajustes','En línea','Volver','Fácil','Medio','Difícil','Experto','Blancas','Negras','¡Victoria!','Derrota','Empate','Nueva partida','Menú','Rendirse']};
const T=i=>TXT[cfg.lang][i];
const THEMES=[['Clássico Ouro','#e9dcb5','#6b4423','#1d140c',0],['Noite Imperial','#cfc9bd','#26252b','#0c0b0e',3],['Rubi','#f0e1d0','#8e1f28','#2a070a',8],['Esmeralda','#e6ead2','#2f6b4a','#0e2a1c',15]];

/* ---------- áudio ---------- */
let ac,musicTimer;
function audio(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}}if(ac.state=='suspended')ac.resume();if(!musicTimer){playMusic();musicTimer=setInterval(playMusic,4800)}}
/* trilha suave: acordes longos e melodia leve */
let bar=0;
const CHORDS=[[130.8,196,261.6,329.6,493.9],[110,164.8,261.6,329.6,392],[87.3,174.6,261.6,329.6,440],[98,196,246.9,293.7,440]];
function playMusic(){
  if(document.hidden||!ac||ac.state!='running')return;
  const ch=CHORDS[bar++%4],g=cfg.music/100*.16;
  ch.slice(0,4).forEach(f=>tone(f,6,g*.55,'sine',0,1.6));
  [2,4,3].forEach((n,k)=>{tone(ch[n]*2,2.4,g*.5,'sine',.4+k*1.5,.05);tone(ch[n]*4,1.2,g*.06,'sine',.4+k*1.5,.05)});
}
function tone(f,dur,g,type,delay=0,attack=.01){if(!ac||!cfg.sound)return;g*=cfg.vol/100;if(g<=0)return;const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(0.0001,t);v.gain.exponentialRampToValueAtTime(g,t+attack);v.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+dur+.05)}
const sfx=(k)=>{const g=cfg.sfx/100*.5;if(k=='move')tone(180,.09,g,'triangle');if(k=='cap'){tone(110,.18,g,'square');tone(520,.12,g*.5,'triangle',.04)}if(k=='crown')[523,659,784,1047].forEach((f,i)=>tone(f,.3,g,'triangle',i*.09));if(k=='end')[392,523,659].forEach((f,i)=>tone(f,.5,g,'sine',i*.15))};
const buzz=p=>{if(cfg.vib&&navigator.vibrate)navigator.vibrate(p)};
document.addEventListener('pointerdown',audio);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});

function style(){document.body.className=(cfg.light?'light ':'')+'q'+cfg.gfx;const t=THEMES[cfg.theme],r=document.documentElement.style;r.setProperty('--l',t[1]);r.setProperty('--d',t[2]);r.setProperty('--frame',t[3]);r.setProperty('--spd',cfg.speed)}
const toast=m=>{$('#toast')?.remove();const d=document.createElement('div');d.id='toast';d.textContent=m;document.body.append(d);setTimeout(()=>d.remove(),2200)};
function modal(html){closeModal();const d=document.createElement('div');d.id='modal';d.innerHTML=`<div class="card">${html}</div>`;document.body.append(d)}
const closeModal=()=>$('#modal')?.remove();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let screenName='home';
function screen(name,html){leaveGame();closeModal();screenName=name;app.innerHTML=`<div class="scr">${html}</div>`}
const head=t=>`<div class="top"><button onclick="home()">‹ ${T(8)}</button><h2>${t}</h2></div>`;
const piece=(cls)=>`<div class="pc ${cls}"><i></i><svg viewBox="0 0 24 20"><path d="M2 18h20v2H2zM2 5l5 5 5-9 5 9 5-5-2 12H4z"/></svg></div>`;

function home(){
  const s=store.get('game',null);
  screen('home',`<div class="logo">DAMA PRO<small>DAMAS BRASILEIRAS</small></div>
  <div class="hero">${piece('w r king')}${piece('k king')}</div>
  <button class="gold" onclick="start('ai')">${T(0)}</button>
  ${s?`<button class="on" onclick="start(null,true)">${T(3)}</button>`:''}
  <div class="grid"><button onclick="aiMenu()">${T(1)}</button><button onclick="start('pvp')">${T(2)}</button>
  <button onclick="profile()">${T(4)}</button><button onclick="shop()">${T(5)}</button>
  <button onclick="settings()">${T(6)}</button><button onclick="online()">${T(7)} 🔒</button></div>`);
}
function online(){screen('online',head(T(7))+`<div class="card"><p>Multiplayer, login, amigos e ranking mundial <b>não estão nesta versão</b>.</p><p class="mut" style="margin-top:8px">Eles dependem de um servidor próprio, que ainda não foi configurado. O modo offline funciona por completo.</p></div>`)}
function aiMenu(){screen('ai',head(T(1))+[9,10,11,12].map((n,i)=>`<button class="${cfg.level==i?'on':''}" onclick="cfg.level=${i};save();start('ai')">${T(n)}</button>`).join(''))}

/* ---------- partida ---------- */
let G=null,els=[],timer;
function leaveGame(){if(G){G.dead=true;G=null}clearInterval(timer)}
function start(mode,resume){
  const sv=resume&&store.get('game',null);
  const g=sv||{mode,level:cfg.level,s:Engine.initial(),time:[cfg.clock*60,cfg.clock*60],clock:cfg.clock,last:[]};
  leaveGame();closeModal();screenName='game';G={...g,sel:null,busy:false,partial:[],dead:false};
  const name=side=>G.mode=='pvp'?T(side>0?13:14):side>0?esc(prof.nick):'IA · '+T(9+G.level);
  app.innerHTML=`<div class="scr"><div class="top"><button onclick="quit()">‹ ${T(19)}</button><span style="flex:1"></span><button onclick="resign()">⚑ ${T(20)}</button></div>
  <div class="bar ${G.mode=='pvp'?'flip':''}" id="b-1"><span>⚫ ${name(-1)}</span><span id="t-1"></span></div>
  <div id="board"></div>
  <div class="bar" id="b1"><span>⚪ ${name(1)}</span><span id="t1"></span></div></div>`;
  const bd=$('#board');
  for(let i=0;i<64;i++){const d=document.createElement('div'),r=i>>3,c=i&7;d.className='sq '+((r+c)%2?'d':'l');d.style.left=c*12.5+'%';d.style.top=r*12.5+'%';d.onclick=()=>tap(i);bd.append(d)}
  els=[];G.s.b.forEach((p,i)=>{if(!p)return;const w=document.createElement('div');w.innerHTML=piece((p>0?'w':'k')+(Math.abs(p)==2?' king':''));const e=w.firstChild;place(e,i);bd.append(e);els[i]=e});
  timer=setInterval(tick,1000);paint();persist();aiTurn();
}
const place=(e,i)=>{e.style.left=(i&7)*12.5+'%';e.style.top=(i>>3)*12.5+'%'};
const persist=()=>{if(G)store.set('game',{mode:G.mode,level:G.level,s:G.s,time:G.time,clock:G.clock,last:G.last})};
const clockTxt=v=>Math.floor(v/60)+':'+String(v%60).padStart(2,'0');
function tick(){if(!G||!G.clock||document.hidden||$('#modal'))return;const k=G.s.turn>0?0:1;G.time[k]--;if(G.time[k]<=0){G.time[k]=0;finish(-G.s.turn)}else{if(G.time[k]%5==0)persist()}paint()}
function moves(){return Engine.legal(G.s).filter(m=>G.sel===null||(m.from==G.sel&&G.partial.every((x,k)=>m.path[k]==x)))}
function paint(){
  if(!G)return;const sq=[...document.querySelectorAll('.sq')];
  sq.forEach((d,i)=>{d.classList.remove('hint','sel','last','can');if(G.last.includes(i))d.classList.add('last')});
  if(!G.busy&&!G.partial.length&&!(G.mode=='ai'&&G.s.turn<0))Engine.legal(G.s).forEach(m=>sq[m.from].classList.add('can'));
  if(G.sel!==null){sq[G.partial.at(-1)??G.sel].classList.add('sel');moves().forEach(m=>sq[m.path[G.partial.length]].classList.add('hint'))}
  for(const side of[1,-1]){$('#b'+side)?.classList.toggle('act',G.s.turn==side);const t=$('#t'+side);if(t)t.textContent=G.clock?clockTxt(G.time[side>0?0:1]):''}
}
function tap(i){
  if(!G||G.busy||(G.mode=='ai'&&G.s.turn<0))return;
  if(G.sel!==null){
    const n=G.partial.length,cand=moves().filter(m=>m.path[n]==i);
    if(cand.length){
      G.partial.push(i);const m=cand[0];
      if(m.path.length==G.partial.length)return play(m,n);
      step(G.partial[n-1]??G.sel,i);return paint();
    }
    if(G.partial.length)return toast('Complete a captura');
  }
  const all=Engine.legal(G.s);
  if(all.some(m=>m.from==i)){G.sel=i;G.partial=[];buzz(10)}
  else{G.sel=null;if(Math.sign(G.s.b[i])==G.s.turn)toast(all[0]?.caps.length?'Captura obrigatória: use a peça marcada':'Essa peça está bloqueada')}
  paint();
}
function step(a,b){const e=els[a];els[a]=undefined;els[b]=e;place(e,b);sfx('move')}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function sparks(i){if(cfg.gfx<2)return;const bd=$('#board');for(let k=0;k<(cfg.gfx==3?18:8);k++){const d=document.createElement('span');d.className='spark';d.style.left=((i&7)*12.5+6)+'%';d.style.top=((i>>3)*12.5+6)+'%';const a=Math.random()*6.3,r=20+Math.random()*40;d.style.setProperty('--x',Math.cos(a)*r+'px');d.style.setProperty('--y',Math.sin(a)*r+'px');bd.append(d);setTimeout(()=>d.remove(),650)}}
async function play(m,done=0){
  const g=G;g.busy=true;g.sel=null;g.partial=[];g.last=[];paint();
  for(let k=done;k<m.path.length;k++){step(k?m.path[k-1]:m.from,m.path[k]);await wait(260*cfg.speed);if(g.dead||g.over)return}
  if(m.caps.length){sfx('cap');buzz(60);m.caps.forEach(c=>{const e=els[c];els[c]=undefined;e.classList.add('dead');sparks(c);setTimeout(()=>e.remove(),300)})}
  const next=Engine.apply(g.s,m),to=m.path.at(-1);
  if(next.promoted){els[to].classList.add('king','crown');sfx('crown');buzz([40,40,80])}
  g.s=next;g.last=[m.from,to];g.busy=false;persist();paint();
  const r=Engine.result(g.s);if(r!==null)return finish(r);
  aiTurn();
}
async function aiTurn(){
  const g=G;if(!g||g.mode!='ai'||g.s.turn>0)return;g.busy=true;await wait(450*cfg.speed+50);
  if(g.dead||g.over)return;const m=Engine.best(g.s,g.level);if(g.dead)return;g.busy=false;play(m);
}
function finish(r){
  const g=G;if(!g||g.over)return;g.over=true;g.busy=true;clearInterval(timer);store.set('game',null);sfx('end');
  let title=r==0?T(17):T(r>0?13:14)+' 🏆';
  if(g.mode=='ai'){
    title=T(r>0?15:r<0?16:17);const pts=r>0?[10,20,35,60][g.level]:r==0?5:0;
    r>0?prof.w++:r<0?prof.l++:prof.d++;prof.pts+=pts;
    prof.hist=[{date:new Date().toLocaleDateString('pt-BR'),level:g.level,r},...prof.hist].slice(0,30);save();
    if(pts)title+=` <div class="mut">+${pts} pontos</div>`;
  }
  modal(`<h2>${title}</h2><button class="gold" onclick="start('${g.mode}')">${T(18)}</button><button onclick="home()">${T(19)}</button>`);
}
function quit(){home()}
function resign(){if(!G||G.over)return;modal(`<h2>${T(20)}?</h2><button class="red" onclick="closeModal();finish(G.mode=='ai'?-1:-G.s.turn)">${T(20)}</button><button onclick="closeModal()">${T(8)}</button>`)}

/* ---------- perfil, loja, configurações ---------- */
function profile(){
  const n=prof.w+prof.l+prof.d;
  screen('profile',head(T(4))+`<div class="card" style="display:flex;gap:14px;align-items:center">${prof.photo?`<img class="avatar" src="${prof.photo}">`:'<div class="avatar">👤</div>'}<div><b>${esc(prof.nick)}</b><div class="mut">ID ${prof.id} (neste aparelho)</div></div></div>
  <div class="card"><label>Nick<input type="text" maxlength="16" value="${esc(prof.nick)}" onchange="prof.nick=this.value.trim()||'Jogador';save();profile()"></label><label>Foto<input type="file" accept="image/*" onchange="photo(this)" style="max-width:60%"></label></div>
  <div class="grid">${[['Partidas',n],['Pontos',prof.pts],['Vitórias',prof.w],['Derrotas',prof.l],['Empates',prof.d],['Aproveitamento',(n?Math.round(prof.w/n*100):0)+'%']].map(([a,b])=>`<div class="card"><div class="mut">${a}</div><h2>${b}</h2></div>`).join('')}</div>
  <div class="card"><b>Histórico (contra a IA)</b>${prof.hist.map(h=>`<label class="mut"><span>${h.date} · ${T(9+h.level)}</span><span>${T(h.r>0?15:h.r<0?16:17)}</span></label>`).join('')||'<p class="mut">Nenhuma partida ainda.</p>'}</div>`);
}
function photo(inp){const f=inp.files[0];if(!f)return;const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;const s=Math.min(img.width,img.height);c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,160,160);prof.photo=c.toDataURL('image/jpeg',.8);save();URL.revokeObjectURL(img.src);profile()};img.src=URL.createObjectURL(f)}
function shop(){screen('shop',head(T(5))+`<p class="mut">Temas liberados com vitórias contra a IA (você tem ${prof.w}). Sem compras e sem anúncios.</p>`+THEMES.map((t,i)=>`<button class="${cfg.theme==i?'on':''}" onclick="pick(${i})" style="display:flex;align-items:center;gap:12px"><span style="width:44px;height:44px;border-radius:8px;border:3px solid ${t[3]};background:conic-gradient(${t[2]} 25%,${t[1]} 0 50%,${t[2]} 0 75%,${t[1]} 0)"></span>${t[0]} ${prof.w<t[4]?`<span class="mut">🔒 ${t[4]} vitórias</span>`:''}</button>`).join(''))}
function pick(i){if(prof.w<THEMES[i][4])return toast('Vença mais partidas para liberar');cfg.theme=i;save();style();shop()}
function settings(){
  const range=(k,n)=>`<label>${n}<input type="range" min="0" max="100" value="${cfg[k]}" oninput="cfg.${k}=+this.value;save()"></label>`;
  const chk=(k,n)=>`<label>${n}<input type="checkbox" ${cfg[k]?'checked':''} onchange="cfg.${k}=this.checked;save();style()"></label>`;
  const sel=(k,n,o)=>`<label>${n}<select onchange="cfg.${k}=isNaN(this.value)?this.value:+this.value;save();style();settings()">${o.map(([v,l])=>`<option value="${v}" ${cfg[k]==v?'selected':''}>${l}</option>`).join('')}</select></label>`;
  screen('settings',head(T(6))+`<div class="card">${chk('sound','Sons')}${range('vol','Volume geral')}${range('music','Música')}${range('sfx','Efeitos')}</div>
  <div class="card">${sel('gfx','Gráficos',[[0,'Baixo'],[1,'Médio'],[2,'Alto'],[3,'Ultra']])}${sel('speed','Animações',[[1.6,'Lentas'],[1,'Normais'],[.5,'Rápidas']])}${chk('light','Modo claro')}${chk('vib','Vibração')}${sel('lang','Idioma / Language',[['pt','Português'],['en','English'],['es','Español']])}${sel('clock','Relógio',[[0,'Sem tempo'],[3,'3 min'],[5,'5 min'],[10,'10 min']])}</div>
  <div class="card mut">Privacidade: nada é coletado nem enviado. Seus dados ficam só neste aparelho.</div>
  <button class="red" onclick="wipe()">Apagar meus dados</button>`);
}
function wipe(){modal(`<h2>Apagar tudo?</h2><button class="red" onclick="['cfg','prof','game'].forEach(k=>{try{localStorage.removeItem('dp_'+k)}catch(e){}});location.reload()">Apagar</button><button onclick="closeModal()">${T(8)}</button>`)}
window.appBack=()=>{if($('#modal')&&!G?.over){closeModal();return true}if(screenName!='home'){home();return true}return false};
style();home();
