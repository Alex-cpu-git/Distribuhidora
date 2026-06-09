# Registro de Cambios

## 2026-05-27 10:54 UTC-5

- Se creo `src/index.css` con estilos globales faltantes (tokens, `glass-panel`, botones, inputs y utilidades usadas en vistas/componentes) para mejorar consistencia visual.
- Se actualizo `README.md` para documentar el proyecto real (modulos, scripts, estructura y estado actual), reemplazando la plantilla generica.
- Se corrigieron imports no usados en `src/App.tsx` y `src/components/Reports.tsx` para recuperar compilacion de TypeScript.
- TODO: Limpiar `src/App.css` (archivo de plantilla no usado en la UI actual) para reducir ruido tecnico.

## 2026-05-27 11:01 UTC-5

- Se agrego `src/components/Toast.tsx` para notificaciones no bloqueantes con severidad (`success`, `error`, `info`).
- Se agrego `src/components/ConfirmDialog.tsx` para confirmacion visual de acciones destructivas.
- Se actualizo `src/pages/Dashboard.tsx` para centralizar notificaciones, confirmacion de eliminacion y mensajes de exito de inventario/pedidos.
- Se actualizaron `src/components/Orders.tsx` y `src/components/Settings.tsx` para eliminar `alert` y usar notificaciones centralizadas.
- Se extendio `src/index.css` con estilos de `toast`, `confirm dialog` y `btn-danger`.

## 2026-05-27 11:15 UTC-5

- Se creo `src/catalogoInventario.ts` con lineas de producto (Bolsas, Basos, Taper, Rollos) y unidades (Fardo/Millar).
- Se actualizo el modelo `Product` en `src/types.ts` (`tipoProducto`, `unidadMedida`) reemplazando categorias genericas.
- Se adaptaron inventario, modal de producto, pedidos y reportes para mostrar stock y precios por fardo o millar segun la linea.
- Se corrigio ordenamiento en `src/components/Reports.tsx` usando copia del arreglo (`[...orders].sort`) para no mutar props.
- Se alineo el dominio con especificacion: categorias (Bolsas, Rollos de bolsas, Taperes, Vasos) separadas de presentacion Fardo/Millar.
- Se agregaron modulos Panel, Categorias y Productos ampliados (codigo, precio compra/venta, stock minimo, desactivar).
- Se agregaron movimientos de inventario y almacen principal.

## 2026-05-27 11:30 UTC-5

- Se implemento modulo Inventario (entradas, salidas, ajustes +/-, historial, alertas stock bajo).
- Se implemento modulo Clientes con cliente generico y consulta de pedidos por cliente.
- Se refactorizo Pedidos: borrador, confirmar (descuenta stock), cancelar (devuelve stock), seleccion de cliente.
- Se renovo paleta visual a tema claro (teal/azul) mas presentable.

## 2026-05-27 12:00 UTC-5

- Dashboard con contraste: sidebar izquierdo oscuro, area principal clara.
- Logo BagStock con acento rojizo (brand-red) en sidebar y login.

## 2026-05-27 12:15 UTC-5

- Unificacion de colores de botones: primary rojo marca, secondary outline, danger consistente.
- Eliminado reset global de `button` en Orders.css que rompia estilos `.btn`.
- Removidos overrides teal/indigo en Settings, Categories, Reports y ProductModal.

## 2026-05-27 12:30 UTC-5

- Marca renombrada a **Distribuidora AMP** (sidebar, login, PDF, configuracion, titulo HTML).
- Centralizado en `src/configEmpresa.ts`.
- TODO: Soporte multi-almacen en UI cuando se habilite el segundo almacen.

## 2026-05-27 13:00 UTC-5

- Integración **Firebase** completa: Firestore (persistencia + tiempo real) y Auth (login con correo/contraseña).
- Nuevos archivos: `src/firebase/repositorioFirestore.ts`, `src/context/AuthContext.tsx`, `src/context/InventarioContext.tsx`, `src/components/ProtectedRoute.tsx`.
- `Dashboard.tsx` refactorizado para consumir contexto en lugar de `useState` local.
- Modo fallback local si no hay variables `VITE_FIREBASE_*` en `.env`.
- Agregados `.env.example`, `firestore.rules` y documentación Firebase en `README.md`.
- TODO: Usar transacciones Firestore en confirmación/cancelación de pedidos para mayor consistencia.

## 2026-05-27 13:15 UTC-5

- Configurado `.env` con credenciales del proyecto Firebase `inventario-bolsas`.
- Nota: `measurementId` (Analytics) no se usa en esta app; solo Auth + Firestore.

## 2026-05-27 13:30 UTC-5

- Agregada opción **Eliminar producto** (icono papelera) en módulo Productos con confirmación.
- Validaciones: no eliminar si hay stock > 0 o si está en pedidos borrador/confirmados.
- Desactivar (icono prohibido) se mantiene para ocultar sin borrar del sistema.

## 2026-05-27 14:00 UTC-5

- Agregada unidad de control **Caja** además de Fardo y Millar (`types.ts`, `inventarioDominio.ts`).
- Selector de presentación en modal de producto (fardo / millar / caja por producto).
- Categorías: opción Caja en modal de categoría.

## 2026-05-27 14:30 UTC-5

- **Cambio de negocio:** Pedidos = compras a proveedores (por llegar / recibidos), no ventas a clientes.
- Al recibir mercadería en Pedidos o Reportes, el inventario aumenta automáticamente (entrada).
- Clientes renombrados a **Proveedores** en la interfaz.
- Inventario: aclarado como ajustes manuales; entradas masivas vía recepción de pedidos.

## 2026-05-27 15:00 UTC-5

- PDF **Solicitud de pedido** profesional para enviar al proveedor (`generarPdfPedidoProveedor.ts`).
- Botones: vista previa PDF, registrar y descargar PDF, descargar desde pedidos guardados.
- PDF incluye datos de Distribuidora AMP y del proveedor (RUC, teléfono, email).

## 2026-05-27 15:30 UTC-5

- Solicitud de pedido sin precios (el proveedor cotiza). PDF rediseñado formal: cabecera marca, bloques DE/PARA, tabla limpia, observaciones y firmas.

## 2026-05-27 16:00 UTC-5

- Configuración: guardado real en localStorage vía `ConfigEmpresaContext` (antes solo simulación).
- PDF solicitud: sin firmas ni observaciones; paleta formal rojo oscuro y grises.
