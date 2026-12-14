import { familyCats, findFamilyCat } from './family-albums.js';

export function renderGallery(photos) {
  const dialog = document.querySelector('#gallery-lightbox');
  let lastPhoto;
  const close = () => dialog.close();
  dialog.querySelector('.gallery-close').addEventListener('click', close);
  dialog.addEventListener('close', () => lastPhoto?.focus({preventScroll:true}));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  const family = familyCats.map(({id, name}) => ({
    id, cat: name, title: name, src: 'assets/gatitas/presentacion-' + id + '.webp',
  }));
  const albums = [{title:'La familia completa',description:'Cuatro caritas que hacen hogar.',photos:family}];
  const byCategory = new Map();
  for (const photo of photos) {
    const cat = findFamilyCat(photo.cat)?.name ?? photo.cat;
    if (!byCategory.has(cat)) byCategory.set(cat, []);
    byCategory.get(cat).push({ ...photo, cat });
  }
  const memories = (cat, photos, id) => ({
    id, title: 'Recuerdos de ' + cat, description: 'Sus días y pequeñas ocurrencias.', photos,
  });
  const albumOrder = ['manchas', 'nini', 'harfusha', 'tobias'];
  for (const id of albumOrder) {
    const portrait = family.find(photo => photo.id === id);
    const photos = byCategory.get(portrait.cat) ?? [];
    const albumPhotos = id === 'harfusha' || id === 'tobias' || !photos.length
      ? [...photos, portrait] : photos;
    albums.push(memories(portrait.cat, albumPhotos, id));
    byCategory.delete(portrait.cat);
  }
  for (const [cat, photos] of byCategory) albums.push(memories(cat, photos));
  const safe = value => String(value).replace(/[&<>"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[char]));
  albums.forEach((album,albumIndex) => {
    const section = document.createElement('section');
    section.className='cat-album';
    if (album.id) section.dataset.cat = album.id;
    section.setAttribute('aria-labelledby',`album-title-${albumIndex}`);
    section.innerHTML=`<div class="album-heading wrap"><div><h2 id="album-title-${albumIndex}">${safe(album.title)}</h2><p>${safe(album.description)}</p></div><div class="reel-controls"><button class="previous" aria-label="Foto anterior de ${safe(album.title)}"><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button><button class="next" aria-label="Siguiente foto de ${safe(album.title)}"><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button></div></div><div class="reel-stage" tabindex="0" role="region" aria-roledescription="carrusel" aria-label="${safe(album.title)}. Usa las flechas del teclado para cambiar de foto."></div><p class="reel-status" role="status" aria-live="polite"></p>`;
    document.querySelector('#album-carousels').append(section);
    const stage=section.querySelector('.reel-stage');
    let current=0;
    const canBrowse = album.photos.length > 1;
    if (!canBrowse) {
      section.querySelector('.reel-controls').hidden = true;
      stage.removeAttribute('tabindex');
      stage.removeAttribute('aria-roledescription');
      stage.setAttribute('aria-label', album.title);
    }
    const cards=album.photos.map((photo,index)=>{
      const card=document.createElement('button');
      card.className='reel-photo';
      card.setAttribute('aria-label',`Ampliar ${photo.title}`);
      const img=document.createElement('img');img.src=photo.src;img.alt=photo.title;img.loading='lazy';img.width=960;img.height=1280;img.draggable=false;
      const caption=document.createElement('span');caption.textContent=photo.cat;
      card.append(img,caption);stage.append(card);
      card.addEventListener('click',()=>{
        if(current!==index){current=index;render();return;}
        lastPhoto=card;
        document.querySelector('#photo-full').src=photo.src;
        document.querySelector('#photo-full').alt=photo.title;
        document.querySelector('#photo-caption').textContent=`${photo.cat} · ${photo.title}`;
        dialog.showModal();
      });
      return card;
    });
    function render(){
      const step=window.innerWidth<=800?128:208;
      cards.forEach((card,index)=>{
        let offset=(index-current+cards.length)%cards.length;
        if(offset>cards.length/2)offset-=cards.length;
        const distance=Math.abs(offset);
        card.style.transform=`translateX(calc(-50% + ${offset*step}px)) translateZ(${-distance*110}px) rotateY(${-Math.sign(offset)*Math.min(distance,1)*28}deg) scale(${distance? .92:1})`;
        card.style.zIndex=String(10-distance);
        card.style.opacity=distance>2?'0':'1';
        card.style.visibility=distance>2?'hidden':'visible';
        card.style.pointerEvents=distance>2?'none':'auto';
        card.tabIndex=offset===0?0:-1;
        card.setAttribute('aria-hidden',String(offset!==0));
      });
      section.querySelector('.reel-status').textContent=`${current+1} / ${cards.length} · ${album.photos[current].title}`;
    }
    function move(delta){current=(current+delta+cards.length)%cards.length;render();}
    section.querySelector('.previous').addEventListener('click',()=>move(-1));
    section.querySelector('.next').addEventListener('click',()=>move(1));
    stage.addEventListener('keydown',event=>{if(canBrowse && (event.key==='ArrowRight'||event.key==='ArrowLeft')){event.preventDefault();move(event.key==='ArrowRight'?1:-1);stage.focus({preventScroll:true});}});
    let start;
    stage.addEventListener('pointerdown',event=>{if(canBrowse && event.isPrimary)start={x:event.clientX,y:event.clientY};});
    stage.addEventListener('pointerup',event=>{
      if(!start)return;
      const dx=event.clientX-start.x,dy=event.clientY-start.y;start=null;
      if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){move(dx<0?1:-1);stage.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();},{once:true,capture:true});}
    });
    stage.addEventListener('pointercancel',()=>{start=null;});
    window.addEventListener('resize',render);
    render();
  });
}
