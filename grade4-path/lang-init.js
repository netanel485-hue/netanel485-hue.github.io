/* language layer for the grade 4 math path and the grade 4 test kit (shared/lang.js, key g4lang) */
(function(){
  'use strict';
  if(!window.LH)return;
  var P=!!window.PathApp;
  function topic(){
    var id=null,name='';
    if(P){var r=document.getElementById('app');id=r&&r.getAttribute('data-sid');}
    else{try{id=curTopic&&document.getElementById('mainPane').style.display!=='none'?curTopic.id:null;}catch(e){}}
    try{var t=TOPICS.find(function(x){return x.id===id;});if(t)name=t.name;}catch(e){}
    return {subject:'math',topic:id||null,name:name};
  }
  LH.pair('להורים','For parents');LH.pair('ממשיכים','Continue');LH.pair('הכנה למבחן','Test prep');LH.pair('דפים להדפסה','Printable sheets');
  LH.init({
    vocab:{math:'../grade4-path/vocab.json?v=bc17c5ab'},gloss:{math:'../grade4-path/gloss.json?v=a62b96e8'},data:{},
    topicOf:topic,mount:'#langBox',
    skip:P?'.pa-learn-n':'.ttsbtn,.tts-replay,.openbox,.openok,.openmsg',
    roots:P?{q:'.pa-qtext,.mw-prompt',opts:'.pa-opts',fb:'.pa-fb-box',learn:'.pa-learn',learnTitle:''}
           :{q:'.qtext',opts:'.opts',fb:'.explain,.stepsbox,.step1box,.hintbox,.fadeSteps',learn:'.learncard,.ls-say,.ls-ask',learnTitle:''}
  });
  var b=document.getElementById('langBox');if(b)b.appendChild(LH.wordsButton());
})();
