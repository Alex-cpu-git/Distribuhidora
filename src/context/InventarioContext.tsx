import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  Category,
  Customer,
  MovimientoInventario,
  PastOrder,
  Product,
  TipoMovimiento,
} from '../types';
import {
  CategoriasIniciales,
  ClientesIniciales,
  MovimientosIniciales,
  ProductosIniciales,
} from '../datosIniciales';
import { AplicarMovimientoStock, EsPedidoActivo } from '../inventarioDominio';
import { EsFirebaseConfigurado } from '../firebase/configuracionFirebase';
import {
  GuardarCategoria,
  GuardarCliente,
  GuardarMovimiento,
  GuardarPedido,
  GuardarProducto,
  GuardarProductosBatch,
  EliminarProducto,
  InicializarDatosFirestore,
  SuscribirCategorias,
  SuscribirClientes,
  SuscribirMovimientos,
  SuscribirPedidos,
  SuscribirProductos,
} from '../firebase/repositorioFirestore';

interface InventarioContextValue {
  categories: Category[];
  products: Product[];
  movements: MovimientoInventario[];
  customers: Customer[];
  pastOrders: PastOrder[];
  cargandoDatos: boolean;
  usaFirebase: boolean;
  handleSaveCategory: (category: Category) => Promise<void>;
  handleDeactivateCategory: (id: number) => Promise<void>;
  handleSaveProduct: (product: Product) => Promise<void>;
  handleConfirmDeactivateProduct: (id: number) => Promise<void>;
  handleDeleteProduct: (id: number) => Promise<boolean>;
  aplicarMovimientoInventario: (
    productoId: number,
    tipo: TipoMovimiento,
    cantidad: number,
    detalle: string,
  ) => Promise<boolean>;
  handleSaveOrder: (order: PastOrder) => Promise<void>;
  handleSaveAndRegistrarPedido: (order: PastOrder) => Promise<void>;
  handleRegistrarPedido: (orderId: string) => Promise<boolean>;
  handleCancelOrder: (orderId: string) => Promise<boolean>;
  handleUpdateOrder: (order: PastOrder) => Promise<boolean>;
  handleSaveCustomer: (customer: Customer) => Promise<void>;
  handleDeactivateCustomer: (id: number) => Promise<boolean>;
}

const InventarioContext = createContext<InventarioContextValue | null>(null);

function CrearMovimiento(
  producto: Product,
  tipo: TipoMovimiento,
  cantidad: number,
  detalle: string,
): MovimientoInventario {
  return {
    id: Date.now() + Math.floor(Math.random() * 1000),
    productoId: producto.id,
    productoCodigo: producto.codigo,
    productoNombre: producto.nombre,
    tipo,
    cantidad,
    presentacion: producto.presentacion,
    fecha: new Date().toLocaleDateString(),
    hora: new Date().toLocaleTimeString(),
    detalle,
  };
}

export function InventarioProvider({ children }: { children: ReactNode }) {
  const usaFirebase = EsFirebaseConfigurado();
  const [categories, setCategories] = useState<Category[]>(CategoriasIniciales);
  const [products, setProducts] = useState<Product[]>(ProductosIniciales);
  const [movements, setMovements] = useState<MovimientoInventario[]>(MovimientosIniciales);
  const [customers, setCustomers] = useState<Customer[]>(ClientesIniciales);
  const [pastOrders, setPastOrders] = useState<PastOrder[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(usaFirebase);

  useEffect(() => {
    if (!usaFirebase) {
      return undefined;
    }

    let activo = true;

    const iniciar = async () => {
      try {
        await InicializarDatosFirestore();
        if (!activo) {
          return;
        }
        setCargandoDatos(false);
      } catch (error) {
        console.error('Error al inicializar Firebase:', error);
        setCargandoDatos(false);
      }
    };

    iniciar();

    const cancelaciones = [
      SuscribirCategorias(setCategories),
      SuscribirProductos(setProducts),
      SuscribirClientes(setCustomers),
      SuscribirPedidos(setPastOrders),
      SuscribirMovimientos(setMovements),
    ];

    return () => {
      activo = false;
      cancelaciones.forEach(cancelar => cancelar());
    };
  }, [usaFirebase]);

  const persistirMovimiento = useCallback(
    async (movimiento: MovimientoInventario) => {
      if (usaFirebase) {
        await GuardarMovimiento(movimiento);
      } else {
        setMovements(prev => [movimiento, ...prev]);
      }
    },
    [usaFirebase],
  );

  const persistirProducto = useCallback(
    async (producto: Product) => {
      if (usaFirebase) {
        await GuardarProducto(producto);
      } else {
        setProducts(prev => {
          const existe = prev.some(p => p.id === producto.id);
          return existe
            ? prev.map(p => (p.id === producto.id ? producto : p))
            : [...prev, producto];
        });
      }
    },
    [usaFirebase],
  );

  const persistirProductos = useCallback(
    async (lista: Product[]) => {
      if (usaFirebase) {
        await GuardarProductosBatch(lista);
      } else {
        setProducts(lista);
      }
    },
    [usaFirebase],
  );

  const handleSaveCategory = useCallback(
    async (savedCategory: Category) => {
      if (usaFirebase) {
        await GuardarCategoria(savedCategory);
        return;
      }
      setCategories(prev => {
        const existe = prev.some(c => c.id === savedCategory.id);
        return existe
          ? prev.map(c => (c.id === savedCategory.id ? savedCategory : c))
          : [...prev, savedCategory];
      });
    },
    [usaFirebase],
  );

  const handleDeactivateCategory = useCallback(
    async (id: number) => {
      const categoria = categories.find(c => c.id === id);
      if (!categoria) {
        return;
      }
      await handleSaveCategory({ ...categoria, activa: false });
    },
    [categories, handleSaveCategory],
  );

  const handleSaveProduct = useCallback(
    async (savedProduct: Product) => {
      const existe = products.some(p => p.id === savedProduct.id);
      await persistirProducto(savedProduct);
      if (!existe && savedProduct.stock > 0) {
        await persistirMovimiento(
          CrearMovimiento(savedProduct, 'Entrada', savedProduct.stock, 'Registro inicial de producto'),
        );
      }
    },
    [products, persistirMovimiento, persistirProducto],
  );

  const handleConfirmDeactivateProduct = useCallback(
    async (id: number) => {
      const producto = products.find(p => p.id === id);
      if (!producto) {
        return;
      }
      await persistirProducto({ ...producto, activo: false });
    },
    [products, persistirProducto],
  );

  const handleDeleteProduct = useCallback(
    async (id: number): Promise<boolean> => {
      const producto = products.find(p => p.id === id);
      if (!producto) {
        return false;
      }
      if (producto.stock > 0) {
        return false;
      }
      const enPedidoActivo = pastOrders.some(
        pedido =>
          EsPedidoActivo(pedido.estadoOperacion) &&
          pedido.items.some(item => item.product.id === id),
      );
      if (enPedidoActivo) {
        return false;
      }
      if (usaFirebase) {
        await EliminarProducto(id);
      } else {
        setProducts(prev => prev.filter(p => p.id !== id));
      }
      return true;
    },
    [products, pastOrders, usaFirebase],
  );

  const aplicarCambioRecepcion = useCallback(
    async (pedidoAnterior: PastOrder | undefined, pedidoNuevo: PastOrder): Promise<boolean> => {
      if (!pedidoAnterior) {
        return true;
      }

      const productosActualizados = [...products];
      const movimientosNuevos: MovimientoInventario[] = [];

      for (const itemNuevo of pedidoNuevo.items) {
        const itemAnterior = pedidoAnterior.items.find(i => i.product.id === itemNuevo.product.id);
        const recibidoAnterior = itemAnterior?.receivedQuantity ?? 0;
        const recibidoNuevo = itemNuevo.receivedQuantity;
        const delta = recibidoNuevo - recibidoAnterior;

        if (delta === 0) {
          continue;
        }

        const index = productosActualizados.findIndex(p => p.id === itemNuevo.product.id);
        if (index === -1) {
          return false;
        }

        const tipo = delta > 0 ? 'Entrada' : 'Salida';
        const cantidad = Math.abs(delta);
        const actualizado = AplicarMovimientoStock(productosActualizados[index], tipo, cantidad);
        if (!actualizado) {
          return false;
        }

        productosActualizados[index] = actualizado;
        movimientosNuevos.push(
          CrearMovimiento(
            actualizado,
            tipo,
            cantidad,
            delta > 0
              ? `Recepción pedido ${pedidoNuevo.id} — ${pedidoNuevo.clienteNombre}`
              : `Reversa recepción pedido ${pedidoNuevo.id}`,
          ),
        );
      }

      await persistirProductos(productosActualizados);
      for (const mov of movimientosNuevos) {
        await persistirMovimiento(mov);
      }
      return true;
    },
    [products, persistirMovimiento, persistirProductos],
  );

  const revertirTodaRecepcion = useCallback(
    async (pedido: PastOrder): Promise<boolean> => {
      const pedidoSinRecepcion: PastOrder = {
        ...pedido,
        items: pedido.items.map(item => ({ ...item, receivedQuantity: 0 })),
        estadoEntrega: 'Pendiente',
      };
      return aplicarCambioRecepcion(pedido, pedidoSinRecepcion);
    },
    [aplicarCambioRecepcion],
  );

  const persistirPedido = useCallback(
    async (pedido: PastOrder) => {
      if (usaFirebase) {
        await GuardarPedido(pedido);
      } else {
        setPastOrders(prev => {
          const existe = prev.some(p => p.id === pedido.id);
          return existe
            ? prev.map(p => (p.id === pedido.id ? pedido : p))
            : [...prev, pedido];
        });
      }
    },
    [usaFirebase],
  );

  const aplicarMovimientoInventario = useCallback(
    async (
      productoId: number,
      tipo: TipoMovimiento,
      cantidad: number,
      detalle: string,
    ): Promise<boolean> => {
      const producto = products.find(p => p.id === productoId);
      if (!producto) {
        return false;
      }
      const actualizado = AplicarMovimientoStock(producto, tipo, cantidad);
      if (!actualizado) {
        return false;
      }
      await persistirProducto(actualizado);
      await persistirMovimiento(CrearMovimiento(actualizado, tipo, cantidad, detalle));
      return true;
    },
    [products, persistirMovimiento, persistirProducto],
  );

  const handleSaveOrder = useCallback(
    async (order: PastOrder) => {
      await persistirPedido(order);
    },
    [persistirPedido],
  );

  const handleSaveAndRegistrarPedido = useCallback(
    async (order: PastOrder) => {
      await persistirPedido({
        ...order,
        estadoOperacion: 'Pedido',
        estadoEntrega: 'Pendiente',
      });
    },
    [persistirPedido],
  );

  const handleRegistrarPedido = useCallback(
    async (orderId: string): Promise<boolean> => {
      const pedido = pastOrders.find(o => o.id === orderId);
      if (!pedido || pedido.estadoOperacion !== 'Borrador') {
        return false;
      }
      await persistirPedido({
        ...pedido,
        estadoOperacion: 'Pedido',
        estadoEntrega: 'Pendiente',
      });
      return true;
    },
    [pastOrders, persistirPedido],
  );

  const handleCancelOrder = useCallback(
    async (orderId: string): Promise<boolean> => {
      const pedido = pastOrders.find(o => o.id === orderId);
      if (!pedido || !EsPedidoActivo(pedido.estadoOperacion)) {
        return false;
      }
      if (!(await revertirTodaRecepcion(pedido))) {
        return false;
      }
      await persistirPedido({ ...pedido, estadoOperacion: 'Cancelado', estadoEntrega: 'Pendiente' });
      return true;
    },
    [pastOrders, revertirTodaRecepcion, persistirPedido],
  );

  const handleUpdateOrder = useCallback(
    async (order: PastOrder): Promise<boolean> => {
      const pedidoAnterior = pastOrders.find(o => o.id === order.id);
      if (!(await aplicarCambioRecepcion(pedidoAnterior, order))) {
        return false;
      }
      await persistirPedido(order);
      return true;
    },
    [pastOrders, aplicarCambioRecepcion, persistirPedido],
  );

  const handleSaveCustomer = useCallback(
    async (customer: Customer) => {
      if (usaFirebase) {
        await GuardarCliente(customer);
        return;
      }
      setCustomers(prev => {
        const existe = prev.some(c => c.id === customer.id);
        return existe
          ? prev.map(c => (c.id === customer.id ? customer : c))
          : [...prev, customer];
      });
    },
    [usaFirebase],
  );

  const handleDeactivateCustomer = useCallback(
    async (id: number): Promise<boolean> => {
      const cliente = customers.find(c => c.id === id);
      if (!cliente) {
        return false;
      }
      if (cliente.esGenerico) {
        return false; // proveedor genérico
      }
      await handleSaveCustomer({ ...cliente, activo: false });
      return true;
    },
    [customers, handleSaveCustomer],
  );

  const value = useMemo(
    () => ({
      categories,
      products,
      movements,
      customers,
      pastOrders,
      cargandoDatos,
      usaFirebase,
      handleSaveCategory,
      handleDeactivateCategory,
      handleSaveProduct,
      handleConfirmDeactivateProduct,
      handleDeleteProduct,
      aplicarMovimientoInventario,
      handleSaveOrder,
      handleSaveAndRegistrarPedido,
      handleRegistrarPedido,
      handleCancelOrder,
      handleUpdateOrder,
      handleSaveCustomer,
      handleDeactivateCustomer,
    }),
    [
      categories,
      products,
      movements,
      customers,
      pastOrders,
      cargandoDatos,
      usaFirebase,
      handleSaveCategory,
      handleDeactivateCategory,
      handleSaveProduct,
      handleConfirmDeactivateProduct,
      handleDeleteProduct,
      aplicarMovimientoInventario,
      handleSaveOrder,
      handleSaveAndRegistrarPedido,
      handleRegistrarPedido,
      handleCancelOrder,
      handleUpdateOrder,
      handleSaveCustomer,
      handleDeactivateCustomer,
    ],
  );

  return (
    <InventarioContext.Provider value={value}>{children}</InventarioContext.Provider>
  );
}

export function useInventario(): InventarioContextValue {
  const ctx = useContext(InventarioContext);
  if (!ctx) {
    throw new Error('useInventario debe usarse dentro de InventarioProvider');
  }
  return ctx;
}
