import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Category, PresentacionUnidad } from '../types';
import { PresentacionesDisponibles } from '../inventarioDominio';
import './ProductModal.css';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: Category) => void;
  categoryToEdit?: Category | null;
  nextCodigo: string;
}

const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categoryToEdit,
  nextCodigo,
}) => {
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    presentacionIngreso: 'Fardo' as PresentacionUnidad,
    unidadControl: 'Fardo' as PresentacionUnidad,
  });

  useEffect(() => {
    if (categoryToEdit) {
      setFormData({
        codigo: categoryToEdit.codigo,
        nombre: categoryToEdit.nombre,
        presentacionIngreso: categoryToEdit.presentacionIngreso,
        unidadControl: categoryToEdit.unidadControl,
      });
    } else {
      setFormData({
        codigo: nextCodigo,
        nombre: '',
        presentacionIngreso: 'Fardo',
        unidadControl: 'Fardo',
      });
    }
  }, [categoryToEdit, isOpen, nextCodigo]);

  if (!isOpen) {
    return null;
  }

  const handlePresentacionChange = (presentacion: PresentacionUnidad) => {
    setFormData({
      ...formData,
      presentacionIngreso: presentacion,
      unidadControl: presentacion,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: categoryToEdit?.id ?? Date.now(),
      codigo: formData.codigo,
      nombre: formData.nombre,
      presentacionIngreso: formData.presentacionIngreso,
      unidadControl: formData.unidadControl,
      activa: categoryToEdit?.activa ?? true,
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel animate-fade-in">
        <div className="modal-header">
          <h2>{categoryToEdit ? 'Editar categoría' : 'Nueva categoría'}</h2>
          <button type="button" className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="input-group">
            <label>Código</label>
            <input
              type="text"
              className="input-field"
              value={formData.codigo}
              onChange={e => setFormData({ ...formData, codigo: e.target.value })}
              required
              disabled={Boolean(categoryToEdit)}
            />
          </div>
          <div className="input-group">
            <label>Nombre de categoría</label>
            <input
              type="text"
              className="input-field"
              value={formData.nombre}
              onChange={e => setFormData({ ...formData, nombre: e.target.value })}
              placeholder="Ej. Bolsas, Vasos"
              required
            />
          </div>
          <div className="input-group">
            <label>Presentación de ingreso / unidad de control</label>
            <select
              className="input-field"
              value={formData.presentacionIngreso}
              onChange={e => handlePresentacionChange(e.target.value as PresentacionUnidad)}
            >
              {PresentacionesDisponibles.map(presentacion => (
                <option key={presentacion} value={presentacion}>{presentacion}</option>
              ))}
            </select>
            <span className="input-hint">
              Fardo, millar y caja son unidades de control del inventario, no categorías de producto.
            </span>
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

export default CategoryModal;
