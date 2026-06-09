import React, { useMemo, useState } from 'react';
import { Download, Plus, Truck, CheckCircle, XCircle, FileText, PackageCheck, Send } from 'lucide-react';
import type { Customer, OrderItem, PastOrder, Product } from '../types';
import { GenerarPdfPedidoProveedor } from '../generarPdfPedidoProveedor';
import {
  CalcularEstadoRecepcion,
  EsPedidoActivo,
  EtiquetaEstadoPedido,
  EtiquetaEstadoRecepcion,
  FormatearCantidad,
} from '../inventarioDominio';
import './Orders.css';

interface OrdersProps {
  inventory: Product[];
  customers: Customer[];
  orders: PastOrder[];
  onSaveOrder: (order: PastOrder) => void | Promise<void>;
  onRegistrarPedido: (orderId: string) => boolean | Promise<boolean>;
  onSaveAndRegistrarPedido: (order: PastOrder) => void | Promise<void>;
  onCancelOrder: (orderId: string) => boolean | Promise<boolean>;
  onUpdateOrder: (order: PastOrder) => boolean | Promise<boolean>;
  onNotify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const Orders: React.FC<OrdersProps> = ({
  inventory,
  customers,
  orders,
  onSaveOrder,
  onRegistrarPedido,
  onSaveAndRegistrarPedido,
  onCancelOrder,
  onUpdateOrder,
  onNotify,
}) => {
  const proveedoresActivos = customers.filter(c => c.activo && !c.esGenerico);
  const proveedorInicial = proveedoresActivos[0]?.id ?? customers.find(c => c.activo)?.id ?? 1;

  const [proveedorId, setProveedorId] = useState<number>(proveedorInicial);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState(1);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const proveedorSeleccionado = customers.find(c => c.id === proveedorId);
  const selectedOrder = orders.find(o => o.id === selectedOrderId) ?? null;

  const handleAddItem = () => {
    if (!selectedProductId) return;
    const product = inventory.find(p => p.id === Number(selectedProductId));
    if (!product) return;

    const existingItem = orderItems.find(item => item.product.id === product.id);
    if (existingItem) {
      setOrderItems(orderItems.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item,
      ));
    } else {
      setOrderItems([...orderItems, { product, quantity, receivedQuantity: 0 }]);
    }
    setQuantity(1);
    setSelectedProductId('');
  };

  const handleRemoveItem = (id: number) => {
    setOrderItems(orderItems.filter(item => item.product.id !== id));
  };

  const generarIdPedido = () => `PED-${Date.now().toString().slice(-8)}`;

  const crearPedidoBase = (): PastOrder | null => {
    if (orderItems.length === 0) {
      return null;
    }
    if (!proveedorSeleccionado) {
      return null;
    }
    return {
      id: generarIdPedido(),
      timestamp: Date.now(),
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      clienteId: proveedorId,
      clienteNombre: proveedorSeleccionado.nombre,
      items: orderItems,
      subtotal: 0,
      total: 0,
      estadoOperacion: 'Borrador',
      estadoEntrega: 'Pendiente',
    };
  };

  const descargarPdfPedido = (pedido: PastOrder) => {
    const proveedor = customers.find(c => c.id === pedido.clienteId);
    GenerarPdfPedidoProveedor(pedido, proveedor);
  };

  const handleGuardarBorrador = async () => {
    const pedido = crearPedidoBase();
    if (!pedido) {
      onNotify('Selecciona un proveedor y agrega al menos un producto.', 'error');
      return;
    }
    await onSaveOrder(pedido);
    setOrderItems([]);
    onNotify('Pedido guardado en borrador.', 'success');
  };

  const handleRegistrarNuevo = async (descargarPdf = false) => {
    const pedido = crearPedidoBase();
    if (!pedido) {
      onNotify('Selecciona un proveedor y agrega al menos un producto.', 'error');
      return;
    }
    const pedidoRegistrado: PastOrder = {
      ...pedido,
      estadoOperacion: 'Pedido',
      estadoEntrega: 'Pendiente',
    };
    await onSaveAndRegistrarPedido(pedidoRegistrado);
    if (descargarPdf) {
      descargarPdfPedido(pedidoRegistrado);
    }
    setOrderItems([]);
    onNotify(
      descargarPdf
        ? 'Pedido registrado. PDF descargado para enviar al proveedor.'
        : 'Pedido registrado. Mercadería marcada como por llegar.',
      'success',
    );
  };

  const handleVistaPreviaPdf = () => {
    const pedido = crearPedidoBase();
    if (!pedido) {
      onNotify('Selecciona un proveedor y agrega productos para generar el PDF.', 'error');
      return;
    }
    descargarPdfPedido(pedido);
    onNotify('PDF de solicitud generado.', 'success');
  };

  const handleUpdateReceived = async (productId: number, newValue: number) => {
    if (!selectedOrder || !EsPedidoActivo(selectedOrder.estadoOperacion)) {
      return;
    }

    const updatedItems = selectedOrder.items.map(item => {
      if (item.product.id === productId) {
        return {
          ...item,
          receivedQuantity: Math.min(Math.max(0, newValue), item.quantity),
        };
      }
      return item;
    });

    const updatedOrder: PastOrder = {
      ...selectedOrder,
      items: updatedItems,
      estadoEntrega: CalcularEstadoRecepcion(updatedItems),
      total: 0,
    };

    if (await onUpdateOrder(updatedOrder)) {
      onNotify('Recepción actualizada. Inventario ajustado.', 'success');
    } else {
      onNotify('No se pudo actualizar. Verifica el stock disponible para reversas.', 'error');
    }
  };

  const handleRecibirTodo = async () => {
    if (!selectedOrder || !EsPedidoActivo(selectedOrder.estadoOperacion)) {
      return;
    }

    const updatedItems = selectedOrder.items.map(item => ({
      ...item,
      receivedQuantity: item.quantity,
    }));

    const updatedOrder: PastOrder = {
      ...selectedOrder,
      items: updatedItems,
      estadoEntrega: 'Completado',
      total: 0,
    };

    if (await onUpdateOrder(updatedOrder)) {
      onNotify('Pedido recibido completo. Stock actualizado.', 'success');
    } else {
      onNotify('No se pudo registrar la recepción completa.', 'error');
    }
  };

  const pedidosOrdenados = useMemo(
    () => [...orders].sort((a, b) => b.timestamp - a.timestamp),
    [orders],
  );

  return (
    <div className="orders-container animate-fade-in">
      <div className="content-header">
        <div>
          <h1>Pedidos a proveedores</h1>
          <p>Arma tu solicitud, descarga el PDF y envíaselo a la empresa proveedora. Cuando llegue la mercadería, regístrala aquí.</p>
        </div>
      </div>

      <div className="order-form-grid">
        <div className="glass-panel p-6">
          <h2 className="section-title mb-4">Nueva solicitud de pedido</h2>

          <div className="input-group mb-4">
            <label>Proveedor (empresa que te vende)</label>
            <select
              className="input-field"
              value={proveedorId}
              onChange={e => setProveedorId(Number(e.target.value))}
            >
              {proveedoresActivos.length === 0 ? (
                <option value="">Sin proveedores — regístralos en Proveedores</option>
              ) : (
                proveedoresActivos.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))
              )}
            </select>
            {proveedorSeleccionado && !proveedorSeleccionado.esGenerico && (
              <span className="input-hint">
                {proveedorSeleccionado.documento !== '00000000' && `RUC: ${proveedorSeleccionado.documento}`}
                {proveedorSeleccionado.telefono !== '-' && ` · Tel: ${proveedorSeleccionado.telefono}`}
                {proveedorSeleccionado.email !== '-' && ` · ${proveedorSeleccionado.email}`}
              </span>
            )}
          </div>

          <div className="add-item-section">
            <div className="input-group">
              <label>Producto</label>
              <select className="input-field" value={selectedProductId} onChange={e => setSelectedProductId(Number(e.target.value))}>
                <option value="">Seleccione producto</option>
                {inventory.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.codigo} — {p.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label>Cantidad a solicitar</label>
              <input type="number" className="input-field" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))} />
            </div>
            <button type="button" className="btn btn-secondary" onClick={handleAddItem} disabled={!selectedProductId}>
              <Plus size={18} /> Agregar
            </button>
          </div>

          {orderItems.length > 0 && (
            <div className="order-items-list mt-4">
              {orderItems.map(item => (
                <div key={item.product.id} className="order-item">
                  <div className="order-item-info">
                    <h4>{item.product.codigo} — {item.product.nombre}</h4>
                    <p>{FormatearCantidad(item.quantity, item.product.presentacion)}</p>
                  </div>
                  <button type="button" className="text-danger" onClick={() => handleRemoveItem(item.product.id)}>Quitar</button>
                </div>
              ))}
              <p className="text-muted mt-3" style={{ fontSize: '0.875rem' }}>
                {orderItems.length} producto(s) en la solicitud. El proveedor definirá los precios.
              </p>
              <div className="order-actions-row order-actions-wrap">
                <button type="button" className="btn btn-secondary" onClick={handleVistaPreviaPdf}>
                  <Download size={18} /> Descargar PDF (vista previa)
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleGuardarBorrador}>
                  <FileText size={18} /> Guardar borrador
                </button>
                <button type="button" className="btn btn-primary" onClick={() => handleRegistrarNuevo(true)}>
                  <Send size={18} /> Registrar y descargar PDF
                </button>
                <button type="button" className="btn btn-primary" onClick={() => handleRegistrarNuevo(false)}>
                  <Truck size={18} /> Solo registrar (por llegar)
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="glass-panel p-6 order-summary">
          <h2 className="section-title mb-4 flex items-center gap-2">
            <Truck size={22} className="text-primary" />
            Mis pedidos
          </h2>
          {pedidosOrdenados.length === 0 ? (
            <p className="text-muted text-center py-8">No hay pedidos registrados.</p>
          ) : (
            <div className="orders-list-compact">
              {pedidosOrdenados.map(pedido => (
                <div
                  key={pedido.id}
                  className={`order-card-compact ${selectedOrderId === pedido.id ? 'selected' : ''}`}
                  onClick={() => setSelectedOrderId(pedido.id)}
                >
                  <div className="flex justify-between">
                    <strong>{pedido.id}</strong>
                    <span className={`status-badge ${
                      pedido.estadoOperacion === 'Cancelado' ? 'danger'
                        : pedido.estadoEntrega === 'Completado' ? 'success'
                          : EsPedidoActivo(pedido.estadoOperacion) ? 'warning' : ''
                    }`}>
                      {EtiquetaEstadoPedido(pedido.estadoOperacion)}
                    </span>
                  </div>
                  <p className="text-muted">{pedido.clienteNombre}</p>
                  <p>{EtiquetaEstadoRecepcion(pedido.estadoEntrega)} · {pedido.items.length} producto(s)</p>
                </div>
              ))}
            </div>
          )}

          {selectedOrder && (
            <div className="order-detail-panel mt-4">
              <h3>Pedido: {selectedOrder.id}</h3>
              <p className="text-muted mb-2"><strong>Proveedor:</strong> {selectedOrder.clienteNombre}</p>
              <p className="text-muted mb-4">
                <strong>Estado:</strong> {EtiquetaEstadoPedido(selectedOrder.estadoOperacion)} · {EtiquetaEstadoRecepcion(selectedOrder.estadoEntrega)}
              </p>

              <div className="items-check-list">
                <div className="check-list-header">
                  <div>Producto</div>
                  <div className="text-center">Pedido</div>
                  <div className="text-center">Recibido</div>
                </div>
                {selectedOrder.items.map(item => (
                  <div key={item.product.id} className="check-list-item">
                    <div className="item-name">
                      <h4>{item.product.codigo} — {item.product.nombre}</h4>
                      <span className="text-muted">{item.product.presentacion}</span>
                    </div>
                    <div className="item-ordered text-center">
                      {FormatearCantidad(item.quantity, item.product.presentacion)}
                    </div>
                    <div className="item-received text-center">
                      {EsPedidoActivo(selectedOrder.estadoOperacion) ? (
                        <input
                          type="number"
                          min="0"
                          max={item.quantity}
                          value={item.receivedQuantity}
                          onChange={e => handleUpdateReceived(item.product.id, Number(e.target.value))}
                          className="input-field small-input"
                        />
                      ) : (
                        FormatearCantidad(item.receivedQuantity, item.product.presentacion)
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-muted mt-4">
                {selectedOrder.items.reduce((sum, i) => sum + i.receivedQuantity, 0)} de{' '}
                {selectedOrder.items.reduce((sum, i) => sum + i.quantity, 0)} unidades recibidas
              </p>

              <div className="order-actions-row order-actions-wrap mt-4">
                <button type="button" className="btn btn-secondary" onClick={() => descargarPdfPedido(selectedOrder)}>
                  <Download size={18} /> Descargar PDF solicitud
                </button>
                {selectedOrder.estadoOperacion === 'Borrador' && (
                  <button type="button" className="btn btn-primary" onClick={async () => {
                    if (await onRegistrarPedido(selectedOrder.id)) {
                      onNotify('Pedido registrado. Por llegar.', 'success');
                    } else {
                      onNotify('No se pudo registrar el pedido.', 'error');
                    }
                  }}>
                    <Truck size={18} /> Marcar por llegar
                  </button>
                )}
                {EsPedidoActivo(selectedOrder.estadoOperacion) && selectedOrder.estadoEntrega !== 'Completado' && (
                  <button type="button" className="btn btn-primary" onClick={handleRecibirTodo}>
                    <PackageCheck size={18} /> Recibir todo
                  </button>
                )}
                {EsPedidoActivo(selectedOrder.estadoOperacion) && (
                  <button type="button" className="btn btn-danger" onClick={async () => {
                    if (await onCancelOrder(selectedOrder.id)) {
                      onNotify('Pedido cancelado.', 'success');
                    } else {
                      onNotify('No se pudo cancelar el pedido.', 'error');
                    }
                  }}>
                    <XCircle size={18} /> Cancelar
                  </button>
                )}
                {selectedOrder.estadoEntrega === 'Completado' && (
                  <div className="success-message mt-2 flex items-center gap-2">
                    <CheckCircle size={20} className="text-success" />
                    <span>Mercadería recibida. Inventario actualizado.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Orders;
