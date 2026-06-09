import React, { useState } from 'react';
import { Plus, Edit2, Ban } from 'lucide-react';
import type { Category } from '../types';
import CategoryModal from './CategoryModal';
import './Categories.css';

interface CategoriesProps {
  categories: Category[];
  onSaveCategory: (category: Category) => void;
  onDeactivateCategory: (id: number) => void;
  onNotify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const Categories: React.FC<CategoriesProps> = ({
  categories,
  onSaveCategory,
  onDeactivateCategory,
  onNotify,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);

  const activeCategories = categories.filter(categoria => categoria.activa);
  const nextCodigo = `CAT-${(categories.length + 1).toString().padStart(3, '0')}`;

  const handleOpenNew = () => {
    setCategoryToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    setCategoryToEdit(category);
    setIsModalOpen(true);
  };

  const handleSave = (category: Category) => {
    onSaveCategory(category);
    setIsModalOpen(false);
    setCategoryToEdit(null);
    onNotify(categoryToEdit ? 'Categoría actualizada.' : 'Categoría registrada.', 'success');
  };

  return (
    <div className="categories-container animate-fade-in">
      <div className="content-header">
        <div>
          <h1>Categorías</h1>
          <p>Clasificación de productos. La presentación (fardo, millar o caja) es la unidad de control del inventario.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenNew}>
          <Plus size={20} />
          Nueva categoría
        </button>
      </div>

      <div className="table-container glass-panel categories-table">
        <table className="data-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Categoría</th>
              <th>Presentación ingreso</th>
              <th>Unidad control</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(categoria => (
              <tr key={categoria.id} className={!categoria.activa ? 'inactive-row' : ''}>
                <td>{categoria.codigo}</td>
                <td className="font-medium">{categoria.nombre}</td>
                <td><span className="presentacion-badge">{categoria.presentacionIngreso}</span></td>
                <td><span className="presentacion-badge">{categoria.unidadControl}</span></td>
                <td>
                  <span className={`status-badge ${categoria.activa ? 'success' : 'warning'}`}>
                    {categoria.activa ? 'Activa' : 'Inactiva'}
                  </span>
                </td>
                <td>
                  <div className="action-buttons flex gap-2">
                    <button
                      type="button"
                      className="icon-btn text-muted hover:text-white p-1"
                      style={{ width: '32px', height: '32px' }}
                      onClick={() => handleOpenEdit(categoria)}
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                    {categoria.activa && (
                      <button
                        type="button"
                        className="icon-btn text-muted hover:text-danger p-1"
                        style={{ width: '32px', height: '32px' }}
                        onClick={() => onDeactivateCategory(categoria.id)}
                        title="Desactivar"
                      >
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

      <p className="text-muted mt-4">
        Categorías activas: {activeCategories.length} · Total registradas: {categories.length}
      </p>

      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        categoryToEdit={categoryToEdit}
        nextCodigo={nextCodigo}
      />
    </div>
  );
};

export default Categories;
