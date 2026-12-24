/* מסלול החשבון — כיתה ד׳: stations built from the grade 4 test kit generators (../grade4-math-test/gen.js). */
(function(){
  /* interactive tools per station (MW.make types) */
  var TASKS = {
    n1:[], n2:["placevalue"], n3:["placevalue"], n4:["order"], n5:["numberline"],
    n6:[], n7:[], g1:[], g2:["grid"], g3:["grid"], g4:[], g5:["grid"], w1:[], w2:[]
  };
  /* kit "open" questions (typed answer) become keypad tasks */
  function toItem(q){
    if(q && q.open && q.open.d === 1){
      return { kind:"mw", type:"keypad", prompt: q.text + (q.viz ? '<div class="viz">'+q.viz+'</div>' : ""),
        ans: q.open.n, why: q.why, hint: q.hint, steps: q.steps || [] };
    }
    return q;
  }
  window.COURSE = {
    id: "g4",
    title: tr("מסלול החשבון — כיתה ד׳","Math path, grade 4"),
    stations: TOPICS.map(function(t){
      return { id:t.id, emoji:t.emoji, name:t.name, desc:t.desc, learn:t.learn,
        gen:function(L){ return toItem(t.gen(L)); }, tasks: TASKS[t.id] || [] };
    })
  };
})();
