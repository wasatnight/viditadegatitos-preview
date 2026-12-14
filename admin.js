import { connected, login, logout, SessionExpiredError, upload, timestamp, element, review, getEntries, moderate, setEntryState, saveEntry } from './convex-client.js?v=sesion-1';

import { familyCats, findFamilyCat } from './family-albums.js';
import { createGuideEditor } from './guide-editor.js';

const byId = id => document.getElementById(id);
const loginForm = byId('login');
const editor = byId('editor');
const guideEditor = createGuideEditor(editor, upload);
const editorError = byId('editor-error');
const photoCategory = byId('photo-category');
const workspace = byId('workspace');
const status = byId('admin-status');
const filter = byId('state-filter');
const list = byId('admin-list');
const names = { stories:'Comentarios', guide:'Guías y blogs', photo:'Fotos' };
const labels = { pending:'Pendientes', approved:'Aprobados', draft:'Borradores', published:'Publicados', trash:'Papelera' };
let tab = 'stories';
let editing = null;
let page = 0;
let generation = 0;
let busy = false;
let reauthenticating = false;
let hasNext = false;
const batch = 15;

function action(label, handler, important = false) {
  const button = element('button', label, 'button ' + (important ? 'primary' : 'admin-secondary'));
  button.type = 'button';
  button.addEventListener('click', () => run(button, handler));
  return button;
}
async function run(button, task) {
  if (busy) return;
  busy = true;
  const locked = [...workspace.querySelectorAll('button:not(:disabled),select:not(:disabled),input[type=file]:not(:disabled)')];
  for (const control of locked) control.disabled = true;
  button.disabled = true;
  status.textContent = '';
  try { await task(); }
  catch (error) { reportError(error, status); }
  finally {
    for (const control of locked) control.disabled = false;
    button.disabled = false;
    byId('prev-page').disabled = page === 0;
    byId('next-page').disabled = !hasNext;
    busy = false;
  }
}
function reportError(error, target) {
  if (!(error instanceof SessionExpiredError)) {
    target.textContent = error.message;
    return;
  }
  reauthenticating = true;
  workspace.hidden = true;
  byId('logout').hidden = true;
  loginForm.hidden = false;
  status.textContent = editor.hidden
    ? error.message
    : 'La sesión terminó. Inicia sesión de nuevo para recuperar la edición que tienes abierta.';
  loginForm.username.focus();
}

async function load() {
  const current = tab;
  const token = ++generation;
  const state = filter.value;
  list.replaceChildren(element('p','Cargando…'));
  const rows = current === 'stories' ? await review(state,page) : await getEntries(current,state,page);
  if (token !== generation) return;
  const cards = rows.slice(0,batch).map(row => {
    const card = element('article', null, 'admin-row');
    card.append(element('h3', row.name || row.title), element('p', labels[row.state] + ' · ' + timestamp(row.created_at), 'quiet'));
    if (current === 'photo') {
      const cat = findFamilyCat(row.category)?.name ?? row.category;
      card.append(element('p', cat ? 'Carrete: ' + cat : 'Sin carrete', 'quiet'));
    }
    if (row.story || row.summary) card.append(element('p', row.story || row.summary));
    const actions = element('div', null, 'admin-actions');
    function stateButton(label, state, important) {
      return action(label, async () => {
        if (current === 'stories') await moderate(row.id,state);
        else await setEntryState(row.id,state);
        await load();
        status.textContent = state === 'trash' ? 'Se movió a la papelera.' : 'Cambio guardado.';
      },important);
    }
    if (current === 'stories') {
      if (row.state === 'pending') actions.append(stateButton('Aprobar','approved',true));
      if (row.state === 'approved') actions.append(stateButton('Volver a pendientes','pending'));
      if (row.state === 'trash') actions.append(stateButton('Restaurar a pendientes','pending'));
    } else {
      if (row.state !== 'trash') actions.append(action('Editar', () => openEditor(row)));
      if (row.state === 'trash') actions.append(stateButton('Restaurar borrador','draft'));
      if (row.state === 'published') actions.append(stateButton('Retirar publicación','draft'));
    }
    if (row.state !== 'trash') actions.append(stateButton('Enviar a papelera','trash'));
    card.append(actions);
    return card;
  });
  list.replaceChildren(...(cards.length ? cards : [element('p','No hay elementos en esta vista.')]));
  byId('prev-page').disabled = page === 0;
  hasNext = rows.length > batch && page < 19;
  byId('next-page').disabled = !hasNext;
  byId('page-number').textContent = 'Página ' + (page+1);
}
function selectTab(next) {
  tab = next;
  page = 0;
  closeEditor();
  byId('section-title').textContent = names[tab];
  byId('new-entry').hidden = tab === 'stories';
  document.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tab === tab)));
  const states = tab === 'stories' ? ['pending','approved','trash'] : ['','draft','published','trash'];
  filter.replaceChildren(...states.map(state => {
    const option = element('option', labels[state] || 'Todo el contenido');
    option.value = state;
    return option;
  }));
  return load();
}
function closeEditor() {
  editor.hidden = true;
  guideEditor.reset();
  editorError.textContent = '';
  editing = null;
}
function openEditor(row = null) {
  editorError.textContent = '';
  guideEditor.reset(row);
  editing = row;
  editor.reset();
  for (const key of ['title','category','summary']) editor.elements.namedItem(key).value = row?.[key] || '';
  const isPhoto = tab === 'photo';
  byId('guide-category-field').hidden = isPhoto;
  byId('photo-category-field').hidden = !isPhoto;
  if (isPhoto) {
    const category = row?.category || '';
    const knownCat = findFamilyCat(category);
    photoCategory.replaceChildren(new Option('Elige un carrete', ''),
      ...familyCats.map(cat => new Option('Recuerdos de ' + cat.name, cat.name)));
    if (category && !knownCat) photoCategory.add(new Option(category, category));
    photoCategory.value = knownCat?.name ?? category;
  }
  byId('body-field').hidden = tab !== 'guide';
  byId('file-field').hidden = tab === 'guide';
  byId('media-file').accept = 'image/jpeg,image/png,image/webp';
  byId('media-current').textContent = row?.media_path || row?.legacy_key ? 'Hay un archivo asignado. Elige otro para sustituirlo.' : 'Puedes guardar un borrador antes de elegir el archivo.';
  editor.hidden = false;
  byId('entry-title').focus();
}
loginForm.addEventListener('submit', event => {
  event.preventDefault();
  run(event.submitter, async () => {
    await login(loginForm.username.value, loginForm.password.value);
    loginForm.reset();
    loginForm.hidden = true;
    byId('logout').hidden = false;
    workspace.hidden = false;
    if (reauthenticating) {
      reauthenticating = false;
      if (!editor.hidden) {
        status.textContent = 'Sesión restablecida. Puedes seguir editando o guardar.';
        byId('entry-title').focus();
      }
      await load();
    } else {
      await selectTab('stories');
      byId('section-title').scrollIntoView({block:'nearest'});
    }
  });
});
byId('logout').addEventListener('click', event => run(event.currentTarget, async () => {
  await logout();
  workspace.hidden = true;
  editor.reset();
  closeEditor();
  list.replaceChildren();
  byId('logout').hidden = true;
  loginForm.hidden = false;
}));
document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => run(button, () => selectTab(button.dataset.tab))));
filter.addEventListener('change', () => run(filter, () => {page = 0; return load();}));
byId('prev-page').addEventListener('click', event => run(event.currentTarget, () => {page--; return load();}));
byId('next-page').addEventListener('click', event => run(event.currentTarget, () => {page++; return load();}));
byId('new-entry').addEventListener('click', () => {if (!busy) openEditor();});
byId('cancel-edit').addEventListener('click', () => {if (!busy) { closeEditor(); byId('new-entry').focus(); }});
editor.addEventListener('submit', event => {
  event.preventDefault();
  const button = event.submitter;
  run(button, async () => {
    const state = button.value;
    const kind = tab;
    const row = editing;
    const fields = new FormData(editor);
    const data = Object.fromEntries(['title','summary','category'].map(key => [key,fields.get(key).trim()]));
    const file = byId('media-file').files[0];
    if (kind === 'photo') data.category = photoCategory.value;
    if (!data.title) throw new Error('Escribe un título.');
    data.body = '';
    editorError.textContent = '';
    if (state === 'published' && kind === 'photo' && !data.category) {
      editorError.textContent = 'Elige el carrete donde quieres publicar esta foto.';
      return;
    }
    if (state === 'published' && kind !== 'guide' && !file && !row?.media_path && !row?.legacy_key) throw new Error('Selecciona un archivo para publicar.');
    const lockedInputs = [...editor.querySelectorAll('input:not([type=file]), textarea')].filter(input => !input.readOnly);
    lockedInputs.forEach(input => { input.readOnly = true; });
    try {
      if (kind === 'guide') Object.assign(data, await guideEditor.save(state));
      if (file) data.mediaId = await upload(file);
      await saveEntry({...data,kind,state,...(row?{id:row.id}:{})});
    } catch (error) {
      reportError(error, editorError);
      return;
    } finally {
      lockedInputs.forEach(input => { input.readOnly = false; });
    }
    closeEditor();
    page = 0;
    await load();
    status.textContent = state === 'published' ? 'Publicación guardada y visible en el diario.' : 'Borrador guardado.';
  });
});
if (connected) loginForm.hidden = false;
else status.textContent = 'El panel está preparado. Falta conectar el proyecto de Convex para iniciar sesión.';
