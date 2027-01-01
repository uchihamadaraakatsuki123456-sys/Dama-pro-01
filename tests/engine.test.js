const E=require('../src/engine.js'),assert=require('assert');
const st=(pcs,turn=1)=>{const b=new Array(64).fill(0);for(const[r,c,p]of pcs)b[r*8+c]=p;return{b,turn,quiet:0,hist:{}}};
const i=(r,c)=>r*8+c;
assert.equal(E.initial().b.filter(x=>x==1).length,12);
assert.equal(E.initial().b.filter(x=>x==-1).length,12);
assert.equal(E.legal(E.initial()).length,7);
// captura para trás
let m=E.legal(st([[3,2,1],[4,3,-1]]));assert.equal(m.length,1);assert.equal(m[0].path[0],i(5,4));
// maioria obrigatória
m=E.legal(st([[6,1,1],[5,2,-1],[3,4,-1],[6,5,1],[5,6,-1]]));assert(m.every(x=>x.caps.length==2));
// dama voadora
m=E.legal(st([[7,0,2],[4,3,-1]]));assert.equal(m.length,4);
// passar pela última linha sem parar não promove
let s=st([[2,1,1],[1,2,-1],[1,4,-1]]);m=E.legal(s);assert.equal(m[0].caps.length,2);assert.equal(E.apply(s,m[0]).b[m[0].path[1]],1);
// promoção e vitória
s=st([[1,2,1],[7,0,-1]]);assert.equal(Math.abs(E.apply(s,E.legal(s)[0]).b[E.legal(s)[0].path[0]]),2);
assert.equal(E.result(st([[3,2,1]],-1)),1);
// partidas completas IA x IA terminam sem erro
for(let g=0;g<6;g++){let s=E.initial(),n=0;while(E.result(s)===null&&n++<600)s=E.apply(s,E.best(s,g%2));assert(E.result(s)!==null,'partida não terminou');}
console.log('todos os testes passaram');
// peça comum anda para frente e para trás
assert.equal(E.legal(st([[4,3,1]])).length,4);
console.log('movimento para trás ok');
