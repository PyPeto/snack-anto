import menu from './menu.json';
import { capas } from './capas.js';
import { cenital } from './cenital.js';

const $ = (id) => document.getElementById(id);
const { tienda, sandwich, ingredientes, carta } = menu;
const fmt = (n) => `${tienda.moneda} ${n.toFixed(2)}`;
const originales = () => new Set(ingredientes.filter((i) => i.original).map((i) => i.id));

const estado = { activos: originales(), cantidad: 1, cerrado: false, carta: new Map() };
// carta: clave "categoria/producto/opción" -> cantidad

// Orden de abajo hacia arriba
const ORDEN = ['pan-abajo', 'lechon', 'sarza', 'papas', 'mayonesa', 'mostaza', 'ketchup', 'aji', 'pan-arriba'];
const FIJOS = new Set(['pan-abajo', 'lechon']);
const visible = (id) =>
  id === 'pan-arriba' ? estado.cerrado : FIJOS.has(id) || estado.activos.has(id);

$('tienda-nombre').textContent = tienda.nombre;
$('sandwich-nombre').textContent = sandwich.nombre;
$('sandwich-desc').textContent = sandwich.descripcion;

// ---------- Tarjetas ----------
function crearTarjeta(ing) {
  const b = document.createElement('button');
  b.className = 'card';
  b.dataset.id = ing.id;
  b.setAttribute('aria-pressed', estado.activos.has(ing.id));
  const precio = ing.precioPendiente ? 'precio por definir' : ing.precio > 0 ? `+ ${fmt(ing.precio)}` : 'incluido';
  b.innerHTML = `
    <span class="dot" style="--c:${capas[ing.id]?.color ?? '#ccc'}"></span>
    <span class="txt"><b>${ing.nombre}</b><small>${ing.detalle ?? precio}</small></span>
    <span class="check" aria-hidden="true">✓</span>`;
  b.title = precio;
  b.addEventListener('click', () => {
    estado.activos.has(ing.id) ? estado.activos.delete(ing.id) : estado.activos.add(ing.id);
    b.setAttribute('aria-pressed', estado.activos.has(ing.id));
    if (estado.cerrado) estado.cerrado = false; // si cambia algo, se vuelve a abrir
    render();
  });
  return b;
}
ingredientes.filter((i) => i.tipo !== 'crema').forEach((i) => $('grid-base').append(crearTarjeta(i)));
ingredientes.filter((i) => i.tipo === 'crema').forEach((i) => $('grid-crema').append(crearTarjeta(i)));

document.querySelectorAll('.tab').forEach((t) =>
  t.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('activo', x === t));
    $('grid-base').hidden = t.dataset.tab !== 'base';
    $('grid-crema').hidden = t.dataset.tab !== 'crema';
  }),
);

$('reset').addEventListener('click', () => {
  estado.activos = originales();
  estado.cerrado = false;
  document.querySelectorAll('.card').forEach((c) => c.setAttribute('aria-pressed', estado.activos.has(c.dataset.id)));
  render();
});
$('menos').addEventListener('click', () => { estado.cantidad = Math.max(0, estado.cantidad - 1); render(); });
$('mas').addEventListener('click', () => { estado.cantidad = Math.min(20, estado.cantidad + 1); render(); });

// ---------- Cerrar sándwich ----------
let timerGiro;
$('cerrar').addEventListener('click', () => {
  estado.cerrado = !estado.cerrado;
  render();
});

// ---------- Vista desde arriba ----------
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

// ---------- Vista de costado (al cerrar) ----------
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

// ---------- La carta ----------
const opcionesCarta = new Map(); // clave -> { cat, item, op }
carta.forEach((cat) => cat.items.forEach((item) => item.opciones.forEach((op) =>
  opcionesCarta.set(`${cat.id}/${item.id}/${op.id}`, { cat, item, op }))));

const precioTxt = (n) => `${tienda.moneda} ${Number.isInteger(n) ? n : n.toFixed(2)}`;
const cantCarta = (k) => estado.carta.get(k) ?? 0;
function cambiarCarta(k, d) {
  const { item } = opcionesCarta.get(k);
  if (item.armar) estado.cantidad = Math.min(20, Math.max(0, estado.cantidad + d));
  else {
    const n = Math.min(20, Math.max(0, cantCarta(k) + d));
    n ? estado.carta.set(k, n) : estado.carta.delete(k);
  }
  render();
}

function pintarCarta() {
  const chips = $('chips');
  const cats = $('carta-cats');
  carta.forEach((cat) => {
    const chip = document.createElement('a');
    chip.className = 'chip';
    chip.href = `#cat-${cat.id}`;
    chip.textContent = `${cat.emoji} ${cat.nombre}`;
    chips.append(chip);

    const bloque = document.createElement('div');
    bloque.className = 'cat';
    bloque.id = `cat-${cat.id}`;
    const conTamanos = cat.items.some((i) => i.opciones.length > 1 || i.opciones[0].nombre);
    bloque.innerHTML = `<h3><span>${cat.emoji}</span> ${cat.nombre}</h3>`;
    const lista = document.createElement('ul');
    lista.className = 'productos' + (conTamanos ? ' con-tamanos' : '');
    cat.items.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'producto';
      const ops = item.opciones.map((op) => {
        const k = `${cat.id}/${item.id}/${op.id}`;
        return `<div class="op" data-k="${k}">
          ${op.nombre ? `<span class="op-nombre">${op.nombre}</span>` : ''}
          <span class="op-precio">${precioTxt(op.precio)}</span>
          <span class="op-paso">
            <button class="op-menos" aria-label="Quitar ${item.pedido[0]} ${op.nombre}">−</button>
            <span class="op-n">0</span>
            <button class="op-mas" aria-label="Agregar ${item.pedido[0]} ${op.nombre}">+</button>
          </span>
        </div>`;
      }).join('');
      li.innerHTML = `
        <span class="dot" style="--c:${item.color}"></span>
        <span class="p-nombre"><b>${item.nombre}</b>${item.armar ? '<a href="#stage" class="armar">↑ Armar a mi gusto</a>' : item.detalle ? `<small>${item.detalle}</small>` : ''}</span>
        <div class="ops">${ops}</div>`;
      lista.append(li);
    });
    bloque.append(lista);
    cats.append(bloque);
  });
  cats.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = b.closest('.op').dataset.k;
    cambiarCarta(k, b.classList.contains('op-mas') ? 1 : -1);
  });
}
pintarCarta();

function renderCarta() {
  document.querySelectorAll('.op').forEach((el) => {
    const { item } = opcionesCarta.get(el.dataset.k);
    const n = item.armar ? estado.cantidad : cantCarta(el.dataset.k);
    el.classList.toggle('lleva', n > 0);
    el.querySelector('.op-n').textContent = n;
  });
}
const totalCarta = () => [...estado.carta].reduce((s, [k, n]) => s + opcionesCarta.get(k).op.precio * n, 0);
const unidadesCarta = () => [...estado.carta.values()].reduce((s, n) => s + n, 0);

// ---------- Precio y WhatsApp ----------
function esOriginal() {
  const o = originales();
  return o.size === estado.activos.size && [...o].every((id) => estado.activos.has(id));
}
function precioUnitario() {
  return sandwich.precioBase + ingredientes.filter((i) => estado.activos.has(i.id)).reduce((s, i) => s + (i.precio || 0), 0);
}
const enLista = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}` : xs[0]);
function mensajeWhatsApp() {
  // Plantilla: "Hola estimada, quisiera pedir [n] sándwich(es) con [m] (y lo de la carta) para la dirección: "
  const partes = [];
  const n = estado.cantidad;
  if (n > 0) {
    const nombres = ['lechón', ...ingredientes.filter((i) => estado.activos.has(i.id)).map((i) => i.nombre.toLowerCase())];
    partes.push(`${n} ${n === 1 ? 'sándwich' : 'sándwiches'} con ${enLista(nombres)}`);
  }
  estado.carta.forEach((q, k) => {
    const { item, op } = opcionesCarta.get(k);
    partes.push(`${q} ${item.pedido[q === 1 ? 0 : 1]}${op.nombre ? ` (${op.nombre.toLowerCase()})` : ''}`);
  });
  // Con varios productos se separan con ";" porque el sándwich ya lleva comas
  const lista = partes.length > 1 && n > 0 ? `${partes.slice(0, -1).join('; ')} y ${partes.at(-1)}` : enLista(partes);
  return `Hola estimada, quisiera pedir ${lista} para la dirección: `;
}

function render() {
  renderArriba();
  clearTimeout(timerGiro);
  const stage = $('stage');
  if (estado.cerrado) {
    renderLado();
    // primero cae la tapa vista desde arriba, luego gira a la vista de costado
    timerGiro = setTimeout(() => stage.classList.add('girado'), 750);
  } else {
    stage.classList.remove('girado');
  }
  $('cerrar').textContent = estado.cerrado ? '↩ Abrir y seguir armando' : '🥪 Cerrar sándwich';
  renderCarta();
  const total = precioUnitario() * estado.cantidad + totalCarta();
  const extra = unidadesCarta();
  $('cantidad').textContent = estado.cantidad;
  $('total').textContent = fmt(total);
  $('total-detalle').textContent = extra ? `Total · + ${extra} de la carta` : 'Total';
  const vacio = estado.cantidad === 0 && extra === 0;
  const wa = $('wa');
  wa.classList.toggle('off', vacio);
  wa.setAttribute('aria-disabled', vacio);
  if (vacio) wa.removeAttribute('href');
  else wa.href = `https://wa.me/${tienda.whatsapp}?text=${encodeURIComponent(mensajeWhatsApp())}`;
  $('hint').textContent = esOriginal() ? '✨ Receta original de la casa' : '🔥 Tu versión personalizada';
}

render();
