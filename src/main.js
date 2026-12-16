import menu from './menu.json';
import { capas } from './capas.js';
import { cenital } from './cenital.js';

const $ = (id) => document.getElementById(id);
const { tienda, sandwiches, ingredientes, empanadas, jugos, calientes } = menu;
const fmt = (n) => `${tienda.moneda} ${n.toFixed(2)}`;
const precioCorto = (n) => `${tienda.moneda} ${Number.isInteger(n) ? n : n.toFixed(2)}`;
const mayus = (t) => t[0].toUpperCase() + t.slice(1);
const enLista = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}` : xs[0]);

$('tienda-nombre').textContent = tienda.nombre;

// =====================================================================
// Pedido: lista de líneas { key, emoji, titulo, detalle, precio, qty, texto:[singular, plural] }
// =====================================================================
const pedido = [];
function agregarLinea(linea, qty = 1) {
  const l = pedido.find((x) => x.key === linea.key);
  if (l) l.qty = Math.min(50, l.qty + qty);
  else pedido.push({ ...linea, qty });
  render();
}
function cambiarLinea(key, d) {
  const i = pedido.findIndex((x) => x.key === key);
  if (i < 0) return;
  pedido[i].qty += d;
  if (pedido[i].qty <= 0) pedido.splice(i, 1);
  render();
}
const qtyDe = (key) => pedido.find((x) => x.key === key)?.qty ?? 0;
const unidades = () => pedido.reduce((s, l) => s + l.qty, 0);
const totalPedido = () => pedido.reduce((s, l) => s + l.precio * l.qty, 0);

function mensajeWhatsApp() {
  // Plantilla de Peter: "Hola estimada, quisiera pedir [lo elegido] para la dirección: "
  const partes = pedido.map((l) => `${l.qty} ${l.texto[l.qty === 1 ? 0 : 1]}`);
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join('; ')} y ${partes.at(-1)}` : partes[0];
  return `Hola estimada, quisiera pedir ${lista} para la dirección: `;
}

let timerAviso;
function avisar(txt) {
  const a = $('aviso');
  a.textContent = txt;
  a.classList.add('ver');
  clearTimeout(timerAviso);
  timerAviso = setTimeout(() => a.classList.remove('ver'), 1800);
  const b = $('ver-pedido');
  b.classList.remove('salta');
  void b.offsetWidth;
  b.classList.add('salta');
}

// =====================================================================
// Categorías (barra de arriba)
// =====================================================================
const CATEGORIAS = [
  ...sandwiches.map((s) => ({ id: s.id, tipo: 'sandwich', emoji: s.emoji, nombre: s.relleno[0].toUpperCase() + s.relleno.slice(1), data: s })),
  { id: 'empanadas', tipo: 'lista', emoji: empanadas.emoji, nombre: empanadas.nombre, data: empanadas },
  { id: 'jugos', tipo: 'jugo', emoji: jugos.emoji, nombre: jugos.nombre, data: jugos },
  { id: 'calientes', tipo: 'lista', emoji: calientes.emoji, nombre: 'Calientes', data: calientes },
];
let actual = CATEGORIAS[0];

CATEGORIAS.forEach((c) => {
  const b = document.createElement('button');
  b.className = 'cat-btn';
  b.dataset.id = c.id;
  b.innerHTML = `<span class="cat-emoji">${c.emoji}</span><span>${c.nombre}</span>`;
  b.addEventListener('click', () => irA(c.id));
  $('cats').append(b);
});

function irA(id, subir = true) {
  if (subir && window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' });
  actual = CATEGORIAS.find((c) => c.id === id);
  document.querySelectorAll('.cat-btn').forEach((b) => b.setAttribute('aria-current', b.dataset.id === id));
  document.querySelector(`.cat-btn[data-id="${id}"]`).scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  $('escena-sandwich').hidden = actual.tipo !== 'sandwich';
  $('escena-bandeja').hidden = actual.tipo !== 'lista';
  $('escena-jugo').hidden = actual.tipo !== 'jugo';
  $('panel-sandwich').hidden = actual.tipo !== 'sandwich';
  $('panel-lista').hidden = actual.tipo !== 'lista';
  $('panel-jugo').hidden = actual.tipo !== 'jugo';
  $('vista-titulo').textContent = actual.tipo === 'sandwich' ? actual.data.nombre : `${actual.emoji} ${actual.data.nombre}`;
  $('vista-desc').textContent = actual.data.descripcion;
  if (actual.tipo === 'sandwich') entrarSandwich(actual.data);
  if (actual.tipo === 'lista') pintarLista(actual);
  render();
}

// =====================================================================
// Armador de sándwich (lechón, pollo)
// =====================================================================
const armados = Object.fromEntries(
  sandwiches.map((s) => [s.id, { activos: new Set(s.original), cantidad: 1, cerrado: false }]),
);
let sw = sandwiches[0];
const est = () => armados[sw.id];

// Orden de abajo hacia arriba
const RELLENOS = new Set(sandwiches.map((s) => s.id));
const ORDEN = ['pan-abajo', ...RELLENOS, 'sarza', 'papas', 'mayonesa', 'mostaza', 'ketchup', 'aji', 'pan-arriba'];
const visible = (id) => {
  if (id === 'pan-arriba') return est().cerrado;
  if (id === 'pan-abajo') return true;
  if (RELLENOS.has(id)) return id === sw.id;
  return est().activos.has(id);
};

function crearTarjeta(ing) {
  const b = document.createElement('button');
  b.className = 'card';
  b.dataset.id = ing.id;
  const precio = ing.precioPendiente ? 'precio por definir' : ing.precio > 0 ? `+ ${fmt(ing.precio)}` : 'incluido';
  b.innerHTML = `
    <span class="emoji">${ing.emoji}</span>
    <span class="txt"><b>${ing.nombre}</b><small>${ing.detalle ?? precio}</small></span>
    <span class="check" aria-hidden="true">✓</span>`;
  b.title = precio;
  b.addEventListener('click', () => {
    const e = est();
    e.activos.has(ing.id) ? e.activos.delete(ing.id) : e.activos.add(ing.id);
    e.cerrado = false; // si cambia algo, se vuelve a abrir
    render();
  });
  return b;
}
ingredientes.filter((i) => i.tipo !== 'crema').forEach((i) => $('grid-base').append(crearTarjeta(i)));
ingredientes.filter((i) => i.tipo === 'crema').forEach((i) => $('grid-crema').append(crearTarjeta(i)));

document.querySelectorAll('#panel-sandwich .tab').forEach((t) =>
  t.addEventListener('click', () => {
    document.querySelectorAll('#panel-sandwich .tab').forEach((x) => x.classList.toggle('activo', x === t));
    $('grid-base').hidden = t.dataset.tab !== 'base';
    $('grid-crema').hidden = t.dataset.tab !== 'crema';
  }),
);

$('reset').addEventListener('click', () => {
  armados[sw.id] = { activos: new Set(sw.original), cantidad: est().cantidad, cerrado: false };
  render();
});
$('sw-menos').addEventListener('click', () => { est().cantidad = Math.max(1, est().cantidad - 1); render(); });
$('sw-mas').addEventListener('click', () => { est().cantidad = Math.min(20, est().cantidad + 1); render(); });
$('cerrar').addEventListener('click', () => { est().cerrado = !est().cerrado; render(); });

const elegidos = () => ingredientes.filter((i) => est().activos.has(i.id));
const precioSandwich = () => sw.precio + elegidos().reduce((s, i) => s + (i.precio || 0), 0);
const esOriginal = () => {
  const o = new Set(sw.original), a = est().activos;
  return o.size === a.size && [...o].every((id) => a.has(id));
};

$('sw-agregar').addEventListener('click', () => {
  const ings = elegidos();
  const lista = enLista([sw.relleno, ...ings.map((i) => i.nombre.toLowerCase())]);
  agregarLinea({
    key: `sw:${sw.id}:${ings.map((i) => i.id).join(',')}`,
    emoji: sw.emoji,
    titulo: sw.nombre,
    detalle: ings.length ? ings.map((i) => i.nombre).join(', ') : 'Solo con ' + sw.relleno,
    precio: precioSandwich(),
    texto: [`sándwich con ${lista}`, `sándwiches con ${lista}`],
  }, est().cantidad);
  avisar(`✓ ${est().cantidad} ${sw.nombre.toLowerCase()} agregado${est().cantidad > 1 ? 's' : ''}`);
  est().cantidad = 1;
  render();
});

function entrarSandwich(s) {
  sw = s;
}

// Vista desde arriba
const arriba = $('vista-arriba');
arriba.innerHTML = `<div class="capa">${cenital.plato}</div>`;
const nodosArriba = new Map();
function renderArriba() {
  ORDEN.forEach((id, idx) => {
    let el = nodosArriba.get(id);
    if (visible(id) && !el) {
      el = document.createElement('div');
      el.className = 'capa cae';
      el.style.zIndex = idx + 2;
      el.innerHTML = cenital[id];
      arriba.append(el);
      nodosArriba.set(id, el);
      el.addEventListener('animationend', () => el.classList.remove('cae'), { once: true });
    } else if (!visible(id) && el) {
      nodosArriba.delete(id);
      el.classList.add('sale');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }
  });
}

// Vista de costado (al cerrar)
const stack = $('stack');
function renderLado() {
  stack.innerHTML = '';
  let y = 0;
  ORDEN.forEach((id, idx) => {
    if (id !== 'pan-arriba' && !visible(id)) return;
    const el = document.createElement('div');
    el.className = 'layer';
    el.style.zIndex = idx + 1;
    el.style.bottom = `${y}px`;
    el.innerHTML = capas[id].svg;
    stack.append(el);
    y += capas[id].alto;
  });
  stack.style.height = `${y + 10}px`;
}

let timerGiro;
function renderSandwich() {
  renderArriba();
  clearTimeout(timerGiro);
  const stage = $('stage');
  if (est().cerrado) {
    renderLado();
    // primero cae la tapa vista desde arriba, luego gira a la vista de costado
    timerGiro = setTimeout(() => stage.classList.add('girado'), 750);
  } else {
    stage.classList.remove('girado');
  }
  document.querySelectorAll('#panel-sandwich .card').forEach((c) => c.setAttribute('aria-pressed', est().activos.has(c.dataset.id)));
  $('cerrar').textContent = est().cerrado ? '↩ Abrir y seguir armando' : '🥪 Cerrar sándwich';
  $('hint').textContent = esOriginal() ? '✨ Receta original de la casa' : '🔥 Tu versión personalizada';
  $('sw-cantidad').textContent = est().cantidad;
  $('sw-agregar').textContent = `Agregar al pedido · ${fmt(precioSandwich() * est().cantidad)}`;
}

// =====================================================================
// Listas con cantidades (empanadas, bebidas calientes)
// =====================================================================
const keyLista = (cat, item) => `${cat.id}:${item.id}`;
function lineaLista(cat, item) {
  return { key: keyLista(cat, item), emoji: item.emoji, titulo: mayus(item.pedido[0]), detalle: '', precio: item.precio, texto: item.pedido };
}
function pintarLista(cat) {
  const grid = $('grid-lista');
  grid.innerHTML = '';
  cat.data.items.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'card item';
    el.dataset.k = keyLista(cat, item);
    el.innerHTML = `
      <span class="emoji grande">${item.emoji}</span>
      <span class="txt"><b>${item.nombre}</b><small>${precioCorto(item.precio)}</small></span>
      <span class="paso-qty">
        <button class="menos" aria-label="Quitar ${item.pedido[0]}">−</button>
        <span class="n">0</span>
        <button class="mas" aria-label="Agregar ${item.pedido[0]}">+</button>
      </span>`;
    el.querySelector('.mas').addEventListener('click', () => agregarLinea(lineaLista(cat, item)));
    el.querySelector('.menos').addEventListener('click', () => cambiarLinea(keyLista(cat, item), -1));
    grid.append(el);
  });
}
$('bandeja-plato').innerHTML = cenital.plato;

function renderLista() {
  document.querySelectorAll('#grid-lista .item').forEach((el) => {
    const n = qtyDe(el.dataset.k);
    el.classList.toggle('lleva', n > 0);
    el.setAttribute('aria-pressed', n > 0);
    el.querySelector('.n').textContent = n;
  });
  // Bandeja: un emoji por unidad pedida de esta categoría
  // En empanadas se sirve una 🥟 con el sabor de insignia; en bebidas, la bebida
  const emojis = [];
  actual.data.items.forEach((it) => {
    const n = qtyDe(keyLista(actual, it));
    const html = actual.id === 'empanadas' && it.emoji !== actual.emoji ? `${actual.emoji}<small>${it.emoji}</small>` : it.emoji;
    for (let i = 0; i < Math.min(n, 14); i++) emojis.push(html);
  });
  const caja = $('bandeja-items');
  const previos = [...caja.children];
  caja.innerHTML = '';
  const max = Math.min(emojis.length, 14);
  emojis.slice(0, max).forEach((e, i) => {
    const el = document.createElement('span');
    el.className = 'bandeja-item';
    // espiral desde el centro del plato
    const a = i * 2.4, r = i === 0 ? 0 : 16 + Math.sqrt(i) * 11;
    el.style.left = `${50 + Math.cos(a) * r}%`;
    el.style.top = `${50 + Math.sin(a) * r}%`;
    el.style.setProperty('--rot', `${(i * 37) % 40 - 20}deg`);
    el.innerHTML = e;
    if (!previos[i] || previos[i].innerHTML !== e) el.classList.add('cae');
    caja.append(el);
  });
  const total = actual.data.items.reduce((s, it) => s + qtyDe(keyLista(actual, it)), 0);
  $('bandeja-hint').textContent = total
    ? `${total} en tu pedido · ${fmt(actual.data.items.reduce((s, it) => s + qtyDe(keyLista(actual, it)) * it.precio, 0))}`
    : 'Toca + para servir en el plato';
}

// =====================================================================
// Jugos
// =====================================================================
const jugo = { tipo: jugos.tipos[0].id, fruta: 'fresa', tam: 'l', cantidad: 1 };
const fruta = () => jugos.frutas.find((f) => f.id === jugo.fruta);
const precioJugo = () => fruta().precios[jugo.tipo]?.[jugo.tam];

jugos.tipos.forEach((t) => {
  const b = document.createElement('button');
  b.className = 'tab';
  b.dataset.id = t.id;
  b.textContent = `${t.emoji} ${t.nombre}`;
  b.addEventListener('click', () => { jugo.tipo = t.id; ajustarJugo(); render(); });
  $('jugo-tipos').append(b);
});
jugos.frutas.forEach((f) => {
  const b = document.createElement('button');
  b.className = 'card fruta';
  b.dataset.id = f.id;
  b.innerHTML = `<span class="emoji">${f.emoji}</span><span class="txt"><b>${f.nombre}</b><small></small></span>`;
  b.addEventListener('click', () => { jugo.fruta = f.id; ajustarJugo(); render(); });
  $('jugo-frutas').append(b);
});
jugos.tamanos.forEach((t) => {
  const b = document.createElement('button');
  b.className = 'card tam';
  b.dataset.id = t.id;
  b.innerHTML = `<span class="emoji">${t.id === 'l' ? '🫙' : '🥛'}</span><span class="txt"><b>${t.nombre}</b><small></small></span>`;
  b.addEventListener('click', () => { jugo.tam = t.id; render(); });
  $('jugo-tamanos').append(b);
});
// Si la fruta no existe en este tipo, o el tamaño no existe, elegir uno que sí
function ajustarJugo() {
  if (!fruta().precios[jugo.tipo]) jugo.fruta = jugos.frutas.find((f) => f.precios[jugo.tipo]).id;
  const p = fruta().precios[jugo.tipo];
  if (p[jugo.tam] == null) jugo.tam = Object.keys(p)[0];
}
$('jugo-menos').addEventListener('click', () => { jugo.cantidad = Math.max(1, jugo.cantidad - 1); render(); });
$('jugo-mas').addEventListener('click', () => { jugo.cantidad = Math.min(20, jugo.cantidad + 1); render(); });
$('jugo-agregar').addEventListener('click', () => {
  const f = fruta(), tipo = jugos.tipos.find((t) => t.id === jugo.tipo), tam = jugos.tamanos.find((t) => t.id === jugo.tam);
  const suf = jugo.tipo === 'con-leche' && !f.sinSufijo ? ' con leche' : '';
  const t = ` (${tam.nombre.toLowerCase()})`;
  agregarLinea({
    key: `jugo:${jugo.tipo}:${f.id}:${jugo.tam}`,
    emoji: f.emoji,
    titulo: mayus(f.pedido[0]),
    detalle: `${tipo.nombre} · ${tam.nombre}`,
    precio: precioJugo(),
    texto: [`${f.pedido[0]}${suf}${t}`, `${f.pedido[1]}${suf}${t}`],
  }, jugo.cantidad);
  avisar(`✓ ${jugo.cantidad} ${f.pedido[jugo.cantidad === 1 ? 0 : 1]} agregado${jugo.cantidad > 1 ? 's' : ''}`);
  jugo.cantidad = 1;
  render();
});

// Mezcla el color de la fruta con blanco cuando lleva leche
function mezclar(hex, blanco) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * blanco));
  return `rgb(${c.join(',')})`;
}
let frutaPrev;
function renderJugo() {
  const f = fruta();
  document.querySelectorAll('#jugo-tipos .tab').forEach((b) => b.classList.toggle('activo', b.dataset.id === jugo.tipo));
  document.querySelectorAll('#jugo-frutas .fruta').forEach((b) => {
    const fr = jugos.frutas.find((x) => x.id === b.dataset.id);
    const p = fr.precios[jugo.tipo];
    b.hidden = !p;
    b.setAttribute('aria-pressed', fr.id === jugo.fruta);
    if (p) b.querySelector('small').textContent = `desde ${precioCorto(Math.min(...Object.values(p)))}`;
  });
  document.querySelectorAll('#jugo-tamanos .tam').forEach((b) => {
    const p = f.precios[jugo.tipo][b.dataset.id];
    b.disabled = p == null;
    b.setAttribute('aria-pressed', b.dataset.id === jugo.tam);
    b.querySelector('small').textContent = p == null ? 'no disponible' : precioCorto(p);
  });
  const leche = jugo.tipo === 'con-leche';
  const liquido = $('liquido');
  liquido.style.background = `linear-gradient(${mezclar(f.color, leche ? 0.45 : 0)}, ${mezclar(f.color, leche ? 0.3 : 0.12)})`;
  $('vaso').classList.toggle('litro', jugo.tam === 'l');
  $('vaso').classList.toggle('leche', leche);
  const flota = $('fruta-flota');
  if (frutaPrev !== f.id) {
    flota.textContent = f.emoji;
    flota.classList.remove('cae');
    void flota.offsetWidth;
    flota.classList.add('cae');
    liquido.classList.remove('llena');
    void liquido.offsetWidth;
    liquido.classList.add('llena');
    frutaPrev = f.id;
  }
  const tam = jugos.tamanos.find((t) => t.id === jugo.tam);
  $('jugo-hint').textContent = `${f.emoji} ${f.nombre} ${leche ? 'con leche' : 'sin leche'} · ${tam.nombre}`;
  $('jugo-cantidad').textContent = jugo.cantidad;
  $('jugo-agregar').textContent = `Agregar al pedido · ${fmt(precioJugo() * jugo.cantidad)}`;
}

// =====================================================================
// Hoja "Tu pedido"
// =====================================================================
const hoja = $('hoja');
$('ver-pedido').addEventListener('click', () => hoja.showModal());
$('cerrar-hoja').addEventListener('click', () => hoja.close());
hoja.addEventListener('click', (e) => { if (e.target === hoja) hoja.close(); });
$('lineas').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) cambiarLinea(b.closest('li').dataset.k, b.classList.contains('mas') ? 1 : -1);
});
function renderHoja() {
  $('lineas').innerHTML = pedido.map((l) => `
    <li data-k="${l.key}">
      <span class="emoji grande">${l.emoji}</span>
      <span class="txt"><b>${l.titulo}</b>${l.detalle ? `<small>${l.detalle}</small>` : ''}<small class="precio">${fmt(l.precio * l.qty)}</small></span>
      <span class="paso-qty">
        <button class="menos" aria-label="Quitar uno">${l.qty === 1 ? '🗑' : '−'}</button>
        <span class="n">${l.qty}</span>
        <button class="mas" aria-label="Agregar uno">+</button>
      </span>
    </li>`).join('');
  $('vacio').hidden = pedido.length > 0;
  $('hoja-total').textContent = fmt(totalPedido());
}

// Con el pedido vacío, el botón verde lleva a donde se agrega
$('wa').addEventListener('click', (e) => {
  if (unidades() > 0) return;
  e.preventDefault();
  const destino = document.querySelector(
    actual.tipo === 'lista' ? '#grid-lista' : actual.tipo === 'jugo' ? '#jugo-agregar' : '#sw-agregar');
  destino.scrollIntoView({ behavior: 'smooth', block: 'center' });
  destino.classList.remove('salta');
  void destino.offsetWidth;
  destino.classList.add('salta');
});

// =====================================================================
function render() {
  if (actual.tipo === 'sandwich') renderSandwich();
  else $('stage').classList.remove('girado');
  if (actual.tipo === 'lista') renderLista();
  if (actual.tipo === 'jugo') renderJugo();
  renderHoja();

  const n = unidades();
  $('pedido-n').textContent = n ? `Mi pedido (${n})` : 'Mi pedido';
  $('total').textContent = fmt(totalPedido());
  const vacio = n === 0;
  for (const wa of [$('wa'), $('hoja-wa')]) {
    wa.classList.toggle('off', vacio);
    wa.setAttribute('aria-disabled', vacio);
    if (vacio) wa.removeAttribute('href');
    else wa.href = `https://wa.me/${tienda.whatsapp}?text=${encodeURIComponent(mensajeWhatsApp())}`;
  }
  $('wa-texto').textContent = vacio ? 'Agrega algo a tu pedido ↑' : 'Pedir por WhatsApp';
}

irA(CATEGORIAS[0].id, false);
