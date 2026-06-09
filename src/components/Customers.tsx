import React, { useMemo, useState } from 'react';
import { Plus, Edit2, Ban, Search } from 'lucide-react';
import type { Customer, PastOrder } from '../types';
import CustomerModal from './CustomerModal';
import './Customers.css';

interface CustomersProps {
  customers: Customer[];
  orders: PastOrder[];
  onSaveCustomer: (customer: Customer) => void;
  onDeactivateCustomer: (id: number) => void;
  onNotify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const Customers: React.FC<CustomersProps> = ({
  customers,
  orders,
  onSaveCustomer,
  onDeactivateCustomer,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  const nextCodigo = `CLI-${(customers.length + 1).toString().padStart(3, '0')}`;

  const filtered = customers.filter(c =>
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    c.codigo.toLowerCase().includes(search.toLowerCase()) ||
    c.documento.includes(search),
  );

  const pedidosCliente = useMemo(() => {
    if (selectedCustomerId === null) {
      return [];
    }
    return orders.filter(o => o.clienteId === selectedCustomerId);
  }, [orders, selectedCustomerId]);

  const handleSave = (customer: Customer) => {
    onSaveCustomer(customer);
    setIsModalOpen(false);
    setCustomerToEdit(null);
    onNotify(customerToEdit ? 'Proveedor actualizado.' : 'Proveedor registrado.', 'success');
  };

  return (
    <div className="customers-page animate-fade-in">
      <div className="content-header">
        <div>
          <h1>Proveedores</h1>
          <p>Empresas a las que le compras bolsas y productos descartables</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => { setCustomerToEdit(null); setIsModalOpen(true); }}>
          <Plus size={20} /> Nuevo proveedor
        </button>
      </div>

      <div className="search-bar-inline glass-panel">
        <Search size={18} className="search-icon" />
        <input type="text" placeholder="Buscar por nombre, código o documento..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="customers-grid">
        <div className="table-container glass-panel">
          <table className="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Proveedor</th>
                <th>Documento</th>
                <th>Teléfono</th>
                <th>Pedidos</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(cliente => (
                <tr
                  key={cliente.id}
                  className={`${!cliente.activo ? 'inactive-row' : ''} ${selectedCustomerId === cliente.id ? 'row-selected' : ''}`}
                  onClick={() => setSelectedCustomerId(cliente.id)}
                >
                  <td>{cliente.codigo}</td>
                  <td className="font-medium">
                    {cliente.nombre}
                    {cliente.esGenerico && <span className="generic-badge">Genérico</span>}
                  </td>
                  <td>{cliente.documento}</td>
                  <td>{cliente.telefono}</td>
                  <td>{orders.filter(o => o.clienteId === cliente.id).length}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <div className="action-buttons flex gap-2">
                      <button type="button" className="icon-btn text-muted hover:text-primary p-1" style={{ width: '32px', height: '32px' }} onClick={() => { setCustomerToEdit(cliente); setIsModalOpen(true); }} title="Editar">
                        <Edit2 size={16} />
                      </button>
                      {cliente.activo && !cliente.esGenerico && (
                        <button type="button" className="icon-btn text-muted hover:text-danger p-1" style={{ width: '32px', height: '32px' }} onClick={() => onDeactivateCustomer(cliente.id)} title="Desactivar">
                          <Ban size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass-panel customer-orders-panel">
          <h2 className="panel-title">Pedidos al proveedor</h2>
          {selectedCustomerId === null ? (
            <p className="empty-state">Selecciona un proveedor para ver tus pedidos.</p>
          ) : pedidosCliente.length === 0 ? (
            <p className="empty-state">Este proveedor no tiene pedidos registrados.</p>
          ) : (
            <ul className="customer-orders-list">
              {pedidosCliente.map(pedido => (
                <li key={pedido.id}>
                  <div>
                    <strong>{pedido.id}</strong>
                    <span className={`status-badge ${pedido.estadoOperacion === 'Cancelado' ? 'danger' : pedido.estadoEntrega === 'Completado' ? 'success' : 'warning'}`}>
                      {pedido.estadoEntrega}
                    </span>
                  </div>
                  <p className="text-muted">{pedido.date} — S/ {pedido.total.toFixed(2)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <CustomerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        customerToEdit={customerToEdit}
        nextCodigo={nextCodigo}
      />
    </div>
  );
};

export default Customers;
