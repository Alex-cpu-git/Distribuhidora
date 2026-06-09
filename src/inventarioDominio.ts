import type {
  Category,
  EstadoEntregaPedido,
  EstadoOperacionPedido,
  OrderItem,
  PresentacionUnidad,
  Product,
  TipoMovimiento,
} from './types';

export type { PresentacionUnidad };

export const PresentacionesDisponibles: PresentacionUnidad[] = ['Fardo', 'Millar', 'Caja'];

export const PrefijosCodigoPorCategoria: Record<string, string> = {
  'CAT-001': 'BOL',
  'CAT-002': 'ROL',
  'CAT-003': 'TAP',
  'CAT-004': 'VAS',
};

export function ObtenerEtiquetaUnidad(presentacion: PresentacionUnidad, plural = false): string {
  switch (presentacion) {
    case 'Fardo':
      return plural ? 'fardos' : 'fardo';
    case 'Millar':
      return plural ? 'millares' : 'millar';
    case 'Caja':
      return plural ? 'cajas' : 'caja';
  }
}

export function FormatearCantidad(cantidad: number, presentacion: PresentacionUnidad): string {
  return `${cantidad} ${ObtenerEtiquetaUnidad(presentacion, cantidad !== 1)}`;
}

export function CalcularEstadoStock(stock: number, stockMinimo: number): string {
  if (stock === 0) {
    return 'Agotado';
  }
  if (stock < stockMinimo) {
    return 'Stock Bajo';
  }
  return 'Disponible';
}

export function ObtenerPresentacionPorCategoria(categoria: Category): PresentacionUnidad {
  return categoria.unidadControl;
}

export function GenerarCodigoProducto(
  categoriaCodigo: string,
  codigosExistentes: string[],
): string {
  const prefijo = PrefijosCodigoPorCategoria[categoriaCodigo] ?? 'PRD';
  const numeros = codigosExistentes
    .filter(codigo => codigo.startsWith(`${prefijo}-`))
    .map(codigo => Number.parseInt(codigo.split('-')[1] ?? '0', 10))
    .filter(numero => !Number.isNaN(numero));

  const siguiente = numeros.length > 0 ? Math.max(...numeros) + 1 : 1;
  return `${prefijo}-${siguiente.toString().padStart(3, '0')}`;
}

export function ObtenerCategoriaPorId(categorias: Category[], categoriaId: number): Category | undefined {
  return categorias.find(categoria => categoria.id === categoriaId);
}

export function EsMovimientoEntrada(tipo: TipoMovimiento): boolean {
  return tipo === 'Entrada' || tipo === 'Ajuste positivo';
}

export function EsPedidoActivo(estado: EstadoOperacionPedido): boolean {
  return estado === 'Pedido' || estado === 'Confirmado';
}

export function EtiquetaEstadoPedido(estado: EstadoOperacionPedido): string {
  if (estado === 'Borrador') return 'Borrador';
  if (estado === 'Cancelado') return 'Cancelado';
  return 'Por llegar';
}

export function EtiquetaEstadoRecepcion(estado: EstadoEntregaPedido): string {
  if (estado === 'Completado') return 'Recibido completo';
  if (estado === 'Parcial') return 'Recibido parcial';
  return 'Pendiente de llegada';
}

export function CalcularTotalPedidoCompra(items: OrderItem[]): number {
  return items.reduce((sum, item) => sum + item.product.precioCompra * item.quantity, 0);
}

export function CalcularTotalRecibidoCompra(items: OrderItem[]): number {
  return items.reduce(
    (sum, item) => sum + item.product.precioCompra * item.receivedQuantity,
    0,
  );
}

export function CalcularEstadoRecepcion(items: OrderItem[]): EstadoEntregaPedido {
  if (items.every(item => item.receivedQuantity >= item.quantity)) {
    return 'Completado';
  }
  if (items.some(item => item.receivedQuantity > 0)) {
    return 'Parcial';
  }
  return 'Pendiente';
}

export function AplicarMovimientoStock(
  producto: Product,
  tipo: TipoMovimiento,
  cantidad: number,
): Product | null {
  const delta = EsMovimientoEntrada(tipo) ? cantidad : -cantidad;
  const nuevoStock = producto.stock + delta;

  if (nuevoStock < 0) {
    return null;
  }

  return {
    ...producto,
    stock: nuevoStock,
    estado: CalcularEstadoStock(nuevoStock, producto.stockMinimo),
  };
}
