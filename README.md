# Snack Interactivo: armador de sándwich de lechón (paso 1, 2D)

## Correr en local
```
npm install
npm run dev
```
Abre http://localhost:5173

## Dónde cambiar cosas
- `src/menu.json`: número de WhatsApp y toda la carta con precios y emojis.
  - `sandwiches`: lechón y pollo (precio, descripción y qué lleva la receta original).
  - `ingredientes`: lo que se puede agregar a los sándwiches.
  - `empanadas`, `calientes`: sabores con precio; `pedido` es cómo se escribe en el WhatsApp (singular y plural).
  - `jugos`: frutas con sus precios por tipo (con o sin leche) y tamaño (`l` litro, `m` medio litro).
- `src/capas.js` y `src/cenital.js`: dibujos SVG de cada capa (pan, lechón, pollo, sarza, papas, cremas).
- `src/style.css`: colores de marca (variables en `:root`).

Pendiente: precio de papas al hilo, logo y fotos.
