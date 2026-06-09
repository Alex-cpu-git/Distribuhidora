import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Category, PresentacionUnidad, Product } from '../types';
import {
  CalcularEstadoStock,
  GenerarCodigoProducto,
  ObtenerCategoriaPorId,
  ObtenerEtiquetaUnidad,
  ObtenerPresentacionPorCategoria,
  PresentacionesDisponibles,
} from '../inventarioDominio';
import { AlmacenPrincipalId } from '../datosIniciales';
import './ProductModal.css';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
  productToEdit?: Product | null;
  categories: Category[];
  existingProducts: Product[];
}

const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  productToEdit,
  categories,
  existingProducts,
}) => {
  const activeCategories = categories.filter(categoria => categoria.activa);

  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    categoriaId: activeCategories[0]?.id ?? 1,
    presentacion: 'Fardo' as PresentacionUnidad,
    stock: 0,
    precioCompra: 0,
    precioVenta: 0,
    stockMinimo: 5,
  });

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        codigo: productToEdit.codigo,
        nombre: productToEdit.nombre,
        categoriaId: productToEdit.categoriaId,
        presentacion: productToEdit.presentacion,
        stock: productToEdit.stock,
        precioCompra: productToEdit.precioCompra,
        precioVenta: productToEdit.precioVenta,
        stockMinimo: productToEdit.stockMinimo,
      });
    } else if (activeCategories[0]) {
      const categoria = activeCategories[0];
      const codigo = GenerarCodigoProducto(
        categoria.codigo,
        existingProducts.map(p => p.codigo),
      );
      setFormData({
        codigo,
        nombre: '',
        categoriaId: categoria.id,
        presentacion: ObtenerPresentacionPorCategoria(categoria),
        stock: 0,
        precioCompra: 0,
        precioVenta: 0,
        stockMinimo: 5,
      });
    }
  }, [productToEdit, isOpen, categories, existingProducts]);

  if (!isOpen) {
    return null;
  }

  const handleCategoriaChange = (categoriaId: number) => {
    const categoria = ObtenerCategoriaPorId(categories, categoriaId);
    if (!categoria) {
      return;
    }

    const actualizacion: typeof formData = {
      ...formData,
      categoriaId,
      presentacion: ObtenerPresentacionPorCategoria(categoria),
    };

    if (!productToEdit) {
      actualizacion.codigo = GenerarCodigoProducto(
        categoria.codigo,
        existingProducts.map(p => p.codigo),
      );
    }

    setFormData(actualizacion);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const categoria = ObtenerCategoriaPorId(categories, formData.categoriaId);
    if (!categoria) {
      return;
    }

    const stock = Number(formData.stock);

    onSave({
      id: productToEdit?.id ?? Date.now(),
      codigo: formData.codigo,
      nombre: formData.nombre,
      categoriaId: formData.categoriaId,
      presentacion: formData.presentacion,
      stock,
      precioCompra: Number(formData.precioCompra),
      precioVenta: Number(formData.precioVenta),
      stockMinimo: Number(formData.stockMinimo),
      activo: productToEdit?.activo ?? true,
      almacenId: productToEdit?.almacenId ?? AlmacenPrincipalId,
      estado: CalcularEstadoStock(stock, Number(formData.stockMinimo)),
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel animate-fade-in modal-content-wide">
        <div className="modal-header">
          <h2>{productToEdit ? 'Editar producto' : 'Registrar producto'}</h2>
          <button type="button" className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid-modal">
            <div className="input-group">
              <label>Código</label>
              <input
                type="text"
                className="input-field"
                value={formData.codigo}
                onChange={e => setFormData({ ...formData, codigo: e.target.value })}
                required
                disabled={Boolean(productToEdit)}
              />
            </div>
            <div className="input-group">
              <label>Categoría</label>
              <select
                className="input-field"
                value={formData.categoriaId}
                onChange={e => handleCategoriaChange(Number(e.target.value))}
              >
                {activeCategories.map(categoria => (
                  <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
                ))}
              </select>
            </div>
            <div className="input-group full-width">
              <label>Nombre del producto</label>
              <input
                type="text"
                className="input-field"
                value={formData.nombre}
                onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                placeholder="Ej. Bolsa negra 16x24"
                required
              />
            </div>
            <div className="input-group">
              <label>Presentación (unidad de control)</label>
              <select
                className="input-field"
                value={formData.presentacion}
                onChange={e =>
                  setFormData({
                    ...formData,
                    presentacion: e.target.value as PresentacionUnidad,
                  })
                }
              >
                {PresentacionesDisponibles.map(presentacion => (
                  <option key={presentacion} value={presentacion}>{presentacion}</option>
                ))}
              </select>
              <span className="input-hint">
                Por defecto usa la de la categoría; puedes elegir fardo, millar o caja.
              </span>
            </div>
            <div className="input-group">
              <label>Stock ({ObtenerEtiquetaUnidad(formData.presentacion, true)})</label>
              <input
                type="number"
                className="input-field"
                value={formData.stock}
                onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
                required
                min="0"
              />
            </div>
            <div className="input-group">
              <label>Stock mínimo</label>
              <input
                type="number"
                className="input-field"
                value={formData.stockMinimo}
                onChange={e => setFormData({ ...formData, stockMinimo: Number(e.target.value) })}
                required
                min="0"
              />
            </div>
            <div className="input-group">
              <label>Precio de compra (S/)</label>
              <input
                type="number"
                step="0.01"
                className="input-field"
                value={formData.precioCompra}
                onChange={e => setFormData({ ...formData, precioCompra: Number(e.target.value) })}
                required
                min="0"
              />
            </div>
            <div className="input-group">
              <label>Precio de venta (S/ por {ObtenerEtiquetaUnidad(formData.presentacion)})</label>
              <input
                type="number"
                step="0.01"
                className="input-field"
                value={formData.precioVenta}
                onChange={e => setFormData({ ...formData, precioVenta: Number(e.target.value) })}
                required
                min="0"
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">
              {productToEdit ? 'Guardar cambios' : 'Registrar producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;
