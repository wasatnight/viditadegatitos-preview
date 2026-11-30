(() => {
  const search = document.querySelector('#reading-search');
  const notes = [...document.querySelectorAll('#reading-list .guide-note')];
  const count = document.querySelector('#reading-count');
  const empty = document.querySelector('.library-empty');
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function filter() {
    const query = normalize(search.value.trim());
    let visible = 0;
    notes.forEach(note => {
      note.hidden = !normalize(`${note.textContent} ${note.dataset.topics || ""}`).includes(query);
      if (!note.hidden) visible++;
    });
    count.textContent = `${visible} ${visible === 1 ? 'lectura para descubrir' : 'lecturas para descubrir'}`;
    empty.hidden = visible !== 0;
  }
  search.addEventListener('input', filter);
  document.querySelector('#clear-search').addEventListener('click', () => {
    search.value = '';
    filter();
    search.focus();
  });
  filter();
})();
