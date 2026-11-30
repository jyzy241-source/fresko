# Fresko Restaurante POS

POS independiente para Fresko Restaurante con Node.js, Express y SQLite.

## Inicio
Ejecute `npm install` y luego `npm start`. Abra `http://localhost:4200`.

La base propia es `fresko.db`. Para respaldarla, detenga el servidor y copie ese archivo a `backups/`. La factura se abre desde el botón Imprimir y está preparada para impresora térmica de 80 mm.

## API
Incluye `/api/health`, `/api/products`, `/api/categories`, `/api/orders`, `/api/delivery`, `/api/cash/current`, `/api/cash/open`, `/api/cash/close`, `/api/reports/sales`, `/api/reports/products` y `/api/settings`.
