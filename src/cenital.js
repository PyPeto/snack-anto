// Capas vistas desde arriba. Todas comparten viewBox 300x300, centro (150,150).
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const C = 150;
const svg = (body, defs = '') =>
  `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg"><defs>${defs}<clipPath id="dentro"><circle cx="${C}" cy="${C}" r="118"/></clipPath></defs>${body}</svg>`;

// punto aleatorio dentro de un círculo de radio r
function punto(r, max) {
  const a = r() * Math.PI * 2, d = Math.sqrt(r()) * max;
  return [C + Math.cos(a) * d, C + Math.sin(a) * d];
}

function plato() {
  return svg(`
    <circle cx="${C}" cy="${C + 4}" r="148" fill="rgba(90,40,10,.12)"/>
    <circle cx="${C}" cy="${C}" r="146" fill="url(#plato)"/>
    <circle cx="${C}" cy="${C}" r="128" fill="#fbfaf7" stroke="#ebe4d8" stroke-width="2"/>`,
    `<radialGradient id="plato" cx=".45" cy=".4" r=".7"><stop offset=".8" stop-color="#ffffff"/><stop offset="1" stop-color="#e7e0d4"/></radialGradient>`);
}

function panAbajo() {
  const r = rng(5);
  let miga = '';
  for (let i = 0; i < 70; i++) {
    const [x, y] = punto(r, 100);
    miga += `<ellipse cx="${x}" cy="${y}" rx="${1 + r() * 2.5}" ry="${1 + r() * 1.5}" fill="#e6c07e" opacity=".55"/>`;
  }
  return svg(`
    <circle cx="${C}" cy="${C}" r="122" fill="url(#corteza)"/>
    <circle cx="${C}" cy="${C}" r="110" fill="url(#miga)"/>${miga}`,
    `<radialGradient id="corteza"><stop offset=".85" stop-color="#e2a24a"/><stop offset="1" stop-color="#a8611f"/></radialGradient>
     <radialGradient id="miga" cx=".45" cy=".4"><stop offset="0" stop-color="#fff1cf"/><stop offset="1" stop-color="#f3d398"/></radialGradient>`);
}

function lechon() {
  const r = rng(17);
  let p = '';
  for (let i = 0; i < 16; i++) {
    const [x, y] = punto(r, 82);
    const w = 34 + r() * 18, h = 22 + r() * 12, rot = r() * 180;
    const tono = ['#b5652e', '#c97a3c', '#9c4f22', '#d48e52'][i % 4];
    p += `<g transform="rotate(${rot} ${x} ${y})">
      <rect x="${x - w / 2 + 2}" y="${y - h / 2 + 3}" width="${w}" height="${h}" rx="8" fill="#5a2a0e" opacity=".25"/>
      <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="8" fill="${tono}" stroke="#6b2f10" stroke-width="3"/>
      <path d="M${x - w / 3} ${y - 3} q${w / 6} -4 ${w / 3} 0 t${w / 3} 0 M${x - w / 3} ${y + 5} q${w / 6} -4 ${w / 3} 0 t${w / 3} 0" stroke="#f0b47a" stroke-width="2" fill="none" opacity=".7"/>
    </g>`;
  }
  return svg(p);
}

function pollo() {
  const r = rng(23);
  let p = '';
  for (let i = 0; i < 120; i++) {
    const [x, y] = punto(r, 96);
    const l = 14 + r() * 22, a = r() * Math.PI * 2;
    const tono = ['#f3d9a8', '#e8c07f', '#f7e6c4', '#d9a95f'][i % 4];
    const d = `M${x} ${y} q${Math.cos(a + 0.6) * l / 2} ${Math.sin(a + 0.6) * l / 2} ${Math.cos(a) * l} ${Math.sin(a) * l}`;
    p += `<path d="${d}" stroke="rgba(110,60,15,.28)" stroke-width="7" fill="none" stroke-linecap="round" transform="translate(1 2)"/>
          <path d="${d}" stroke="${tono}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
  }
  return svg(`<g clip-path="url(#dentro)">${p}</g>`);
}

function sarza() {
  const r = rng(31);
  let p = '';
  for (let i = 0; i < 5; i++) {
    const [x, y] = punto(r, 70);
    let semillas = '';
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      semillas += `<ellipse cx="${x + Math.cos(a) * 9}" cy="${y + Math.sin(a) * 9}" rx="2.5" ry="1.6" fill="#ffe08a" transform="rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * 9} ${y + Math.sin(a) * 9})"/>`;
    }
    p += `<circle cx="${x}" cy="${y}" r="21" fill="#d8342b"/><circle cx="${x}" cy="${y}" r="16" fill="#f2735f"/>${semillas}`;
  }
  for (let i = 0; i < 20; i++) {
    const [x, y] = punto(r, 88);
    const rad = 12 + r() * 14, a0 = r() * 360, largo = 120 + r() * 140;
    const a1 = ((a0 + largo) * Math.PI) / 180, a0r = (a0 * Math.PI) / 180;
    const d = `M${x + Math.cos(a0r) * rad} ${y + Math.sin(a0r) * rad} A${rad} ${rad} 0 ${largo > 180 ? 1 : 0} 1 ${x + Math.cos(a1) * rad} ${y + Math.sin(a1) * rad}`;
    p += `<path d="${d}" stroke="#8e2a6b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#e9b8d8" stroke-width="1.6" fill="none"/>`;
  }
  for (let i = 0; i < 26; i++) {
    const [x, y] = punto(r, 95);
    p += `<path d="M${x} ${y} l3 -3 l3 3 l-3 3z" fill="#3f9b3a"/>`;
  }
  return svg(`<g clip-path="url(#dentro)">${p}</g>`);
}

function papas() {
  const r = rng(77);
  let p = '';
  for (let i = 0; i < 95; i++) {
    const [x, y] = punto(r, 100);
    const l = 10 + r() * 20, a = r() * Math.PI;
    p += `<line x1="${x}" y1="${y}" x2="${x + Math.cos(a) * l}" y2="${y + Math.sin(a) * l}" stroke="${r() > 0.5 ? '#f7c948' : '#e8a92a'}" stroke-width="2.8" stroke-linecap="round"/>`;
  }
  return svg(`<g clip-path="url(#dentro)">${p}</g>`);
}

// Cremas: zigzag que cruza el pan; cada una con otro ángulo para que se crucen
function crema(color, brillo, angulo, desfase) {
  // chorrito en zigzag suave, como sale del frasco
  let d = `M52 ${62 + desfase}`;
  for (let i = 1; i < 7; i++) {
    const y = 62 + desfase + i * 30;
    const x = i % 2 ? 248 : 52;
    d += ` Q${x === 248 ? 150 : 150} ${y - 26} ${x} ${y}`;
  }
  return svg(`<g clip-path="url(#dentro)" transform="rotate(${angulo} ${C} ${C})">
      <path d="${d}" stroke="rgba(0,0,0,.14)" stroke-width="6" fill="none" stroke-linecap="round" transform="translate(1 2.5)"/>
      <path d="${d}" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="${d}" stroke="${brillo}" stroke-width="1.6" fill="none" opacity=".75" transform="translate(-.8 -1.2)"/>
    </g>`);
}

function panArriba() {
  const r = rng(9);
  let s = '';
  for (let i = 0; i < 60; i++) {
    const [x, y] = punto(r, 100);
    s += `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.2" transform="rotate(${r() * 180} ${x} ${y})" fill="#fff4d6" stroke="#d9b77a" stroke-width=".6"/>`;
  }
  return svg(`<circle cx="${C + 3}" cy="${C + 6}" r="124" fill="rgba(70,30,5,.25)"/>
    <circle cx="${C}" cy="${C}" r="124" fill="url(#tapa)"/>
    <ellipse cx="115" cy="105" rx="55" ry="35" fill="#fff" opacity=".18"/>${s}`,
    `<radialGradient id="tapa" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffd27a"/><stop offset=".55" stop-color="#e79a3a"/><stop offset="1" stop-color="#9b5416"/></radialGradient>`);
}

export const cenital = {
  plato: plato(),
  'pan-abajo': panAbajo(),
  lechon: lechon(),
  pollo: pollo(),
  sarza: sarza(),
  papas: papas(),
  mayonesa: crema('#fbf3dc', '#ffffff', 0, 0),
  mostaza: crema('#e8b923', '#ffe27a', 90, 6),
  ketchup: crema('#c8231d', '#f06a5a', 45, 3),
  aji: crema('#f2a516', '#ffd36a', -45, 9),
  'pan-arriba': panArriba(),
};
