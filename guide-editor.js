import { renderArticle } from './article-renderer.js';

const layouts = {
  wide: 'Ancho completo',
  center: 'Centrada',
  left: 'A la izquierda',
  right: 'A la derecha',
};
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

export function createGuideEditor(form, upload) {
  const list = form.querySelector('#guide-blocks');
  const editPane = form.querySelector('#guide-edit-pane');
  const preview = form.querySelector('#guide-preview');
  const editToggle = form.querySelector('#guide-write');
  const previewToggle = form.querySelector('#guide-read');
  const status = form.querySelector('#guide-block-status');
  let blocks = [];
  let sequence = 0;

  function release(block) {
    if (block.localUrl) URL.revokeObjectURL(block.localUrl);
  }

  function showPreview(active) {
    editPane.hidden = active;
    preview.hidden = !active;
    editToggle.setAttribute('aria-pressed', String(!active));
    previewToggle.setAttribute('aria-pressed', String(active));
    if (active) {
      renderArticle(preview, {
        title: form.elements.title.value.trim() || 'Publicación sin título',
        summary: form.elements.summary.value.trim(),
        guideBlocks: blocks.map(block => block.type === 'text' ? block : {
          ...block, url: block.localUrl || block.url,
        }),
      });
      if (!blocks.some(block => block.text?.trim() || block.localUrl || block.url)) {
        preview.append(make('p', 'Añade texto o una imagen para ver cómo queda.'));
      }
    }
  }

  function make(tag, text, classes) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (classes) node.className = classes;
    return node;
  }

  function button(label, handler, classes = 'text-button') {
    const control = make('button', label, classes);
    control.type = 'button';
    control.addEventListener('click', handler);
    return control;
  }

  function labelFor(text, control, id) {
    const label = make('label', text);
    control.id = id;
    label.htmlFor = id;
    return label;
  }

  function refresh(focus, selector = '[data-block-input]') {
    list.replaceChildren(...blocks.map(renderBlock));
    if (focus) list.querySelector(`[data-block="${focus.key}"] ${selector}`)?.focus();
  }

  function insert(index, type, field) {
    const split = field && field.value.slice(field.selectionEnd).trim();
    if (blocks.length + (split ? 2 : 1) > 30 || (type === 'image' && blocks.filter(block => block.type === 'image').length >= 10)) {
      status.textContent = 'Puedes añadir hasta 30 bloques y 10 imágenes por lectura.';
      return;
    }
    const block = { key: ++sequence, type, ...(type === 'text' ? { text: '' } : { alt: '', layout: 'wide' }) };
    if (split) {
      const before = field.value.slice(0, field.selectionEnd).trimEnd();
      if (before) blocks[index - 1].text = before;
      else blocks.splice(--index, 1);
      blocks.splice(index, 0, block, { key: ++sequence, type: 'text', text: split });
    } else blocks.splice(index, 0, block);
    status.textContent = '';
    refresh(block);
  }

  function renderBlock(block, index) {
    const card = make('section', null, 'guide-block');
    card.dataset.block = block.key;
    const heading = make('div', null, 'guide-block-heading');
    const name = block.type === 'text' ? 'Texto' : 'Imagen';
    heading.append(make('strong', name), make('span', `Bloque ${index + 1} de ${blocks.length}`, 'quiet'));
    const controls = make('div', null, 'guide-block-actions');
    for (const [label, offset] of [['Subir', -1], ['Bajar', 1]]) {
      const move = button(label, () => {
        const nextIndex = index + offset;
        [blocks[index], blocks[nextIndex]] = [blocks[nextIndex], blocks[index]];
        refresh(block);
      });
      move.disabled = !blocks[index + offset];
      move.setAttribute('aria-label', `${label} bloque ${index + 1}`);
      controls.append(move);
    }
    const remove = button('Quitar', () => {
      release(block);
      blocks.splice(index, 1);
      refresh(blocks[index] || blocks[index - 1]);
      if (!blocks.length) form.querySelector('#guide-add-text').focus();
    });
    remove.setAttribute('aria-label', `Quitar bloque ${index + 1}`);
    controls.append(remove);
    heading.append(controls);
    card.append(heading);

    if (block.type === 'text') {
      const field = make('textarea');
      field.rows = 6;
      field.maxLength = 40000;
      field.value = block.text;
      field.dataset.blockInput = '';
      field.addEventListener('input', () => { block.text = field.value; });
      const toolbar = make('div', null, 'guide-block-actions');
      toolbar.append(button('Marcar subtítulo', () => {
        const start = field.value.lastIndexOf('\n', field.selectionStart - 1) + 1;
        if (!field.value.slice(start).startsWith('## ')) field.setRangeText('## ', start, start, 'end');
        block.text = field.value;
        field.focus();
      }), button('Insertar imagen aquí', () => insert(index + 1, 'image', field), 'text-button insert-image'));
      card.append(labelFor('Texto de la lectura', field, 'guide-text-' + block.key), field, toolbar);
      return card;
    }

    const image = make('img', null, 'guide-thumbnail');
    image.alt = '';
    const file = make('input');
    file.type = 'file';
    file.accept = imageTypes.join(',');
    file.dataset.blockInput = '';
    const fileLabel = labelFor('Elegir imagen', file, 'guide-file-' + block.key);
    function updateThumbnail() {
      const url = block.localUrl || block.url;
      image.hidden = !url;
      if (url) image.src = url;
      fileLabel.textContent = url ? 'Sustituir imagen' : 'Elegir imagen';
    }
    updateThumbnail();
    file.addEventListener('change', () => {
      const selected = file.files[0];
      if (!selected) return;
      if (!imageTypes.includes(selected.type) || selected.size === 0 || selected.size > 5 * 1024 * 1024) {
        status.textContent = 'Elige una imagen JPG, PNG o WebP de hasta 5 MB.';
        file.value = '';
        return;
      }
      release(block);
      block.file = selected;
      block.localUrl = URL.createObjectURL(selected);
      block.mediaId = undefined;
      status.textContent = '';
      updateThumbnail();
    });
    const alt = make('input');
    alt.maxLength = 160;
    alt.value = block.alt;
    alt.placeholder = 'Ejemplo: Nini dormida en el sillón';
    alt.addEventListener('input', () => { block.alt = alt.value; });
    const layout = make('select');
    for (const [value, label] of Object.entries(layouts)) {
      const option = make('option', label);
      option.value = value;
      layout.append(option);
    }
    layout.value = block.layout;
    layout.addEventListener('change', () => { block.layout = layout.value; });
    const settings = make('div', null, 'guide-image-settings');
    settings.append(fileLabel, file, labelFor('Cómo se verá', layout, 'guide-layout-' + block.key), layout,
      labelFor('Descripción de la imagen (opcional)', alt, 'guide-alt-' + block.key), alt);
    const imageEditor = make('div', null, 'guide-image-editor');
    imageEditor.append(image, settings);
    card.append(imageEditor);
    return card;
  }

  for (const input of [form.elements.title, form.elements.summary]) {
    input.addEventListener('input', () => {
      if (!preview.hidden) showPreview(true);
    });
  }
  editToggle.addEventListener('click', () => showPreview(false));
  previewToggle.addEventListener('click', () => showPreview(true));
  form.querySelector('#guide-add-text').addEventListener('click', () => insert(blocks.length, 'text'));
  form.querySelector('#guide-add-image').addEventListener('click', () => insert(blocks.length, 'image'));

  return {
    reset(row) {
      blocks.forEach(release);
      status.textContent = '';
      preview.replaceChildren();
      blocks = (row?.guideBlocks ?? [{ type: 'text', text: row?.body || '' }])
        .map(block => ({ ...block, key: ++sequence }));
      refresh();
      showPreview(false);
    },
    async save(state) {
      const body = blocks.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n').trim();
      if (state === 'published' && !body) throw new Error('Escribe el texto de la lectura.');
      if (body.length > 40000) throw new Error('La lectura admite hasta 40 000 caracteres.');
      if (blocks.some(block => block.type === 'image' && !block.file && !block.mediaId)) {
        showPreview(false);
        throw new Error('Elige un archivo para cada bloque de imagen o quita el bloque vacío.');
      }
      const guideBlocks = [];
      for (const block of blocks) {
        if (block.type === 'text') {
          if (block.text.trim()) guideBlocks.push({ type: 'text', text: block.text.trim() });
        } else {
          block.mediaId ??= await upload(block.file);
          guideBlocks.push({ type: 'image', mediaId: block.mediaId, alt: block.alt.trim(), layout: block.layout });
        }
      }
      return { body, guideBlocks };
    },
  };
}
