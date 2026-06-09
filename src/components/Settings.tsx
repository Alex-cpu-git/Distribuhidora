import React, { useEffect, useState } from 'react';
import { Building2, Percent, Users, Tags, Save } from 'lucide-react';
import { useConfigEmpresa } from '../context/ConfigEmpresaContext';
import type { DatosEmpresa } from '../configEmpresa';
import './Settings.css';

interface SettingsProps {
  onNotify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const Settings: React.FC<SettingsProps> = ({ onNotify }) => {
  const { datos, guardarConfiguracion } = useConfigEmpresa();
  const [activeConfigTab, setActiveConfigTab] = useState<'empresa' | 'sistema'>('empresa');
  const [companyData, setCompanyData] = useState({
    nombre: datos.nombreLegal,
    ruc: datos.ruc,
    direccion: datos.direccion,
    telefono: datos.telefono,
    email: datos.email,
  });
  const [systemData, setSystemData] = useState({
    moneda: datos.moneda,
    igv: datos.igv,
  });

  useEffect(() => {
    setCompanyData({
      nombre: datos.nombreLegal,
      ruc: datos.ruc,
      direccion: datos.direccion,
      telefono: datos.telefono,
      email: datos.email,
    });
    setSystemData({
      moneda: datos.moneda,
      igv: datos.igv,
    });
  }, [datos]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const nombreGuardado = companyData.nombre.trim();
    const nuevosDatos: DatosEmpresa = {
      nombre: nombreGuardado,
      nombreLegal: nombreGuardado,
      ruc: companyData.ruc.trim(),
      direccion: companyData.direccion.trim(),
      telefono: companyData.telefono.trim(),
      email: companyData.email.trim(),
      moneda: systemData.moneda,
      igv: systemData.igv,
    };

    guardarConfiguracion(nuevosDatos);
    onNotify('Configuración guardada correctamente.', 'success');
  };

  return (
    <div className="settings-container animate-fade-in">
      <div className="content-header">
        <div>
          <h1>Configuración del Sistema</h1>
          <p>Ajusta los datos de tu empresa. Se guardan localmente y se usan en los PDF de pedidos.</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="settings-menu glass-panel">
          <button
            type="button"
            className={`settings-menu-item ${activeConfigTab === 'empresa' ? 'active' : ''}`}
            onClick={() => setActiveConfigTab('empresa')}
          >
            <Building2 size={20} />
            <span>Perfil de la Empresa</span>
          </button>
          <button
            type="button"
            className={`settings-menu-item ${activeConfigTab === 'sistema' ? 'active' : ''}`}
            onClick={() => setActiveConfigTab('sistema')}
          >
            <Percent size={20} />
            <span>Preferencias e Impuestos</span>
          </button>

          <div className="settings-divider" />

          <button type="button" className="settings-menu-item" onClick={() => onNotify('Próximamente: Gestión de Distribuidores', 'info')}>
            <Users size={20} />
            <span>Distribuidores</span>
          </button>
          <button type="button" className="settings-menu-item" onClick={() => onNotify('Próximamente: Gestión de Categorías', 'info')}>
            <Tags size={20} />
            <span>Categorías</span>
          </button>
        </div>

        <div className="settings-content glass-panel">
          <form onSubmit={handleSave}>
            {activeConfigTab === 'empresa' && (
              <div className="settings-section animate-fade-in">
                <h2>Datos de la Empresa</h2>
                <p className="text-muted mb-6">Esta información aparecerá en las solicitudes PDF y reportes.</p>

                <div className="form-grid">
                  <div className="input-group">
                    <label>Razón Social / Nombre</label>
                    <input
                      type="text"
                      className="input-field"
                      value={companyData.nombre}
                      onChange={e => setCompanyData({ ...companyData, nombre: e.target.value })}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label>R.U.C.</label>
                    <input
                      type="text"
                      className="input-field"
                      value={companyData.ruc}
                      onChange={e => setCompanyData({ ...companyData, ruc: e.target.value })}
                      required
                    />
                  </div>
                  <div className="input-group full-width">
                    <label>Dirección</label>
                    <input
                      type="text"
                      className="input-field"
                      value={companyData.direccion}
                      onChange={e => setCompanyData({ ...companyData, direccion: e.target.value })}
                    />
                  </div>
                  <div className="input-group">
                    <label>Teléfono</label>
                    <input
                      type="text"
                      className="input-field"
                      value={companyData.telefono}
                      onChange={e => setCompanyData({ ...companyData, telefono: e.target.value })}
                    />
                  </div>
                  <div className="input-group">
                    <label>Correo de contacto</label>
                    <input
                      type="email"
                      className="input-field"
                      value={companyData.email}
                      onChange={e => setCompanyData({ ...companyData, email: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeConfigTab === 'sistema' && (
              <div className="settings-section animate-fade-in">
                <h2>Preferencias del Sistema</h2>
                <p className="text-muted mb-6">Ajusta cómo se calculan y visualizan los montos.</p>

                <div className="form-grid">
                  <div className="input-group">
                    <label>Moneda Principal</label>
                    <select
                      className="input-field"
                      value={systemData.moneda}
                      onChange={e => setSystemData({ ...systemData, moneda: e.target.value })}
                    >
                      <option value="PEN">Soles (S/)</option>
                      <option value="USD">Dólares ($)</option>
                      <option value="EUR">Euros (€)</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Porcentaje de IGV / Impuesto (%)</label>
                    <input
                      type="number"
                      className="input-field"
                      value={systemData.igv}
                      onChange={e => setSystemData({ ...systemData, igv: Number(e.target.value) })}
                      min="0"
                      max="100"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="settings-actions">
              <button type="submit" className="btn btn-primary settings-save-btn">
                <Save size={20} />
                Guardar Cambios
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
