import React, { useState } from 'react';
import type { Category, PastOrder } from '../types';
import {
  CalcularEstadoRecepcion,
  CalcularTotalRecibidoCompra,
  EtiquetaEstadoRecepcion,
  FormatearCantidad,
  ObtenerEtiquetaUnidad,
} from '../inventarioDominio';
import { PackageCheck, PackageOpen, PackageMinus, CheckCircle2, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Reports.css';

interface ReportsProps {
  orders: PastOrder[];
  categories: Category[];
  onUpdateOrder: (updatedOrder: PastOrder) => boolean | Promise<boolean>;
}

const Reports: React.FC<ReportsProps> = ({ orders, onUpdateOrder }) => {
  const [selectedOrder, setSelectedOrder] = useState<PastOrder | null>(null);

  const handleUpdateReceived = async (productId: number, newValue: number) => {
    if (!selectedOrder) return;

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
      total: CalcularTotalRecibidoCompra(updatedItems),
    };

    if (await onUpdateOrder(updatedOrder)) {
      setSelectedOrder(updatedOrder);
    }
  };

  const handleDownloadMissing = () => {
    if (!selectedOrder) return;

    const missingItems = selectedOrder.items.filter(item => item.quantity > item.receivedQuantity);
    if (missingItems.length === 0) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(239, 68, 68);
    doc.text('FALTANTES EN RECEPCIÓN', pageWidth / 2, 20, { align: 'center' });

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    doc.text(`Pedido: ${selectedOrder.id}`, 14, 35);
    doc.text(`Proveedor: ${selectedOrder.clienteNombre}`, 14, 42);
    doc.text(`Fecha de reporte: ${new Date().toLocaleDateString()}`, 14, 49);

    let totalPending = 0;
    const tableData = missingItems.map((item, index) => {
      const missingQty = item.quantity - item.receivedQuantity;
      const missingTotal = missingQty * item.product.precioCompra;
      totalPending += missingTotal;
      return [
        (index + 1).toString(),
        missingQty.toString(),
        `${item.product.codigo} - ${item.product.nombre}`,
        `S/ ${item.product.precioCompra.toFixed(2)}`,
        `S/ ${missingTotal.toFixed(2)}`,
      ];
    });

    autoTable(doc, {
      startY: 55,
      head: [['Item', 'Falta (Cant.)', 'Descripción', 'P. compra', 'Subtotal pendiente']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [239, 68, 68], textColor: 255, fontStyle: 'bold' },
    });

    const finalY = (doc as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 55;

    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL PENDIENTE DE LLEGADA:', 100, finalY + 15);
    doc.text(`S/ ${totalPending.toFixed(2)}`, 190, finalY + 15, { align: 'right' });

    doc.save(`Faltantes_${selectedOrder.id}.pdf`);
  };

  const getStatusIcon = (status: PastOrder['estadoEntrega']) => {
    switch (status) {
      case 'Completado': return <PackageCheck size={20} className="text-success" />;
      case 'Parcial': return <PackageMinus size={20} className="text-warning" />;
      case 'Pendiente': return <PackageOpen size={20} className="text-muted" />;
    }
  };

  return (
    <div className="reports-container animate-fade-in">
      <div className="content-header">
        <div>
          <h1>Recepción de pedidos</h1>
          <p>Verifica qué mercadería llegó del proveedor. Al registrar lo recibido, el inventario aumenta automáticamente.</p>
        </div>
      </div>

      <div className="reports-grid">
        <div className="glass-panel order-list-panel">
          <h2 className="panel-title">Pedidos por llegar / en recepción</h2>
          {orders.length === 0 ? (
            <div className="empty-state">No hay pedidos activos a proveedores.</div>
          ) : (
            <div className="order-list">
              {[...orders].sort((a, b) => b.timestamp - a.timestamp).map(order => (
                <div
                  key={order.id}
                  className={`order-card ${selectedOrder?.id === order.id ? 'selected' : ''}`}
                  onClick={() => setSelectedOrder(order)}
                >
                  <div className="order-card-header">
                    <span className="order-id">{order.id}</span>
                    <span className="order-time">{order.date} - {order.time}</span>
                  </div>
                  <div className="order-card-body">
                    <div className="distributor-name">{order.clienteNombre}</div>
                    <div className="order-status">
                      {getStatusIcon(order.estadoEntrega)}
                      <span className={`status-badge ${order.estadoEntrega === 'Completado' ? 'success' : order.estadoEntrega === 'Parcial' ? 'warning' : ''}`}>
                        {EtiquetaEstadoRecepcion(order.estadoEntrega)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel order-details-panel">
          {!selectedOrder ? (
            <div className="empty-state">Selecciona un pedido para registrar la recepción.</div>
          ) : (
            <div className="details-content">
              <h2 className="panel-title">Recepción: {selectedOrder.id}</h2>
              <div className="details-header mb-6">
                <p><strong>Proveedor:</strong> {selectedOrder.clienteNombre}</p>
                <p><strong>Fecha pedido:</strong> {selectedOrder.date} {selectedOrder.time}</p>
                <p><strong>Estado recepción:</strong> {EtiquetaEstadoRecepcion(selectedOrder.estadoEntrega)}</p>
              </div>

              <div className="items-check-list">
                <div className="check-list-header">
                  <div>Producto</div>
                  <div className="text-center">Pedido</div>
                  <div className="text-center">Llegó</div>
                </div>

                {selectedOrder.items.map(item => (
                  <div key={item.product.id} className="check-list-item">
                    <div className="item-name">
                      <h4>{item.product.codigo} — {item.product.nombre}</h4>
                      <span className="text-muted">
                        S/ {item.product.precioCompra.toFixed(2)} /{' '}
                        {ObtenerEtiquetaUnidad(item.product.presentacion)}
                      </span>
                    </div>
                    <div className="item-ordered text-center">
                      {FormatearCantidad(item.quantity, item.product.presentacion)}
                    </div>
                    <div className="item-received text-center">
                      <input
                        type="number"
                        min="0"
                        max={item.quantity}
                        value={item.receivedQuantity}
                        onChange={e => handleUpdateReceived(item.product.id, Number(e.target.value))}
                        className="input-field small-input"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-total-adjusted mt-6">
                <h3>Total recibido (costo compra):</h3>
                <div className="total-amount">S/ {CalcularTotalRecibidoCompra(selectedOrder.items).toFixed(2)}</div>

                {selectedOrder.estadoEntrega === 'Completado' && (
                  <div className="success-message mt-4">
                    <CheckCircle2 size={24} className="text-success" />
                    <span>¡Pedido recibido completo! Inventario actualizado.</span>
                  </div>
                )}

                {selectedOrder.estadoEntrega === 'Parcial' && (
                  <button
                    type="button"
                    className="btn btn-danger mt-4"
                    onClick={handleDownloadMissing}
                  >
                    <FileDown size={20} />
                    Descargar faltantes (PDF)
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
