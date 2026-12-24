/* מסלול החשבון — כיתה ו׳. השאלות מגיעות מהערכות (gen-*.js, נבנים ב-tools/build_path6.py), הכלים מ-shared/mathwidgets6.js.
   כאן: סדר התחנות, הפרקים, השיעורים לנושאים שאין להם ערכה (אחוזים, כפל וחילוק עשרוניים, יחס, ממוצע), והתאמת השאלות. */
(function(){
  var tr=TR.tr, FR=P6_FR, PR=P6_PREP, HUB=P6_HUB, seed=(Date.now()^Math.floor(Math.random()*1e9))>>>0;
  FR.srand(seed); PR.srand(seed+77);
  var X=FR.fix;                                      /* numbers and a/b in lesson text → fraction and left-to-right marks */
  function pick(a){return a[Math.floor(Math.random()*a.length)];}
  function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1));}
  function card(t,x,e,tool){return {t:t,x:X(x),e:e?X(e):"",tool:tool};}

  /* ---- questions of the two kits ---- */
  function kit(K,id,ok){
    var t=K.TOPICS.find(function(t){return t.id===id;});
    return {name:t.name,desc:t.desc,learn:t.learn,emoji:t.emoji,gen:function(L){
      for(var i=0;i<60;i++){
        TR.collect(); var q=t.gen(L); if(!q||(ok&&!ok(q))) continue;
        TR.attach(q);
        if(!q.hint) q.hint=K.fix(K.HINTS[id]||""); if(!q.steps||!q.steps.length) q.steps=q.why?[q.why]:[];
        if(q.open){ if(!(q.open.n>0&&q.open.d>0)) continue; var w=MW.fracTask(q,L); if(TR.bi) TR.attach(w); return w; }
        if(q.opts.length<2||q.opts.indexOf(q.ans)<0) continue;
        return q;
      }
      return null;
    }};
  }
  /* ---- questions of the grade 6 hub: {fn name: hint} ---- */
  function each(s,f){return tr(f(s),f(TR.e(s)));}
  function wrap(s){return X(HUB.html(s));}
  function split(s){return s.split(/\.\s+(?=\S)/).map(function(x){return x.replace(/\.\s*$/,"");}).filter(Boolean);}
  function hub(id,hints){
    var d=HUB.defs.find(function(d){return d.id===id;}), gens=d.gens.filter(function(g){return hints[g.name];});
    return {name:d.name,desc:d.desc,emoji:d.emoji,gen:function(L){
      var g=pick(gens), lv=L===1?rnd(0,1):L===2?rnd(2,4):rnd(5,7), q=g(d.cfg[lv],Math.random()<[0,.35,.5,.65][L]?"word":"dry");
      var a=split(q.explain), b=split(TR.e(q.explain));
      var steps=a.length===b.length?a.map(function(x,i){return tr(wrap(x),wrap(b[i]));}):[each(q.explain,wrap)];
      return {text:each(q.text,wrap),viz:"",opts:q.options.map(function(o){return each(o,wrap);}),ans:each(q.answer,wrap),why:each(q.explain,wrap),hint:hints[g.name],steps:steps};
    }};
  }
  /* ---- percent ↔ fraction ↔ decimal ---- */
  var P1=[[1,2],[1,4],[3,4],[1,10],[3,10],[7,10],[9,10],[1,5],[2,5],[3,5],[4,5]], P3=[[1,20],[3,20],[7,20],[1,25],[3,25],[1,50],[9,50],[11,20],[13,25],[17,50]];
  function uniq(ans,wrong){var o=[ans];wrong.forEach(function(w){if(w!==ans&&o.indexOf(w)<0&&o.length<4)o.push(w);});for(var i=o.length-1;i>0;i--){var j=rnd(0,i),t=o[i];o[i]=o[j];o[j]=t;}return o;}
  function dc(p){return String(p/100);}
  function pctMean(L){
    var f=L===3?pick(P3):pick(P1), a=f[0],b=f[1],p=a*100/b, m=function(x){return '<span class="m">'+x+'</span>';}, F=function(n,d){return X(n+"/"+d);}, k=pick(L===1?["p2h","f2p","p2f"]:["f2p","p2f","p2d","d2p"]);
    if(k==="p2h"||k==="p2d"||k==="d2p"){ if(Math.random()<.6) p=L===1?rnd(11,89):L===2?rnd(2,98):rnd(1,19); if(p%10===0) p+=1; }
    var t,ans,w,why,hint,st;
    if(k==="p2h"){t=tr("כמה הם "+m(p+"%")+" כשבר?","What is "+m(p+"%")+" as a fraction?");ans=F(p,100);w=[F(p,10),F(100-p,100),F(1,p),F(p,1000)];
      why=tr("אחוז הוא חלק מ־"+m(100)+", ולכן "+m(p+"%")+" = "+F(p,100)+".","A percent is a part out of "+m(100)+", so "+m(p+"%")+" = "+F(p,100)+".");hint=tr("אחוז אחד הוא מאית אחת.","One percent is one hundredth.");st=[m("1%")+" = "+F(1,100),m(p+"%")+" = "+F(p,100)];}
    else if(k==="f2p"){t=tr("כמה אחוזים הם "+F(a,b)+"?","What percent is "+F(a,b)+"?");ans=m(p+"%");w=[m(b+"%"),m(a*10+b+"%"),m((100-p)+"%"),m((p<90?p+10:p-10)+"%"),m((p>10?p-5:p+5)+"%")];
      why=tr("מרחיבים למכנה "+m(100)+": "+F(a,b)+" = "+F(p,100)+" = "+m(p+"%")+".","Expand to a denominator of "+m(100)+": "+F(a,b)+" = "+F(p,100)+" = "+m(p+"%")+".");hint=tr("מרחיבים את השבר למכנה "+m(100)+".","Expand the fraction to a denominator of "+m(100)+".");
      st=[m("100 ÷ "+b+" = "+100/b),m(a+" × "+100/b+" = "+p),F(a,b)+" = "+F(p,100)+" = "+m(p+"%")];}
    else if(k==="p2f"){t=tr("איזה שבר מצומצם שווה ל־"+m(p+"%")+"?","Which fraction in simplest form equals "+m(p+"%")+"?");ans=F(a,b);w=[F(1,p===10?100:p),F(b-a,b)];pick([0,1])?w.push(F(a,b*2),F(a+1,b+1)):w.push(F(a,b+1),F(a,b*2));w=w.filter(function(x){return x!==F(b,b);});
      var g=100/b;why=m(p+"%")+" = "+F(p,100)+" = "+F(a,b);hint=tr("כותבים מעל "+m(100)+" ומצמצמים.","Write it over "+m(100)+" and simplify.");st=[m(p+"%")+" = "+F(p,100),tr("מצמצמים ב־"+m(g),"Simplify by "+m(g)),F(p,100)+" = "+F(a,b)];}
    else {var D=dc(p),Pm=m(p+"%"),p2=k==="p2d";t=p2?tr("כמה הם "+Pm+" כמספר עשרוני?","What is "+Pm+" as a decimal?"):tr("כמה אחוזים הם "+m(D)+"?","What percent is "+m(D)+"?");
      ans=p2?m(D):Pm;w=p2?[m(String(p/10)),m(String(p/1000)),m(String(p)),m(dc(p+1))]:[m(p/10+"%"),m(p*10+"%"),m(p/100+"%"),m(p+1+"%")];
      why=tr(Pm+" = "+F(p,100)+" = "+m(D)+".",Pm+" = "+F(p,100)+" = "+m(D)+".");hint=tr("אחוזים הם מאיות: שתי ספרות אחרי הנקודה.","Percents are hundredths: two digits after the point.");st=p2?[Pm+" = "+F(p,100),F(p,100)+" = "+m(D)]:[m(D)+" = "+F(p,100),F(p,100)+" = "+Pm];}
    return {text:t,viz:"",opts:uniq(ans,w),ans:ans,why:why,hint:hint,steps:st};
  }

  var H={
    dmWhole:tr("כופלים בלי הנקודה, ואז סופרים כמה ספרות יש אחריה.","Multiply without the point, then count the digits after it."),
    dmDec:tr("עשירית כפול עשירית היא מאית: שתי ספרות אחרי הנקודה.","A tenth times a tenth is a hundredth: two digits after the point."),
    dmPow10:tr("סופרים אפסים: לכל אפס, הספרות עוברות מקום אחד והמספר גדל.","Count the zeros: for each zero the digits move one place and the number gets bigger."),
    ddPow10:tr("סופרים אפסים: לכל אפס, הספרות עוברות מקום אחד והמספר קטן.","Count the zeros: for each zero the digits move one place and the number gets smaller."),
    ddWhole:tr("מחלקים כמו מספרים שלמים, ושמים נקודה מעל הנקודה.","Divide like whole numbers, and put the point above the point."),
    ddInt:tr("נשארה שארית? מוסיפים נקודה ואפס, וממשיכים לחלק.","Is there a remainder? Add a point and a zero, and keep dividing."),
    pPercentOf:tr("הופכים את האחוז לשבר: 50% הם חצי, 25% הם רבע, 10% הם עשירית.","Turn the percent into a fraction: 50% is a half, 25% is a quarter, 10% is a tenth."),
    pWhatPercent:tr("כותבים חלק מתוך שלם כשבר, מצמצמים, והופכים לאחוזים.","Write the part out of the whole as a fraction, simplify, and turn it into a percent."),
    pFindWhole:tr("קודם מוצאים פי כמה השלם גדול מהחלק.","First find how many times bigger the whole is than the part."),
    pcChange:tr("מחשבים כמה הוא האחוז, ואז מוסיפים או מחסרים.","Work out how much the percent is, then add or subtract."),
    pcOrig:tr("כמה אחוזים מהמחיר המקורי נשארו אחרי ההנחה?","What percent of the original price is left after the discount?"),
    pcWhatChange:tr("משווים את השינוי למחיר שהיה בהתחלה.","Compare the change with the price at the start."),
    rWrite:tr("הסדר חשוב: מה שמופיע ראשון בשאלה נכתב ראשון.","The order matters: what comes first in the question is written first."),
    rSimplify:tr("מחלקים את שני המספרים באותו מספר.","Divide both numbers by the same number."),
    rPart:tr("כמה חלקים יש ביחד? וכמה שווה חלק אחד?","How many parts are there together? And how much is one part?"),
    rFrac:tr("השלם הוא כל החלקים ביחד.","The whole is all the parts together."),
    scReal:tr("כופלים בקנה המידה, ואז הופכים סנטימטרים למטרים.","Multiply by the scale, then turn centimeters into meters."),
    scMap:tr("הופכים את המרחק לסנטימטרים, ואז מחלקים בקנה המידה.","Turn the distance into centimeters, then divide by the scale."),
    scScale:tr("כמה סנטימטרים אמיתיים מייצג סנטימטר אחד במפה?","How many real centimeters does one centimeter on the map stand for?"),
    avCalc:tr("מחברים הכול ומחלקים במספר הערכים.","Add everything and divide by how many values there are."),
    avTotal:tr("ממוצע כפול מספר התלמידים נותן את סכום הציונים של הקבוצה.","The average times the number of students gives the total of the group."),
    avMissingValue:tr("הסכום הכולל הוא הממוצע כפול מספר הערכים.","The total is the average times the number of values.")
  };
  function some(){var o={};for(var i=0;i<arguments.length;i++)o[arguments[i]]=H[arguments[i]];return o;}
  function mixGen(a,b){return function(L){return (Math.random()<.5?a:b).gen(L);};}
  function st(id,base,tasks,over){
    var s={id:id,emoji:base.emoji,name:base.name,desc:base.desc,learn:(base.learn||[]).map(function(c,i){return {t:c.t,x:c.x,e:c.e,tool:tasks[i]};}),gen:base.gen,tasks:tasks};
    for(var k in over||{}) s[k]=over[k];
    return s;
  }
  var plusMinus=function(q){return !/[×÷]/.test(q.text);};
  var mulHub=hub("s17decmul",some("dmWhole","dmDec")), divHub=hub("s17decdiv",some("ddWhole","ddInt")), m10=hub("s17decmul",some("dmPow10")), d10=hub("s17decdiv",some("ddPow10"));

  window.COURSE={
    id:"g6",
    title:tr("מסלול החשבון — כיתה ו׳","Math path, grade 6"),
    stations:[
      st("f1",kit(FR,"f1"),["bar-eq"],{open:true,chap:tr("שברים","Fractions"),chapE:"🍕"}),
      st("f2",kit(FR,"f2"),["bar-mix","line-fr"]),
      st("f3",kit(FR,"f3"),["order-fr","line-fr"]),
      st("f4",kit(FR,"f4"),["bar-add"]),
      st("f5",kit(FR,"f5"),["bar-sub"]),
      st("f6",kit(FR,"f6"),["line-mix"]),
      st("f7",kit(FR,"f7"),["groups"]),
      st("f8",kit(FR,"f8"),["area"]),
      st("f9",kit(FR,"f9"),["cut"]),
      st("f10",kit(FR,"f10"),[]),
      st("f11",kit(FR,"f11"),[]),
      st("w1",kit(FR,"w1"),[]),
      st("w2",kit(FR,"w2"),[]),

      st("d1",kit(PR,"b7"),["dec-pv","hund-dec","line-dec","order-dec"],{open:true,chap:tr("מספרים עשרוניים","Decimals"),chapE:"🔟"}),
      st("d2",kit(PR,"b8",plusMinus),["dec-add","hund-sum"],{name:tr("חיבור וחיסור עשרוניים","Adding and subtracting decimals"),desc:tr("נקודה מתחת לנקודה","Point under point")}),
      st("d3",{gen:mixGen(m10,d10)},["shift-mul","shift-div"],{emoji:"🚀",name:tr("כפל וחילוק ב־10, 100, 1000","Multiplying and dividing by 10, 100, 1000"),desc:tr("הספרות זזות, הנקודה נשארת במקום","The digits move, the point stays in place"),learn:[
        card(tr("כופלים ב־10","Multiplying by 10"),tr("כל ספרה עוברת מקום אחד שמאלה, והמספר גדל פי 10. ב־100 עוברים שני מקומות, וב־1000 שלושה.","Each digit moves one place to the left, and the number gets 10 times bigger. For 100 move two places, and for 1000 three."),tr("3.45 × 10 = 34.5","3.45 × 10 = 34.5"),"shift-mul"),
        card(tr("מחלקים ב־10","Dividing by 10"),tr("כל ספרה עוברת מקום אחד ימינה, והמספר קטן פי 10. חסרה ספרה? כותבים 0.","Each digit moves one place to the right, and the number gets 10 times smaller. Is a digit missing? Write 0."),tr("7 ÷ 100 = 0.07","7 ÷ 100 = 0.07"),"shift-div")]}),
      st("d4",mulHub,["dec-mul"],{desc:tr("כופלים בלי הנקודה, ואז מחזירים אותה","Multiply without the point, then put it back"),learn:[
        card(tr("עשרוני כפול שלם","Decimal times whole number"),tr("כופלים כאילו אין נקודה. אחר כך סופרים כמה ספרות היו אחרי הנקודה בתרגיל, וכך גם בתוצאה.","Multiply as if there is no point. Then count how many digits were after the point in the exercise. The result has the same number."),tr("0.6 × 4: מחשבים 6 × 4 = 24. הייתה ספרה אחת אחרי הנקודה, אז 2.4.","0.6 × 4: calculate 6 × 4 = 24. There was one digit after the point, so 2.4."),"dec-mul"),
        card(tr("עשרוני כפול עשרוני","Decimal times decimal"),tr("סופרים את הספרות שאחרי הנקודה בשני המספרים ביחד. כשכופלים במספר קטן מ־1, התוצאה קטנה יותר!","Count the digits after the point in both numbers together. When you multiply by a number less than 1, the result is smaller!"),tr("0.3 × 0.4: מחשבים 3 × 4 = 12. שתי ספרות אחרי הנקודה, אז 0.12.","0.3 × 0.4: calculate 3 × 4 = 12. Two digits after the point, so 0.12."))]}),
      st("d5",divHub,["dec-div"],{desc:tr("מחלקים כמו שלמים, והנקודה נשארת במקומה","Divide like whole numbers, and the point stays in its place"),learn:[
        card(tr("עשרוני חלקי שלם","Decimal divided by a whole number"),tr("מחלקים כמו מספרים שלמים. כשמגיעים לנקודה בתרגיל, שמים נקודה גם בתשובה.","Divide like whole numbers. When you reach the point in the exercise, put a point in the answer too."),tr("8.4 ÷ 4 = 2.1. בודקים: 2.1 × 4 = 8.4.","8.4 ÷ 4 = 2.1. Check: 2.1 × 4 = 8.4."),"dec-div"),
        card(tr("נשארה שארית?","Is there a remainder?"),tr("אפשר להמשיך! מוסיפים נקודה ואפס, וממשיכים לחלק עד שלא נשאר כלום.","You can keep going! Add a point and a zero, and keep dividing until nothing is left."),tr("7 ÷ 2: 3 ונשאר 1. האחד הוא 10 עשיריות, 10 ÷ 2 = 5. התשובה 3.5.","7 ÷ 2: 3 and 1 is left. That one is 10 tenths, 10 ÷ 2 = 5. The answer is 3.5."))]}),

      st("p1",{gen:pctMean},["hund-pct"],{open:true,chap:tr("אחוזים","Percents"),chapE:"💯",emoji:"💯",name:tr("מה זה אחוז?","What is a percent?"),desc:tr("אחוזים, שברים ועשרוניים: אותו דבר בשלוש צורות","Percents, fractions and decimals: the same thing in three forms"),learn:[
        card(tr("אחוז = אחד ממאה","Percent = one out of a hundred"),tr("אחוז אחד הוא מאית אחת. לכן 100% הם הכול, ו־50% הם חצי.","One percent is one hundredth. So 100% is everything, and 50% is a half."),tr("27% = 27/100 = 0.27","27% = 27/100 = 0.27"),"hund-pct"),
        card(tr("משבר לאחוזים","From a fraction to a percent"),tr("מרחיבים את השבר עד שהמכנה הוא 100. המונה הוא מספר האחוזים.","Expand the fraction until the denominator is 100. The numerator is the percent."),tr("3/4 = 75/100, וזה 75%.","3/4 = 75/100, and that is 75%."))]}),
      st("p2",hub("percent",some("pPercentOf")),["pct-bar"],{emoji:"🧃",name:tr("אחוז מתוך כמות","A percent of an amount"),desc:tr("כמה הם 25% מתוך 80?","How much is 25% of 80?"),learn:[
        card(tr("קודם 10%","Start with 10%"),tr("10% הם עשירית: מחלקים ב־10. משם קל להגיע לכל השאר.","10% is a tenth: divide by 10. From there it is easy to get to the rest."),tr("10% מתוך 60 הם 6, ולכן 30% הם 18.","10% of 60 is 6, so 30% is 18."),"pct-bar"),
        card(tr("אחוזים שכדאי לזכור","Percents worth remembering"),tr("50% הם חצי, 25% הם רבע, 75% הם שלושה רבעים, 20% הם חמישית.","50% is a half, 25% is a quarter, 75% is three quarters, 20% is a fifth."),tr("25% מתוך 80: מחלקים ב־4, ומקבלים 20.","25% of 80: divide by 4 and get 20."))]}),
      st("p3",hub("percent",some("pWhatPercent","pFindWhole")),["pct-bar"],{emoji:"🔍",name:tr("כמה אחוזים, וכמה השלם","What percent, and what is the whole"),desc:tr("יודעים את החלק ומחפשים את השאר","You know the part and look for the rest"),learn:[
        card(tr("כמה אחוזים זה?","What percent is it?"),tr("כותבים את החלק מתוך השלם כשבר, מצמצמים, והופכים לאחוזים.","Write the part out of the whole as a fraction, simplify, and turn it into a percent."),tr("6 מתוך 24: 6/24 = 1/4, וזה 25%.","6 out of 24: 6/24 = 1/4, and that is 25%."),"pct-bar"),
        card(tr("מוצאים את השלם","Finding the whole"),tr("אם 20% הם חמישית, השלם גדול פי 5 מהחלק.","If 20% is a fifth, the whole is 5 times the part."),tr("20% מהכמות הם 7. השלם: 7 × 5 = 35.","20% of the amount is 7. The whole: 7 × 5 = 35."))]}),
      st("p4",hub("s17pctadv",some("pcChange","pcOrig","pcWhatChange")),["pct-off"],{name:tr("הנחה והתייקרות","Discounts and price increases"),desc:tr("המחיר החדש, המחיר המקורי, ובכמה אחוזים השתנה","The new price, the original price, and the percent of change"),learn:[
        card(tr("כמה משלמים אחרי הנחה?","How much do you pay after a discount?"),tr("20% הנחה פירושה שמשלמים 80%. אפשר לחשב ישר 80% מהמחיר.","20% off means you pay 80%. You can work out 80% of the price right away."),tr("משחק עולה 50 שקלים, ויש 20% הנחה: ההנחה 10, ומשלמים 40.","A game costs 50 shekels, with 20% off: the discount is 10, and you pay 40."),"pct-off"),
        card(tr("המחיר לפני ההנחה","The price before the discount"),tr("טעות נפוצה: להוסיף את האחוז למחיר החדש. האחוזים הם תמיד מהמחיר המקורי!","A common mistake: adding the percent to the new price. The percent is always of the original price!"),tr("אחרי 25% הנחה משלמים 60. אלה 75%, אז 25% הם 20, והמקורי 80.","After 25% off you pay 60. That is 75%, so 25% is 20, and the original is 80."))]}),

      st("r1",hub("s18ratio",some("rWrite","rSimplify","rPart","rFrac")),["ratio"],{open:true,chap:tr("יחס וממוצע","Ratio and average"),chapE:"⚖️",learn:[
        card(tr("מה זה יחס?","What is a ratio?"),tr("יחס משווה בין שתי כמויות: על כל כך וכך מזה, יש כך וכך מזה. הסדר חשוב!","A ratio compares two amounts: for every so many of this, there are so many of that. The order matters!"),tr("4 אדומים ו־6 כחולים: על כל 2 אדומים יש 3 כחולים. היחס הוא 2:3.","4 red and 6 blue: for every 2 red there are 3 blue. The ratio is 2:3."),"ratio"),
        card(tr("מחלקים לפי יחס","Sharing by a ratio"),tr("מחברים את החלקים, מוצאים כמה שווה חלק אחד, וכופלים.","Add the parts, find how much one part is, and multiply."),tr("20 כדורים ביחס 1:4. יש 5 חלקים, וכל חלק הוא 4. לכן 4 ו־16.","20 balls in a ratio of 1:4. There are 5 parts, and each part is 4. So 4 and 16."))]}),
      st("r2",hub("s18scale",some("scReal","scMap","scScale")),[],{learn:[
        card(tr("מה זה קנה מידה?","What is a scale?"),tr("קנה מידה 1:100 אומר: כל סנטימטר במפה הוא 100 סנטימטרים במציאות, כלומר מטר אחד.","A scale of 1:100 means: each centimeter on the map is 100 centimeters in real life, which is one meter."),tr("במפה 7 סנטימטרים, קנה מידה 1:100. במציאות: 7 × 100 = 700 סנטימטרים, שהם 7 מטרים.","7 centimeters on the map, scale 1:100. In real life: 7 × 100 = 700 centimeters, which is 7 meters.")),
        card(tr("לא מתבלבלים ביחידות","Don't mix up the units"),tr("100 סנטימטרים הם מטר. 1000 מטרים הם קילומטר. מחשבים בסנטימטרים, וממירים בסוף.","100 centimeters are a meter. 1000 meters are a kilometer. Calculate in centimeters, and convert at the end."),tr("30000 סנטימטרים הם 300 מטרים.","30000 centimeters are 300 meters."))]}),
      st("r3",hub("s18avg",some("avCalc","avTotal","avMissingValue")),["level"],{learn:[
        card(tr("ממוצע = לחלק שווה בשווה","Average = sharing equally"),tr("אם כולם היו מקבלים אותו דבר, כמה היה לכל אחד? מחברים הכול ומחלקים במספר הערכים.","If everyone got the same, how much would each one have? Add everything and divide by how many values there are."),tr("הציונים 80, 90, 100: הסכום 270, ו־270 ÷ 3 = 90.","The grades 80, 90, 100: the total is 270, and 270 ÷ 3 = 90."),"level"),
        card(tr("חסר מספר אחד?","Is one number missing?"),tr("הסכום הכולל הוא הממוצע כפול מספר הערכים. מחסרים את מה שידוע.","The total is the average times the number of values. Subtract what you know."),tr("הממוצע של 3 מספרים הוא 10, אז הסכום 30. שניים הם 8 ו־9, ולכן השלישי 13.","The average of 3 numbers is 10, so the total is 30. Two of them are 8 and 9, so the third is 13."))]})
    ]
  };
  TR.keep();   /* the names, lessons and hints above stay known in the Hebrew + English mode */
})();
