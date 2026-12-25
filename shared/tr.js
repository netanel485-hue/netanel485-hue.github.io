/* TR — small language helper for the math engines (24/12/2026). Pure code: works with no DOM.
   tr(he,en): the text in the active language (mode comes from shared/lang.js: he / bi / en).
   In bi mode the Hebrew → English pair is registered for the tap translation.
   Without this file (or without lang.js) everything stays in Hebrew. */
(function(G){
  'use strict';
  var MODE=(G.LH&&G.LH.mode)||G.__TRMODE||'he',EN=MODE==='en',BI=MODE==='bi',MAP=new Map(),col=null;
  function bare(s){return String(s).replace(/<\/?[a-zA-Z][^<>]*>/g,'').replace(/[\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();}
  function reg(he,en){
    if(typeof en==='function')en=en();
    var k=bare(he);if(!k)return;
    if(k.length<400)MAP.set(k,en);
    if(k.length<700&&G.LH&&G.LH.pair)G.LH.pair(he,en);
  }
  function tr(he,en){if(EN)return en;if(BI&&he!==en){if(col)col.push([he,en]);if(col)MAP.set(bare(he),en);else reg(he,en);}return he;}
  /* English of a Hebrew piece that is used inside an English sentence */
  function e(x){if(!BI||typeof x!=='string')return x;var k=bare(x),v=MAP.get(k);if(typeof v==='function')MAP.set(k,v=v());return v===undefined?x:v;}
  /* a pair whose English is made only when it is needed */
  function lazy(he,f){if(!BI)return;if(col){col.push([he,f]);MAP.set(bare(he),f);}else reg(he,f());}
  var ONE=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],
      TEN=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  function w3(n){
    var h=Math.floor(n/100),r=n%100,s=h?ONE[h]+' hundred':'';
    var t=r<20?ONE[r]:TEN[Math.floor(r/10)]+(r%10?'-'+ONE[r%10]:'');
    return s&&t?s+' '+t:s||t;
  }
  /* 345678 → three hundred forty-five thousand, six hundred seventy-eight ; 30005 → thirty thousand and five */
  function num(n){
    if(n===1000000)return 'one million';
    if(!n)return 'zero';
    var th=Math.floor(n/1000),r=n%1000;
    if(!th)return w3(r);
    return w3(th)+' thousand'+(r?(r<100?' and ':', ')+w3(r):'');
  }
  function and(a){a=a.map(e);return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  G.TR={mode:MODE,en:EN,bi:BI,tr:tr,e:e,lazy:lazy,L:function(h,n){return EN?n:h;},num:num,and:and,cap:cap,
    /* "1 ten" / "3 tens" */
    cnt:function(x,w){w=e(w);return x+' '+(x===1?w.replace(/s$/,''):w);},
    /* question banks: keep the pairs on the question and register them only when it is shown */
    collect:function(){col=BI?[]:null;},
    attach:function(q){
      var p=col;col=null;MAP.size>4000&&(MAP=new Map(KEEP));if(!p||!p.length)return q;
      var t=q.text;Object.defineProperty(q,'text',{configurable:true,enumerable:true,get:function(){if(p){p.forEach(function(x){reg(x[0],x[1]);});p=null;}return t;}});
      return q;
    },
    /* bi mode: a text that was glued together from pieces (tr(..)+number+tr(..)) gets its own pair. Call between collect() and attach() */
    glue:function(q){
      if(!BI||!q)return q;
      var L=null,H=/[\u05D0-\u05EA]/;
      function one(s){
        if(typeof s!=='string'||!H.test(s)||MAP.has(bare(s)))return;
        if(!L){L=[];MAP.forEach(function(v,k){if(H.test(k)&&typeof v==='string')L.push([k,v]);});(col||[]).forEach(function(x){if(typeof x[1]==='string'&&H.test(x[0]))L.push(x);});L.sort(function(a,b){return b[0].length-a[0].length;});}
        var t=s,i,p,at;
        for(i=0;i<L.length&&H.test(t);i++){p=L[i];at=0;while((at=t.indexOf(p[0],at))>=0){if(H.test(p[0][0])&&H.test(t[at-1]||'')||H.test(p[0].slice(-1))&&H.test(t[at+p[0].length]||'')){at++;continue;}t=t.slice(0,at)+p[1]+t.slice(at+p[0].length);at+=p[1].length;}}
        if(!H.test(t.replace(/<[^>]*>/g,'')))tr(s,t);
      }
      [q.text,q.prompt,q.why,q.hint,q.ans].concat(q.steps||[],q.opts||[]).forEach(one);
      return q;
    },
    /* once: a copy per bank grew past the limit, and then every question copied the whole map */
    keep:function(){if(!KEEP.size)KEEP=new Map(MAP);},
    /* a saved question that was written in another language, or whose English is not known any more */
    stale:function(q){
      var s=String(q&&(q.text||q.prompt)||''),h=/[\u05D0-\u05EA]/.test(s);
      return EN?h:!h||(BI&&!MAP.has(bare(s)));
    }};
  var KEEP=new Map();
})(typeof window!=='undefined'?window:globalThis);
