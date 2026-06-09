export type PresentacionUnidad = 'Fardo' | 'Millar' | 'Caja';

export type TipoMovimiento =
  | 'Entrada'
  | 'Salida'
  | 'Ajuste positivo'
  | 'Ajuste negativo';

/** Borrador = en armado · Pedido = enviado al proveedor (por llegar) · Cancelado */
export type EstadoOperacionPedido = 'Borrador' | 'Pedido' | 'Cancelado' | 'Confirmado';
/** Confirmado es valor legacy (equivale a Pedido) para datos ya guardados en Firebase */
export type EstadoEntregaPedido = 'Pendiente' | 'Parcial' | 'Completado';

export interface Warehouse {
  id: number;
  nombre: string;
  esPrincipal: boolean;
}

export interface Category {
  id: number;
  codigo: string;
  nombre: string;
  presentacionIngreso: PresentacionUnidad;
  unidadControl: PresentacionUnidad;
  activa: boolean;
}

export interface Product {
  id: number;
  codigo: string;
  nombre: string;
  categoriaId: number;
  presentacion: PresentacionUnidad;
  stock: number;
  precioCompra: number;
  precioVenta: number;
  stockMinimo: number;
  activo: boolean;
  almacenId: number;
  estado: string;
}

export interface Customer {
  id: number;
  codigo: string;
  nombre: string;
  documento: string;
  telefono: string;
  email: string;
  activo: boolean;
  esGenerico: boolean;
}

export interface OrderItem {
  product: Product;
  quantity: number;
  receivedQuantity: number;
}

export interface PastOrder {
  id: string;
  timestamp: number;
  date: string;
  time: string;
  clienteId: number;
  clienteNombre: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  estadoOperacion: EstadoOperacionPedido;
  estadoEntrega: EstadoEntregaPedido;
}

export interface MovimientoInventario {
  id: number;
  productoId: number;
  productoNombre: string;
  productoCodigo: string;
  tipo: TipoMovimiento;
  cantidad: number;
  presentacion: PresentacionUnidad;
  fecha: string;
  hora: string;
  detalle: string;
}
