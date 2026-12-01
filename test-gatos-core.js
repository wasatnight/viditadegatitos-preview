import { cats, questionBanks } from './test-gatos-data.js';

export function newSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0');
}
function randomizer(seed) {
  let state = Number.parseInt(seed,16) >>> 0;
  return () => {
    state = (Math.imul(1664525,state)+1013904223) >>> 0;
    return state / 4294967296;
  };
}
function shuffle(items, random) {
  const copy = [...items];
  for (let index=copy.length-1;index>0;index--) {
    const next = Math.floor(random()*(index+1));
    [copy[index],copy[next]] = [copy[next],copy[index]];
  }
  return copy;
}
export function questionsFor(seed) {
  const random = randomizer(seed);
  return shuffle(questionBanks.flatMap(bank => shuffle(bank,random).slice(0,3)),random)
    .map(question => ({...question, answers:shuffle(question.answers,random)}));
}
export function score(questions, answers) {
  const totals = [0,0,0,0,0];
  questions.forEach((question,index) => { totals[question.axis] += answers[index]; });
  const band = totals[4] <= -2 ? 0 : totals[4] >= 2 ? 2 : 1;
  const id = totals.slice(0,4).reduce((code,value,axis)=>code+(value>0 ? 1<<axis : 0),band*16);
  return {cat: cats[id], totals};
}
export function profile(cat) {
  return [0,1,2,3].map(axis => (cat.index >> axis)&1).concat(Math.floor(cat.index/16));
}
