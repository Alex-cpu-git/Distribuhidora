import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  Category,
  Customer,
  MovimientoInventario,
  PastOrder,
  Product,
} from '../types';
import {
  CategoriasIniciales,
  ClientesIniciales,
  MovimientosIniciales,
  ProductosIniciales,
} from '../datosIniciales';
import { ColeccionesFirebase, DocumentoMetaApp } from './coleccionesFirebase';
import { ObtenerFirestore } from './configuracionFirebase';

function IdDocumento(id: number | string): string {
  return String(id);
}

export async function InicializarDatosFirestore(): Promise<void> {
  const db = ObtenerFirestore();
  const metaRef = doc(db, ColeccionesFirebase.Meta, DocumentoMetaApp);
  const metaSnap = await getDoc(metaRef);

  if (metaSnap.exists() && metaSnap.data().inicializado === true) {
    return;
  }

  const batch = writeBatch(db);

  CategoriasIniciales.forEach(categoria => {
    batch.set(
      doc(db, ColeccionesFirebase.Categorias, IdDocumento(categoria.id)),
      categoria,
    );
  });

  ProductosIniciales.forEach(producto => {
    batch.set(
      doc(db, ColeccionesFirebase.Productos, IdDocumento(producto.id)),
      producto,
    );
  });

  ClientesIniciales.forEach(cliente => {
    batch.set(
      doc(db, ColeccionesFirebase.Clientes, IdDocumento(cliente.id)),
      cliente,
    );
  });

  MovimientosIniciales.forEach(movimiento => {
    batch.set(
      doc(db, ColeccionesFirebase.Movimientos, IdDocumento(movimiento.id)),
      movimiento,
    );
  });

  batch.set(metaRef, {
    inicializado: true,
    empresa: 'Distribuidora AMP',
    actualizadoEn: new Date().toISOString(),
  });

  await batch.commit();
}

export function SuscribirCategorias(callback: (items: Category[]) => void): Unsubscribe {
  const db = ObtenerFirestore();
  return onSnapshot(collection(db, ColeccionesFirebase.Categorias), snapshot => {
    const items = snapshot.docs.map(d => d.data() as Category);
    callback(items.sort((a, b) => a.id - b.id));
  });
}

export function SuscribirProductos(callback: (items: Product[]) => void): Unsubscribe {
  const db = ObtenerFirestore();
  return onSnapshot(collection(db, ColeccionesFirebase.Productos), snapshot => {
    const items = snapshot.docs.map(d => d.data() as Product);
    callback(items.sort((a, b) => a.id - b.id));
  });
}

export function SuscribirClientes(callback: (items: Customer[]) => void): Unsubscribe {
  const db = ObtenerFirestore();
  return onSnapshot(collection(db, ColeccionesFirebase.Clientes), snapshot => {
    const items = snapshot.docs.map(d => d.data() as Customer);
    callback(items.sort((a, b) => a.id - b.id));
  });
}

export function SuscribirPedidos(callback: (items: PastOrder[]) => void): Unsubscribe {
  const db = ObtenerFirestore();
  return onSnapshot(collection(db, ColeccionesFirebase.Pedidos), snapshot => {
    const items = snapshot.docs.map(d => d.data() as PastOrder);
    callback(items.sort((a, b) => b.timestamp - a.timestamp));
  });
}

export function SuscribirMovimientos(callback: (items: MovimientoInventario[]) => void): Unsubscribe {
  const db = ObtenerFirestore();
  return onSnapshot(collection(db, ColeccionesFirebase.Movimientos), snapshot => {
    const items = snapshot.docs.map(d => d.data() as MovimientoInventario);
    callback(items.sort((a, b) => b.id - a.id));
  });
}

export async function GuardarCategoria(categoria: Category): Promise<void> {
  const db = ObtenerFirestore();
  await setDoc(doc(db, ColeccionesFirebase.Categorias, IdDocumento(categoria.id)), categoria);
}

export async function GuardarProducto(producto: Product): Promise<void> {
  const db = ObtenerFirestore();
  await setDoc(doc(db, ColeccionesFirebase.Productos, IdDocumento(producto.id)), producto);
}

export async function GuardarCliente(cliente: Customer): Promise<void> {
  const db = ObtenerFirestore();
  await setDoc(doc(db, ColeccionesFirebase.Clientes, IdDocumento(cliente.id)), cliente);
}

export async function GuardarPedido(pedido: PastOrder): Promise<void> {
  const db = ObtenerFirestore();
  await setDoc(doc(db, ColeccionesFirebase.Pedidos, pedido.id), pedido);
}

export async function GuardarMovimiento(movimiento: MovimientoInventario): Promise<void> {
  const db = ObtenerFirestore();
  await setDoc(doc(db, ColeccionesFirebase.Movimientos, IdDocumento(movimiento.id)), movimiento);
}

export async function GuardarProductosBatch(productos: Product[]): Promise<void> {
  const db = ObtenerFirestore();
  const batch = writeBatch(db);
  productos.forEach(producto => {
    batch.set(doc(db, ColeccionesFirebase.Productos, IdDocumento(producto.id)), producto);
  });
  await batch.commit();
}

export async function EliminarProducto(id: number): Promise<void> {
  const db = ObtenerFirestore();
  await deleteDoc(doc(db, ColeccionesFirebase.Productos, IdDocumento(id)));
}
