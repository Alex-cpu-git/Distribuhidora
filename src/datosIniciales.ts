import type { Category, Customer, Product, Warehouse, MovimientoInventario } from './types';
import { CalcularEstadoStock } from './inventarioDominio';

export const AlmacenPrincipalId = 1;

export const AlmacenesIniciales: Warehouse[] = [
  { id: AlmacenPrincipalId, nombre: 'Almacén principal', esPrincipal: true },
];

export const CategoriasIniciales: Category[] = [
  {
    id: 1,
    codigo: 'CAT-001',
    nombre: 'Bolsas',
    presentacionIngreso: 'Fardo',
    unidadControl: 'Fardo',
    activa: true,
  },
  {
    id: 2,
    codigo: 'CAT-002',
    nombre: 'Rollos de bolsas',
    presentacionIngreso: 'Fardo',
    unidadControl: 'Fardo',
    activa: true,
  },
  {
    id: 3,
    codigo: 'CAT-003',
    nombre: 'Táperes',
    presentacionIngreso: 'Millar',
    unidadControl: 'Millar',
    activa: true,
  },
  {
    id: 4,
    codigo: 'CAT-004',
    nombre: 'Vasos',
    presentacionIngreso: 'Millar',
    unidadControl: 'Millar',
    activa: true,
  },
];

export const ProductosIniciales: Product[] = [
  {
    id: 1,
    codigo: 'BOL-001',
    nombre: 'Bolsa negra 16x24',
    categoriaId: 1,
    presentacion: 'Fardo',
    stock: 48,
    precioCompra: 150,
    precioVenta: 185.5,
    stockMinimo: 20,
    activo: true,
    almacenId: AlmacenPrincipalId,
    estado: CalcularEstadoStock(48, 20),
  },
  {
    id: 2,
    codigo: 'BOL-002',
    nombre: 'Bolsa transparente 10x15',
    categoriaId: 1,
    presentacion: 'Fardo',
    stock: 32,
    precioCompra: 120,
    precioVenta: 155,
    stockMinimo: 20,
    activo: true,
    almacenId: AlmacenPrincipalId,
    estado: CalcularEstadoStock(32, 20),
  },
  {
    id: 3,
    codigo: 'ROL-001',
    nombre: 'Rollo de bolsa 12x18',
    categoriaId: 2,
    presentacion: 'Fardo',
    stock: 15,
    precioCompra: 280,
    precioVenta: 320,
    stockMinimo: 10,
    activo: true,
    almacenId: AlmacenPrincipalId,
    estado: CalcularEstadoStock(15, 10),
  },
  {
    id: 4,
    codigo: 'TAP-001',
    nombre: 'Táper rectangular 500 ml',
    categoriaId: 3,
    presentacion: 'Millar',
    stock: 3,
    precioCompra: 750,
    precioVenta: 890,
    stockMinimo: 5,
    activo: true,
    almacenId: AlmacenPrincipalId,
    estado: CalcularEstadoStock(3, 5),
  },
  {
    id: 5,
    codigo: 'VAS-001',
    nombre: 'Vaso descartable 7 oz',
    categoriaId: 4,
    presentacion: 'Millar',
    stock: 12,
    precioCompra: 360,
    precioVenta: 420,
    stockMinimo: 5,
    activo: true,
    almacenId: AlmacenPrincipalId,
    estado: CalcularEstadoStock(12, 5),
  },
];

export const ClientesIniciales: Customer[] = [
  {
    id: 1,
    codigo: 'CLI-000',
    nombre: 'Proveedor general',
    documento: '00000000',
    telefono: '-',
    email: '-',
    activo: true,
    esGenerico: true,
  },
  {
    id: 2,
    codigo: 'CLI-001',
    nombre: 'Distribuidora Central S.A.',
    documento: '20111111111',
    telefono: '(01) 555-1000',
    email: 'ventas@central.com',
    activo: true,
    esGenerico: false,
  },
  {
    id: 3,
    codigo: 'CLI-002',
    nombre: 'Empaques del Norte',
    documento: '20122222222',
    telefono: '(04) 555-2000',
    email: 'pedidos@norte.com',
    activo: true,
    esGenerico: false,
  },
];

export const MovimientosIniciales: MovimientoInventario[] = [
  {
    id: 1,
    productoId: 1,
    productoCodigo: 'BOL-001',
    productoNombre: 'Bolsa negra 16x24',
    tipo: 'Entrada',
    cantidad: 48,
    presentacion: 'Fardo',
    fecha: new Date().toLocaleDateString(),
    hora: new Date().toLocaleTimeString(),
    detalle: 'Stock inicial en almacén principal',
  },
];
