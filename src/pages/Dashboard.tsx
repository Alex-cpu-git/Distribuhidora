import React, { useState } from 'react';
import {
  Package,
  Search,
  Plus,
  Bell,
  Settings,
  LogOut,
  Box,
  ShoppingBag,
  Edit2,
  Ban,
  Trash2,
  LayoutDashboard,
  Tags,
  Warehouse,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProductModal from '../components/ProductModal';
import Categories from '../components/Categories';
import DashboardHome from '../components/DashboardHome';
import Inventory from '../components/Inventory';
import Customers from '../components/Customers';
import type { Product } from '../types';
import {
  EsPedidoActivo,
  FormatearCantidad,
  ObtenerCategoriaPorId,
  ObtenerEtiquetaUnidad,
} from '../inventarioDominio';
import Orders from '../components/Orders';
import Reports from '../components/Reports';
import SettingsView from '../components/Settings';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast, { type ToastMessage } from '../components/Toast';
import { useConfigEmpresa } from '../context/ConfigEmpresaContext';
import { useAuth } from '../context/AuthContext';
import { useInventario } from '../context/InventarioContext';
import '../components/ProtectedRoute.css';
import './Dashboard.css';

type DashboardTab =
  | 'inicio'
  | 'categorias'
  | 'productos'
  | 'inventario'
  | 'clientes'
  | 'pedidos'
  | 'reportes'
  | 'configuracion';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { cerrarSesion, esFirebaseActivo } = useAuth();
  const { datos: datosEmpresa } = useConfigEmpresa();
  const {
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
  } = useInventario();

  const [activeTab, setActiveTab] = useState<DashboardTab>('inicio');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState<number | 'all'>('all');
  const [showInactiveProducts, setShowInactiveProducts] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [pendingDeactivateId, setPendingDeactivateId] = useState<number | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

  const showToast = (text: string, type: ToastMessage['type'] = 'info') => {
    setToastMessage({ id: Date.now(), text, type });
  };

  const handleLogout = async () => {
    await cerrarSesion();
    navigate('/');
  };

  const onSaveCategory = async (savedCategory: Parameters<typeof handleSaveCategory>[0]) => {
    await handleSaveCategory(savedCategory);
    showToast('Categoría guardada.', 'success');
  };

  const onDeactivateCategory = async (id: number) => {
    await handleDeactivateCategory(id);
    showToast('Categoría desactivada.', 'success');
  };

  const onSaveProduct = async (savedProduct: Product) => {
    const exists = products.some(p => p.id === savedProduct.id);
    await handleSaveProduct(savedProduct);
    showToast(exists ? 'Producto actualizado.' : 'Producto registrado.', 'success');
    setIsModalOpen(false);
    setProductToEdit(null);
  };

  const onConfirmDeactivateProduct = async () => {
    if (pendingDeactivateId === null) {
      return;
    }
    await handleConfirmDeactivateProduct(pendingDeactivateId);
    setPendingDeactivateId(null);
    showToast('Producto desactivado.', 'success');
  };

  const onConfirmDeleteProduct = async () => {
    if (pendingDeleteId === null) {
      return;
    }
    const producto = products.find(p => p.id === pendingDeleteId);
    const ok = await handleDeleteProduct(pendingDeleteId);
    setPendingDeleteId(null);
    if (ok) {
      showToast(`Producto "${producto?.nombre ?? ''}" eliminado.`, 'success');
    } else if (producto && producto.stock > 0) {
      showToast('No se puede eliminar: el producto aún tiene stock. Ajusta el inventario a 0 primero.', 'error');
    } else {
      showToast('No se puede eliminar: el producto está en un pedido activo.', 'error');
    }
  };

  const onDeactivateCustomer = async (id: number) => {
    const ok = await handleDeactivateCustomer(id);
    if (ok) {
      showToast('Proveedor desactivado.', 'success');
    } else {
      showToast('No se puede desactivar el proveedor genérico.', 'error');
    }
  };

  const filteredProducts = products.filter(producto => {
    const matchesSearch =
      producto.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      producto.codigo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategoryId === 'all' || producto.categoriaId === filterCategoryId;
    const matchesActive = showInactiveProducts || producto.activo;
    return matchesSearch && matchesCategory && matchesActive;
  });

  const nombreCategoria = (categoriaId: number) =>
    ObtenerCategoriaPorId(categories, categoriaId)?.nombre ?? '—';

  if (cargandoDatos) {
    return (
      <div className="dashboard-loading">
        <p>Cargando datos{usaFirebase ? ' desde Firebase' : ''}...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand-logo-box">
            <Package className="brand-icon" size={26} />
          </div>
          <div className="sidebar-brand-text">
            <h2>{datosEmpresa.nombre}</h2>
            <span>{usaFirebase ? 'Inventario · Firebase' : 'Inventario · Local'}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={`nav-item ${activeTab === 'inicio' ? 'active' : ''}`}
            onClick={() => setActiveTab('inicio')}
          >
            <LayoutDashboard size={20} />
            <span>Panel</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === 'categorias' ? 'active' : ''}`}
            onClick={() => setActiveTab('categorias')}
          >
            <Tags size={20} />
            <span>Categorías</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === 'productos' ? 'active' : ''}`}
            onClick={() => setActiveTab('productos')}
          >
            <Box size={20} />
            <span>Productos</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === 'inventario' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventario')}
          >
            <Warehouse size={20} />
            <span>Inventario</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === 'clientes' ? 'active' : ''}`}
            onClick={() => setActiveTab('clientes')}
          >
            <Users size={20} />
            <span>Proveedores</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === 'pedidos' ? 'active' : ''}`}
            onClick={() => setActiveTab('pedidos')}
          >
            <ShoppingBag size={20} />
            <span>Pedidos</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === 'reportes' ? 'active' : ''}`}
            onClick={() => setActiveTab('reportes')}
          >
            <Package size={20} />
            <span>Reportes</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === 'configuracion' ? 'active' : ''}`}
            onClick={() => setActiveTab('configuracion')}
          >
            <Settings size={20} />
            <span>Configuración</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="nav-item logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="search-bar">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Buscar por nombre o código..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="topbar-actions">
            <span className="warehouse-badge">Almacén principal</span>
            {esFirebaseActivo && <span className="firebase-badge">Firebase activo</span>}
            <button type="button" className="icon-btn" aria-label="Notificaciones">
              <Bell size={20} />
            </button>
            <div className="user-profile">
              <img
                src="https://ui-avatars.com/api/?name=Admin+User&background=e53935&color=fff"
                alt="Administrador"
              />
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {activeTab === 'inicio' && (
            <DashboardHome
              products={products}
              categories={categories}
              orders={pastOrders}
              movements={movements}
            />
          )}

          {activeTab === 'categorias' && (
            <Categories
              categories={categories}
              onSaveCategory={onSaveCategory}
              onDeactivateCategory={onDeactivateCategory}
              onNotify={showToast}
            />
          )}

          {activeTab === 'productos' && (
            <div className="animate-fade-in">
              <div className="content-header">
                <div>
                  <h1>Productos</h1>
                  <p>Registro por categoría. Unidad de control: fardo, millar o caja.</p>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => { setProductToEdit(null); setIsModalOpen(true); }}>
                  <Plus size={20} />
                  Nuevo producto
                </button>
              </div>

              <div className="filters-row glass-panel">
                <div className="input-group filter-field">
                  <label>Filtrar por categoría</label>
                  <select
                    className="input-field"
                    value={filterCategoryId}
                    onChange={e => setFilterCategoryId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  >
                    <option value="all">Todas las categorías</option>
                    {categories.filter(c => c.activa).map(categoria => (
                      <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
                    ))}
                  </select>
                </div>
                <label className="checkbox-filter">
                  <input
                    type="checkbox"
                    checked={showInactiveProducts}
                    onChange={e => setShowInactiveProducts(e.target.checked)}
                  />
                  Mostrar inactivos
                </label>
              </div>

              <div className="table-container glass-panel">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Producto</th>
                      <th>Categoría</th>
                      <th>Presentación</th>
                      <th>Stock disponible</th>
                      <th>P. compra</th>
                      <th>P. venta</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map(producto => (
                      <tr key={producto.id} className={!producto.activo ? 'inactive-row' : ''}>
                        <td>{producto.codigo}</td>
                        <td className="font-medium">{producto.nombre}</td>
                        <td>{nombreCategoria(producto.categoriaId)}</td>
                        <td>{producto.presentacion}</td>
                        <td>{FormatearCantidad(producto.stock, producto.presentacion)}</td>
                        <td>S/ {producto.precioCompra.toFixed(2)}</td>
                        <td>
                          S/ {producto.precioVenta.toFixed(2)} / {ObtenerEtiquetaUnidad(producto.presentacion)}
                        </td>
                        <td>
                          <span className={`status-badge ${
                            producto.estado === 'Disponible' ? 'success'
                              : producto.estado === 'Stock Bajo' ? 'warning' : 'danger'
                          }`}>
                            {producto.estado}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons flex gap-2">
                            <button
                              type="button"
                              className="icon-btn text-muted hover:text-white p-1"
                              style={{ width: '32px', height: '32px' }}
                              onClick={() => { setProductToEdit(producto); setIsModalOpen(true); }}
                              title="Editar"
                            >
                              <Edit2 size={16} />
                            </button>
                            {producto.activo && (
                              <button
                                type="button"
                                className="icon-btn text-muted hover:text-danger p-1"
                                style={{ width: '32px', height: '32px' }}
                                onClick={() => setPendingDeactivateId(producto.id)}
                                title="Desactivar"
                              >
                                <Ban size={16} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="icon-btn text-muted hover:text-danger p-1"
                              style={{ width: '32px', height: '32px' }}
                              onClick={() => setPendingDeleteId(producto.id)}
                              title="Eliminar permanentemente"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={9} className="text-center py-8 text-muted">
                          No se encontraron productos.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'inventario' && (
            <Inventory
              products={products}
              movements={movements}
              onApplyMovement={aplicarMovimientoInventario}
              onNotify={showToast}
            />
          )}

          {activeTab === 'clientes' && (
            <Customers
              customers={customers}
              orders={pastOrders}
              onSaveCustomer={handleSaveCustomer}
              onDeactivateCustomer={onDeactivateCustomer}
              onNotify={showToast}
            />
          )}

          {activeTab === 'pedidos' && (
            <Orders
              inventory={products.filter(p => p.activo)}
              customers={customers}
              orders={pastOrders}
              onSaveOrder={handleSaveOrder}
              onRegistrarPedido={handleRegistrarPedido}
              onSaveAndRegistrarPedido={handleSaveAndRegistrarPedido}
              onCancelOrder={handleCancelOrder}
              onUpdateOrder={handleUpdateOrder}
              onNotify={showToast}
            />
          )}

          {activeTab === 'reportes' && (
            <Reports
              orders={pastOrders.filter(o => EsPedidoActivo(o.estadoOperacion))}
              categories={categories}
              onUpdateOrder={handleUpdateOrder}
            />
          )}

          {activeTab === 'configuracion' && (
            <SettingsView onNotify={showToast} />
          )}
        </div>
      </main>

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={onSaveProduct}
        productToEdit={productToEdit}
        categories={categories}
        existingProducts={products}
      />
      <ConfirmDialog
        isOpen={pendingDeactivateId !== null}
        title="Desactivar producto"
        description="El producto dejará de mostrarse en pedidos activos. ¿Deseas desactivarlo?"
        confirmLabel="Sí, desactivar"
        onCancel={() => setPendingDeactivateId(null)}
        onConfirm={onConfirmDeactivateProduct}
      />
      <ConfirmDialog
        isOpen={pendingDeleteId !== null}
        title="Eliminar producto"
        description="Esta acción es permanente y no se puede deshacer. Solo se permite si el stock es 0 y no está en pedidos activos."
        confirmLabel="Sí, eliminar"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={onConfirmDeleteProduct}
      />
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
};

export default Dashboard;
