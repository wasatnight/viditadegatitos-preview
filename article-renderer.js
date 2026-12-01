function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function renderArticle(article, row, toc = null) {
  const title = element('h1', row.title);
  const nodes = [title];
  if (row.summary) nodes.push(element('p', row.summary, 'lead'));
  toc?.replaceChildren(element('strong', 'En esta lectura'));
  const blocks = row.guideBlocks ?? [{ type: 'text', text: row.body || '' }];
  for (const block of blocks) {
    if (block.type === 'image') {
      if (!block.url) continue;
      const figure = element('figure', null, 'article-image image-' + block.layout);
      const img = element('img');
      img.src = block.url;
      img.alt = block.alt;
      img.loading = 'lazy';
      figure.append(img);
      nodes.push(figure);
      continue;
    }
    for (const line of block.text.split('\n').filter(line => line.trim())) {
      if (line.startsWith('## ')) {
        const heading = element('h2', line.slice(3));
        heading.id = 'seccion-' + nodes.length;
        nodes.push(heading);
        if (toc) {
          const link = element('a', heading.textContent);
          link.href = '#' + heading.id;
          toc.append(link);
        }
        continue;
      }
      const picture = line.match(/^!\[([^\]]*)\]\((assets\/gatitas\/[a-z0-9-]+\.webp)\)$/i);
      if (picture) {
        const img = element('img');
        img.src = new URL(picture[2], import.meta.url).href;
        img.alt = picture[1];
        img.loading = 'lazy';
        nodes.push(img);
        continue;
      }
      const paragraph = element('p');
      const parts = line.split(/(\[[^\]]+\]\(https:\/\/[^)]+\))/g);
      for (const part of parts) {
        const match = part.match(/^\[([^\]]+)\]\((https:\/\/[^)]+)\)$/);
        if (!match) paragraph.append(document.createTextNode(part));
        else {
          const link = element('a', match[1]);
          link.href = match[2];
          paragraph.append(link);
        }
      }
      nodes.push(paragraph);
    }
  }
  article.replaceChildren(...nodes);
}
