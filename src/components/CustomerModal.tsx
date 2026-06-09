import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Customer } from '../types';
import './ProductModal.css';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: Customer) => void;
  customerToEdit?: Customer | null;
  nextCodigo: string;
}

const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  onSave,
  customerToEdit,
  nextCodigo,
}) => {
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    documento: '',
    telefono: '',
    email: '',
  });

  useEffect(() => {
    if (customerToEdit) {
      setFormData({
        codigo: customerToEdit.codigo,
        nombre: customerToEdit.nombre,
        documento: customerToEdit.documento,
        telefono: customerToEdit.telefono,
        email: customerToEdit.email,
      });
    } else {
      setFormData({ codigo: nextCodigo, nombre: '', documento: '', telefono: '', email: '' });
    }
  }, [customerToEdit, isOpen, nextCodigo]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: customerToEdit?.id ?? Date.now(),
      codigo: formData.codigo,
      nombre: formData.nombre,
      documento: formData.documento,
      telefono: formData.telefono,
      email: formData.email,
      activo: customerToEdit?.activo ?? true,
      esGenerico: customerToEdit?.esGenerico ?? false,
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel animate-fade-in">
        <div className="modal-header">
          <h2>{customerToEdit ? 'Editar proveedor' : 'Nuevo proveedor'}</h2>
          <button type="button" className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="input-group">
            <label>Código</label>
            <input type="text" className="input-field" value={formData.codigo} disabled={Boolean(customerToEdit?.esGenerico)} onChange={e => setFormData({ ...formData, codigo: e.target.value })} required />
          </div>
          <div className="input-group">
            <label>Nombre / Razón social</label>
            <input type="text" className="input-field" value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} required disabled={Boolean(customerToEdit?.esGenerico)} />
          </div>
          <div className="input-group">
            <label>Documento (RUC/DNI)</label>
            <input type="text" className="input-field" value={formData.documento} onChange={e => setFormData({ ...formData, documento: e.target.value })} />
          </div>
          <div className="input-group">
            <label>Teléfono</label>
            <input type="text" className="input-field" value={formData.telefono} onChange={e => setFormData({ ...formData, telefono: e.target.value })} />
          </div>
          <div className="input-group">
            <label>Correo</label>
            <input type="email" className="input-field" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerModal;
