import menu from './menu.json';
import { capas } from './capas.js';
import { cenital } from './cenital.js';

const $ = (id) => document.getElementById(id);
const { tienda, sandwich, ingredientes } = menu;
const fmt = (n) => `${tienda.moneda} ${n.toFixed(2)}`;
const originales = () => new Set(ingredientes.filter((i) => i.original).map((i) => i.id));

const estado = { activos: originales(), cantidad: 1, cerrado: false };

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
$('menos').addEventListener('click', () => { estado.cantidad = Math.max(1, estado.cantidad - 1); render(); });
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

// ---------- Precio y WhatsApp ----------
function esOriginal() {
  const o = originales();
  return o.size === estado.activos.size && [...o].every((id) => estado.activos.has(id));
}
function precioUnitario() {
  return sandwich.precioBase + ingredientes.filter((i) => estado.activos.has(i.id)).reduce((s, i) => s + (i.precio || 0), 0);
}
function mensajeWhatsApp(total) {
  const elegidos = ingredientes.filter((i) => estado.activos.has(i.id));
  const quitados = ingredientes.filter((i) => i.original && !estado.activos.has(i.id));
  const cremas = elegidos.filter((i) => i.tipo === 'crema').map((i) => i.nombre.toLowerCase());
  const extras = elegidos.filter((i) => i.tipo !== 'crema').map((i) => i.nombre.toLowerCase());
  const l = [
    `¡Hola ${tienda.nombre}! Quiero pedir:`,
    ``,
    `🥪 ${estado.cantidad} x ${sandwich.nombre}${esOriginal() ? ' (receta original)' : ''}`,
    `• Con: lechón${extras.length ? ', ' + extras.join(', ') : ''}`,
    `• Cremas: ${cremas.length ? cremas.join(', ') : 'sin cremas'}`,
  ];
  if (quitados.length) l.push(`• Sin: ${quitados.map((i) => i.nombre.toLowerCase()).join(', ')}`);
  l.push(``, `Total: ${fmt(total)}`);
  return l.join('\n');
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
  const total = precioUnitario() * estado.cantidad;
  $('cantidad').textContent = estado.cantidad;
  $('total').textContent = fmt(total);
  $('wa').href = `https://wa.me/${tienda.whatsapp}?text=${encodeURIComponent(mensajeWhatsApp(total))}`;
  $('hint').textContent = esOriginal() ? '✨ Receta original de la casa' : '🔥 Tu versión personalizada';
}

render();
