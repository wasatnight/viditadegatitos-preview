import { axes, cats } from './test-gatos-data.js';
import { drawCat, resultImage } from './test-gatos-pixel.js?v=2';
import { newSeed, questionsFor, score, profile } from './test-gatos-core.js';

const byId = id => document.getElementById(id);
const quizVersion = 'v1';
const descriptions = [
  ['Te recarga tener tiempo a tu aire.', 'Disfrutas compartir lo cotidiano con gente de confianza.'],
  ['Te fijas en los detalles antes de dar el siguiente paso.', 'Las novedades te dan ganas de explorar.'],
  ['Tienes rituales que te dan estabilidad.', 'Encuentras posibilidades cuando cambia el plan.'],
  ['Tus gestos pequeños dicen mucho de ti.', 'Se nota enseguida cuando algo te emociona.'],
  ['Sabes bajar el ritmo y disfrutar el momento.', 'Alternas los planes con descansos cuando los necesitas.', 'Sueles buscar movimiento y actividades que te entusiasmen.']
];
let seed, questions, answers, index, currentCat;
let sharingImage;

function view(name) {
  for (const section of ['welcome','play','result']) byId(section).hidden = section !== name;
}
function hash() {
  const params = new URLSearchParams(location.hash.slice(1));
  const version = params.get('quiz');
  const value = params.get('ronda');
  return {
    seed:version === quizVersion && /^[a-f0-9]{8}$/.test(value || '') ? value : null,
    cat:version === quizVersion ? cats.find(cat => cat.id === params.get('gato')) : null
  };
}
function updateHash(cat = null) {
  const params = new URLSearchParams({quiz:quizVersion,ronda:seed});
  if (cat) params.set('gato',cat.id);
  history.replaceState(null,'','#'+params);
}
function begin(value = newSeed()) {
  seed = value;
  questions = questionsFor(seed);
  answers = [];
  index = 0;
  updateHash();
  view('play');
  renderQuestion();
}
function renderQuestion() {
  const question = questions[index];
  byId('question').textContent = question.text;
  byId('progress-label').textContent = 'Pregunta '+(index+1)+' de '+questions.length;
  byId('progress').value = index+1;
  byId('previous').disabled = index === 0;
  byId('next').textContent = index+1 === questions.length ? 'Ver mi gato' : 'Siguiente';
  byId('next').disabled = answers[index] === undefined;
  byId('answers').replaceChildren(...question.answers.map(answer => {
    const label = document.createElement('label');
    label.className = 'answer';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'answer';
    input.checked = answers[index] === answer.value;
    input.addEventListener('change',() => {
      answers[index] = answer.value;
      byId('next').disabled = false;
    });
    label.append(input,document.createTextNode(answer.label));
    return label;
  }));
  byId('question').focus();
}
function showResult(cat) {
  currentCat = cat;
  updateHash(cat);
  view('result');
  const title = byId('result-title');
  const name = document.createElement('strong');
  name.textContent = cat.name;
  title.replaceChildren('Eres ',name);
  byId('appearance').textContent = cat.appearance+'.';
  const canvas = byId('result-cat');
  drawCat(canvas,cat);
  canvas.setAttribute('aria-label','Ilustración pixel art de '+cat.name+'. '+cat.appearance+'.');
  const values = profile(cat);
  byId('traits').replaceChildren(...values.map((value,axis) => {
    const item = document.createElement('li');
    const label = document.createElement('b');
    label.textContent = axes[axis][value]+'. ';
    item.append(label,descriptions[axis][value]);
    return item;
  }));
  byId('share-status').textContent = '';
  sharingImage = resultImage(cat,values.map((value,axis)=>axes[axis][value]).slice(0,3));
  title.focus();
  window.scrollTo(0,0);
}
function restore() {
  const params = hash();
  seed = params.seed || newSeed();
  if (params.cat) showResult(params.cat);
  else {
    view('welcome');
    byId('start').textContent = params.seed ? 'Empezar esta partida' : 'Empezar el test';
  }
}
async function copyLink() {
  if (navigator.clipboard?.writeText) {
    try {await navigator.clipboard.writeText(location.href);return;} catch {}
  }
  let field = byId('share-url');
  if (!field) {
    field = document.createElement('input');
    field.type = 'url';
    field.id = 'share-url';
    field.readOnly = true;
    field.setAttribute('aria-label','Enlace de tu resultado');
    byId('share-status').after(field);
  }
  field.value = location.href;
  field.focus();
  field.select();
  if (!document.execCommand('copy')) throw new Error('Selecciona y copia el enlace de abajo.');
  field.remove();
}
byId('start').addEventListener('click',()=>begin(seed));
byId('next').addEventListener('click',()=>{
  if (answers[index] === undefined) return;
  if (index+1 === questions.length) showResult(score(questions,answers).cat);
  else {index++;renderQuestion();}
});
byId('previous').addEventListener('click',()=>{if(index>0){index--;renderQuestion();}});
byId('again').addEventListener('click',()=>begin());
byId('same').addEventListener('click',()=>begin(seed));
byId('copy').addEventListener('click',async()=>{
  try {await copyLink();byId('share-status').textContent = 'Enlace copiado.';}
  catch(error) {byId('share-status').textContent = error.message;}
});
byId('share').addEventListener('click',async()=>{
  const title = '¿Qué gato eres?';
  const text = 'En Vidita de Gatitos me salió '+currentCat.name+'. ¿Qué gato eres tú?';
  const url = location.href;
  try {
    if (navigator.share) {
      const blob = await sharingImage;
      const file = blob && new File([blob],'mi-gato-'+currentCat.id+'.png',{type:'image/png'});
      if (file && navigator.canShare?.({files:[file]})) await navigator.share({title,text,url,files:[file]});
      else await navigator.share({title,text,url});
    } else {
      await copyLink();
      byId('share-status').textContent = 'Enlace copiado. Pégalo en tu red favorita.';
    }
  } catch(error) {
    if (error.name !== 'AbortError') byId('share-status').textContent = 'Usa Copiar enlace o Descargar imagen para compartir tu resultado.';
  }
});
byId('download').addEventListener('click',async()=>{
  const blob = await sharingImage;
  if (!blob) {byId('share-status').textContent = 'No pudimos crear la imagen. Usa Copiar enlace.';return;}
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'soy-'+currentCat.id+'.png';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
});
drawCat(byId('intro-cat'),cats.find(cat=>cat.id==='bengala'));
addEventListener('hashchange',restore);
restore();
