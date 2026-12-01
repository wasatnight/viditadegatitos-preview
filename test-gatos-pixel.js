const ink = '#392a3d';
const spriteSize = 64;

// Fill whole pixels between the edges on each row, without blended outlines.
function fillPixelShape(context, color, points) {
  const top = Math.max(0, Math.floor(Math.min(...points.map(([, y]) => y))));
  const bottom = Math.min(spriteSize, Math.ceil(Math.max(...points.map(([, y]) => y))));
  context.fillStyle = color;
  for (let y = top; y < bottom; y++) {
    const sample = y + 0.5;
    const crossings = [];
    for (let index = 0; index < points.length; index++) {
      const [ax, ay] = points[index];
      const [bx, by] = points[(index + 1) % points.length];
      if ((ay > sample) === (by > sample)) continue;
      crossings.push(ax + (sample - ay) * (bx - ax) / (by - ay));
    }
    crossings.sort((a, b) => a - b);
    for (let index = 0; index + 1 < crossings.length; index += 2) {
      const start = Math.ceil(crossings[index] - 0.5);
      const end = Math.ceil(crossings[index + 1] - 0.5);
      if (end > start) context.fillRect(start, y, end - start, 1);
    }
  }
}

export function drawCat(canvas, cat) {
  const context = canvas.getContext('2d');
  const has = feature => cat.features.includes(feature);
  const paint = (color, x, y, w, h) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  };
  const shape = (color, points) => fillPixelShape(context, color, points);
  canvas.width = canvas.height = spriteSize;
  context.imageSmoothingEnabled = false;
  const coat = cat.base, shade = cat.shadow;
  const wide = has('round') || has('flat') || has('bold');
  const narrow = has('slim') || has('heart');
  const long = has('long');
  const left = wide ? 12 : narrow ? 16 : 14, right = 62 - left;
  const top = has('big') ? 5 : has('tuft') ? 7 : 11;
  const faceY = has('flat') ? 22 : 19;
  const face = [[left,faceY],[left-1,top],[left+4,top],[left+12,17],[right-12,17],[right-4,top],[right+1,top],[right,faceY],[right+3,32],[right,38],[right-7,43],[left+7,43],[left,38],[left-3,32]];
  const body = [[21,37],[41,37],[47,48],[wide?48:45,56],[42,60],[20,60],[wide?14:17,56],[16,47]];
  const pattern = cat.features.find(feature => ['tabby','point','mink','spots','rosettes','smoke','tuxedo','bicolor','curl','calico','tortie','van','naked','roan','marbled','ticked'].includes(feature));
  paint('#cebfb1',11,60,44,2);
  if (!has('tailless')) {
    if (has('bob')) {
      shape(ink,[[41,53],[46,45],[52,42],[57,45],[58,50],[54,55],[46,57]]);
      shape(shade,[[45,52],[49,46],[54,45],[56,48],[54,52],[49,54]]);
      paint(coat,50,46,4,3);
    } else {
      const thickness = long ? 8 : 5;
      const tail = [[40,57],[48,58],[56,55],[61,48],[61,38],[58,35],[58-thickness,37],[59-thickness,47],[54,51],[45,51]];
      shape(ink,tail);
      shape(pattern === 'point' || pattern === 'van' || pattern === 'ticked' ? shade : coat,
        [[44,55],[51,56],[57,52],[59,47],[59,39],[57,37],[57-thickness,38],[57-thickness,47],[53,53],[46,53]]);
      if (pattern === 'tabby' || pattern === 'rosettes') {
        paint(shade,54,41,5,3);
        paint(shade,54,48,4,3);
      }
    }
  }
  shape(ink,body);
  shape(coat,[[22,39],[40,39],[45,48],[wide?46:43,55],[41,58],[21,58],[wide?16:19,55],[18,48]]);
  shape(shade,[[35,40],[40,39],[45,48],[43,55],[38,55]]);
  const cream = '#f8efdc';
  if (long || ['tuxedo','bicolor','calico'].includes(pattern)) {
    shape(long && !['bicolor','calico'].includes(pattern) ? coat : cream,
      [[18,37],[44,37],[47,47],[43,46],[42,52],[38,50],[34,56],[28,54],[25,57],[22,51],[18,53],[20,47],[15,47]]);
  }
  const paw = has('mittens') || pattern === 'tuxedo' ? cream : pattern === 'point' ? shade : coat;
  paint(ink,22,54,8,6); paint(ink,33,54,8,6);
  paint(paw,23,54,6,4); paint(paw,34,54,6,4);
  shape(ink,face);
  shape(coat,[[left+2,faceY],[left+1,top+2],[left+4,top+2],[left+11,19],[right-11,19],[right-4,top+2],[right-1,top+2],[right-2,faceY],[right+1,32],[right-2,37],[right-8,41],[left+8,41],[left+2,37],[left-1,32]]);
  shape(pattern === 'point' || pattern === 'van' ? shade : '#bd8995',
    [[left+3,faceY-1],[left+3,top+4],[left+6,top+6],[left+9,19]]);
  shape(pattern === 'point' || pattern === 'van' ? shade : '#bd8995',
    [[right-3,faceY-1],[right-3,top+4],[right-6,top+6],[right-9,19]]);
  if (has('tuft')) {
    paint(ink,left-1,top-3,2,4); paint(ink,right,top-3,2,4);
    paint(coat,left-2,25,2,3); paint(coat,right+1,25,2,3);
  }
  if (pattern === 'point' || pattern === 'mink' || pattern === 'roan') {
    shape(shade,[[21,25],[26,21],[35,21],[41,25],[43,33],[36,40],[26,40],[19,34]]);
    if (pattern === 'roan') shape('#c3a2a1',[[26,29],[35,29],[38,36],[34,40],[28,40],[24,36]]);
  } else if (pattern === 'tabby' || pattern === 'marbled' || pattern === 'spots' || pattern === 'rosettes') {
    const weight = has('bold') ? 4 : 2;
    paint(shade,24,21,weight,5); paint(shade,30,20,weight,7); paint(shade,36,21,weight,5);
    if (pattern === 'tabby' || pattern === 'marbled') {
      for (const y of [31,35]) {paint(shade,left,y,6,2);paint(shade,right-4,y,6,2);}
      if (pattern === 'marbled') paint(shade,19,47,7,3);
    } else {
      for (const [x,y] of [[19,29],[40,29],[20,36],[39,35],[19,50],[40,48],[37,52]]) {
        paint(shade,x,y,3,3);
        if (pattern === 'rosettes') paint(coat,x+1,y+1,1,1);
      }
    }
  } else if (['calico','bicolor','van','tortie'].includes(pattern)) {
    shape(shade,[[left+2,top+3],[left+5,top+3],[27,22],[24,31],[left+1,35],[left-1,31]]);
    if (pattern !== 'bicolor') shape(pattern === 'van' ? shade : ink,[[right-2,top+3],[right-6,top+4],[36,23],[40,29],[right,32]]);
    if (pattern === 'calico' || pattern === 'tortie') {
      paint('#c47b58',36,35,5,4);paint(ink,35,48,5,5);paint(shade,19,50,6,4);
    }
  } else if (pattern === 'curl' || pattern === 'naked' || pattern === 'ticked' || pattern === 'smoke') {
    paint(shade,24,21,4,1);paint(shade,29,23,5,1);paint(shade,35,21,4,1);
    if (pattern === 'curl') for (const [x,y] of [[20,27],[39,26],[21,36],[40,35],[22,47],[39,45],[37,51]]) {
      paint(shade,x,y,3,1);paint(shade,x+2,y+1,1,2);paint(shade,x+1,y+2,1,1);
    }
    if (pattern === 'naked') {paint(shade,24,46,11,1);paint(shade,26,49,8,1);}
    if (pattern === 'ticked') {paint(shade,26,19,10,2);paint(shade,36,47,3,2);}
  }
  if (pattern === 'tuxedo' || has('blaze')) shape(cream,[[31,22],[35,27],[39,34],[35,40],[27,40],[23,35],[28,27]]);
  const eyeY = has('flat') ? 30 : 28, eyeW = wide ? 8 : 7;
  for (const [x,i] of [[21,0],[35,1]]) {
    paint(ink,x-1,eyeY-1,eyeW+2,6);
    paint(i && has('odd') ? '#d7a55f' : cat.eyes,x,eyeY,eyeW,4);
    paint(ink,x+3,eyeY,2,4);
    paint('#fff9ee',x+1,eyeY,1,1);
  }
  const noseY = has('flat') ? 34 : 35;
  paint('#aa617e',29,noseY,5,2);paint(ink,31,noseY+2,1,2);
  paint(ink,28,noseY+3,3,1);paint(ink,32,noseY+3,3,1);
  if (pattern !== 'naked') {
    paint('#e9d8ce',left-2,34,5,1);paint('#e9d8ce',left-1,37,4,1);
    paint('#e9d8ce',right-2,34,5,1);paint('#e9d8ce',right-2,37,4,1);
  }
}

export async function resultImage(cat, traits) {
  const sprite = document.createElement('canvas');
  drawCat(sprite, cat);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#713047';ctx.fillRect(0,0,1080,1080);
  ctx.fillStyle = '#fae7e9';ctx.fillRect(72,72,936,936);
  ctx.fillStyle = '#f1cbd4';ctx.fillRect(300,224,480,480);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite,316,232,448,448);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#713047';
  ctx.font = '600 39px Georgia';
  ctx.fillText('¿Qué gato eres?',540,164);
  ctx.font = '700 62px Georgia';
  ctx.fillText(cat.name,540,798,900);
  ctx.font = '32px sans-serif';
  ctx.fillText(traits.join(' · '),540,875,872);
  ctx.font = '26px sans-serif';
  ctx.fillText('Vidita de Gatitos',540,955);
  return new Promise(resolve => canvas.toBlob(resolve,'image/png'));
}
