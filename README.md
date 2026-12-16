# Snack Interactivo: armador de sándwich de lechón (paso 1, 2D)

## Correr en local
```
npm install
npm run dev
```
Abre http://localhost:5173

## Dónde cambiar cosas
- `src/menu.json`: número de WhatsApp, precio base, ingredientes, precios y cuáles van en la receta original.
  En `carta` está el resto del menú (jugos, bebidas calientes, empanadas): cada producto tiene sus `opciones` (tamaño y precio) y en `pedido` cómo se escribe en el mensaje de WhatsApp (singular y plural).
- `src/capas.js`: dibujos SVG de cada capa (pan, lechón, sarza, papas, cremas).
- `src/style.css`: colores de marca (variables en `:root`).

Pendiente: precio de papas al hilo, logo y fotos.
