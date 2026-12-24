/* נוצר אוטומטית מ-grade6-learning/index.html על ידי tools/build_path6.py. לא לערוך כאן. */
window.P6_HUB=(function(){
var tr=TR.tr;
function rnd(a,b){return Math.floor(Math.random()*(b-a+1))+a;}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)];}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;}
function frac(n,d){const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):`<span class="frac"><span class="top">${n}</span><span class="bot">${d}</span></span>`;}
function fracVal(n,d){const g=gcd(n,d);return [n/g,d/g];}
function mixed(w,n,d){const g=gcd(n,d);n/=g;d/=g;return `${w} <span class="frac"><span class="top">${n}</span><span class="bot">${d}</span></span>`;}
function valStr(n,d){const g=gcd(n,d);n/=g;d/=g;if(d===1)return String(n);if(n>d){const w=Math.floor(n/d),r=n%d;return r===0?String(w):`${w} ${r}/${d} (=${n}/${d})`;}return `${n}/${d}`;}
function optLabel(n,d){const g=gcd(n,d);n/=g;d/=g;if(d===1)return String(n);if(n>d){const w=Math.floor(n/d),r=n%d;return r===0?String(w):tr(`${w} ו־${r}/${d}`,`${w} ${r}/${d}`);}return `${n}/${d}`;}
// plausible fallback distractor: nudge a number inside the answer string
function _perturb(s, delta, last){
  const re = last ? /(\d+)(?!.*\d)/ : /\d+/;
  return s.replace(re, n => String(Math.max(0, +n + delta)));
}
function makeOptions(correct, wrongs){
  const seen=new Set([correct]); const opts=[correct];
  for(const w of wrongs){ if(opts.length>=4)break; if(!seen.has(w)){seen.add(w);opts.push(w);} }
  if(opts.length<4 && /\d/.test(correct)){
    for(const [delta,last] of [[1,false],[2,false],[-1,false],[10,false],[1,true],[3,false],[2,true],[5,false]]){
      if(opts.length>=4)break;
      const f=_perturb(correct, delta, last);
      if(f!==correct && !seen.has(f)){seen.add(f);opts.push(f);}
    }
  }
  let k=2;
  while(opts.length<2){ const f=correct+"’"; if(!seen.has(f+k)){opts.push(f+k);seen.add(f+k);} k++; } // AUDIT 24.11: fewer options instead of a fake copy of the answer
  for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}
  return opts;
}
// filter distractor candidates so none equals the answer (or each other)
function uniqWrongs(ans,cands){const out=[],seen=new Set([ans]);for(const w of cands){if(!seen.has(w)){seen.add(w);out.push(w);}}return out;}
// BIDI FIX: isolate every math fragment LTR so "2 ÷ 3" never renders as "3 ÷ 2" inside RTL Hebrew.
// Applied at render time only — logic strings stay plain so answer comparison is unaffected.
const _NUM='(?:\\d+(?:[.:]\\d+)?(?:[²³%]|<sup>\\d+<\\/sup>)?|___)';
const _ATOM='\\u0001\\d+\\u0002';
const _NUMA='(?:'+_NUM+'|'+_ATOM+')';
const _OP='[÷×+\\-*/=\\u2013]';
const _MIX='-?(?:'+_NUM+'\\s+'+_ATOM+'|(?:'+_NUM+'\\s+)?'+_NUM+'\\/'+_NUM+'|'+_NUMA+')';
const _TERM='(?:\\('+_MIX+'\\)|'+_MIX+')(?:\\s*\\(='+_MIX+'\\))?';
const MATH_RE=new RegExp('('+_TERM+'(?:\\s*'+_OP+'\\s*'+_TERM+')*(?:\\s*=\\s*\\?)?)','g'); // the closing "= ?" belongs to the exercise: outside the isolate it jumps to the wrong side
// BIDI FIX 2: stacked-fraction markup (<span class="frac">) is first swapped for
// placeholder atoms, so a mixed number and its whole expression land in ONE LTR
// isolate instead of rendering reversed ("1 3/4 x 4" showed as "4 x 3/4 1").
function mathHtml(s){
  s=String(s);
  const atoms=[];
  s=s.replace(/<span class="frac">[\s\S]*?<\/span><\/span>/g,mm=>{atoms.push(mm);return '\u0001'+(atoms.length-1)+'\u0002';});
  s=s.replace(MATH_RE,"<bdi class='m'>$1</bdi>");
  s=s.replace(/\u0001(\d+)\u0002/g,(m,i)=>atoms[+i]);
  return s;
}

// --- topic 1: השבר כמנת חילוק ---
function tDivAsFrac(cfg,kind){
  const b=pick(cfg.den),a=coprimeA(b);
  let text;
  if(kind==='word')text=pick([
    tr(`${a===1?'פיצה אחת חולקה':a+' פיצות חולקו'} שווה בשווה בין ${b} ילדים. איזה חלק פיצה קיבל כל ילד?`,`${a===1?'One pizza was':a+' pizzas were'} shared equally among ${b} kids. What part of a pizza did each kid get?`),
    tr(`מזגו ${a} ליטר מיץ שווה בשווה ל־${b} בקבוקים. כמה ליטר יש בכל בקבוק?`,`${a===1?'1 liter of juice was':a+' liters of juice were'} poured equally into ${b} bottles. How many liters are in each bottle?`),
    a===1?tr(`חפיסת שוקולד אחת חולקה שווה בשווה בין ${b} חברים. איזה חלק חפיסה קיבל כל אחד?`,`One chocolate bar was shared equally among ${b} friends. What part of a bar did each friend get?`)
         :tr(`${a} חפיסות שוקולד חולקו שווה בשווה בין ${b} חברים. איזה חלק חפיסה קיבל כל אחד?`,`${a} chocolate bars were shared equally among ${b} friends. What part of a bar did each friend get?`),
    tr(`חילקו ${a} ק״ג קמח שווה בשווה ל־${b} שקיות. כמה ק״ג יש בכל שקית?`,`${a} kg of flour was split equally into ${b} bags. How many kg are in each bag?`)]);
  else text=pick([tr(`מה התוצאה של תרגיל החילוק ${a} ÷ ${b} כשבר?`,`What is the result of the division ${a} ÷ ${b} as a fraction?`),tr(`כתבו את מנת החילוק ${a} ÷ ${b} כשבר פשוט.`,`Write the quotient ${a} ÷ ${b} as a fraction.`)]);
  const ans=optLabel(a,b);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[optLabel(b,a),optLabel(a+1,b),optLabel(a,b+1),optLabel(b-a,b)])),
    answer:ans,explain:tr(`${a} ÷ ${b} = ${a}/${b} — המונה הוא המחולק והמכנה הוא המחלק.`,`${a} ÷ ${b} = ${a}/${b} — the numerator is the dividend and the denominator is the divisor.`)};
}
// --- topic 2: שבר × שלם ---
function tFracTimesWhole(cfg,kind){
  const b=pick(cfg.den),a=coprimeA(b),c=rnd(2,cfg.wMax);
  let text;
  if(kind==='word')text=pick([
    tr(`כל בקבוק מכיל ${frac(a,b)} ליטר. כמה ליטר יש ב־${c} בקבוקים?`,`Each bottle holds ${frac(a,b)} liter. How many liters are in ${c} bottles?`),
    tr(`כל שקית סוכריות שוקלת ${frac(a,b)} ק״ג. כמה שוקלות ${c} שקיות?`,`Each bag of candy weighs ${frac(a,b)} kg. How much do ${c} bags weigh?`),
    tr(`אורך כל קרש הוא ${frac(a,b)} מטר. מה האורך הכולל של ${c} קרשים?`,`Each board is ${frac(a,b)} meter long. What is the total length of ${c} boards?`),
    tr(`בכל קופסה יש ${frac(a,b)} ק״ג עוגיות. כמה ק״ג יש ב־${c} קופסאות?`,`Each box has ${frac(a,b)} kg of cookies. How many kg are in ${c} boxes?`)]);
  else text=tr(`חשבו: ${frac(a,b)} × ${c} = ?`,`Calculate: ${frac(a,b)} × ${c} = ?`);
  const ans=optLabel(a*c,b);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[optLabel(a,b*c),optLabel((a+1)*c,b),optLabel(a*c,b*c),optLabel(a*c+a,b)])),
    answer:ans,explain:tr(`כופלים רק את המונה: ${a} × ${c} = ${a*c}, והמכנה נשאר ${b}. תוצאה: ${valStr(a*c,b)}.`,`Multiply only the numerator: ${a} × ${c} = ${a*c}, and the denominator stays ${b}. Result: ${valStr(a*c,b)}.`)};
}
// --- topic 3: שבר ÷ שלם ---
function tFracDivWhole(cfg,kind){
  const b=pick(cfg.den),a=coprimeA(b),c=rnd(2,cfg.divMax);
  let text;
  if(kind==='word')text=pick([
    tr(`נשארו ${frac(a,b)} עוגה, וחילקו אותן שווה בשווה בין ${c} ילדים. איזה חלק מעוגה שלמה קיבל כל ילד?`,`${frac(a,b)} of a cake was left, and it was shared equally among ${c} kids. What part of a whole cake did each kid get?`),
    tr(`בבקבוק נשארו ${frac(a,b)} ליטר מיץ. מזגו אותם שווה בשווה ל־${c} כוסות. כמה ליטר יש בכל כוס?`,`${frac(a,b)} liter of juice was left in a bottle. It was poured equally into ${c} cups. How many liters are in each cup?`),
    tr(`נשארו ${frac(a,b)} מטר סרט. גזרו אותם ל־${c} חלקים שווים. מה אורך כל חלק?`,`${frac(a,b)} meter of ribbon was left. It was cut into ${c} equal pieces. How long is each piece?`)]);
  else text=tr(`חשבו: ${frac(a,b)} ÷ ${c} = ?`,`Calculate: ${frac(a,b)} ÷ ${c} = ?`);
  const ans=optLabel(a,b*c);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[optLabel(a*c,b),optLabel(a,b+c),optLabel(a+1,b*c),optLabel(a,b*c+1),optLabel(a+1,b)])),
    answer:ans,explain:tr(`כשמחלקים שבר במספר שלם כופלים את המכנה: ${b} × ${c} = ${b*c}. תוצאה: ${valStr(a,b*c)}.`,`When you divide a fraction by a whole number, multiply the denominator: ${b} × ${c} = ${b*c}. Result: ${valStr(a,b*c)}.`)};
}
// --- topic 4: מספר מעורב × שלם ---
function tMixedTimesWhole(cfg,kind){
  const bd=cfg.den.filter(d=>d<=8),b=pick(bd.length?bd:cfg.den);
  const w=rnd(cfg.mixW[0],cfg.mixW[1]),a=coprimeA(b),c=rnd(2,4);
  const imp=w*b+a,tot=imp*c;
  let text;
  if(kind==='word')text=pick([
    tr(`כל שקית שוקלת ${mixed(w,a,b)} ק״ג. כמה שוקלות ${c} שקיות?`,`Each bag weighs ${mixed(w,a,b)} kg. How much do ${c} bags weigh?`),
    tr(`אורך כל מדף הוא ${mixed(w,a,b)} מטר. מה האורך הכולל של ${c} מדפים?`,`Each shelf is ${mixed(w,a,b)} meters long. What is the total length of ${c} shelves?`),
    tr(`בכל יום דנה קוראת ${mixed(w,a,b)} עמודים. כמה עמודים היא תקרא ב־${c} ימים?`,`Every day Dana reads ${mixed(w,a,b)} pages. How many pages will she read in ${c} days?`),
    tr(`כל קופסה מכילה ${mixed(w,a,b)} ליטר. כמה ליטר יש ב־${c} קופסאות?`,`Each box holds ${mixed(w,a,b)} liters. How many liters are in ${c} boxes?`)]);
  else text=tr(`חשבו: ${mixed(w,a,b)} × ${c} = ?`,`Calculate: ${mixed(w,a,b)} × ${c} = ?`);
  const ans=optLabel(tot,b);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[optLabel(w*c*b+a,b),optLabel(imp,b*c),optLabel(tot+a,b),optLabel(tot,b+1),optLabel(imp*c+a,b)])),
    answer:ans,explain:tr(`הופכים לשבר מדומה: ${w} ו־${a}/${b} = ${imp}/${b}. כופלים את המונה ב־${c}: ${imp} × ${c} = ${tot}. תוצאה: ${valStr(tot,b)}.`,`Change to an improper fraction: ${w} ${a}/${b} = ${imp}/${b}. Multiply the numerator by ${c}: ${imp} × ${c} = ${tot}. Result: ${valStr(tot,b)}.`)};
}
// --- topic 5: חלק מכמות ---
function tPartOfQuantity(cfg,kind){
  const b=pick(cfg.den),a=coprimeA(b),unit=rnd(cfg.unit[0],cfg.unit[1]);
  const total=b*unit,part=a*unit;
  let text,viz='';
  if(kind==='word'){
    const it=pick([[tr('סוכריות','candies'),tr('בשקית','in a bag')],[tr('עפרונות','pencils'),tr('בקופסה','in a box')],[tr('תלמידים','students'),tr('בכיתה','in a class')],[tr('עמודים','pages'),tr('בספר','in a book')],[tr('תפוחים','apples'),tr('בסלסלה','in a basket')],[tr('מדבקות','stickers'),tr('בחבילה','in a pack')]]);
    text=tr(`${it[1]} יש ${total} ${it[0]}. כמה הם ${frac(a,b)} מתוך ${total}?`,`There are ${total} ${it[0]} ${it[1]}. What is ${frac(a,b)} of ${total}?`);
    let segs='';for(let i=0;i<b;i++)segs+=`<div class="seg${i<a?' fill':''}"></div>`;
    viz=tr(`<div class="viz"><div class="segbar">${segs}</div><div class="vizcap">הפס מחולק ל־${b} חלקים שווים; הצבועים הם ${a}/${b}.</div></div>`,`<div class="viz"><div class="segbar">${segs}</div><div class="vizcap">The bar is split into ${b} equal parts; the colored parts are ${a}/${b}.</div></div>`);
  }else text=tr(`כמה הם ${frac(a,b)} מתוך ${total}?`,`What is ${frac(a,b)} of ${total}?`);
  const ans=String(part);
  const w3=(total-part===part)?part+unit:total-part;
  return{text,viz,options:makeOptions(ans,uniqWrongs(ans,[String(unit),String((a+1)*unit),String(w3),String(part+1),String(part-1),String(total)])),
    answer:ans,explain:tr(`מחלקים את ${total} ב־${b}: מקבלים ${unit} (זה 1/${b}). כופלים ב־${a}: ${unit} × ${a} = ${part}.`,`Divide ${total} by ${b}: you get ${unit} (that is 1/${b}). Multiply by ${a}: ${unit} × ${a} = ${part}.`)};
}
// --- topic 6: מציאת כמות כוללת מחלק ---
function tFindTotal(cfg,kind){
  const b=pick(cfg.den),a=coprimeA(b),unit=rnd(cfg.unit[0],cfg.unit[1]);
  const total=b*unit,part=a*unit;
  let text;
  if(kind==='word')text=pick([
    tr(`ידוע ש־${frac(a,b)} מהתלמידים בכיתה הם ${part} תלמידים. כמה תלמידים יש בכיתה כולה?`,`We know that ${frac(a,b)} of the students in a class are ${part} students. How many students are in the whole class?`),
    tr(`דנה קראה ${frac(a,b)} מהספר — ${part} עמודים. כמה עמודים יש בספר כולו?`,`Dana read ${frac(a,b)} of a book — ${part} pages. How many pages are in the whole book?`),
    tr(`${frac(a,b)} מהסוכריות בשקית נאכלו — ${part} סוכריות. כמה סוכריות היו בשקית כולה?`,`${frac(a,b)} of the candies in a bag were eaten — ${part} candies. How many candies were in the whole bag?`),
    tr(`נועם צבע ${frac(a,b)} מהגדר — ${part} מטרים. מה אורך הגדר כולה?`,`Noam painted ${frac(a,b)} of a fence — ${part} meters. How long is the whole fence?`)]);
  else text=tr(`ידוע ש־${frac(a,b)} מכמות מסוימת שווים ל־${part}. מהי הכמות הכוללת?`,`We know that ${frac(a,b)} of some amount equals ${part}. What is the whole amount?`);
  const ans=String(total);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[String(part+unit),String(part*b),String(unit),String(total+unit),String(total-unit),String(part+a)])),
    answer:ans,explain:a===1?tr(`1/${b} מהכמות הוא ${part}, לכן השלם גדול פי ${b}: ${part} × ${b} = ${total}.`,`1/${b} of the amount is ${part}, so the whole is ${b} times that: ${part} × ${b} = ${total}.`):tr(`אם ${a}/${b} שווים ל־${part}, אז 1/${b} שווה ל־${part} ÷ ${a} = ${unit}. הכמות הכוללת: ${unit} × ${b} = ${total}.`,`If ${a}/${b} equals ${part}, then 1/${b} equals ${part} ÷ ${a} = ${unit}. The whole amount: ${unit} × ${b} = ${total}.`)};
}
// --- topic 7: חלק כמצומצם שבר ---
function tPartAsFraction(cfg,kind){
  const bd=cfg.den.filter(d=>d>=4),b=pick(bd.length?bd:cfg.den);
  const a=coprimeA(b),unit=rnd(2,Math.max(4,cfg.unit[1]-1));
  const total=b*unit,part=a*unit;
  let text;
  if(kind==='word')text=pick([
    tr(`מתוך ${total} תפוחים בסלסלה, ${part} אדומים. איזה חלק מהתפוחים אדומים? (שבר מצומצם)`,`Out of ${total} apples in a basket, ${part} are red. What part of the apples is red? (simplified fraction)`),
    tr(`בכיתה יש ${total} תלמידים, ו־${part} מהם חובשים כובע. איזה חלק מהכיתה חובש כובע? (שבר מצומצם)`,`There are ${total} students in a class, and ${part} of them wear a hat. What part of the class wears a hat? (simplified fraction)`),
    tr(`בשקית יש ${total} סוכריות, ${part} מהן בטעם תות. איזה חלק מהסוכריות בטעם תות? (שבר מצומצם)`,`A bag has ${total} candies, and ${part} of them are strawberry flavored. What part of the candies is strawberry flavored? (simplified fraction)`),
    tr(`מתוך ${total} דפים במחברת, ${part} כתובים. איזה חלק מהדפים כתוב? (שבר מצומצם)`,`Out of ${total} pages in a notebook, ${part} have writing on them. What part of the pages has writing? (simplified fraction)`)]);
  else text=tr(`כתבו כשבר מצומצם: ${part} מתוך ${total}.`,`Write as a simplified fraction: ${part} out of ${total}.`);
  const ans=optLabel(a,b),g=gcd(part,total);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[optLabel(a+1,b),optLabel(a,b+1),optLabel(b,a),optLabel(a,total),optLabel(part,b),tr(`${part}/${total} (לא מצומצם)`,`${part}/${total} (not simplified)`)])),
    answer:ans,explain:tr(`החלק הוא ${part}/${total}. מצמצמים ב־${g} ומקבלים ${valStr(part,total)}.`,`The part is ${part}/${total}. Divide both by ${g} and you get ${valStr(part,total)}.`)};
}
// --- topic 8: שבר ↔ תרגיל חילוק ---
function tDivMatch(cfg,kind){
  const b=pick(cfg.den),a=coprimeA(b);
  let text;
  if(kind==='word')text=pick([
    a===1?tr(`נועם חילק פיצה אחת שווה בשווה בין ${b} חברים. איזה תרגיל חילוק נותן את החלק של כל חבר?`,`Noam shared one pizza equally among ${b} friends. Which division gives each friend's share?`)
         :tr(`נועם חילק ${a} פיצות שווה בשווה בין ${b} חברים. איזה תרגיל חילוק נותן את החלק של כל חבר?`,`Noam shared ${a} pizzas equally among ${b} friends. Which division gives each friend's share?`),
    tr(`ב־${b} בקבוקים מזגו שווה בשווה ${a} ליטר מיץ. איזה תרגיל חילוק נותן את כמות המיץ בכל בקבוק?`,`${a===1?'1 liter of juice was':a+' liters of juice were'} poured equally into ${b} bottles. Which division gives the amount of juice in each bottle?`),
    a===1?tr(`חילקו חפיסת שוקולד אחת בין ${b} ילדים שווה בשווה. איזה תרגיל מתאר כמה קיבל כל ילד?`,`One chocolate bar was shared equally among ${b} kids. Which division shows how much each kid got?`)
         :tr(`חילקו ${a} חפיסות שוקולד בין ${b} ילדים שווה בשווה. איזה תרגיל מתאר כמה קיבל כל ילד?`,`${a} chocolate bars were shared equally among ${b} kids. Which division shows how much each kid got?`)]);
  else text=pick([tr(`איזה תרגיל חילוק שווה לשבר ${frac(a,b)}?`,`Which division equals the fraction ${frac(a,b)}?`),tr(`לאיזה תרגיל חילוק שווה השבר ${frac(a,b)}?`,`The fraction ${frac(a,b)} equals which division?`)]);
  const ans=`${a} ÷ ${b}`;
  return{text,options:makeOptions(ans,uniqWrongs(ans,[`${b} ÷ ${a}`,`${a} ÷ ${b+2}`,`${a+1} ÷ ${b}`,`${a} ÷ ${Math.max(1,b-1)}`])),
    answer:ans,explain:tr(`השבר ${valStr(a,b)} הוא מנת החילוק ${a} ÷ ${b}: המונה הוא המחולק והמכנה הוא המחלק.`,`The fraction ${valStr(a,b)} is the quotient ${a} ÷ ${b}: the numerator is the dividend and the denominator is the divisor.`)};
}
// ================= challenge generators (levels 6-7 only) =================
// --- challenge 1: missing value in a division ---
function tMissingValue(cfg,kind){
  const b=pick(cfg.den),a=coprimeA(b);
  let text,ans,explain,wrongPool;
  if(kind==='word'){
    if(Math.random()<0.5){
      text=tr(`נועם חילק ___ פיצות שווה בשווה בין ${b} חברים. כל חבר קיבל ${frac(a,b)} פיצה. כמה פיצות חילק נועם?`,`Noam shared ___ pizzas equally among ${b} friends. Each friend got ${frac(a,b)} of a pizza. How many pizzas did Noam share?`);
      ans=String(a);wrongPool=[b,a+1,Math.max(1,a-1),b+1,a+b];
      explain=tr(`כל חבר קיבל ${a}/${b} פיצה, ויש ${b} חברים — לכן סך הכל ${a===1?'חולקה פיצה אחת':'חולקו '+a+' פיצות'}. התרגיל: ___ ÷ ${b} = ${a}/${b}, והמונה הוא המחולק.`,`Each friend got ${a}/${b} of a pizza, and there are ${b} friends — so ${a===1?'one pizza was':a+' pizzas were'} shared in all. The problem: ___ ÷ ${b} = ${a}/${b}, and the numerator is the dividend.`);
    }else{
      text=tr(`מורה מזגה ${a} ליטר מיץ שווה בשווה בין ___ בקבוקים. בכל בקבוק יש ${frac(a,b)} ליטר. לכמה בקבוקים מזגה המורה?`,`A teacher poured ${a} ${a===1?'liter':'liters'} of juice equally into ___ bottles. Each bottle has ${frac(a,b)} liter. How many bottles did the teacher fill?`);
      ans=String(b);wrongPool=[a,b+1,Math.max(1,b-1),a+1,a+b];
      explain=tr(`${a} ליטר חולקו למנות של ${a}/${b} ליטר — לכן מספר הבקבוקים הוא ${b}. התרגיל: ${a} ÷ ___ = ${a}/${b}, והמכנה הוא המחלק.`,`${a===1?'1 liter was':a+' liters were'} split into servings of ${a}/${b} liter — so the number of bottles is ${b}. The problem: ${a} ÷ ___ = ${a}/${b}, and the denominator is the divisor.`);
    }
  }else{
    if(Math.random()<0.5){
      text=tr(`איזה מספר מתאים במקום הקו? ___ ÷ ${b} = ${a}/${b}`,`Which number goes in the blank? ___ ÷ ${b} = ${a}/${b}`);
      ans=String(a);wrongPool=[b,a+1,Math.max(1,a-1),b+1,a+b];
      explain=tr(`${a} ÷ ${b} = ${a}/${b} — המונה הוא המחולק, לכן במקום הקו כתוב ${a}.`,`${a} ÷ ${b} = ${a}/${b} — the numerator is the dividend, so the blank is ${a}.`);
    }else{
      text=tr(`איזה מספר מתאים במקום הקו? ${a} ÷ ___ = ${a}/${b}`,`Which number goes in the blank? ${a} ÷ ___ = ${a}/${b}`);
      ans=String(b);wrongPool=[a,b+1,Math.max(1,b-1),a+1,a+b];
      explain=tr(`${a} ÷ ${b} = ${a}/${b} — המכנה הוא המחלק, לכן במקום הקו כתוב ${b}.`,`${a} ÷ ${b} = ${a}/${b} — the denominator is the divisor, so the blank is ${b}.`);
    }
  }
  return{text,options:makeOptions(ans,uniqWrongs(ans,wrongPool.map(String))),answer:ans,explain};
}
// --- challenge 2: which product is biggest? ---
function tCompareProducts(cfg){
  const mk=()=>{const b=pick(cfg.den),a=coprimeA(b),c=rnd(2,cfg.wMax);return{a,b,c};};
  const val=t=>t.a*t.c/t.b, expr=t=>`${t.a}/${t.b} × ${t.c}`;
  let ts=[],tries=0;
  do{ts=[mk(),mk(),mk()];tries++;}while(tries<80&&new Set(ts.map(val)).size<3);
  const vals=ts.map(val),mi=ts[vals.indexOf(Math.max(...vals))];
  const ans=expr(mi);
  const text=tr(`איזה תרגיל נותן את התוצאה הגדולה ביותר?`,`Which problem gives the biggest result?`);
  const decoy=tr('כולם נותנים אותה תוצאה','They all give the same result');
  const options=makeOptions(ans,uniqWrongs(ans,ts.map(expr).concat([decoy])));
  const exVals=ts.map(t=>`${expr(t)} = ${valStr(t.a*t.c,t.b)}`).join(' ; ');
  const explain=tr(`מחשבים כל תרגיל: ${exVals}. התוצאה הגדולה ביותר היא ${valStr(mi.a*mi.c,mi.b)}.`,`Work out each problem: ${exVals}. The biggest result is ${valStr(mi.a*mi.c,mi.b)}.`);
  return{text,options,answer:ans,explain};
}
// --- challenge 3: two-step word problem ---
function tTwoStepWord(cfg){
  const b=pick(cfg.den),a=coprimeA(b),c=rnd(2,cfg.wMax),d=rnd(2,cfg.divMax);
  const num=a*c,den=b*d,ans=optLabel(num,den);
  const text=pick([
    tr(`נועם קנה ${c} חבילות, בכל חבילה ${frac(a,b)} ק״ג קמח. הוא חילק את כל הקמח שווה בשווה בין ${d} שקיות. כמה ק״ג קמח יש בכל שקית?`,`Noam bought ${c} packages, each with ${frac(a,b)} kg of flour. He split all the flour equally into ${d} bags. How many kg of flour are in each bag?`),
    tr(`במפעל ארזו ${c} קופסאות, בכל קופסה ${frac(a,b)} ליטר מיץ. את כל המיץ מזגו שווה בשווה ל־${d} בקבוקים. כמה ליטר מיץ יש בכל בקבוק?`,`A factory packed ${c} boxes, each with ${frac(a,b)} liter of juice. All the juice was poured equally into ${d} bottles. How many liters of juice are in each bottle?`),
    tr(`דנה אספה ${c} סלים, בכל סל ${frac(a,b)} ק״ג תפוחים. היא חילקה את כל התפוחים שווה בשווה בין ${d} חברים. כמה ק״ג תפוחים קיבל כל חבר?`,`Dana picked ${c} baskets, each with ${frac(a,b)} kg of apples. She shared all the apples equally among ${d} friends. How many kg of apples did each friend get?`)]);
  const wrongs=uniqWrongs(ans,[optLabel(num,b),optLabel(a,den),optLabel(num*d,b),optLabel(num,den+1),optLabel(num+1,den)]);
  const explain=tr(`שלב ראשון: ${a}/${b} × ${c} = ${valStr(num,b)}. שלב שני: ${valStr(num,b)} ÷ ${d} = ${valStr(num,den)}.`,`Step 1: ${a}/${b} × ${c} = ${valStr(num,b)}. Step 2: ${valStr(num,b)} ÷ ${d} = ${valStr(num,den)}.`);
  return{text,options:makeOptions(ans,wrongs),answer:ans,explain};
}

const TOPICS=[tDivAsFrac,tFracTimesWhole,tFracDivWhole,tMixedTimesWhole,tPartOfQuantity,tFindTotal,tPartAsFraction,tDivMatch];
// ================= new topics from booklet 16 =================
const GEN_CFG=[{s:1},{s:2},{s:3},{s:4},{s:5},{s:6},{s:7},{s:8}]; // simple size ramp for review topics
const _f2=n=>String(Math.round(n*100)/100);
// thousandths-int -> trimmed decimal string (e.g. 3050 -> "3.05", 3000 -> "3")
function fmtT(t){const neg=t<0;t=Math.abs(t);const ip=Math.floor(t/1000);const fr=String(t%1000).padStart(3,'0').replace(/0+$/,'');return (neg?'-':'')+ip+(fr?'.'+fr:'');}
// ---- topic: חלק מכמות באחוזים ----
const PCT_FRAC=[[1,10],[1,5],[1,4],[1,2],[3,4]]; // [a,b] -> p=a/b*100
function pPercentOf(cfg,kind){
  const f=pick(PCT_FRAC),a=f[0],b=f[1],p=a*100/b;
  const mult=rnd(2,5+cfg.s),N=mult*b,ans=mult*a;
  let text;
  if(kind==='word')text=pick([
    tr(`בכיתה יש ${N} תלמידים. ${p}% מהם בנים. כמה בנים יש בכיתה?`,`There are ${N} students in a class. ${p}% of them are boys. How many boys are in the class?`),
    tr(`בשקית יש ${N} סוכריות. ${p}% מהן בטעם תות. כמה סוכריות בטעם תות יש בשקית?`,`A bag has ${N} candies. ${p}% of them are strawberry flavored. How many strawberry candies are in the bag?`),
    tr(`מחיר החולצה ${N} שקלים. יש הנחה של ${p}%. בכמה שקלים ההנחה?`,`A shirt costs ${N} shekels. There is a ${p}% discount. How many shekels is the discount?`)]);
  else text=tr(`כמה הם ${p}% מתוך ${N}?`,`What is ${p}% of ${N}?`);
  const A=String(ans);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(ans+1),String(Math.max(1,ans-1)),String(ans+2),String(ans+3),String(Math.max(1,N-ans))])),answer:A,
    explain:tr(`${p}% שווים לשבר ${a}/${b}. ${a}/${b} מתוך ${N}: מחלקים ב־${b} (${N} ÷ ${b} = ${mult}) וכופלים ב־${a} — מקבלים ${ans}.`,`${p}% equals the fraction ${a}/${b}. ${a}/${b} of ${N}: divide by ${b} (${N} ÷ ${b} = ${mult}) and multiply by ${a} — you get ${ans}.`)};
}
function pWhatPercent(cfg,kind){
  const f=pick(PCT_FRAC),a=f[0],b=f[1],p=a*100/b;
  const mult=rnd(2,4+cfg.s),N=mult*b,part=mult*a;
  let text;
  if(kind==='word')text=pick([
    tr(`מתוך ${N} תלמידים בכיתה, ${part} בנים. איזה אחוז מהתלמידים הם בנים?`,`Out of ${N} students in a class, ${part} are boys. What percent of the students are boys?`),
    tr(`בשקית יש ${N} סוכריות, ו־${part} מהן בטעם תות. איזה אחוז מהסוכריות בטעם תות?`,`A bag has ${N} candies, and ${part} of them are strawberry flavored. What percent of the candies are strawberry flavored?`)]);
  else text=tr(`איזה אחוז שווה לשבר ${frac(a,b)}?`,`What percent equals the fraction ${frac(a,b)}?`);
  const A=p+'%';
  return{text,options:makeOptions(A,uniqWrongs(A,[String(p+10)+'%',String((p-10>0?p-10:p+20))+'%',String(p+5)+'%',String(100-p)+'%'])),answer:A,
    explain:kind==='word'?tr(`${part} מתוך ${N} הם ${a}/${b}, ו־${a}/${b} = ${p}%.`,`${part} out of ${N} is ${a}/${b}, and ${a}/${b} = ${p}%.`):tr(`${a}/${b} = ${p}/100 = ${p}%.`,`${a}/${b} = ${p}/100 = ${p}%.`)};
}
function pFindWhole(cfg,kind){
  const f=pick([[1,10],[1,5],[1,4],[1,2]]),a=f[0],b=f[1],p=a*100/b;
  const mult=rnd(2,5+cfg.s),part=mult*a,N=mult*b;
  let text;
  if(kind==='word')text=pick([
    tr(`${p}% מהתלמידים בכיתה הם ${part} תלמידים. כמה תלמידים יש בכיתה כולה?`,`${p}% of the students in a class are ${part} students. How many students are in the whole class?`),
    tr(`דנה קראה ${p}% מהספר — ${part} עמודים. כמה עמודים יש בספר כולו?`,`Dana read ${p}% of a book — ${part} pages. How many pages are in the whole book?`),
    tr(`${p}% מהסוכריות בשקית נאכלו — ${part} סוכריות. כמה סוכריות היו בשקית כולה?`,`${p}% of the candies in a bag were eaten — ${part} candies. How many candies were in the whole bag?`)]);
  else text=tr(`${p}% מכמות מסוימת שווים ל־${part}. מהי הכמות הכוללת?`,`${p}% of some amount equals ${part}. What is the whole amount?`);
  const A=String(N);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(N+mult),String(N-mult),String(part+mult),String(N+1),String(N+2)])),answer:A,
    explain:tr(`${p}% הם 1/${b} מהכמות, והם שווים ל־${part}. לכן השלם גדול פי ${b}: ${part} × ${b} = ${N}.`,`${p}% is 1/${b} of the amount, and it equals ${part}. So the whole is ${b} times that: ${part} × ${b} = ${N}.`)};
}
// ---- topic: המבנה העשרוני ----
function dPlaceValue(cfg,kind){
  const ip=rnd(1,20+cfg.s*10),d1=rnd(0,9),d2=rnd(0,9);
  const num=`${ip}.${d1}${d2}`;
  const place=pick([[tr('עשיריות','tenths'),d1],[tr('מאיות','hundredths'),d2],[tr('אחדות','ones'),ip%10]]);
  const text=kind==='word'
    ?tr(`במדידה נמצא אורך של ${num} מטר. איזו ספרה נמצאת במקום ה${place[0]}?`,`A measurement found a length of ${num} meters. Which digit is in the ${place[0]} place?`)
    :tr(`איזו ספרה נמצאת במקום ה${place[0]} במספר ${num}?`,`Which digit is in the ${place[0]} place in the number ${num}?`);
  const ans=String(place[1]);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[String(d1),String(d2),String(ip%10),String(Math.floor(ip/10)%10),String((d1+1)%10)])),answer:ans,
    explain:tr(`במספר ${num} הספרה במקום ה${place[0]} היא ${place[1]}.`,`In the number ${num}, the digit in the ${place[0]} place is ${place[1]}.`)};
}
function dCompare(cfg,kind){
  const ip=rnd(1,10+cfg.s*4);
  const mk=()=>`${ip}.${rnd(0,9)}${rnd(0,9)}`;
  let ds=[mk(),mk(),mk()],tries=0;
  while(tries<50&&new Set(ds).size<3){ds=[mk(),mk(),mk()];tries++;}
  const vals=ds.map(parseFloat),bi=vals.indexOf(Math.max(...vals)),big=ds[bi];
  let text,ans,wrongs,explain;
  if(kind==='word'){
    text=tr(`דנה, נועם ומיכל התחרו בקפיצה לרוחק. התוצאות (במטרים, לפי הסדר): ${ds[0]}, ${ds[1]}, ${ds[2]}. איזו תוצאה היא הטובה ביותר?`,`Dana, Noam and Michal had a long jump contest. The results (in meters, in order): ${ds[0]}, ${ds[1]}, ${ds[2]}. Which result is the best?`);
    ans=big;wrongs=ds.concat([tr('כולם קפצו אותו מרחק','They all jumped the same distance')]);
    explain=tr(`התוצאות: ${ds.join(', ')}. הגדולה ביותר היא ${big}.`,`The results: ${ds.join(', ')}. The biggest is ${big}.`);
  }else{
    text=tr(`איזה מספר הוא הגדול ביותר?`,`Which number is the biggest?`);
    ans=big;wrongs=ds.concat([tr('כולם שווים','They are all equal')]);
    explain=tr(`משווים ספרה אחר ספרה משמאל לימין. המספר הגדול ביותר הוא ${big}.`,`Compare digit by digit from left to right. The biggest number is ${big}.`);
  }
  return{text,options:makeOptions(ans,uniqWrongs(ans,wrongs)),answer:ans,explain};
}
function dSeq(cfg,kind){
  const ip=rnd(1,12),step=pick([0.1,0.01]);
  const s0=Math.round(rnd(0,40)*step*100)/100,base=ip+s0;
  const seq=[0,1,2,3].map(i=>_f2(base+i*step)),ans=seq[3];
  const text=tr(`השלימו את הסדרה: ${seq[0]}, ${seq[1]}, ${seq[2]}, ___`,`Complete the sequence: ${seq[0]}, ${seq[1]}, ${seq[2]}, ___`);
  const av=parseFloat(ans),st=step;
  return{text,options:makeOptions(ans,uniqWrongs(ans,[_f2(av+st),_f2(av-st),_f2(av+2*st),_f2(av-2*st),_f2(av+st*5)])),answer:ans,
    explain:tr(`כל איבר גדול מקודמו ב־${_f2(step)}. לכן אחרי ${seq[2]} בא ${ans}.`,`Each number is ${_f2(step)} more than the one before it. So after ${seq[2]} comes ${ans}.`)};
}
// ---- topic: חילוק במספרים טבעיים ----
function nDiv(cfg,kind){
  const d=rnd(2,5+cfg.s),q=rnd(4,10+cfg.s*4),n=d*q;
  let text;
  if(kind==='word')text=pick([
    tr(`בקופסה יש ${n} סוכריות. ארזו אותן בשקיות של ${d} סוכריות כל אחת. כמה שקיות התקבלו?`,`A box has ${n} candies. They were packed into bags of ${d} candies each. How many bags were made?`),
    tr(`לכיתה יש ${n} שקלים לקניית ספרים. כל ספר עולה ${d} שקלים. כמה ספרים אפשר לקנות?`,`A class has ${n} shekels to buy books. Each book costs ${d} shekels. How many books can they buy?`),
    tr(`${n} תלמידים חולקו לקבוצות של ${d} תלמידים. כמה קבוצות נוצרו?`,`${n} students were split into groups of ${d} students. How many groups were made?`)]);
  else text=tr(`חשבו: ${n} ÷ ${d} = ?`,`Calculate: ${n} ÷ ${d} = ?`);
  const A=String(q);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(q+1),String(Math.max(1,q-1)),String(q+2),String(q+d)])),answer:A,
    explain:tr(`${n} ÷ ${d} = ${q}, כי ${d} × ${q} = ${n}.`,`${n} ÷ ${d} = ${q}, because ${d} × ${q} = ${n}.`)};
}
function nDivFull(cfg,kind){
  const d=rnd(3,6+cfg.s),q=rnd(5,12+cfg.s*3),r=rnd(1,d-1),n=d*q+r;
  let text;
  if(kind==='word')text=pick([
    tr(`יש ${n} סוכריות. אורזים אותן בשקיות של ${d}. כמה שקיות מלאות יתקבלו?`,`There are ${n} candies. They are packed into bags of ${d}. How many full bags will there be?`),
    tr(`במפעל יש ${n} בקבוקים. אורזים אותם בארגזים של ${d}. כמה ארגזים מלאים יתקבלו?`,`A factory has ${n} bottles. They are packed into crates of ${d}. How many full crates will there be?`)]);
  else text=tr(`כמה פעמים נכנס ${d} ב־${n}? (כתבו את התוצאה השלמה)`,`How many times does ${d} go into ${n}? (write the whole-number result)`);
  const A=String(q);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(q+1),String(Math.max(1,q-1)),String(q+2),String(Math.round(n/d))])),answer:A,
    explain:tr(`${d} × ${q} = ${d*q}, ואילו ${d} × ${q+1} = ${d*(q+1)} (יותר מ־${n}). לכן ${d} נכנס ב־${n} בדיוק ${q} פעמים, עם שארית ${r}.`,`${d} × ${q} = ${d*q}, but ${d} × ${q+1} = ${d*(q+1)} (more than ${n}). So ${d} goes into ${n} exactly ${q} times, with a remainder of ${r}.`)};
}
// ---- topic: חיבור וחיסור ----
function aAdd(cfg,kind){
  const a=rnd(150,200+cfg.s*120),b=rnd(150,200+cfg.s*120),ans=a+b;
  let text;
  if(kind==='word')text=tr(`בספרייה היו ${a} ספרים. קנו עוד ${b} ספרים. כמה ספרים יש עכשיו בספרייה?`,`The library had ${a} books. They bought ${b} more books. How many books does the library have now?`);
  else text=tr(`חשבו: ${a} + ${b} = ?`,`Calculate: ${a} + ${b} = ?`);
  const A=String(ans);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(ans+10),String(ans-10),String(ans+100),String(ans-100>0?ans-100:ans+200)])),answer:A,
    explain:`${a} + ${b} = ${ans}.`};
}
function aSub(cfg,kind){
  let a=rnd(300,400+cfg.s*120),b=rnd(100,300+cfg.s*100);
  if(b>a){const t=a;a=b;b=t;}
  const ans=a-b;
  let text;
  if(kind==='word')text=tr(`לדנה היו ${a} שקלים. היא קנתה משחק ב־${b} שקלים. כמה שקלים נשארו לה?`,`Dana had ${a} shekels. She bought a game for ${b} shekels. How many shekels does she have left?`);
  else text=tr(`חשבו: ${a} - ${b} = ?`,`Calculate: ${a} - ${b} = ?`);
  const A=String(ans);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(ans+10),String(ans-10),String(ans+100),String(ans-100>0?ans-100:ans+200)].filter(w=>w[0]!=='-'))),answer:A,
    explain:`${a} - ${b} = ${ans}.`};
}
function aAddDec(cfg,kind){
  const a=Math.round(rnd(150,300+cfg.s*100))/100,b=Math.round(rnd(150,300+cfg.s*100))/100;
  const ans=_f2(a+b),av=parseFloat(ans);
  let text;
  if(kind==='word')text=tr(`דנה קנתה מחברת ב־${_f2(a)} שקלים ועט ב־${_f2(b)} שקלים. כמה שילמה בסך הכל?`,`Dana bought a notebook for ${_f2(a)} shekels and a pen for ${_f2(b)} shekels. How much did she pay in all?`);
  else text=tr(`חשבו: ${_f2(a)} + ${_f2(b)} = ?`,`Calculate: ${_f2(a)} + ${_f2(b)} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[_f2(av+0.1),_f2(av-0.1),_f2(av+1),_f2(av-1),_f2(av+0.01)])),answer:ans,
    explain:tr(`מחברים עשיריות לעשיריות ומאיות למאיות: ${_f2(a)} + ${_f2(b)} = ${ans}.`,`Add tenths to tenths and hundredths to hundredths: ${_f2(a)} + ${_f2(b)} = ${ans}.`)};
}
function aSubDec(cfg,kind){
  let a=Math.round(rnd(300,500+cfg.s*100))/100,b=Math.round(rnd(150,400+cfg.s*100))/100;
  if(b>a){const t=a;a=b;b=t;}
  const ans=_f2(a-b),av=parseFloat(ans);
  let text;
  if(kind==='word')text=tr(`אורך החבל ${_f2(a)} מטר. חתכו ממנו ${_f2(b)} מטר. כמה מטר נשאר?`,`A rope is ${_f2(a)} meters long. ${_f2(b)} meters were cut off. How many meters are left?`);
  else text=tr(`חשבו: ${_f2(a)} - ${_f2(b)} = ?`,`Calculate: ${_f2(a)} - ${_f2(b)} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[_f2(av+0.1),_f2(av-0.1),_f2(av+1),_f2(av-1),_f2(av+0.01)].filter(w=>w[0]!=='-'))),answer:ans,
    explain:tr(`מחסרים עשיריות מעשיריות ומאיות ממאיות: ${_f2(a)} - ${_f2(b)} = ${ans}.`,`Subtract tenths from tenths and hundredths from hundredths: ${_f2(a)} - ${_f2(b)} = ${ans}.`)};
}
// ================= topics of booklet 16 =================
const LEVEL_CFG=[
  {den:[2,3,4],                 wMax:3,  unit:[2,4],   mixW:[1,1], divMax:3},
  {den:[2,3,4,5,6],             wMax:4,  unit:[2,6],   mixW:[1,2], divMax:4},
  {den:[3,4,5,6,8],             wMax:5,  unit:[3,8],   mixW:[1,2], divMax:5},
  {den:[4,5,6,8,10],            wMax:6,  unit:[4,10],  mixW:[1,3], divMax:5},
  {den:[3,4,5,6,7,8,9,10,12],   wMax:8,  unit:[5,12],  mixW:[1,4], divMax:6},
  {den:[5,6,7,8,9,10,12],       wMax:10, unit:[6,15],  mixW:[2,5], divMax:6},
  {den:[4,5,6,7,8,9,10,12],     wMax:12, unit:[8,20],  mixW:[2,6], divMax:8},
  {den:[5,6,7,8,9,10,11,12],    wMax:14, unit:[10,26], mixW:[3,8], divMax:10}
];
function coprimeA(b){let a=rnd(1,b-1);if(gcd(a,b)>1)a=1;return a;}
const LEVELS=[
  {e:'🌱',n:tr('מתחיל','Beginner')},
  {e:'🌿',n:tr('מתקדם','Rising')},
  {e:'🌳',n:tr('מיומן','Skilled')},
  {e:'💪',n:tr('חזק','Strong')},
  {e:'⭐',n:tr('מומחה','Expert')},
  {e:'🚀',n:tr('מקצוען','Pro')},
  {e:'🏆',n:tr('אלוף','Champion')},
  {e:'👑',n:tr('אלוף־על','Super Champion')}
];
const NUM_LEVELS=LEVELS.length;
const TOPIC_DEFS=[
  {id:'divfrac',emoji:'🍕',name:tr('השבר כמנת חילוק','Fractions as Division'),desc:tr('כל שבר הוא תרגיל חילוק','Every fraction is a division problem'),
   gens:[tDivAsFrac,tDivMatch],cfg:LEVEL_CFG,perSlot:16,
   chalGens:[[tMissingValue,'word'],[tMissingValue,'dry']]},
  {id:'muldiv',emoji:'✖️',name:tr('כפל וחילוק שברים','Multiplying and Dividing Fractions'),desc:tr('שבר × שלם · שבר ÷ שלם · מעורב × שלם','Fraction × whole · Fraction ÷ whole · Mixed number × whole'),
   gens:[tFracTimesWhole,tFracDivWhole,tMixedTimesWhole],cfg:LEVEL_CFG,perSlot:12,
   chalGens:[[tCompareProducts,'challenge'],[tTwoStepWord,'challenge']]},
  {id:'partof',emoji:'🧮',name:tr('חלק מכמות בשברים','Part of an Amount with Fractions'),desc:tr('חלק מכמות · מציאת השלם','Part of an amount · Finding the whole'),
   gens:[tPartOfQuantity,tFindTotal,tPartAsFraction],cfg:LEVEL_CFG,perSlot:12},
  {id:'percent',emoji:'💯',name:tr('חלק מכמות באחוזים','Part of an Amount with Percents'),desc:tr('אחוז מכמות · מציאת השלם','Percent of an amount · Finding the whole'),
   gens:[pPercentOf,pWhatPercent,pFindWhole],cfg:GEN_CFG,perSlot:12},
  {id:'decimal',emoji:'🔟',name:tr('המבנה העשרוני','Decimal Place Value'),desc:tr('ספרות · השוואה · סדרות','Digits · Comparing · Sequences'),
   gens:[dPlaceValue,dCompare,dSeq],cfg:GEN_CFG,perSlot:12},
  {id:'natdiv',emoji:'➗',name:tr('חילוק במספרים טבעיים','Dividing Whole Numbers'),desc:tr('תרגילי חילוק · בעיות מילוליות','Division problems · Word problems'),
   gens:[nDiv,nDivFull],cfg:GEN_CFG,perSlot:16},
  {id:'addsub',emoji:'➕',name:tr('חיבור וחיסור','Addition and Subtraction'),desc:tr('מספרים טבעיים ועשרוניים','Whole numbers and decimals'),
   gens:[aAdd,aSub,aAddDec,aSubDec],cfg:GEN_CFG,perSlot:10},
];
function qkey(q){return q.text.replace(/<[^>]*>/g,'')+'|'+q.answer;}
function buildBank(def){
  const bank=[],seen=new Set();
  function addQ(gen,cfg,kind,L,lvl){
    let q=null,tries=0;
    do{q=gen(cfg,kind);q.kind=kind;q.level=L;q.topic=def.id;q.gen=gen.name;tries++;}while(seen.has(qkey(q))&&tries<80);
    const k=qkey(q);
    if(seen.has(k))return false;
    seen.add(k);lvl.push(q);return true;
  }
  for(let L=0;L<NUM_LEVELS;L++){
    const cfg=def.cfg[L],lvl=[];
    for(const gen of def.gens){
      for(const kind of ['word','dry']){
        for(let i=0;i<def.perSlot;i++)addQ(gen,cfg,kind,L,lvl);
      }
    }
    if(def.chalGens&&L>=5){
      for(const [cg,ck] of def.chalGens)for(let i=0;i<4;i++)addQ(cg,cfg,ck,L,lvl);
    }
    bank.push(lvl);
  }
  return bank;
}
const BANKS={}; // lazy per-topic banks
function getBank(topicId){
  if(!BANKS[topicId]){
    const def=findTopicDef(topicId);
    BANKS[topicId]=buildBank(def);
    const total=BANKS[topicId].reduce((s,l)=>s+l.length,0);
    console.log('%c[bank:'+topicId+'] total='+total,'color:#43b581;font-weight:bold');
  }
  return BANKS[topicId];
}
// ================= booklet 17 generators =================
// ---- topic: מספרים עשרוניים על ישר המספרים ----
function nlBetween(cfg,kind){
  const st=cfg.s<=3?100:10; // step in thousandths: 0.1 or 0.01
  const A=rnd(10,240)*st,B=A+6*st,mid=A+3*st,ans=fmtT(mid);
  let text;
  if(kind==='word')text=tr(`בבוקר נמדדו ${fmtT(A)==='1'?'מעלה אחת':fmtT(A)+' מעלות'}, ובערב נמדדו ${fmtT(B)==='1'?'מעלה אחת':fmtT(B)+' מעלות'}. הטמפרטורה עלתה בהדרגה מהבוקר עד הערב. איזו טמפרטורה יכלה להימדד בצהריים?`,`In the morning it was ${fmtT(A)} ${fmtT(A)==='1'?'degree':'degrees'}, and in the evening it was ${fmtT(B)} ${fmtT(B)==='1'?'degree':'degrees'}. The temperature rose steadily from morning to evening. Which temperature could have been measured at noon?`);
  else text=tr(`איזה מספר נמצא בין ${fmtT(A)} ל־${fmtT(B)} על ישר המספרים?`,`Which number is between ${fmtT(A)} and ${fmtT(B)} on the number line?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT(A-2*st),fmtT(B+st),fmtT(A),fmtT(B+3*st)])),
    answer:ans,explain:tr(`${ans} גדול מ־${fmtT(A)} וקטן מ־${fmtT(B)} — לכן הוא נמצא ביניהם על ישר המספרים. שאר המספרים שווים לקצה או נמצאים מחוץ לקטע.`,`${ans} is greater than ${fmtT(A)} and less than ${fmtT(B)} — so it is between them on the number line. The other numbers equal an endpoint or are outside the range.`)};
}
function nlClosest(cfg,kind){
  const st=cfg.s<=3?100:10;
  let offs;
  do{offs=new Set();while(offs.size<4){const o=rnd(-9,9);if(o)offs.add(o);}offs=[...offs];}while(new Set(offs.map(Math.abs)).size<4);
  const X=rnd(20,300)*st;
  const vals=offs.map(o=>X+o*st);
  const bi=offs.map(o=>Math.abs(o)).indexOf(Math.min(...offs.map(o=>Math.abs(o))));
  const ans=fmtT(vals[bi]);
  let text;
  if(kind==='word')text=tr(`נועם קפץ למרחק של כ־${fmtT(X)} מטר. איזו מדידה היא הקרובה ביותר למרחק שקפץ?`,`Noam jumped about ${fmtT(X)} meters. Which measurement is closest to the distance he jumped?`);
  else text=tr(`איזה מספר הוא הקרוב ביותר ל־${fmtT(X)}?`,`Which number is closest to ${fmtT(X)}?`);
  const dists=vals.map((v,i)=>tr(`${fmtT(v)} (מרחק ${fmtT(Math.abs(offs[i])*st)})`,`${fmtT(v)} (distance ${fmtT(Math.abs(offs[i])*st)})`)).join(' ; ');
  return{text,options:makeOptions(ans,uniqWrongs(ans,vals.map(fmtT))),answer:ans,
    explain:tr(`המרחקים מ־${fmtT(X)}: ${dists}. המרחק הקטן ביותר הוא של ${ans}.`,`The distances from ${fmtT(X)}: ${dists}. The smallest distance belongs to ${ans}.`)};
}
function nlOrder(cfg,kind){
  const st=cfg.s<=3?100:10;
  let vs;
  do{vs=new Set();while(vs.size<3)vs.add(rnd(1,300)*st+rnd(0,4)*1000);vs=[...vs];}while(vs.length<3);
  const sorted=[...vs].sort((x,y)=>x-y);
  const sStr=a=>a.map(fmtT).join(', ');
  const ans=sStr(sorted);
  let text;
  if(kind==='word')text=tr(`שלושה סרטים באורכים: ${sStr(vs)} מטר. איזו רשימה מסדרת את האורכים מהקצר לארוך?`,`Three ribbons have these lengths: ${sStr(vs)} meters. Which list orders the lengths from shortest to longest?`);
  else text=tr(`איזו רשימה מסודרת מהמספר הקטן לגדול?`,`Which list is in order from the smallest number to the largest?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[sStr([...sorted].reverse()),sStr([sorted[1],sorted[0],sorted[2]]),sStr([sorted[0],sorted[2],sorted[1]])])),answer:ans,
    explain:tr(`משווים ספרה אחר ספרה. מהקטן לגדול: ${ans}.`,`Compare digit by digit. From smallest to largest: ${ans}.`)};
}
// ---- topic: חיבור וחיסור עשרוניים — מתקדם (אלפיות) ----
function dcAdd3(cfg,kind){
  const A=rnd(1000,9000+cfg.s*3000),B=rnd(1000,9000+cfg.s*3000),sum=A+B,ans=fmtT(sum);
  let text;
  if(kind==='word')text=tr(`שקית אחת שוקלת ${fmtT(A)} ק״ג ושקית שנייה ${fmtT(B)} ק״ג. כמה שוקלות שתיהן יחד?`,`One bag weighs ${fmtT(A)} kg and a second bag weighs ${fmtT(B)} kg. How much do they weigh together?`);
  else text=tr(`חשבו: ${fmtT(A)} + ${fmtT(B)} = ?`,`Calculate: ${fmtT(A)} + ${fmtT(B)} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT(sum+100),fmtT(sum-100),fmtT(sum+10),fmtT(sum+1000),fmtT(sum+1)])),answer:ans,
    explain:tr(`מחברים ספרה לספרה באותו מקום (מיישרים את הנקודה): ${fmtT(A)} + ${fmtT(B)} = ${ans}.`,`Add digit to digit in the same place (line up the decimal points): ${fmtT(A)} + ${fmtT(B)} = ${ans}.`)};
}
function dcSub3(cfg,kind){
  let A=rnd(3000,12000+cfg.s*3000),B=rnd(1000,9000+cfg.s*2000);
  if(B>A){const t=A;A=B;B=t;}
  const dif=A-B,ans=fmtT(dif);
  let text;
  if(kind==='word')text=tr(`אורך חבל ${fmtT(A)} מטר. חתכו ממנו חתיכה באורך ${fmtT(B)} מטר. כמה מטר נשאר מהחבל?`,`A rope is ${fmtT(A)} meters long. A piece ${fmtT(B)} meters long was cut off. How many meters of rope are left?`);
  else text=tr(`חשבו: ${fmtT(A)} - ${fmtT(B)} = ?`,`Calculate: ${fmtT(A)} - ${fmtT(B)} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT(dif+100),fmtT(dif-100>0?dif-100:dif+200),fmtT(dif+10),fmtT(dif+1000),fmtT(dif+1)])),answer:ans,
    explain:tr(`מחסרים ספרה לספרה באותו מקום, עם יישור הנקודה: ${fmtT(A)} - ${fmtT(B)} = ${ans}.`,`Subtract digit from digit in the same place, with the decimal points lined up: ${fmtT(A)} - ${fmtT(B)} = ${ans}.`)};
}
function dcMissing(cfg,kind){
  const A=rnd(1000,9000+cfg.s*2000),miss=rnd(500,7000+cfg.s*1500),C=A+miss,ans=fmtT(miss);
  let text;
  if(kind==='word')text=tr(`לדנה היו ${fmtT(A)} שקלים. סבתא נתנה לה עוד סכום, ועכשיו יש לה ${fmtT(C)} שקלים. כמה שקלים נתנה לה סבתא?`,`Dana had ${fmtT(A)} shekels. Grandma gave her some more, and now she has ${fmtT(C)} shekels. How many shekels did Grandma give her?`);
  else text=tr(`השלימו את המספר החסר: ${fmtT(A)} + ___ = ${fmtT(C)}`,`Fill in the missing number: ${fmtT(A)} + ___ = ${fmtT(C)}`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT(miss+100),fmtT(miss-100>0?miss-100:miss+300),fmtT(miss+10),fmtT(C),fmtT(A)])),answer:ans,
    explain:tr(`כדי למצוא את החלק החסר מחסרים: ${fmtT(C)} - ${fmtT(A)} = ${ans}.`,`To find the missing part, subtract: ${fmtT(C)} - ${fmtT(A)} = ${ans}.`)};
}
// ---- topic: כפל מספרים עשרוניים ----
function dmWhole(cfg,kind){ // A in hundredths, c whole
  const A=rnd(105,999+cfg.s*150),c=rnd(2,9),ansH=A*c,ans=fmtT(ansH*10);
  let text;
  if(kind==='word')text=tr(`מחיר ק״ג אחד של תפוחים הוא ${fmtT(A*10)} שקלים. כמה עולים ${c} ק״ג?`,`One kg of apples costs ${fmtT(A*10)} shekels. How much do ${c} kg cost?`);
  else text=tr(`חשבו: ${fmtT(A*10)} × ${c} = ?`,`Calculate: ${fmtT(A*10)} × ${c} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT(ansH*100),fmtT((A+c*100)*10),fmtT((ansH+c*10)*10),fmtT((ansH-10*c)*10)])),answer:ans,
    explain:tr(`כופלים כמו במספרים שלמים וממקמים את הנקודה: ${fmtT(A*10)} × ${c} = ${ans}.`,`Multiply as with whole numbers, then place the decimal point: ${fmtT(A*10)} × ${c} = ${ans}.`)};
}
function dmDec(cfg,kind){ // tenths x tenths -> hundredths
  let A,B;do{A=rnd(3,12+cfg.s*2);B=rnd(2,9);}while(A<=B||A%10===0||A*B%10===0);
  const ansH=A*B,ans=fmtT(ansH*10);
  let text;
  if(kind==='word')text=tr(`אורך מלבן ${fmtT(A*100)} מטר ורוחבו ${fmtT(B*100)} מטר. מה שטח המלבן (במ״ר)?`,`A rectangle is ${fmtT(A*100)} meters long and ${fmtT(B*100)} meters wide. What is the area of the rectangle (in square meters)?`);
  else text=tr(`חשבו: ${fmtT(A*100)} × ${fmtT(B*100)} = ?`,`Calculate: ${fmtT(A*100)} × ${fmtT(B*100)} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT(ansH*100),fmtT((A+B)*100),fmtT((ansH+10)*10),fmtT((ansH-10>0?ansH-10:ansH+20)*10)])),answer:ans,
    explain:tr(`כופלים ${A} × ${B} = ${ansH}, ובתוצאה שתי ספרות אחרי הנקודה (עשירית × עשירית = מאית): ${ans}.`,`Multiply ${A} × ${B} = ${ansH}, and the result has two digits after the decimal point (tenth × tenth = hundredth): ${ans}.`)};
}
function dmPow10(cfg,kind){
  const k=pick([10,100,1000]),A=rnd(101,9999),ans=fmtT(A*k*10);
  let text;
  if(kind==='word'){
    if(k===100)text=tr(`אורך הסרט ${fmtT(A*10)} מטר. כמה סנטימטרים זה?`,`The ribbon is ${fmtT(A*10)} meters long. How many centimeters is that?`);
    else if(k===1000)text=tr(`משקל החבילה ${fmtT(A*10)} ק״ג. כמה גרם זה?`,`The package weighs ${fmtT(A*10)} kg. How many grams is that?`);
    else text=tr(`אורך העיפרון ${fmtT(A*10)} ס״מ. כמה מילימטרים זה?`,`The pencil is ${fmtT(A*10)} cm long. How many millimeters is that?`);
  }else text=tr(`חשבו: ${fmtT(A*10)} × ${k} = ?`,`Calculate: ${fmtT(A*10)} × ${k} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT(A*10),fmtT(A*(k/10)*10),fmtT(A*(k*10)*10),fmtT((A+1)*k*10)])),answer:ans,
    explain:tr(`כשכופלים ב־${k} מזיזים את הנקודה ${k===10?'מקום אחד':k===100?'שני מקומות':'שלושה מקומות'} ימינה: ${fmtT(A*10)} × ${k} = ${ans}.`,`When you multiply by ${k}, move the decimal point ${k===10?'one place':k===100?'two places':'three places'} to the right: ${fmtT(A*10)} × ${k} = ${ans}.`)};
}
// ---- topic: חילוק מספרים עשרוניים ----
function ddWhole(cfg,kind){ // values in hundredths
  const d=rnd(2,9),Q=rnd(105,999+cfg.s*120),Dvd=Q*d,ans=fmtT(Q*10);
  let text;
  if(kind==='word')text=tr(`חבל באורך ${fmtT(Dvd*10)} מטר נחתך ל־${d} חלקים שווים. מה אורך כל חלק?`,`A rope ${fmtT(Dvd*10)} meters long was cut into ${d} equal pieces. How long is each piece?`);
  else text=tr(`חשבו: ${fmtT(Dvd*10)} ÷ ${d} = ?`,`Calculate: ${fmtT(Dvd*10)} ÷ ${d} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT((Q+10)*10),fmtT((Q-10)*10),fmtT((Q+1)*10),fmtT(Dvd*10)])),answer:ans,
    explain:tr(`מחלקים כמו במספרים שלמים וממקמים את הנקודה: ${fmtT(Dvd*10)} ÷ ${d} = ${ans}. בדיקה: ${ans} × ${d} = ${fmtT(Dvd*10)}.`,`Divide as with whole numbers, then place the decimal point: ${fmtT(Dvd*10)} ÷ ${d} = ${ans}. Check: ${ans} × ${d} = ${fmtT(Dvd*10)}.`)};
}
function ddInt(cfg,kind){
  const b=pick([2,4,5,8,10,20,25,40,50]);let a;do{a=rnd(3,60+cfg.s*10);}while(a%b===0);
  const th=a*1000/b,ans=fmtT(th);
  let text;
  if(kind==='word')text=tr(`${a} ליטר מיץ מזגו שווה בשווה ל־${b} בקבוקים. כמה ליטר יש בכל בקבוק?`,`${a===1?'1 liter of juice was':a+' liters of juice were'} poured equally into ${b} bottles. How many liters are in each bottle?`);
  else text=tr(`חשבו: ${a} ÷ ${b} = ? (התוצאה היא מספר עשרוני)`,`Calculate: ${a} ÷ ${b} = ? (the result is a decimal)`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT(th+100),fmtT(th-100>0?th-100:th+200),fmtT(th+10),fmtT(th+1000),fmtT(th*10)])),answer:ans,
    explain:tr(`ממשיכים את החילוק גם אחרי הנקודה: ${a} ÷ ${b} = ${ans}. בדיקה: ${ans} × ${b} = ${a}.`,`Keep dividing past the decimal point: ${a} ÷ ${b} = ${ans}. Check: ${ans} × ${b} = ${a}.`)};
}
function ddPow10(cfg,kind){
  const k=pick([10,100,1000]),ansT=rnd(1000,k===1000?9999:99999),A=ansT*k,ans=fmtT(ansT);
  let text;
  if(kind==='word'){
    if(k===100)text=tr(`אורך החבל ${fmtT(A)} ס״מ. כמה מטרים זה?`,`The rope is ${fmtT(A)} cm long. How many meters is that?`);
    else if(k===1000)text=tr(`משקל השק ${fmtT(A)} גרם. כמה ק״ג זה?`,`The sack weighs ${fmtT(A)} grams. How many kg is that?`);
    else text=tr(`העובי הוא ${fmtT(A)} מ״מ. כמה ס״מ זה?`,`The thickness is ${fmtT(A)} mm. How many cm is that?`);
  }else text=tr(`חשבו: ${fmtT(A)} ÷ ${k} = ?`,`Calculate: ${fmtT(A)} ÷ ${k} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[fmtT(A),fmtT(ansT*10),fmtT(Math.max(1,Math.round(ansT/10))),fmtT(ansT+1000)])),answer:ans,
    explain:tr(`כשמחלקים ב־${k} מזיזים את הנקודה ${k===10?'מקום אחד':k===100?'שני מקומות':'שלושה מקומות'} שמאלה: ${fmtT(A)} ÷ ${k} = ${ans}.`,`When you divide by ${k}, move the decimal point ${k===10?'one place':k===100?'two places':'three places'} to the left: ${fmtT(A)} ÷ ${k} = ${ans}.`)};
}
// ---- topic: כפל שבר בשבר ----
function fmFrac(cfg,kind){
  const b1=pick(cfg.den),a1=coprimeA(b1),b2=pick(cfg.den),a2=coprimeA(b2);
  const num=a1*a2,den=b1*b2,ans=optLabel(num,den);
  let text;
  if(kind==='word')text=tr(`בכיתה ${frac(a1,b1)} מהתלמידים הם בנים. ${frac(a2,b2)} מהבנים חובשים כובע. איזה חלק מכל הכיתה הם בנים שחובשים כובע?`,`In a class, ${frac(a1,b1)} of the students are boys. ${frac(a2,b2)} of the boys wear a hat. What fraction of the class are boys who wear a hat?`);
  else text=tr(`חשבו: ${frac(a1,b1)} × ${frac(a2,b2)} = ?`,`Calculate: ${frac(a1,b1)} × ${frac(a2,b2)} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[optLabel(a1+a2,b1+b2),optLabel(num,b1+b2),optLabel(a1+a2,den),optLabel(num,den+1),optLabel(den,num)])),answer:ans,
    explain:tr(`כופלים מונה במונה ומכנה במכנה: ${a1} × ${a2} = ${num}, ${b1} × ${b2} = ${den}. תוצאה: ${valStr(num,den)}.`,`Multiply numerator by numerator and denominator by denominator: ${a1} × ${a2} = ${num}, ${b1} × ${b2} = ${den}. Result: ${valStr(num,den)}.`)};
}
function fmMixed(cfg,kind){
  const b=pick(cfg.den),w=rnd(cfg.mixW[0],cfg.mixW[1]),a=coprimeA(b);
  const b2=pick(cfg.den),a2=coprimeA(b2);
  const imp=w*b+a,num=imp*a2,den=b*b2,ans=optLabel(num,den);
  let text;
  if(kind==='word')text=tr(`אורך חבל ${mixed(w,a,b)} מטר. השתמשו ב־${frac(a2,b2)} ממנו. בכמה מטרים השתמשו?`,`A rope is ${mixed(w,a,b)} meters long. ${frac(a2,b2)} of it was used. How many meters were used?`);
  else text=tr(`חשבו: ${mixed(w,a,b)} × ${frac(a2,b2)} = ?`,`Calculate: ${mixed(w,a,b)} × ${frac(a2,b2)} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[optLabel(w*a2,b2),optLabel(imp,den),optLabel(num,b),optLabel(num+1,den),optLabel(num,den+1)])),answer:ans,
    explain:tr(`הופכים לשבר מדומה: ${w} ו־${a}/${b} = ${imp}/${b}. כופלים: ${imp} × ${a2} = ${num}, ${b} × ${b2} = ${den}. תוצאה: ${valStr(num,den)}.`,`Change to an improper fraction: ${w} ${a}/${b} = ${imp}/${b}. Multiply: ${imp} × ${a2} = ${num}, ${b} × ${b2} = ${den}. Result: ${valStr(num,den)}.`)};
}
// ---- topic: חילוק שברים ----
function fdFrac(cfg,kind){
  const b1=pick(cfg.den),a1=coprimeA(b1),b2=pick(cfg.den),a2=coprimeA(b2);
  const num=a1*b2,den=b1*a2,ans=optLabel(num,den);
  let text;
  if(kind==='word')text=tr(`בבקבוק יש ${frac(a1,b1)} ליטר מיץ. כל מנה היא ${frac(a2,b2)} ליטר. כמה מנות יש בבקבוק?`,`A bottle has ${frac(a1,b1)} liter of juice. Each serving is ${frac(a2,b2)} liter. How many servings are in the bottle?`);
  else text=tr(`חשבו: ${frac(a1,b1)} ÷ ${frac(a2,b2)} = ?`,`Calculate: ${frac(a1,b1)} ÷ ${frac(a2,b2)} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[optLabel(a1*a2,b1*b2),optLabel(den,num),optLabel(a1+a2,b1+b2),optLabel(num,den+1),optLabel(a1*b2,b1*b2)])),answer:ans,
    explain:tr(`בחילוק שברים הופכים את השבר השני וכופלים: ${a1}/${b1} × ${b2}/${a2} = ${valStr(num,den)}.`,`To divide fractions, flip the second fraction and multiply: ${a1}/${b1} × ${b2}/${a2} = ${valStr(num,den)}.`)};
}
function fdWhole(cfg,kind){
  const b=pick(cfg.den),a=coprimeA(b);let n=rnd(2,cfg.wMax);if(kind==='word'&&a>1)n=a*rnd(1,2); // whole number of pieces
  const num=n*b,ans=optLabel(num,a);
  let text;
  if(kind==='word')text=tr(`סרט באורך ${n} מטר נחתך לחתיכות של ${frac(a,b)} מטר כל אחת. כמה חתיכות התקבלו?`,`A ribbon ${n} meters long was cut into pieces of ${frac(a,b)} meter each. How many pieces were made?`);
  else text=tr(`חשבו: ${n} ÷ ${frac(a,b)} = ?`,`Calculate: ${n} ÷ ${frac(a,b)} = ?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[optLabel(n*a,b),optLabel(num,a+1),optLabel(n,b),optLabel(num+1,a),optLabel(b,a)])),answer:ans,
    explain:tr(`מחלקים בשבר = כופלים בהופכי שלו: ${n} ÷ ${a}/${b} = ${n} × ${b}/${a} = ${valStr(num,a)}.`,`Dividing by a fraction = multiplying by its reciprocal: ${n} ÷ ${a}/${b} = ${n} × ${b}/${a} = ${valStr(num,a)}.`)};
}
// ---- topic: אחוזים — שינוי ומחיר מקורי ----
const PCT2=[5,10,20,25,50,75];
function pcChange(cfg,kind){
  const p=pick(PCT2),P=rnd(2,8+cfg.s)*20,delta=P*p/100,up=Math.random()<0.5;
  const ans=up?P+delta:P-delta,A=String(ans);
  let text;
  if(kind==='word')text=tr(`מחירו של משחק הוא ${P} שקלים. המחיר ${up?'עלה':'ירד'} ב־${p}%. מהו המחיר החדש?`,`A game costs ${P} shekels. The price ${up?'went up':'went down'} by ${p}%. What is the new price?`);
  else text=tr(`${up?'הגדילו':'הקטינו'} את המספר ${P} ב־${p}%. מהו המספר החדש?`,`${up?'Increase':'Decrease'} the number ${P} by ${p}%. What is the new number?`);
  const wrongs=[String(delta),String(up?P-delta:P+delta),String(ans+10),String(ans+20)];
  if(P-p>0)wrongs.push(String(P-p));
  return{text,options:makeOptions(A,uniqWrongs(A,wrongs)),answer:A,
    explain:tr(`${p}% מתוך ${P} הם ${delta}. ${up?'מוסיפים':'מחסרים'}: ${P} ${up?'+':'-'} ${delta} = ${ans}.`,`${p}% of ${P} is ${delta}. ${up?'Add':'Subtract'}: ${P} ${up?'+':'-'} ${delta} = ${ans}.`)};
}
function pcOrig(cfg,kind){
  const p=pick([10,20,25,50]),O=rnd(2,8+cfg.s)*20,F=O-O*p/100,A=String(O);
  let text;
  if(kind==='word')text=tr(`אחרי הנחה של ${p}%, מחיר חולצה הוא ${F} שקלים. מה היה המחיר המקורי?`,`After a ${p}% discount, a shirt costs ${F} shekels. What was the original price?`);
  else text=tr(`מספר הוקטן ב־${p}% והתקבל ${F}. מה היה המספר המקורי?`,`A number was decreased by ${p}% and the result was ${F}. What was the original number?`);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(F+Math.round(F*p/100)),String(F+p),String(O+20),String(O-20),String(F)])),answer:A,
    explain:tr(`${F} הם ${100-p}% מהמקורי (אחרי הנחה של ${p}%). המקורי: ${F} ÷ ${100-p} × 100 = ${O}. בדיקה: ${p}% מתוך ${O} הם ${O*p/100}, ו־${O} - ${O*p/100} = ${F}.`,`${F} is ${100-p}% of the original (after a ${p}% discount). The original: ${F} ÷ ${100-p} × 100 = ${O}. Check: ${p}% of ${O} is ${O*p/100}, and ${O} - ${O*p/100} = ${F}.`)};
}
function pcWhatChange(cfg,kind){
  const p=pick(PCT2),A0=rnd(2,10)*20,d=A0*p/100,up=Math.random()<0.5,B=up?A0+d:A0-d,A=p+'%';
  let text;
  if(kind==='word')text=tr(`מחיר מוצר השתנה מ־${A0} שקלים ל־${B} שקלים. בכמה אחוזים ${up?'עלה':'ירד'} המחיר?`,`A product's price changed from ${A0} shekels to ${B} shekels. By what percent did the price ${up?'go up':'go down'}?`);
  else text=tr(`המספר ${A0} ${up?'גדל':'קטן'} ל־${B}. בכמה אחוזים ${up?'גדל':'קטן'}?`,`The number ${A0} ${up?'grew':'shrank'} to ${B}. By what percent did it ${up?'grow':'shrink'}?`);
  return{text,options:makeOptions(A,uniqWrongs(A,[(p+10)+'%',(p>10?p-10:p+20)+'%',(100-p)+'%',d+'%'])),answer:A,
    explain:tr(`השינוי הוא ${d} מתוך ${A0}: ${d} ÷ ${A0} × 100 = ${p}%.`,`The change is ${d} out of ${A0}: ${d} ÷ ${A0} × 100 = ${p}%.`)};
}
// ================= booklet 18 generators =================
// ---- topic: יחס ----
function _ratioStr(a,b){return a+':'+b;}
function _coprimePair(maxV){let x,y,tries=0;do{x=rnd(2,maxV);y=rnd(2,maxV);tries++;}while(tries<60&&(x===y||gcd(x,y)>1));return[x,y];}
function rWrite(cfg,kind){
  const [x,y]=_coprimePair(cfg.s<=2?5:7);
  let text;
  if(kind==='word')text=pick([
    tr(`בקופסה יש ${x} כדורים אדומים ו־${y} כדורים כחולים. מה היחס בין מספר הכדורים האדומים למספר הכדורים הכחולים?`,`A box has ${x} red balls and ${y} blue balls. What is the ratio of the number of red balls to the number of blue balls?`),
    tr(`בכיתה יש ${x} בנים ו־${y} בנות. מה היחס בין מספר הבנים למספר הבנות?`,`A class has ${x} boys and ${y} girls. What is the ratio of the number of boys to the number of girls?`),
    tr(`בסלסלה יש ${x} תפוחים ו־${y} אגסים. מה היחס בין מספר התפוחים למספר האגסים?`,`A basket has ${x} apples and ${y} pears. What is the ratio of the number of apples to the number of pears?`)]);
  else text=tr(`כתבו את היחס בין ${x} ל־${y}.`,`Write the ratio of ${x} to ${y}.`);
  const ans=_ratioStr(x,y);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[_ratioStr(y,x),_ratioStr(x+1,y),_ratioStr(x,y+1),_ratioStr(Math.max(1,x-1),y),_ratioStr(x,Math.max(1,y-1))])),answer:ans,
    explain:tr(`היחס נכתב לפי הסדר שנשאל: קודם ${x} ואחר כך ${y} — לכן היחס הוא ${ans}.`,`A ratio is written in the order asked: first ${x} and then ${y} — so the ratio is ${ans}.`)};
}
function rSimplify(cfg,kind){
  const [x,y]=_coprimePair(7);
  const k=rnd(2,3+cfg.s),a=x*k,b=y*k;
  let text;
  if(kind==='word')text=pick([
    tr(`להכנת משקה מערבבים ${a} כוסות מים ו־${b} כוסות מיץ. מה היחס בין המים למיץ בצורתו המצומצמת ביותר?`,`To make a drink, you mix ${a} cups of water and ${b} cups of juice. What is the ratio of water to juice in simplest form?`),
    tr(`במתכון יש ${a} כפות קמח ו־${b} כפות סוכר. כתבו את היחס בין הקמח לסוכר בצורה המצומצמת ביותר.`,`A recipe has ${a} spoons of flour and ${b} spoons of sugar. Write the ratio of flour to sugar in simplest form.`)]);
  else text=tr(`צמצמו את היחס ${_ratioStr(a,b)} לצורתו הפשוטה ביותר.`,`Simplify the ratio ${_ratioStr(a,b)} to its simplest form.`);
  const ans=_ratioStr(x,y);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[_ratioStr(a,b),_ratioStr(y,x),_ratioStr(x+1,y),_ratioStr(x,y+1),_ratioStr(k,x)])),answer:ans,
    explain:tr(`מחלקים את שני המספרים באותו מספר — ${k}: ${a} ÷ ${k} = ${x} ו־${b} ÷ ${k} = ${y}. היחס המצומצם הוא ${ans}.`,`Divide both numbers by the same number — ${k}: ${a} ÷ ${k} = ${x} and ${b} ÷ ${k} = ${y}. The simplified ratio is ${ans}.`)};
}
function rPart(cfg,kind){
  const [x,y]=_coprimePair(6);
  const u=rnd(2,3+cfg.s),total=(x+y)*u,part=x*u;
  let text;
  if(kind==='word')text=pick([
    tr(`בכיתה היחס בין מספר הבנים למספר הבנות הוא ${_ratioStr(x,y)}. בכיתה ${total} תלמידים. כמה בנים יש בכיתה?`,`In a class, the ratio of boys to girls is ${_ratioStr(x,y)}. There are ${total} students in the class. How many boys are in the class?`),
    tr(`בשקית היחס בין כדורים אדומים לכדורים כחולים הוא ${_ratioStr(x,y)}. בשקית ${total} כדורים. כמה כדורים אדומים יש?`,`In a bag, the ratio of red balls to blue balls is ${_ratioStr(x,y)}. There are ${total} balls in the bag. How many red balls are there?`)]);
  else text=tr(`שני מספרים מתייחסים זה לזה כמו ${_ratioStr(x,y)}, וסכומם ${total}. מהו המספר הראשון?`,`Two numbers are in the ratio ${_ratioStr(x,y)}, and their sum is ${total}. What is the first number?`);
  const A=String(part);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(y*u),String(total),String(part+u),String(Math.max(1,part-u)),String(u)])),answer:A,
    explain:tr(`ביחס יש ${x}+${y} = ${x+y} חלקים. כל חלק שווה ${total} ÷ ${x+y} = ${u}. החלק הראשון: ${x} × ${u} = ${part}.`,`The ratio has ${x}+${y} = ${x+y} parts. Each part equals ${total} ÷ ${x+y} = ${u}. The first part: ${x} × ${u} = ${part}.`)};
}
function rFrac(cfg,kind){
  const [x,y]=_coprimePair(6);
  const ans=tr(`${x} מתוך ${x+y}`,`${x} out of ${x+y}`);
  let text;
  if(kind==='word')text=tr(`היחס בין מספר הכדורים האדומים למספר הכדורים הכחולים בשקית הוא ${_ratioStr(x,y)}. איזה חלק מכל הכדורים הם הכדורים האדומים?`,`The ratio of red balls to blue balls in a bag is ${_ratioStr(x,y)}. What part of all the balls are the red balls?`);
  else text=tr(`היחס בין שני חלקים הוא ${_ratioStr(x,y)}. איזה חלק מהשלם הוא החלק הראשון?`,`The ratio between two parts is ${_ratioStr(x,y)}. What part of the whole is the first part?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[tr(`${y} מתוך ${x+y}`,`${y} out of ${x+y}`),tr(`${x} מתוך ${y}`,`${x} out of ${y}`),tr(`${x+1} מתוך ${x+y}`,`${x+1} out of ${x+y}`),tr(`${x} מתוך ${x+y+1}`,`${x} out of ${x+y+1}`),tr(`${y} מתוך ${x}`,`${y} out of ${x}`)])),answer:ans,
    explain:tr(`השלם מורכב מ־${x}+${y} = ${x+y} חלקים, והחלק הראשון הוא ${x} מהם — כלומר ${ans}.`,`The whole is made of ${x}+${y} = ${x+y} parts, and the first part is ${x} of them — that is, ${ans}.`)};
}
// ---- topic: קנה מידה ומפות ----
function _fmtDist(cm){
  if(cm%100000===0)return (cm/100000)+tr(' ק״מ',' km');
  if(cm%100===0)return (cm/100)+tr(' מטר',' m');
  return cm+tr(' ס״מ',' cm');
}
function _scalePool(s){return s<=2?[10,50,100,200]:s<=4?[100,500,1000,5000,10000]:[1000,5000,10000,50000,100000];}
// word contexts [min real cm, max real cm, text]: only realistic sizes; null -> plain map question
function _scCtx(cm,list){const ok=list.filter(x=>cm>=x[0]&&cm<=x[1]);return ok.length?pick(ok)[2]:null;}
function scReal(cfg,kind){
  const scale=pick(_scalePool(cfg.s)),m=rnd(2,12+cfg.s*2),realCm=m*scale,ans=_fmtDist(realCm);
  let text=null;
  if(kind==='word')text=_scCtx(realCm,[
    [10000,1000000,tr(`במפה של העיר, המרחק בין בית הספר לספרייה הוא ${m} ס״מ. קנה המידה של המפה הוא 1:${scale}. מה המרחק האמיתי?`,`On a city map, the distance between the school and the library is ${m} cm. The map scale is 1:${scale}. What is the real distance?`)],
    [30000,3000000,tr(`במפת שבילי טיול, אורך השביל מהחניון למפל הוא ${m} ס״מ. קנה המידה של המפה הוא 1:${scale}. מה אורך השביל האמיתי?`,`On a hiking trail map, the trail from the parking lot to the waterfall is ${m} cm long. The map scale is 1:${scale}. How long is the real trail?`)],
    [200,10000,tr(`בתוכנית של חצר בית הספר, המרחק בין שני עצים הוא ${m} ס״מ. קנה המידה של התוכנית הוא 1:${scale}. מה המרחק האמיתי בין העצים?`,`On a plan of the schoolyard, the distance between two trees is ${m} cm. The plan's scale is 1:${scale}. What is the real distance between the trees?`)]]);
  if(!text)text=tr(`במפה בקנה מידה 1:${scale} נמדד מרחק של ${m} ס״מ. מה המרחק האמיתי?`,`On a map with a scale of 1:${scale}, a distance of ${m} cm was measured. What is the real distance?`);
  const wrongs=[_fmtDist(m*(scale*10)),_fmtDist((m+1)*scale),_fmtDist(Math.max(1,m-1)*scale)];
  if(scale>=100&&(m*(scale/10))%1===0)wrongs.push(_fmtDist(m*(scale/10)));
  return{text,options:makeOptions(ans,uniqWrongs(ans,wrongs)),answer:ans,
    explain:tr(`כל סנטימטר במפה שווה ל־${scale} ס״מ במציאות. ${m} × ${scale} = ${realCm} ס״מ${realCm%100===0?`, שהם ${ans}`:''}.`,`Each centimeter on the map equals ${scale} cm in real life. ${m} × ${scale} = ${realCm} cm${realCm%100===0?`, which is ${ans}`:''}.`)};
}
function scMap(cfg,kind){
  const scale=pick(_scalePool(cfg.s)),c=rnd(2,12+cfg.s*2),realCm=c*scale,realStr=_fmtDist(realCm),ans=c+tr(' ס״מ',' cm');
  let text=null;
  if(kind==='word')text=_scCtx(realCm,[
    [100000,4000000,tr(`המרחק האמיתי בין שני כפרים הוא ${realStr}. מה יהיה המרחק ביניהם במפה בקנה מידה 1:${scale}?`,`The real distance between two villages is ${realStr}. What will the distance between them be on a map with a scale of 1:${scale}?`)],
    [9000,12000,tr(`אורך מגרש כדורגל אמיתי הוא ${realStr}. מה יהיה אורכו בשרטוט בקנה מידה 1:${scale}?`,`A real soccer field is ${realStr} long. How long will it be in a drawing with a scale of 1:${scale}?`)],
    [500,10000,tr(`גובהו האמיתי של בניין הוא ${realStr}. מה יהיה גובהו בדגם בקנה מידה 1:${scale}?`,`A building is really ${realStr} tall. How tall will it be in a model with a scale of 1:${scale}?`)],
    [200,1200,tr(`אורך חדר אמיתי הוא ${realStr}. מה יהיה אורכו בתוכנית בקנה מידה 1:${scale}?`,`A real room is ${realStr} long. How long will it be on a plan with a scale of 1:${scale}?`)],
    [10000,300000,tr(`אורך רחוב אמיתי הוא ${realStr}. מה יהיה אורכו במפה בקנה מידה 1:${scale}?`,`A real street is ${realStr} long. How long will it be on a map with a scale of 1:${scale}?`)]]);
  if(!text)text=tr(`מרחק אמיתי של ${realStr} מיוצג במפה בקנה מידה 1:${scale}. מה אורך הקטע במפה?`,`A real distance of ${realStr} is shown on a map with a scale of 1:${scale}. How long is the segment on the map?`);
  return{text,options:makeOptions(ans,uniqWrongs(ans,[(c+1)+tr(' ס״מ',' cm'),(c+2)+tr(' ס״מ',' cm'),Math.max(1,c-1)+tr(' ס״מ',' cm'),Math.max(1,c-2)+tr(' ס״מ',' cm'),(c*2)+tr(' ס״מ',' cm')])),answer:ans,
    explain:tr(`מחלקים את המרחק האמיתי בקנה המידה: ${realCm} ÷ ${scale} = ${c} ס״מ במפה.`,`Divide the real distance by the scale: ${realCm} ÷ ${scale} = ${c} cm on the map.`)};
}
function scScale(cfg,kind){
  const scale=pick(_scalePool(cfg.s)),m=rnd(2,9+cfg.s),realCm=m*scale,realStr=_fmtDist(realCm),ans='1:'+scale;
  let text=null;
  if(kind==='word')text=_scCtx(realCm,[
    [500,10000,tr(`בדגם של בניין, גובה של ${m} ס״מ בדגם מייצג גובה אמיתי של ${realStr}. מה קנה המידה של הדגם?`,`In a model of a building, a height of ${m} cm in the model stands for a real height of ${realStr}. What is the scale of the model?`)],
    [300,500,tr(`בדגם של מכונית, אורך של ${m} ס״מ בדגם מייצג אורך אמיתי של ${realStr}. מה קנה המידה של הדגם?`,`In a model of a car, a length of ${m} cm in the model stands for a real length of ${realStr}. What is the scale of the model?`)],
    [200,1200,tr(`בתוכנית של חדר, אורך של ${m} ס״מ בתוכנית מייצג אורך אמיתי של ${realStr}. מה קנה המידה של התוכנית?`,`On a plan of a room, a length of ${m} cm on the plan stands for a real length of ${realStr}. What is the scale of the plan?`)]]);
  if(!text)text=tr(`במפה, קטע של ${m} ס״מ מייצג ${realStr} במציאות. מה קנה המידה של המפה?`,`On a map, a segment of ${m} cm stands for ${realStr} in real life. What is the scale of the map?`);
  const others=_scalePool(cfg.s).concat([scale*10,scale/10]).filter(v=>v!==scale&&v>=10);
  return{text,options:makeOptions(ans,uniqWrongs(ans,others.map(v=>'1:'+v))),answer:ans,
    explain:tr(`המרחק האמיתי בסנטימטרים הוא ${realCm}. ${realCm} ÷ ${m} = ${scale} — כלומר כל ס״מ אחד מייצג ${scale} ס״מ: קנה המידה הוא ${ans}.`,`The real distance in centimeters is ${realCm}. ${realCm} ÷ ${m} = ${scale} — so each 1 cm stands for ${scale} cm: the scale is ${ans}.`)};
}
// ---- topic: מספרים מכוונים ----
function _sgOp(n){return n<0?'('+n+')':String(n);}
function iCmp(cfg,kind){
  const mag=6+cfg.s*3;
  const set=new Set();
  while(set.size<4){const v=rnd(-mag,mag);if(v!==0)set.add(v);}
  const vals=[...set];
  const askMax=Math.random()<0.5;
  const target=askMax?Math.max(...vals):Math.min(...vals);
  let text;
  if(kind==='word'){
    const cities=[tr('ירושלים','Jerusalem'),tr('צפת','Safed'),tr('אילת','Eilat'),tr('חיפה','Haifa')];
    text=tr(`אלה טמפרטורות שנמדדו בבוקר חורפי (במעלות): ${cities.slice(0,vals.length).map((c,i)=>c+' '+vals[i]).join(', ')}. באיזו עיר נמדדה הטמפרטורה ה${askMax?'גבוהה':'נמוכה'} ביותר? (כתבו את הטמפרטורה)`,`These temperatures were measured on a winter morning (in degrees): ${cities.slice(0,vals.length).map((c,i)=>c+' '+vals[i]).join(', ')}. In which city was the ${askMax?'highest':'lowest'} temperature measured? (write the temperature)`);
  }else text=tr(`בין המספרים: ${vals.join(', ')} — איזה מספר הוא ה${askMax?'גדול':'קטן'} ביותר?`,`Of the numbers ${vals.join(', ')} — which number is the ${askMax?'biggest':'smallest'}?`);
  const A=String(target);
  const others=vals.filter(v=>v!==target).map(String);
  return{text,options:makeOptions(A,uniqWrongs(A,others.concat(['0']))),answer:A,
    explain:tr(`על ישר המספרים, ככל שהמספר ימני יותר הוא גדול יותר. הסדר מהקטן לגדול: ${[...vals].sort((a,b)=>a-b).join(', ')}. לכן ה${askMax?'גדול':'קטן'} ביותר הוא ${A}.`,`On the number line, the farther right a number is, the bigger it is. From smallest to largest: ${[...vals].sort((a,b)=>a-b).join(', ')}. So the ${askMax?'biggest':'smallest'} is ${A}.`)};
}
function iOpp(cfg,kind){
  const mag=6+cfg.s*3;
  let n=rnd(2,mag);if(Math.random()<0.5)n=-n;
  const mode=Math.random()<0.5?'opp':'dist';
  let text,A,wrongs,explain;
  if(mode==='opp'){
    if(kind==='word')text=n<0?tr(`הטמפרטורה עכשיו היא ${n} מעלות (מתחת לאפס). מהו המספר הנגדי של ${n}?`,`The temperature now is ${n} degrees (below zero). What is the opposite of ${n}?`):tr(`דנה עלתה לקומה ${n}. מהו המספר הנגדי של ${n}?`,`Dana went up to floor ${n}. What is the opposite of ${n}?`);
    else text=tr(`מהו המספר הנגדי של ${n}?`,`What is the opposite of ${n}?`);
    A=String(-n);
    wrongs=[String(n),String(-n+1),String(-n-1),String(Math.abs(n)+1)].map(String);
    explain=tr(`מספרים נגדיים נמצאים במרחק שווה מאפס, בצדדים מנוגדים. הנגדי של ${n} הוא ${A}.`,`Opposite numbers are the same distance from zero, on opposite sides. The opposite of ${n} is ${A}.`);
  }else{
    const mm=-Math.abs(n);
    if(kind==='word')text=tr(`מעלית ירדה לקומה ${mm} (מתחת לכניסה). מה המרחק של הקומה הזו מקומה 0?`,`An elevator went down to floor ${mm} (below the entrance). How far is this floor from floor 0?`);
    else text=tr(`מה המרחק של המספר ${n} מאפס?`,`What is the distance of the number ${n} from zero?`);
    A=String(Math.abs(n));
    wrongs=[String(n),String(Math.abs(n)+1),String(Math.abs(n)+2),String(Math.abs(n)-1>0?Math.abs(n)-1:Math.abs(n)+3)];
    explain=tr(`המרחק מאפס תמיד חיובי: המרחק של ${kind==='word'?mm:n} מאפס הוא ${A}.`,`Distance from zero is always positive: the distance of ${kind==='word'?mm:n} from zero is ${A}.`);
  }
  return{text,options:makeOptions(A,uniqWrongs(A,wrongs)),answer:A,explain};
}
function iAddSub(cfg,kind){
  const mag=5+cfg.s*3;
  let a=rnd(-mag,mag),b=rnd(-mag,mag);
  if(a===0)a=3;if(b===0)b=-4;
  const sub=Math.random()<0.5,ans=sub?a-b:a+b;
  let text;
  if(kind==='word'){
    if(!sub){
      const start=rnd(-8,10),chg=rnd(2,15),a2=start,b2=chg;
      const r=a2+b2;
      text=tr(`בבוקר הייתה הטמפרטורה ${a2===1?'מעלה אחת':a2+' מעלות'}. במהלך היום היא עלתה ב־${b2} מעלות. מה הטמפרטורה עכשיו?`,`In the morning the temperature was ${a2} ${a2===1||a2===-1?'degree':'degrees'}. During the day it rose by ${b2} degrees. What is the temperature now?`);
      const A2=String(r);
      return{text,options:makeOptions(A2,uniqWrongs(A2,[String(r+1),String(r-1),String(r+2),String(a2-b2)])),answer:A2,
        explain:tr(`עלייה פירושה חיבור: ${a2} + ${b2} = ${r}.`,`Rising means adding: ${a2} + ${b2} = ${r}.`)};
    }
    const start=rnd(0,12),drop=rnd(3,16),r=start-drop;
    text=tr(`בערב הייתה הטמפרטורה ${start===1?'מעלה אחת':start+' מעלות'}. בלילה היא ירדה ב־${drop} מעלות. מה הטמפרטורה עכשיו? (מספר שלילי פירושו מתחת לאפס)`,`In the evening the temperature was ${start} ${start===1?'degree':'degrees'}. At night it dropped by ${drop} degrees. What is the temperature now? (a negative number means below zero)`);
    const A2=String(r);
    return{text,options:makeOptions(A2,uniqWrongs(A2,[String(r+1),String(r-1),String(r+2),String(-r)])),answer:A2,
      explain:tr(`ירידה פירושה חיסור: ${start} - ${drop} = ${r}${r<0?' — כלומר '+(r===-1?'מעלה אחת':-r+' מעלות')+' מתחת לאפס':''}.`,`Dropping means subtracting: ${start} - ${drop} = ${r}${r<0?' — that is, '+(r===-1?'1 degree':-r+' degrees')+' below zero':''}.`)};
  }
  text=tr(`חשבו: <bdi class="m">${_sgOp(a)} ${sub?'-':'+'} ${_sgOp(b)} = ?</bdi>`,`Calculate: <bdi class="m">${_sgOp(a)} ${sub?'-':'+'} ${_sgOp(b)} = ?</bdi>`);
  const other=sub?a+b:a-b;
  const A=String(ans);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(ans+1),String(ans-1),String(ans+2),String(other),String(-ans)])),answer:A,
    explain:tr(`נעים על ישר המספרים: מתחילים ב־${a} וזזים ${sub?(b<0?'ימינה (חיסור של שלילי)':'שמאלה'):(b<0?'שמאלה':'ימינה')} ${Math.abs(b)===1?'צעד אחד':Math.abs(b)+' צעדים'} — מגיעים ל־${A}. בדיקה: ${_sgOp(a)} ${sub?'-':'+'} ${_sgOp(b)} = ${A}.`,`Move along the number line: start at ${a} and move ${sub?(b<0?'right (subtracting a negative)':'left'):(b<0?'left':'right')} ${Math.abs(b)} ${Math.abs(b)===1?'step':'steps'} — you reach ${A}. Check: ${_sgOp(a)} ${sub?'-':'+'} ${_sgOp(b)} = ${A}.`)};
}
// ---- topic: חזקות ושורשים ----
function pwCalc(cfg,kind){
  const cube=Math.random()<0.35;
  const base=cube?rnd(2,5+Math.floor(cfg.s/2)):rnd(2,9+cfg.s);
  const exp=cube?3:2,ans=base**exp,A=String(ans);
  let text;
  if(kind==='word'){
    if(exp===2)text=pick([tr(`צלע ריבוע היא ${base} ס״מ. מה שטח הריבוע (בסמ״ר)?`,`The side of a square is ${base} cm. What is the area of the square (in sq cm)?`),tr(`לוח משחק ריבועי מחולק למשבצות: ${base} שורות ו־${base} עמודות. כמה משבצות יש בלוח?`,`A square game board is divided into squares: ${base} rows and ${base} columns. How many squares are on the board?`)]);
    else text=pick([tr(`צלע קובייה היא ${base} ס״מ. מה נפח הקובייה (בסמ״ק)?`,`The edge of a cube is ${base} cm. What is the volume of the cube (in cubic cm)?`),tr(`ארגז בצורת קובייה שצלעה ${base} ס״מ. מה נפח הארגז (בסמ״ק)?`,`A box shaped like a cube has an edge of ${base} cm. What is the volume of the box (in cubic cm)?`)]);
  }else text=tr(`חשבו: ${base}<sup>${exp}</sup> = ?`,`Calculate: ${base}<sup>${exp}</sup> = ?`);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(base*exp),String(base+exp),String((base+1)**exp),String((base-1)**exp),String(ans+base)])),answer:A,
    explain:tr(`${base}<sup>${exp}</sup> פירושו ${Array(exp).fill(base).join(' × ')} = ${ans}.${exp===2&&kind==='word'?' שטח ריבוע הוא צלע × צלע.':''}${exp===3&&kind==='word'?' נפח קובייה הוא צלע × צלע × צלע.':''}`,`${base}<sup>${exp}</sup> means ${Array(exp).fill(base).join(' × ')} = ${ans}.${exp===2&&kind==='word'?' The area of a square is side × side.':''}${exp===3&&kind==='word'?' The volume of a cube is edge × edge × edge.':''}`)};
}
function pwRoot(cfg,kind){
  const n=rnd(3,11+cfg.s),sq=n*n,A=String(n);
  let text;
  if(kind==='word')text=pick([tr(`שטח גינה ריבועית הוא ${sq} מ״ר. מה אורך הצלע של הגינה (במטרים)?`,`A square garden has an area of ${sq} square meters. How long is a side of the garden (in meters)?`),tr(`שטח ריבוע הוא ${sq} סמ״ר. מה אורך צלעו (בס״מ)?`,`A square has an area of ${sq} sq cm. How long is its side (in cm)?`)]);
  else text=pick([tr(`מהו השורש הריבועי של ${sq}?`,`What is the square root of ${sq}?`),tr(`איזה מספר, כשכופלים אותו בעצמו, מתקבל ${sq}?`,`Which number, multiplied by itself, gives ${sq}?`)]);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(n+1),String(n+2),String(n-1),String(Math.round(sq/2)),String(n+3)])),answer:A,
    explain:tr(`מחפשים מספר שכפולו בעצמו נותן ${sq}: ${n} × ${n} = ${sq}. לכן השורש הריבועי של ${sq} הוא ${n}.`,`Look for a number that, multiplied by itself, gives ${sq}: ${n} × ${n} = ${sq}. So the square root of ${sq} is ${n}.`)};
}
function pwCmp(cfg,kind){
  let forms=[],tries=0;
  do{
    tries++;
    const b1=rnd(2,11),b2=rnd(2,7),b3=rnd(3,13),b4=rnd(2,11);
    forms=[
      {s:`${b1}²`,v:b1*b1},
      {s:`${b2}³`,v:b2**3},
      {s:`${b3} × ${b3}`,v:b3*b3},
      {s:`${b4}²`,v:b4*b4}
    ];
  }while(tries<80&&new Set(forms.map(f=>f.v)).size<4);
  const best=forms.reduce((m,f)=>f.v>m.v?f:m,forms[0]);
  let text;
  if(kind==='word')text=tr(`ארבעה תלמידים חישבו ביטויים שונים. איזה ביטוי נותן את הערך הגדול ביותר?`,`Four students worked out different expressions. Which expression has the greatest value?`);
  else text=tr(`איזה ביטוי נותן את הערך הגדול ביותר?`,`Which expression has the greatest value?`);
  const A=best.s;
  return{text,options:makeOptions(A,uniqWrongs(A,forms.map(f=>f.s))),answer:A,
    explain:tr(`מחשבים כל ביטוי: ${forms.map(f=>f.s+' = '+f.v).join(' ; ')}. הערך הגדול ביותר הוא ${best.v}.`,`Work out each expression: ${forms.map(f=>f.s+' = '+f.v).join(' ; ')}. The greatest value is ${best.v}.`)};
}
function pwMix(cfg,kind){
  const b=rnd(2,9+cfg.s),form=rnd(0,2);
  const c=form===1?rnd(2,Math.max(3,b*b-2)):rnd(2,20+cfg.s*3);
  let expr,ans;
  if(form===0){expr=`${b}² + ${c}`;ans=b*b+c;}
  else if(form===1){expr=`${b}² - ${c}`;ans=b*b-c;}
  else{expr=`${c} + ${b}³`;ans=c+b**3;}
  let text;
  if(kind==='word')text=tr(`בחנות חישבו את הביטוי ${expr}. מה ערכו?`,`At a store, someone worked out the expression ${expr}. What is its value?`);
  else text=tr(`חשבו: ${expr} = ?`,`Calculate: ${expr} = ?`);
  const A=String(ans);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(ans+2),String(ans-2),String(ans+10),String(b*b),String(ans+b)].filter(w=>w[0]!=='-'))),answer:A,
    explain:tr(`קודם מחשבים את החזקה: ${form===2?b+'³ = '+b**3:b+'² = '+b*b}. אחר כך: ${expr} = ${ans}.`,`First work out the power: ${form===2?b+'³ = '+b**3:b+'² = '+b*b}. Then: ${expr} = ${ans}.`)};
}
// ---- topic: ממוצע ----
function _avgSet(A,n,spread){
  const offs=[];
  if(n===3){const d=rnd(1,spread);offs.push(-d,0,d);}
  else if(n===4){const d=rnd(1,spread),e=rnd(1,spread);offs.push(-d,d,-e,e);}
  else{const d=rnd(1,spread),e=rnd(1,spread);offs.push(-d,0,d,-e,e);}
  for(let i=offs.length-1;i>0;i--){const j=rnd(0,i);const t=offs[i];offs[i]=offs[j];offs[j]=t;}
  return offs.map(o=>A+o);
}
function avCalc(cfg,kind){
  const n=cfg.s>=7?5:cfg.s>=4?4:3;
  const fam=pick(['grades','nums','cm']);
  let A,vals,ans,unit='',ctx='';
  if(fam==='grades'){A=rnd(74,92);vals=_avgSet(A,n,7);ctx=tr('ציונים','grades');}
  else if(fam==='cm'){A=rnd(132,158);vals=_avgSet(A,n,6);ctx=tr('גבהים בס״מ','heights in cm');}
  else{A=rnd(12,60);vals=_avgSet(A,n,9);ctx=tr('מספרים','numbers');}
  ans=String(A);
  let text;
  if(kind==='word'){
    if(fam==='grades')text=tr(`אלה הציונים של נועם בחשבון: ${vals.join(', ')}. מה ממוצע הציונים שלו?`,`These are Noam's math grades: ${vals.join(', ')}. What is his average grade?`);
    else if(fam==='cm')text=tr(`מדדו את הגבהים של ${n} ילדים (בס״מ): ${vals.join(', ')}. מה הגובה הממוצע?`,`The heights of ${n} kids were measured (in cm): ${vals.join(', ')}. What is the average height?`);
    else text=tr(`בסלסלה ספרו תפוחים במשך ${n} ימים: ${vals.join(', ')} ביום. מה הממוצע ליום?`,`Apples in a basket were counted for ${n} days: ${vals.join(', ')} per day. What is the average per day?`);
  }else text=tr(`מה הממוצע של המספרים: ${vals.join(', ')}?`,`What is the average of these numbers: ${vals.join(', ')}?`);
  const sorted=[...vals].sort((a,b)=>a-b),mid=sorted[Math.floor(n/2)];
  return{text,options:makeOptions(ans,uniqWrongs(ans,[String(A+1),String(A-1),String(A+2),String(mid),String(Math.max(...vals))])),answer:ans,
    explain:tr(`מחברים את כל הערכים: ${vals.join(' + ')} = ${vals.reduce((s,v)=>s+v,0)}. מחלקים במספר הערכים (${n}): ${vals.reduce((s,v)=>s+v,0)} ÷ ${n} = ${A}.`,`Add all the values: ${vals.join(' + ')} = ${vals.reduce((s,v)=>s+v,0)}. Divide by the number of values (${n}): ${vals.reduce((s,v)=>s+v,0)} ÷ ${n} = ${A}.`)};
}
function avTotal(cfg,kind){
  let n1,n2,A1,C,tries=0,A2;
  do{
    const pair=pick([[10,10],[10,30],[20,20],[10,20],[20,10],[30,10]]);
    n1=pair[0];n2=pair[1];C=rnd(70,92);A1=C+rnd(-6,6);
    A2=(C*(n1+n2)-n1*A1)/n2;tries++;
  }while(tries<60&&(!Number.isInteger(A2)||A2<50||A2>100||A2===A1));
  if(!Number.isInteger(A2)){n1=10;n2=10;C=80;A1=76;A2=84;}
  const A=String(C);
  let text;
  if(kind==='word')text=tr(`בכיתה א׳ יש ${n1} תלמידים והממוצע שלהם במבחן הוא ${A1}. בכיתה ב׳ יש ${n2} תלמידים והממוצע שלהם הוא ${A2}. מה הממוצע של שתי הכיתות יחד?`,`Class A has ${n1} students, and their test average is ${A1}. Class B has ${n2} students, and their average is ${A2}. What is the average of both classes together?`);
  else text=tr(`קבוצה של ${n1} תלמידים קיבלה ממוצע ${A1}, וקבוצה של ${n2} תלמידים קיבלה ממוצע ${A2}. מה הממוצע המשותף של כולם?`,`A group of ${n1} students got an average of ${A1}, and a group of ${n2} students got an average of ${A2}. What is the combined average of everyone?`);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(Math.round((A1+A2)/2)),String(A1),String(A2),String(C+1),String(C-1)])),answer:A,
    explain:tr(`ממוצע משוקלל: סכום הציונים הוא ${n1} × ${A1} + ${n2} × ${A2} = ${n1*A1+n2*A2}. מחלקים במספר התלמידים (${n1+n2}): ${n1*A1+n2*A2} ÷ ${n1+n2} = ${C}. שימו לב: לא תמיד הממוצע המשותף הוא בדיוק באמצע בין שני הממוצעים!`,`Weighted average: the sum of the grades is ${n1} × ${A1} + ${n2} × ${A2} = ${n1*A1+n2*A2}. Divide by the number of students (${n1+n2}): ${n1*A1+n2*A2} ÷ ${n1+n2} = ${C}. Notice: the combined average is not always exactly halfway between the two averages!`)};
}
function avMissingValue(cfg,kind){
  const n=4,A=rnd(74,92);
  const given=_avgSet(A,n,7).slice(0,3);
  const miss=n*A-given.reduce((s,v)=>s+v,0);
  let text;
  if(kind==='word')text=tr(`הממוצע של ${n} מבחנים של דנה הוא ${A}. בשלושה מבחנים היא קיבלה: ${given.join(', ')}. מה הציון במבחן הרביעי?`,`Dana's average on ${n} tests is ${A}. On three of the tests she got: ${given.join(', ')}. What was her grade on the fourth test?`);
  else text=tr(`הממוצע של ${n} מספרים הוא ${A}. שלושה מהם הם: ${given.join(', ')}. מה המספר הרביעי?`,`The average of ${n} numbers is ${A}. Three of them are: ${given.join(', ')}. What is the fourth number?`);
  const Ans=String(miss);
  return{text,options:makeOptions(Ans,uniqWrongs(Ans,[String(A),String(miss+2),String(miss-2),String(miss+5),String(given[0])])),answer:Ans,
    explain:tr(`סכום כל ${n} הערכים חייב להיות ${n} × ${A} = ${n*A}. סכום השלושה הידועים הוא ${given.reduce((s,v)=>s+v,0)}. הערך החסר: ${n*A} - ${given.reduce((s,v)=>s+v,0)} = ${miss}.`,`The sum of all ${n} values must be ${n} × ${A} = ${n*A}. The sum of the three known values is ${given.reduce((s,v)=>s+v,0)}. The missing value: ${n*A} - ${given.reduce((s,v)=>s+v,0)} = ${miss}.`)};
}
// ---- topic: הסתברות ----
const PB_CERTAIN=[
 tr('שקית שבה רק כדורים אדומים — להוציא כדור אדום','A bag with only red balls — pulling out a red ball'),
 tr('זריקת קובייה רגילה — לקבל מספר בין 1 ל־6','Rolling a regular die — getting a number from 1 to 6'),
 tr('אחרי יום רביעי בשבוע מגיע יום חמישי','After Wednesday comes Thursday'),
 tr('מטבע שייפול על שולחן — יראה את אחד משני צדדיו','A coin that falls on a table — showing one of its two sides'),
 tr('שקית עם 5 כדורים כחולים בלבד — להוציא כדור כחול','A bag with only 5 blue balls — pulling out a blue ball')];
const PB_IMPOSSIBLE=[
 tr('זריקת קובייה רגילה — לקבל את המספר 9','Rolling a regular die — getting the number 9'),
 tr('שקית עם כדורים כחולים בלבד — להוציא כדור ירוק','A bag with only blue balls — pulling out a green ball'),
 tr('קופסה עם כדורים לבנים בלבד — להוציא כדור שחור','A box with only white balls — pulling out a black ball'),
 tr('מספר שמסתיים בספרה 5 — להיות מספר זוגי','A number that ends in the digit 5 — being an even number'),
 tr('זריקת מטבע אחד — לקבל שלושה צדדים בבת אחת','Tossing one coin — getting three sides at once')];
const PB_POSSIBLE=[
 tr('זריקת קובייה רגילה — לקבל את המספר 4','Rolling a regular die — getting the number 4'),
 tr('שקית עם כדורים אדומים וכחולים — להוציא כדור אדום','A bag with red and blue balls — pulling out a red ball'),
 tr('זריקת קובייה רגילה — לקבל מספר זוגי','Rolling a regular die — getting an even number'),
 tr('שקית עם כדורים ירוקים וצהובים — להוציא כדור צהוב','A bag with green and yellow balls — pulling out a yellow ball'),
 tr('קופסה עם 3 כדורים שחורים וכדור לבן אחד — להוציא כדור לבן','A box with 3 black balls and one white ball — pulling out a white ball')];
function pbClass(cfg,kind){
  const cats=[[tr('ודאי','certain'),PB_CERTAIN],[tr('בלתי אפשרי','impossible'),PB_IMPOSSIBLE],[tr('אפשרי','possible'),PB_POSSIBLE]];
  const ci=rnd(0,2),cat=cats[ci][0];
  const right=pick(cats[ci][1]);
  const wrongPool=cats.filter((c,i)=>i!==ci).flatMap(c=>c[1]).filter(s=>s!==right);
  const wrongs=[];const seen=new Set([right]);
  while(wrongs.length<3){const w=pick(wrongPool);if(!seen.has(w)){seen.add(w);wrongs.push(w);}}
  const text=tr(`איזה אירוע הוא ${cat}?`,`Which event is ${cat}?`);
  return{text,options:makeOptions(right,wrongs),answer:right,
    explain:tr(`האירוע "${right}" הוא ${cat}: ${ci===0?'הוא יקרה תמיד, בכל ניסיון':ci===1?'הוא לא יכול לקרות אף פעם':'הוא יכול לקרות, אבל לא חייב לקרות'}.`,`The event "${right}" is ${cat}: ${ci===0?'it will always happen, every time you try':ci===1?'it can never happen':'it can happen, but it does not have to'}.`)};
}
function pbFrac(cfg,kind){
  const t=rnd(4,10+cfg.s),f=rnd(1,t-1),g=gcd(f,t),ans=tr(`${f/g} מתוך ${t/g}`,`${f/g} out of ${t/g}`);
  let text;
  const scen=pick(['bag','dice','spin']);
  if(scen==='dice'){
    const thr=pick([4,3,2]);const fav=6-thr;
    const gg=gcd(fav,6),a2=tr(`${fav/gg} מתוך ${6/gg}`,`${fav/gg} out of ${6/gg}`);
    text=tr(`זורקים קובייה רגילה. מה ההסתברות לקבל מספר גדול מ־${thr}?`,`You roll a regular die. What is the probability of getting a number greater than ${thr}?`);
    const cands=[tr(`${fav+1} מתוך 6`,`${fav+1} out of 6`),tr(`${fav} מתוך 5`,`${fav} out of 5`),tr(`${thr} מתוך 6`,`${thr} out of 6`),tr(`${fav-1>0?fav-1:1} מתוך 6`,`${fav-1>0?fav-1:1} out of 6`)];
    return{text,options:makeOptions(a2,uniqWrongs(a2,cands.filter(c=>{const pp=c.split(tr(' מתוך ',' out of '));return (+pp[0])/(+pp[1])!==fav/6;}))),answer:a2,
      explain:tr(`המספרים הגדולים מ־${thr} הם ${Array.from({length:fav},(_,i)=>thr+1+i).join(', ')} — ${fav} אפשרויות מתוך 6. אחרי צמצום: ${a2}.`,`The numbers greater than ${thr} are ${Array.from({length:fav},(_,i)=>thr+1+i).join(', ')} — ${fav} outcomes out of 6. After simplifying: ${a2}.`)};
  }
  if(scen==='spin'){
    text=tr(`גלגל מזל מחולק ל־${t} חלקים שווים, ו־${f} מהם צבועים בכחול. מסובבים את הגלגל. מה ההסתברות שהוא ייעצר על כחול?`,`A spinner is divided into ${t} equal parts, and ${f} of them ${f===1?'is':'are'} blue. You spin it. What is the probability that it stops on blue?`);
  }else{
    text=kind==='word'?tr(`בשקית יש ${t} כדורים: ${f===1?'כדור אדום אחד':f+' אדומים'} והשאר כחולים. מוציאים כדור אחד בלי להסתכל. מה ההסתברות שייצא כדור אדום?`,`A bag has ${t} balls: ${f===1?'one red ball':f+' red'} and the rest are blue. You pull out one ball without looking. What is the probability of getting a red ball?`)
      :tr(`בשקית ${t} כדורים, ${f} מהם אדומים. מה ההסתברות להוציא כדור אדום?`,`A bag has ${t} balls, and ${f} of them ${f===1?'is':'are'} red. What is the probability of pulling out a red ball?`);
  }
  const candRaw=[tr(`${f+1} מתוך ${t}`,`${f+1} out of ${t}`),tr(`${f} מתוך ${t+1}`,`${f} out of ${t+1}`),tr(`${t-f} מתוך ${t}`,`${t-f} out of ${t}`),tr(`${f+1} מתוך ${t+1}`,`${f+1} out of ${t+1}`),tr(`${Math.max(1,f-1)} מתוך ${t}`,`${Math.max(1,f-1)} out of ${t}`)];
  const wrongs=candRaw.filter(c=>{const pp=c.split(tr(' מתוך ',' out of '));return Math.abs((+pp[0])/(+pp[1])-f/t)>1e-9;});
  return{text,options:makeOptions(ans,uniqWrongs(ans,wrongs)),answer:ans,
    explain:tr(`ההסתברות היא מספר התוצאות הרצויות (${f}) מתוך כל התוצאות האפשריות (${t})${g>1?`, ואחרי צמצום ב־${g}`:''}: ${ans}.`,`The probability is the number of wanted outcomes (${f}) out of all possible outcomes (${t})${g>1?`, and after simplifying by ${g}`:''}: ${ans}.`)};
}
function pbCmp(cfg,kind){
  let f1,t1,f2,t2,tries=0,equal=false;
  do{
    t1=rnd(4,10);f1=rnd(1,t1-1);t2=rnd(4,10);f2=rnd(1,t2-1);tries++;
    equal=(f1*t2===f2*t1);
  }while(tries<50&&f1/t1===f2/t2&&Math.random()<0.7);
  equal=(f1*t2===f2*t1);
  let ans;
  if(equal)ans=tr('ההסתברות שווה בשתי השקיות','The probability is the same in both bags');
  else ans=f1/t1>f2/t2?tr('שקית א׳','Bag A'):tr('שקית ב׳','Bag B');
  const text=kind==='word'
    ?tr(`בשקית א׳ יש ${t1} כדורים, ${f1} מהם אדומים. בשקית ב׳ יש ${t2} כדורים, ${f2} מהם אדומים. מאיזו שקית ההסתברות להוציא כדור אדום גדולה יותר?`,`Bag A has ${t1} balls, and ${f1} of them ${f1===1?'is':'are'} red. Bag B has ${t2} balls, and ${f2} of them ${f2===1?'is':'are'} red. From which bag is the probability of pulling out a red ball greater?`)
    :tr(`שקית א׳: ${f1===1?'אדום אחד':f1+' אדומים'} מתוך ${t1}. שקית ב׳: ${f2===1?'אדום אחד':f2+' אדומים'} מתוך ${t2}. באיזו שקית ההסתברות להוציא אדום גדולה יותר?`,`Bag A: ${f1===1?'one red':f1+' red'} out of ${t1}. Bag B: ${f2===1?'one red':f2+' red'} out of ${t2}. In which bag is the probability of pulling out a red ball greater?`);
  const allOpts=[tr('שקית א׳','Bag A'),tr('שקית ב׳','Bag B'),tr('ההסתברות שווה בשתי השקיות','The probability is the same in both bags')];
  return{text,options:makeOptions(ans,uniqWrongs(ans,allOpts)),answer:ans,
    explain:tr(`שקית א׳: ${f1} מתוך ${t1}. שקית ב׳: ${f2} מתוך ${t2}. ${equal?'שני השברים שווים אחרי צמצום — ההסתברות שווה.':(f1/t1>f2/t2?'החלק האדום בשקית א׳ גדול יותר.':'החלק האדום בשקית ב׳ גדול יותר.')}`,`Bag A: ${f1} out of ${t1}. Bag B: ${f2} out of ${t2}. ${equal?'The two fractions are equal after simplifying — the probability is the same.':(f1/t1>f2/t2?'The red part in bag A is bigger.':'The red part in bag B is bigger.')}`)};
}
// ---- topic: חזרה משולבת ----
function mxShop(cfg,kind){
  const P=rnd(3,10+cfg.s)*20,p=pick([10,20,25,50]),d=P*p/100,pay=P-d;
  const note=pay<200?200:500,change=note-pay;
  const variant=Math.random()<0.5?'change':'pay';
  let text,A,wrongs,explain;
  if(variant==='change'){
    text=tr(`מחירו של משחק הוא ${P} שקלים. בחנות יש הנחה של ${p}%. דנה שילמה בשטר של ${note} שקלים. כמה עודף היא תקבל?`,`A game costs ${P} shekels. The store has a ${p}% discount. Dana paid with a ${note}-shekel bill. How much change will she get?`);
    A=String(change);
    wrongs=[String(pay),String(note-P),String(change+10),String(change-10>0?change-10:change+20),String(d)];
    explain=tr(`שלב 1 — מחיר אחרי הנחה: ${p}% מתוך ${P} הם ${d}, ומחיר המשחק הוא ${P} - ${d} = ${pay}. שלב 2 — עודף: ${note} - ${pay} = ${change}.`,`Step 1 — price after the discount: ${p}% of ${P} is ${d}, so the game costs ${P} - ${d} = ${pay}. Step 2 — change: ${note} - ${pay} = ${change}.`);
  }else{
    text=tr(`מחיר חולצה הוא ${P} שקלים. יש הנחה של ${p}%. כמה שקלים חוסכים בהנחה?`,`A shirt costs ${P} shekels. There is a ${p}% discount. How many shekels do you save with the discount?`);
    A=String(d);
    wrongs=[String(pay),String(d+5),String(d-5>0?d-5:d+10),String(p),String(P)];
    explain=tr(`החיסכון הוא ההנחה עצמה: ${p}% מתוך ${P} הם ${d} שקלים. (המחיר אחרי ההנחה הוא ${pay}.)`,`The savings is the discount itself: ${p}% of ${P} is ${d} shekels. (The price after the discount is ${pay}.)`);
  }
  return{text,options:makeOptions(A,uniqWrongs(A,wrongs.filter(w=>w[0]!=='-'))),answer:A,explain};
}
function mxPart(cfg,kind){
  const b=pick([2,3,4,5,6,8]),a=coprimeA(b),u=rnd(3,8+cfg.s),N=b*u,part=a*u;
  const e=rnd(2,N-part-1),left=N-part-e,A=String(left);
  let text;
  if(kind==='word')text=pick([
    tr(`בשקית היו ${N} סוכריות. נועם אכל ${frac(a,b)} מהסוכריות, ואחר כך נתן לחבר עוד ${e} סוכריות. כמה סוכריות נשארו בשקית?`,`A bag had ${N} candies. Noam ate ${frac(a,b)} of the candies, and then gave a friend ${e} more ${e===1?'candy':'candies'}. How many candies are left in the bag?`),
    tr(`בספר יש ${N} עמודים. דנה קראה ${frac(a,b)} מהספר, ולמחרת קראה עוד ${e} עמודים. כמה עמודים נשארו לה לקרוא?`,`A book has ${N} pages. Dana read ${frac(a,b)} of the book, and the next day she read ${e} more ${e===1?'page':'pages'}. How many pages does she have left to read?`)]);
  else text=tr(`מתוך ${N} פריטים לקחו ${frac(a,b)}, ואחר כך לקחו עוד ${e} פריטים. כמה פריטים נשארו?`,`Out of ${N} items, ${frac(a,b)} were taken, and then ${e} more ${e===1?'item was':'items were'} taken. How many items are left?`);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(N-part),String(part),String(N-e),String(left+u),String(left-u>0?left-u:left+2*u)])),answer:A,
    explain:tr(`שלב 1: ${a}/${b} מתוך ${N} הם ${part} (מחלקים ב־${b} ומקבלים ${u}, כופלים ב־${a}). שלב 2: ${N} - ${part} - ${e} = ${left}.`,`Step 1: ${a}/${b} of ${N} is ${part} (divide by ${b} to get ${u}, then multiply by ${a}). Step 2: ${N} - ${part} - ${e} = ${left}.`)};
}
function mxDec(cfg,kind){
  const x=rnd(450,2400+cfg.s*300),y=rnd(350,1800+cfg.s*200);
  const total=x+y,note=total<=4000?5000:10000,change=note-total;
  const A=_f2(change/100);
  let text;
  if(kind==='word')text=tr(`דנה קנתה ספר ב־${_f2(x/100)} שקלים ומשחק ב־${_f2(y/100)} שקלים. היא שילמה בשטר של ${_f2(note/100)} שקלים. כמה עודף תקבל?`,`Dana bought a book for ${_f2(x/100)} shekels and a game for ${_f2(y/100)} shekels. She paid with a ${_f2(note/100)}-shekel bill. How much change will she get?`);
  else text=tr(`חשבו את העודף: משלמים ${_f2(note/100)} שקלים על קנייה של ${_f2(x/100)} שקלים ועוד ${_f2(y/100)} שקלים.`,`Find the change: you pay ${_f2(note/100)} shekels for a purchase of ${_f2(x/100)} shekels plus ${_f2(y/100)} shekels.`);
  const av=parseFloat(A);
  return{text,options:makeOptions(A,uniqWrongs(A,[_f2(av+0.5),_f2(av-0.5),_f2(av+1),_f2(total/100)])),answer:A,
    explain:tr(`שלב 1 — סכום הקנייה: ${_f2(x/100)} + ${_f2(y/100)} = ${_f2(total/100)}. שלב 2 — עודף: ${_f2(note/100)} - ${_f2(total/100)} = ${A}.`,`Step 1 — total cost: ${_f2(x/100)} + ${_f2(y/100)} = ${_f2(total/100)}. Step 2 — change: ${_f2(note/100)} - ${_f2(total/100)} = ${A}.`)};
}
function mxTrip(cfg,kind){
  const v=rnd(4,8)*10,h=rnd(1,3),d1=v*h,T=rnd(Math.max(12,d1/10+2),30+cfg.s)*10,left=T-d1;
  let text;
  if(kind==='word')text=tr(`משפחה נוסעת לטיול במרחק ${T} ק״מ. היא נסעה ${h===1?'שעה אחת':h+' שעות'} במהירות ${v} קמ״ש. כמה קילומטרים נשארו לה לנסוע?`,`A family is driving to a place ${T} km away. They drove for ${h} ${h===1?'hour':'hours'} at ${v} km/h. How many kilometers do they have left to drive?`);
  else text=tr(`מסלול של ${T} ק״מ. רכב נסע ${h===1?'שעה אחת':h+' שעות'} במהירות ${v} קמ״ש. כמה ק״מ נשארו לו?`,`A route is ${T} km long. A car drove for ${h} ${h===1?'hour':'hours'} at ${v} km/h. How many km does it have left?`);
  const A=String(left);
  return{text,options:makeOptions(A,uniqWrongs(A,[String(d1),String(left+10),String(left-10>0?left-10:left+20),String(T)])),answer:A,
    explain:tr(`שלב 1 — המרחק שעברו: ${v} × ${h} = ${d1} ק״מ. שלב 2 — נשאר: ${T} - ${d1} = ${left} ק״מ.`,`Step 1 — distance driven: ${v} × ${h} = ${d1} km. Step 2 — distance left: ${T} - ${d1} = ${left} km.`)};
}
// ================= topics of booklet 18 =================
const TOPICS18=[
  {id:'s18ratio',emoji:'⚖️',name:tr('יחס','Ratio'),desc:tr('השוואת כמויות · צמצום יחס · חלק מתוך שלם','Comparing amounts · Simplifying a ratio · Part of a whole'),
   gens:[rWrite,rSimplify,rPart,rFrac],cfg:GEN_CFG,perSlot:10},
  {id:'s18scale',emoji:'🗺️',name:tr('קנה מידה ומפות','Scale and Maps'),desc:tr('מרחק במפה ומרחק במציאות · דגמים','Map distance and real distance · Models'),
   gens:[scReal,scMap,scScale],cfg:GEN_CFG,perSlot:12},
  {id:'s18int',emoji:'🌡️',name:tr('מספרים מכוונים','Integers'),desc:tr('מספרים שליליים · נגדיים · חיבור וחיסור','Negative numbers · Opposites · Adding and subtracting'),
   gens:[iCmp,iOpp,iAddSub],cfg:GEN_CFG,perSlot:12},
  {id:'s18pow',emoji:'💥',name:tr('חזקות ושורשים','Powers and Roots'),desc:tr('ריבועים וקוביות · שורש ריבועי · השוואת ביטויים','Squares and cubes · Square root · Comparing expressions'),
   gens:[pwCalc,pwRoot,pwCmp,pwMix],cfg:GEN_CFG,perSlot:12},
  {id:'s18avg',emoji:'📊',name:tr('ממוצע','Average'),desc:tr('חישוב ממוצע · ממוצע משוקלל · מציאת ערך חסר','Finding the average · Weighted average · Finding a missing value'),
   gens:[avCalc,avTotal],cfg:GEN_CFG,perSlot:12,
   chalGens:[[avMissingValue,'word'],[avMissingValue,'dry']]},
  {id:'s18prob',emoji:'🎲',name:tr('הסתברות','Probability'),desc:tr('ודאי, אפשרי ובלתי אפשרי · הסתברות כשבר · השוואה','Certain, possible and impossible · Probability as a fraction · Comparing'),
   gens:[pbClass,pbFrac,pbCmp],cfg:GEN_CFG,perSlot:12},
  {id:'s18mix',emoji:'🎡',name:tr('חזרה משולבת','Mixed Review'),desc:tr('בעיות רב־שלביות: אחוזים, שברים, עשרוניים ודרך','Multi-step problems: percents, fractions, decimals and distance'),
   gens:[mxShop,mxPart,mxDec,mxTrip],cfg:GEN_CFG,perSlot:10},
];
const PAGE_MAP18={
  s18ratio:[4,10],   // יחס
  s18scale:[11,18],  // קנה מידה ומפות
  s18int:[19,26],    // מספרים מכוונים
  s18pow:[27,33],    // חזקות ושורשים
  s18avg:[34,41],    // ממוצע
  s18prob:[42,48],   // הסתברות
  s18mix:[49,56]     // חזרה משולבת
};
// ================= topics of booklet 17 =================
const TOPICS17=[
  {id:'s17numline',emoji:'📏',name:tr('עשרוניים על ישר המספרים','Decimals on the Number Line'),desc:tr('בין שני מספרים · הקרוב ביותר · סדר','Between two numbers · Closest · Order'),
   gens:[nlBetween,nlClosest,nlOrder],cfg:GEN_CFG,perSlot:12},
  {id:'s17decops',emoji:'🧾',name:tr('חיבור וחיסור עשרוניים — מתקדם','Adding and Subtracting Decimals — Advanced'),desc:tr('עד אלפיות · מציאת החלק החסר','Up to thousandths · Finding the missing part'),
   gens:[dcAdd3,dcSub3,dcMissing],cfg:GEN_CFG,perSlot:12},
  {id:'s17decmul',emoji:'✖️',name:tr('כפל מספרים עשרוניים','Multiplying Decimals'),desc:tr('עשרוני × שלם · עשרוני × עשרוני · כפל ב־10, 100, 1000','Decimal × whole · Decimal × decimal · Multiplying by 10, 100, 1000'),
   gens:[dmWhole,dmDec,dmPow10],cfg:GEN_CFG,perSlot:12},
  {id:'s17decdiv',emoji:'➗',name:tr('חילוק מספרים עשרוניים','Dividing Decimals'),desc:tr('עשרוני ÷ שלם · שלם ÷ שלם = עשרוני · חילוק ב־10, 100, 1000','Decimal ÷ whole · Whole ÷ whole = decimal · Dividing by 10, 100, 1000'),
   gens:[ddWhole,ddInt,ddPow10],cfg:GEN_CFG,perSlot:12},
  {id:'s17fracmul',emoji:'🍰',name:tr('כפל שבר בשבר','Multiplying Fractions'),desc:tr('שבר × שבר · מספר מעורב × שבר','Fraction × fraction · Mixed number × fraction'),
   gens:[fmFrac,fmMixed],cfg:LEVEL_CFG,perSlot:14},
  {id:'s17fracdiv',emoji:'🥧',name:tr('חילוק שברים','Dividing Fractions'),desc:tr('שבר ÷ שבר · שלם ÷ שבר','Fraction ÷ fraction · Whole ÷ fraction'),
   gens:[fdFrac,fdWhole],cfg:LEVEL_CFG,perSlot:14},
  {id:'s17pctadv',emoji:'🏷️',name:tr('אחוזים — שינוי ומחיר מקורי','Percents — Change and Original Price'),desc:tr('הנחה והתייקרות · מציאת המחיר המקורי','Discounts and price increases · Finding the original price'),
   gens:[pcChange,pcOrig,pcWhatChange],cfg:GEN_CFG,perSlot:12},
];
const PAGE_MAP17={
  s17numline:[4,10],  // עשרוניים על ישר המספרים (עמ' 6–7 אומתו ממדריך מטח)
  s17decops:[11,18],  // חיבור וחיסור עשרוניים — מתקדם
  s17decmul:[19,26],  // כפל מספרים עשרוניים
  s17decdiv:[27,33],  // חילוק מספרים עשרוניים
  s17fracmul:[34,41], // כפל שבר בשבר
  s17fracdiv:[42,48], // חילוק שברים
  s17pctadv:[49,56]   // אחוזים — שינוי ומחיר מקורי
};

return {defs:TOPIC_DEFS.concat(TOPICS17,TOPICS18),html:mathHtml};
})();
