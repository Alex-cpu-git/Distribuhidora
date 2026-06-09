import React, { useState } from 'react';
import { ArrowDownCircle, History, AlertTriangle } from 'lucide-react';
import type { MovimientoInventario, Product, TipoMovimiento } from '../types';
import { FormatearCantidad } from '../inventarioDominio';
import './Inventory.css';

interface InventoryProps {
  products: Product[];
  movements: MovimientoInventario[];
  onApplyMovement: (
    productoId: number,
    tipo: TipoMovimiento,
    cantidad: number,
    detalle: string,
  ) => boolean | Promise<boolean>;
  onNotify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const Inventory: React.FC<InventoryProps> = ({
  products,
  movements,
  onApplyMovement,
  onNotify,
}) => {
  const [vista, setVista] = useState<'movimiento' | 'historial' | 'alertas'>('movimiento');
  const [productoId, setProductoId] = useState<number | ''>('');
  const [tipoMovimiento, setTipoMovimiento] = useState<TipoMovimiento>('Entrada');
  const [cantidad, setCantidad] = useState(1);
  const [detalle, setDetalle] = useState('');

  const productosActivos = products.filter(p => p.activo);
  const productosBajoStock = productosActivos.filter(
    p => p.estado === 'Stock Bajo' || p.estado === 'Agotado',
  );

  const handleRegistrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productoId || cantidad <= 0) {
      onNotify('Selecciona un producto y una cantidad válida.', 'error');
      return;
    }

    const exito = await onApplyMovement(
      Number(productoId),
      tipoMovimiento,
      cantidad,
      detalle || `Movimiento: ${tipoMovimiento}`,
    );
    if (exito) {
      onNotify('Movimiento registrado correctamente.', 'success');
      setCantidad(1);
      setDetalle('');
      setProductoId('');
    } else {
      onNotify('No hay stock suficiente para esta operación.', 'error');
    }
  };

  const tipoBadgeClass = (tipo: TipoMovimiento) => {
    if (tipo === 'Entrada' || tipo === 'Ajuste positivo') return 'movement-in';
    if (tipo === 'Salida' || tipo === 'Ajuste negativo') return 'movement-out';
    return '';
  };

  return (
    <div className="inventory-page animate-fade-in">
      <div className="content-header">
        <div>
          <h1>Inventario</h1>
          <p>Ajustes manuales y salidas. Las entradas masivas se registran al recibir pedidos a proveedores.</p>
        </div>
      </div>

      <div className="inventory-tabs">
        <button type="button" className={`inv-tab ${vista === 'movimiento' ? 'active' : ''}`} onClick={() => setVista('movimiento')}>
          <ArrowDownCircle size={18} /> Registrar movimiento
        </button>
        <button type="button" className={`inv-tab ${vista === 'historial' ? 'active' : ''}`} onClick={() => setVista('historial')}>
          <History size={18} /> Historial
        </button>
        <button type="button" className={`inv-tab ${vista === 'alertas' ? 'active' : ''}`} onClick={() => setVista('alertas')}>
          <AlertTriangle size={18} /> Stock bajo ({productosBajoStock.length})
        </button>
      </div>

      {vista === 'movimiento' && (
        <div className="inventory-grid">
          <form className="glass-panel inventory-form" onSubmit={handleRegistrar}>
            <h2>Movimiento manual</h2>
            <p className="text-muted mb-4">
              Para registrar bolsas o productos que pediste a un proveedor, usa el módulo <strong>Pedidos</strong> y marca lo recibido.
            </p>
            <div className="movement-types-info">
              <span className="movement-in">Entrada / Ajuste +</span> aumentan stock
              <span className="movement-out">Salida / Ajuste −</span> disminuyen stock
            </div>
            <div className="input-group">
              <label>Tipo de movimiento</label>
              <select className="input-field" value={tipoMovimiento} onChange={e => setTipoMovimiento(e.target.value as TipoMovimiento)}>
                <option value="Entrada">Entrada</option>
                <option value="Salida">Salida</option>
                <option value="Ajuste positivo">Ajuste positivo</option>
                <option value="Ajuste negativo">Ajuste negativo</option>
              </select>
            </div>
            <div className="input-group">
              <label>Producto</label>
              <select className="input-field" value={productoId} onChange={e => setProductoId(Number(e.target.value))} required>
                <option value="">Seleccione producto</option>
                {productosActivos.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.codigo} — {p.nombre} ({FormatearCantidad(p.stock, p.presentacion)})
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label>Cantidad</label>
              <input type="number" className="input-field" min="1" value={cantidad} onChange={e => setCantidad(Number(e.target.value))} required />
            </div>
            <div className="input-group">
              <label>Detalle / motivo</label>
              <input type="text" className="input-field" value={detalle} onChange={e => setDetalle(e.target.value)} placeholder="Ej. Llegaron 10 cajas de vasos" />
            </div>
            <button type="submit" className="btn btn-primary w-full">Registrar en inventario</button>
          </form>

          <div className="glass-panel movement-help">
            <h3>Tipos de movimiento</h3>
            <table className="help-table">
              <thead>
                <tr><th>Movimiento</th><th>Efecto</th><th>Ejemplo</th></tr>
              </thead>
              <tbody>
                <tr><td>Entrada</td><td className="movement-in">Aumenta</td><td>Llegaron 15 fardos de bolsas</td></tr>
                <tr><td>Salida</td><td className="movement-out">Disminuye</td><td>Se vendieron 8 cajas de vasos</td></tr>
                <tr><td>Ajuste positivo</td><td className="movement-in">Aumenta</td><td>Se encontraron 2 cajas adicionales</td></tr>
                <tr><td>Ajuste negativo</td><td className="movement-out">Disminuye</td><td>1 caja deteriorada</td></tr>
              </tbody>
            </table>
            <p className="text-muted mt-4">El sistema no permite stock negativo.</p>
          </div>
        </div>
      )}

      {vista === 'historial' && (
        <div className="table-container glass-panel">
          <table className="data-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {[...movements].map(mov => (
                <tr key={mov.id}>
                  <td>{mov.fecha} {mov.hora}</td>
                  <td>{mov.productoCodigo} — {mov.productoNombre}</td>
                  <td><span className={`movement-badge ${tipoBadgeClass(mov.tipo)}`}>{mov.tipo}</span></td>
                  <td>{FormatearCantidad(mov.cantidad, mov.presentacion)}</td>
                  <td className="text-muted">{mov.detalle}</td>
                </tr>
              ))}
              {movements.length === 0 && (
                <tr><td colSpan={5} className="text-center py-8 text-muted">Sin movimientos registrados.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {vista === 'alertas' && (
        <div className="glass-panel alert-stock-panel">
          {productosBajoStock.length === 0 ? (
            <p className="empty-state">Todos los productos tienen stock saludable.</p>
          ) : (
            <ul className="alert-stock-list">
              {productosBajoStock.map(p => (
                <li key={p.id}>
                  <div>
                    <strong>{p.codigo}</strong> — {p.nombre}
                    <span className={`status-badge ${p.estado === 'Agotado' ? 'danger' : 'warning'} ml-4`}>{p.estado}</span>
                  </div>
                  <span>{FormatearCantidad(p.stock, p.presentacion)} (mín. {p.stockMinimo})</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default Inventory;
