/* language layer for the grade 5 math path (shared/lang.js, key g5lang) */
(function(){
  'use strict';
  if(!window.LH)return;
  function topic(){
    var r=document.getElementById('app'),id=r&&r.getAttribute('data-sid'),s=COURSE.stations.find(function(x){return x.id===id;});
    return {subject:'math',topic:s?id:null,name:s?s.name:''};
  }
  LH.pair('להורים','For parents');LH.pair('ממשיכים','Continue');LH.pair('מבחן לדוגמה','Sample test');LH.pair('דפים להדפסה','Printable sheets');
  LH.init({
    vocab:{math:'vocab.json?v=c26dd4e0'},gloss:{math:'gloss.json?v=78698dba'},data:{},
    topicOf:topic,mount:'#langBox',skip:'.pa-learn-n',
    roots:{q:'.pa-qtext,.mw-prompt',opts:'.pa-opts',fb:'.pa-fb-box',learn:'.pa-learn',learnTitle:''}
  });
  var b=document.getElementById('langBox');if(b)b.appendChild(LH.wordsButton());
})();
