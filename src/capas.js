// Capas 2D del sándwich dibujadas en SVG. Ancho fijo 320.
// Usa un generador pseudoaleatorio con semilla para que las formas sean siempre iguales.
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const W = 320;
const svg = (h, body, extraH = 0) =>
  `<svg viewBox="0 ${-extraH} ${W} ${h + extraH}" width="${W}" height="${h + extraH}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

// ---- Pan de abajo ----
function panAbajo() {
  return svg(46, `
    <defs><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6d48a"/><stop offset=".35" stop-color="#e2a24a"/><stop offset="1" stop-color="#a8611f"/>
    </linearGradient></defs>
    <path d="M14 8 Q14 2 30 2 H290 Q306 2 306 8 L300 34 Q296 44 270 44 H50 Q24 44 20 34 Z" fill="url(#pa)"/>
    <path d="M18 8 H302" stroke="#fbe7b8" stroke-width="5" stroke-linecap="round" opacity=".8"/>`);
}

// ---- Lechón: trozos de cerdo horneado ----
function lechon() {
  const r = rng(7);
  let p = '';
  for (let i = 0; i < 16; i++) {
    const x = 22 + (i % 8) * 36 + r() * 10;
    const y = 10 + Math.floor(i / 8) * 16 + r() * 6;
    const w = 34 + r() * 16, h = 18 + r() * 8, rot = (r() - 0.5) * 30;
    const tono = ['#b5652e', '#c97a3c', '#9c4f22', '#d48e52'][i % 4];
    p += `<g transform="rotate(${rot} ${x} ${y})">
      <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="7" fill="${tono}"/>
      <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="5" rx="3" fill="#6b2f10" opacity=".85"/>
      <path d="M${x - w / 3} ${y + 2} q${w / 6} -4 ${w / 3} 0 t${w / 3} 0" stroke="#f0b47a" stroke-width="2" fill="none" opacity=".7"/>
    </g>`;
  }
  return svg(44, p, 6);
}

// ---- Pollo deshilachado ----
function pollo() {
  const r = rng(41);
  let p = '';
  for (let i = 0; i < 70; i++) {
    const x = 18 + r() * 284, y = 8 + r() * 26, l = 14 + r() * 22, a = (r() - 0.5) * 0.9;
    const tono = ['#f3d9a8', '#e8c07f', '#f7e6c4', '#d9a95f'][i % 4];
    p += `<path d="M${x} ${y} q${l / 2} ${(r() - 0.5) * 8} ${Math.cos(a) * l} ${Math.sin(a) * l}" stroke="${tono}" stroke-width="${4 + r() * 3}" fill="none" stroke-linecap="round"/>`;
  }
  return svg(40, p, 6);
}

// ---- Sarza criolla: cebolla morada, tomate y culantro ----
function sarza() {
  const r = rng(21);
  let p = '';
  for (let i = 0; i < 22; i++) {
    const x = 20 + r() * 280, y = 8 + r() * 14, w = 18 + r() * 22;
    p += `<path d="M${x} ${y} q${w / 2} ${-8 - r() * 6} ${w} 0" stroke="#8e2a6b" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M${x + 1} ${y} q${w / 2} ${-6 - r() * 5} ${w - 2} 0" stroke="#e9b8d8" stroke-width="1.5" fill="none"/>`;
  }
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 32 + r() * 10, y = 14 + r() * 6;
    p += `<ellipse cx="${x}" cy="${y}" rx="15" ry="6" fill="#d8342b"/><ellipse cx="${x}" cy="${y}" rx="10" ry="3" fill="#f2735f"/>`;
  }
  for (let i = 0; i < 14; i++) p += `<circle cx="${20 + r() * 280}" cy="${6 + r() * 16}" r="2.4" fill="#3f9b3a"/>`;
  return svg(26, p, 6);
}

// ---- Papas al hilo ----
function papas() {
  const r = rng(99);
  let p = '';
  for (let i = 0; i < 90; i++) {
    const x = 16 + r() * 288, y = 4 + r() * 20, l = 10 + r() * 18, a = (r() - 0.5) * 1.6;
    p += `<line x1="${x}" y1="${y}" x2="${x + Math.cos(a) * l}" y2="${y + Math.sin(a) * l}" stroke="${r() > 0.5 ? '#f7c948' : '#e8a92a'}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  return svg(22, p, 8);
}

// ---- Cremas: chorrito ondulado con gotas ----
function crema(color, brillo, seed) {
  const r = rng(seed);
  let d = `M20 8`;
  for (let x = 20; x < 300; x += 20) d += ` q10 ${r() > 0.5 ? -9 : 9} 20 0`;
  let gotas = '';
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * 58 + r() * 20;
    gotas += `<path d="M${x} 8 q-5 10 0 16 q5 -6 0 -16" fill="${color}"/>`;
  }
  return svg(12, `<path d="${d}" stroke="${color}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="${d}" stroke="${brillo}" stroke-width="2" fill="none" opacity=".6" transform="translate(0 -1.5)"/>${gotas}`, 6);
}

// ---- Pan de arriba: pan de yema con ajonjolí ----
function panArriba() {
  const r = rng(3);
  let semillas = '';
  for (let i = 0; i < 34; i++) {
    const x = 50 + r() * 220;
    const lim = 96 - 70 * Math.sqrt(1 - Math.pow((x - 160) / 150, 2));
    const y = lim + 8 + r() * 26;
    semillas += `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2" transform="rotate(${(r() - 0.5) * 80} ${x} ${y})" fill="#fff4d6" stroke="#d9b77a" stroke-width=".6"/>`;
  }
  return svg(100, `
    <defs><radialGradient id="pt" cx=".4" cy=".25" r=".9">
      <stop offset="0" stop-color="#ffd27a"/><stop offset=".45" stop-color="#e79a3a"/><stop offset="1" stop-color="#9b5416"/>
    </radialGradient></defs>
    <path d="M10 88 Q10 22 160 18 Q310 22 310 88 Q310 98 290 98 H30 Q10 98 10 88 Z" fill="url(#pt)"/>
    <path d="M14 90 Q160 100 306 90" stroke="#f4d28c" stroke-width="4" fill="none" opacity=".8"/>
    <ellipse cx="110" cy="40" rx="50" ry="12" fill="#fff" opacity=".18"/>
    ${semillas}`);
}

export const capas = {
  'pan-abajo': { alto: 40, svg: panAbajo(), color: '#e2a24a' },
  lechon: { alto: 32, svg: lechon(), color: '#b5652e' },
  pollo: { alto: 30, svg: pollo(), color: '#e8c07f' },
  sarza: { alto: 18, svg: sarza(), color: '#8e2a6b' },
  papas: { alto: 16, svg: papas(), color: '#f7c948' },
  mayonesa: { alto: 8, svg: crema('#fbf3dc', '#ffffff', 11), color: '#fbf3dc' },
  mostaza: { alto: 8, svg: crema('#e8b923', '#ffe27a', 12), color: '#e8b923' },
  ketchup: { alto: 8, svg: crema('#c8231d', '#f06a5a', 13), color: '#c8231d' },
  aji: { alto: 8, svg: crema('#f2a516', '#ffd36a', 14), color: '#f2a516' },
  'pan-arriba': { alto: 100, svg: panArriba(), color: '#e79a3a' },
};
