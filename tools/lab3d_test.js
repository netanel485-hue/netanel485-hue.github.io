// בדיקת החישובים של מעבדת הנפח: node tools/lab3d_test.js
const L=require('../lab3d/logic.js'),A=require('assert');let n=0;const eq=(a,b,m)=>{n++;A.deepStrictEqual(a,b,m)};
for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++){const d=[a,b,c];eq(L.boxCubes(d).length,L.vol(d));eq(L.area(d),2*a*b+2*a*c+2*b*c);
  A(L.boxes(L.vol(d)).some(x=>L.key(x)===L.key(d)));n++;}
eq(L.boxes(12).map(L.key),['1-2-6','1-3-4','2-2-3']);eq(L.boxes(24).map(L.key),['1-4-6','2-2-6','2-3-4']);eq(L.minArea(24),52);eq(L.minArea(36),66);
for(let i=0;i<2000;i++){const h=L.stack(),v=h.flat().reduce((x,y)=>x+y,0),o=L.options(h);eq(L.stackCubes(h).length,v);eq(L.layers(h).reduce((x,y)=>x+y,0),v);
  eq(new Set(o).size,4);A(o.includes(v)&&v-L.seen(h)>=3);n++;}
console.log(n+' בדיקות · 0 כשלים');
