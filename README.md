# Distribuidora AMP — Inventario

Sistema web para **Distribuidora AMP**: venta de bolsas y productos descartables, control de inventario y registro de pedidos.

## Unidades de negocio

**Fardo, millar y caja no son categorías**, son presentación / unidad de control del inventario. Cada producto puede usar la unidad que corresponda (aunque la categoría tenga una por defecto).

| Unidad de control | Uso típico                          |
|-------------------|-------------------------------------|
| Fardo             | Bolsas, rollos                      |
| Millar            | Táperes, vasos (por millar)         |
| Caja              | Productos vendidos o almacenados por caja |

## Módulos (MVP v1)

- **Panel**: resumen de productos, categorías, pedidos, stock bajo y movimientos recientes.
- **Categorías**: registrar, editar, desactivar y listar.
- **Productos**: código, categoría, presentación, precios compra/venta, stock mínimo, búsqueda y filtro.
- **Pedidos**: armado de pedido y boleta PDF.
- **Reportes**: verificación de entregas y PDF de faltantes.
- **Configuración**: datos de empresa (simulación).

## Almacenamiento de datos

El proyecto soporta **Firebase (Firestore + Auth)** con sincronización en tiempo real. Si no configuras Firebase, funciona en **modo local** (memoria del navegador; al recargar vuelven los datos de ejemplo).

### Configurar Firebase

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/).
2. Activa **Authentication** (correo/contraseña) y crea un usuario administrador.
3. Crea una base **Firestore** en modo producción o prueba.
4. Copia `.env.example` a `.env` y completa las variables `VITE_FIREBASE_*` desde la configuración web de Firebase.
5. Despliega las reglas de ejemplo: `firestore.rules` (requiere usuario autenticado).
6. Ejecuta `npm run dev`. La primera vez que entres con Firebase activo, se cargan categorías, productos, clientes y movimientos iniciales automáticamente.

### Colecciones Firestore

| Colección    | Contenido                          |
|--------------|------------------------------------|
| `categorias` | Categorías de producto             |
| `productos`  | Productos con stock y precios      |
| `clientes`   | Clientes                           |
| `pedidos`    | Pedidos (borrador/confirmado)      |
| `movimientos`| Historial de inventario            |
| `meta`       | Control de inicialización          |

### Modo sin Firebase

Si faltan variables en `.env`, el login es simulado y los datos no persisten al recargar la página.

## Almacén

- Versión inicial: un **almacén principal** (preparado para agregar más almacenes después).

## Ejecución local

```bash
npm install
npm run dev
```

## Estructura

- `src/configEmpresa.ts` — nombre y datos de Distribuidora AMP.
- `src/datosIniciales.ts` — categorías y productos de ejemplo según especificación.
- `src/firebase/` — configuración, repositorio Firestore e inicialización de datos.
- `src/context/` — Auth e inventario (suscripciones en tiempo real).
- `src/types.ts` — modelos (`Category`, `Product`, `MovimientoInventario`, etc.).

## Scripts

- `npm run dev` — desarrollo
- `npm run build` — producción
- `npm run preview` — vista previa del build
- `npm run lint` — ESLint
