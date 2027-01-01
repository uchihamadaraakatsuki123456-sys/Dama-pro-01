/* Damas brasileiras 8x8. Peças: 1 branca, 2 dama branca, -1 preta, -2 dama preta. Índice = linha*8+coluna */
const Engine=(()=>{
const D=[[-1,-1],[-1,1],[1,-1],[1,1]];
const inb=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
function initial(){const b=new Array(64).fill(0);for(let r=0;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2){if(r<3)b[r*8+c]=-1;else if(r>4)b[r*8+c]=1;}return{b,turn:1,quiet:0,hist:{}};}
function captures(b,from){
  const p=b[from],side=Math.sign(p),king=Math.abs(p)==2,out=[];
  b[from]=0;
  (function go(pos,path,taken){
    let ext=false;const r=pos>>3,c=pos&7;
    for(const[dr,dc]of D){
      let y=r+dr,x=c+dc;
      if(king)while(inb(y,x)&&!b[y*8+x]){y+=dr;x+=dc;}
      if(!inb(y,x))continue;
      const e=y*8+x;
      if(Math.sign(b[e])!=-side||taken.includes(e))continue;
      y+=dr;x+=dc;
      while(inb(y,x)&&!b[y*8+x]){
        ext=true;go(y*8+x,[...path,y*8+x],[...taken,e]);
        if(!king)break;y+=dr;x+=dc;
      }
    }
    if(!ext&&taken.length)out.push({from,path,caps:taken});
  })(from,[],[]);
  b[from]=p;return out;
}
function quietMoves(b,from){
  const p=b[from],king=Math.abs(p)==2,out=[],r=from>>3,c=from&7;
  for(const[dr,dc]of D){
    let y=r+dr,x=c+dc;
    while(inb(y,x)&&!b[y*8+x]){out.push({from,path:[y*8+x],caps:[]});if(!king)break;y+=dr;x+=dc;}
  }
  return out;
}
function legal(s){
  let caps=[],max=0;
  for(let i=0;i<64;i++)if(Math.sign(s.b[i])==s.turn)for(const m of captures(s.b,i)){
    if(m.caps.length>max){max=m.caps.length;caps=[m];}else if(m.caps.length==max)caps.push(m);}
  if(max)return caps; /* lei da maioria */
  const out=[];for(let i=0;i<64;i++)if(Math.sign(s.b[i])==s.turn)out.push(...quietMoves(s.b,i));
  return out;
}
function apply(s,m){
  const b=s.b.slice();let p=b[m.from];const to=m.path[m.path.length-1];
  const wasKing=Math.abs(p)==2;
  b[m.from]=0;for(const e of m.caps)b[e]=0;
  let promoted=false;
  if(!wasKing&&(to>>3)==(p>0?0:7)){p*=2;promoted=true;}
  b[to]=p;
  const quiet=m.caps.length?0:s.quiet+1;
  const turn=-s.turn,key=b.join('')+turn;
  const hist=quiet?{...s.hist}:{};hist[key]=(hist[key]||0)+1;
  return{b,turn,quiet,hist,promoted};
}
/* null = em andamento; 1 brancas; -1 pretas; 0 empate */
function result(s){
  if(!legal(s).length)return -s.turn;
  if(s.quiet>=60||Object.values(s.hist).some(n=>n>=3))return 0;
  return null;
}
function evaluate(s){
  let v=0;
  for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const side=Math.sign(p),r=i>>3,c=i&7;
    let w=Math.abs(p)==2?330:100;
    if(Math.abs(p)==1){const adv=side>0?7-r:r;w+=adv*4;if(adv==0)w+=10;}
    if(c>1&&c<6&&r>1&&r<6)w+=8;
    v+=side*w;}
  return v*s.turn;
}
function search(s,depth,a,beta,ply,end){
  if(Date.now()>end)throw 'time';
  const moves=legal(s);
  if(!moves.length)return -100000+ply;
  if(s.quiet>=60||Object.values(s.hist).some(n=>n>=3))return 0;
  if(depth<=0&&(!moves[0].caps.length||depth<-8))return evaluate(s);
  for(const m of moves){const v=-search(apply(s,m),depth-1,-beta,-a,ply+1,end);if(v>=beta)return v;if(v>a)a=v;}
  return a;
}
const LEVELS=[{d:1,t:300,noise:.45},{d:3,t:600,noise:.12},{d:6,t:1200,noise:0},{d:14,t:2200,noise:0}];
function best(s,level){
  const cfg=LEVELS[level];let moves=legal(s);
  if(moves.length<2)return moves[0];
  moves.sort(()=>Math.random()-.5);
  if(Math.random()<cfg.noise)return moves[0];
  const end=Date.now()+cfg.t;let chosen=moves[0];
  for(let d=1;d<=cfg.d;d++){
    try{let a=-1e9,top=null;for(const m of moves){const v=-search(apply(s,m),d-1,-1e9,-a,1,end);if(v>a){a=v;top=m;}}
      chosen=top;moves=[top,...moves.filter(x=>x!==top)];}catch(e){if(e!=='time')throw e;break;}
  }
  return chosen;
}
return{initial,legal,apply,result,best,evaluate};
})();
if(typeof module!=='undefined')module.exports=Engine;
