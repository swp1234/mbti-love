// Reads the twelve answers. Same answers, same reading: no random picks, nothing stored or sent.
(function(root){
'use strict';
const AXIS_OF={E:'EI',I:'EI',S:'SN',N:'SN',T:'TF',F:'TF',J:'JP',P:'JP'};
// The most concrete scene of each axis comes first when an answer is picked to explain a letter.
const SCENES={EI:['q1','q6'],SN:['q4','q10','q5'],TF:['q3','q7','q11','q9'],JP:['q12','q2','q8']};
function build(code,answers){
  const scene=answer=>answer.textKey.slice(0,-1);
  const by=axis=>SCENES[axis].map(q=>answers.find(answer=>scene(answer)===q));
  const split=[...code].map(letter=>{const axis=AXIS_OF[letter],all=by(axis),mine=all.filter(answer=>answer.val===letter).length;return{letter,axis,other:axis.replace(letter,''),mine,rest:all.length-mine}});
  const of=axis=>split.find(row=>row.axis===axis);
  const tied=axis=>of(axis).mine===of(axis).rest;
  const clarity=tied('EI')&&tied('TF')?'tieBoth':tied('EI')?'tieEI':tied('TF')?'tieTF':split.some(row=>row.rest)?'lean':'clear';
  // The style comes from T/F and S/N; the third reason is E/I, or J/P when E and I are tied.
  const why=['TF','SN',tied('EI')?'JP':'EI'].map(axis=>by(axis).find(answer=>answer.val===of(axis).letter));
  const against=axis=>by(axis).find(answer=>answer.val===of(axis).other);
  // A lone answer against a clear lead says more than one half of a tie.
  const oddAxis=['TF','SN','JP'].find(axis=>of(axis).rest&&!tied(axis))||['EI','TF'].find(tied);
  const odd=oddAxis?{answer:against(oddAxis),note:tied(oddAxis)?`tie${oddAxis}`:of(oddAxis).other}:null;
  const more=answers.filter(answer=>!why.includes(answer)&&!(odd&&odd.answer===answer));
  const side=q=>answers.find(answer=>scene(answer)===q).textKey.slice(-1);
  return{split,clarity,why,odd,more,say:[side('q6')+side('q3'),`q7${side('q7')}`]};
}
root.LoveReading={build};
})(typeof window==='undefined'?globalThis:window);
