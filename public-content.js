import { connected, element, getStories, sendStory, getPublished, getReading } from './convex-client.js';

import { renderArticle } from './article-renderer.js';

async function library(list) {
  if (connected) {
    const rows = await getPublished('guide');
    list.replaceChildren(...rows.map(row => {
      const link = element('a', null, 'guide-note');
      link.href = ['primeros-dias','primeros-cuidados','alimentacion'].includes(row.legacy_key)
        ? 'guias/' + row.legacy_key + '.html' : 'lectura.html?id=' + row.id;
      link.dataset.topics = row.category;
      link.append(element('span', row.category || 'Del diario', 'note-tab'), element('h3', row.title),
        element('p', row.summary), element('span', 'Leer la publicación', 'note-action'));
      return link;
    }));
  }
  await import('./biblioteca.js');
}

async function gallery() {
  const { renderGallery } = await import('./galeria.js?v=carretes-1');
  let photos = window.galleryPhotos;
  if (connected) {
    const rows = await getPublished('photo');
    photos = rows.map(row=>({
      title:row.title, cat:row.category || 'La familia',
      src:row.mediaUrl || (/^foto-\d{2}$/.test(row.legacy_key || '') ? 'assets/gatitas/'+row.legacy_key+'.webp' : '')
    })).filter(photo=>photo.src);
  }
  renderGallery(photos);
}

async function community(form) {
  const status = document.querySelector('#stories-state');
  if (!connected) {
    status.textContent = 'El rincón de historias abrirá cuando conectemos el diario.';
    return;
  }
  const list = document.querySelector('#comment-list');
  const more = document.querySelector('#stories-more');
  let page = 0;
  async function load() {
    more.disabled = true;
    try {
      const rows = await getStories(page);
      for (const row of rows.slice(0, 15)) {
        const card = element('article', null, 'comment');
        card.append(element('strong', row.name), element('p', row.story));
        list.append(card);
      }
      if (rows.length) page++;
      status.textContent = page ? '' : '¿Nos cuentas la primera historia?';
      more.hidden = rows.length <= 15 || page >= 20;
    } catch {
      status.textContent = 'No pudimos cargar las historias. Intenta más tarde.';
    } finally { more.disabled = false; }
  }
  form.hidden = false;
  more.addEventListener('click', load);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    const state = document.querySelector('#comment-status');
    button.disabled = true;
    try {
      await sendStory(document.querySelector('#comment-name').value, document.querySelector('#comment-text').value);
      form.reset();
      state.textContent = 'Tu historia quedó en revisión. Aparecerá si la aprueban.';
    } catch (error) { state.textContent = error.message; }
    finally { button.disabled = false; }
  });
  await load();
}

async function start() {
  const list = document.querySelector('#reading-list');
  const form = document.querySelector('#comment-form');
  const slug = document.querySelector('meta[name="vidita-legacy"]')?.content;
  const article = document.querySelector('.managed-reading');
  if (form) await community(form);
  if (list) await library(list);
  if (document.querySelector('#album-carousels')) await gallery();
  if ((slug && connected) || article) {
    const id = new URLSearchParams(location.search).get('id');
    const target = article || document.querySelector('.guide-article');
    if (!connected) {
      target.replaceChildren(element('h1', 'Esta lectura aún no está disponible.'));
      return;
    }
    const row = await getReading(slug ? {slug} : {id:id || ''});
    if (row) {
      renderArticle(target, row, document.querySelector('.guide-toc'));
      const back = element('a', 'Volver a las guías y blogs', 'text-button article-back');
      back.href = new URL('guias-y-blogs.html', import.meta.url).href;
      target.append(back);
    }
    else target.replaceChildren(element('h1', 'Esta lectura ya no está disponible.'));
  }
}
start().catch(() => {
  if (document.querySelector('#reading-list')) import('./biblioteca.js');
  const root = document.querySelector('main');
  root?.prepend(element('p', 'No pudimos actualizar el contenido. Intenta más tarde.', 'wrap quiet'));
});
