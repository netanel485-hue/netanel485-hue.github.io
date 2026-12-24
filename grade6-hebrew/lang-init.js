/* language layer for the grade 6 Hebrew path (shared/lang.js, key g6lang) */
(function(){
  'use strict';
  if(!window.LH)return;
  function topic(){
    var r=document.getElementById('app'),id=r&&r.getAttribute('data-sid'),s=COURSE.stations.find(function(x){return x.id===id;});
    return {subject:'hebrew',topic:s?id:null,name:s?s.name:''};
  }
  LH.pair('להורים','For parents');LH.pair('ממשיכים','Continue');
  LH.init({
    vocab:{hebrew:'vocab.json?v=16823ddc'},gloss:{hebrew:'gloss.json?v=bb6fba0e'},data:{},
    topicOf:topic,mount:'#langBox',skip:'.pa-learn-n',noLabels:'.hx',
    roots:{q:'.pa-qtext,.mw-prompt',opts:'.pa-opts',fb:'.pa-fb-box',learn:'.pa-learn',learnTitle:''}
  });
  var b=document.getElementById('langBox');if(b)b.appendChild(LH.wordsButton());
})();
