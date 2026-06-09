import React from 'react';
import { Box, Tags, ShoppingBag, AlertTriangle, History } from 'lucide-react';
import type { Category, Product, PastOrder, MovimientoInventario } from '../types';
import { FormatearCantidad } from '../inventarioDominio';
import './DashboardHome.css';

interface DashboardHomeProps {
  products: Product[];
  categories: Category[];
  orders: PastOrder[];
  movements: MovimientoInventario[];
}

const DashboardHome: React.FC<DashboardHomeProps> = ({
  products,
  categories,
  orders,
  movements,
}) => {
  const activeProducts = products.filter(producto => producto.activo);
  const lowStockProducts = activeProducts.filter(
    producto => producto.estado === 'Stock Bajo' || producto.estado === 'Agotado',
  );
  const recentMovements = [...movements].sort((a, b) => b.id - a.id).slice(0, 6);

  return (
    <div className="dashboard-home animate-fade-in">
      <div className="content-header">
        <div>
          <h1>Panel principal</h1>
          <p>Resumen del inventario en el almacén principal</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon info"><Box size={24} /></div>
          <div className="stat-details">
            <h3>Productos registrados</h3>
            <p>{activeProducts.length}</p>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon info"><Tags size={24} /></div>
          <div className="stat-details">
            <h3>Categorías activas</h3>
            <p>{categories.filter(c => c.activa).length}</p>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon warning"><ShoppingBag size={24} /></div>
          <div className="stat-details">
            <h3>Pedidos registrados</h3>
            <p>{orders.length}</p>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon danger"><AlertTriangle size={24} /></div>
          <div className="stat-details">
            <h3>Stock bajo / agotado</h3>
            <p>{lowStockProducts.length}</p>
          </div>
        </div>
      </div>

      <div className="home-panels">
        <section className="glass-panel home-panel">
          <h2 className="panel-title">Productos con stock bajo</h2>
          {lowStockProducts.length === 0 ? (
            <p className="empty-state">No hay productos en alerta de stock.</p>
          ) : (
            <ul className="home-list">
              {lowStockProducts.map(producto => (
                <li key={producto.id}>
                  <div>
                    <strong>{producto.codigo}</strong> — {producto.nombre}
                  </div>
                  <span className="text-muted">
                    {FormatearCantidad(producto.stock, producto.presentacion)} · {producto.estado}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="glass-panel home-panel">
          <h2 className="panel-title flex items-center gap-2">
            <History size={18} />
            Movimientos recientes
          </h2>
          {recentMovements.length === 0 ? (
            <p className="empty-state">Sin movimientos registrados.</p>
          ) : (
            <ul className="home-list">
              {recentMovements.map(movimiento => (
                <li key={movimiento.id}>
                  <div>
                    <strong>{movimiento.tipo}</strong> — {movimiento.productoCodigo}
                  </div>
                  <span className="text-muted">
                    {FormatearCantidad(movimiento.cantidad, movimiento.presentacion)} · {movimiento.fecha} {movimiento.hora}
                  </span>
                  <p className="movement-detail">{movimiento.detalle}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default DashboardHome;
