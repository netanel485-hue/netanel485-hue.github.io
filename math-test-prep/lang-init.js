/* language layer for the math review kit (shared/lang.js, key g6lang) */
(function(){
  'use strict';
  if(!window.LH)return;
  function topic(){
    var id=null,name='';
    try{if(curTopic&&document.getElementById('mainPane').style.display!=='none'){id=curTopic.id;name=curTopic.name;}}catch(e){}
    return {subject:'math',topic:id,name:name};
  }
  LH.init({
    vocab:{math:'vocab.json?v=cb5afa44'},gloss:{math:'gloss.json?v=84811477'},data:{},
    topicOf:topic,mount:'#langBox',
    fmt:function(x){return /class="(m|frac)"/.test(x)?x:_fixMath(x);},
    skip:'.ttsbtn,.tts-replay,.openbox,.openok,.openmsg',
    roots:{q:'.qtext',opts:'.opts',fb:'.explain,.stepsbox,.step1box,.hintbox,.fadeSteps',learn:'.learncard,.ls-say,.ls-ask',learnTitle:''}
  });
  var b=document.getElementById('langBox');if(b)b.appendChild(LH.wordsButton());
})();
