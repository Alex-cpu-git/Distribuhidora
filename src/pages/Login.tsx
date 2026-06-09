import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Lock, Mail, ArrowRight } from 'lucide-react';
import { useConfigEmpresa } from '../context/ConfigEmpresaContext';
import { useAuth } from '../context/AuthContext';
import '../components/ProtectedRoute.css';
import './Login.css';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { usuario, cargando, esFirebaseActivo, iniciarSesion } = useAuth();
  const { datos: datosEmpresa } = useConfigEmpresa();

  useEffect(() => {
    if (esFirebaseActivo && usuario) {
      navigate('/dashboard', { replace: true });
    }
  }, [esFirebaseActivo, usuario, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (esFirebaseActivo) {
        await iniciarSesion(email, password);
        navigate('/dashboard');
      } else {
        await new Promise(resolve => setTimeout(resolve, 600));
        navigate('/dashboard');
      }
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : 'No se pudo iniciar sesión. Verifica tus credenciales.';
      setError(mensaje);
    } finally {
      setIsLoading(false);
    }
  };

  if (esFirebaseActivo && cargando) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-card glass-panel">
          <p>Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="glass-panel login-card animate-fade-in">
        <div className="login-header">
          <div className="logo-container">
            <Package size={32} className="logo-icon" />
          </div>
          <h1>{datosEmpresa.nombre}</h1>
          <p>Sistema de inventario · Unidades: fardos, millares y cajas</p>
          {esFirebaseActivo ? (
            <span className="firebase-badge">Conectado a Firebase</span>
          ) : (
            <span className="firebase-badge">Modo local (sin Firebase)</span>
          )}
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label htmlFor="email">Correo Electrónico</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={20} />
              <input
                id="email"
                type="email"
                className="input-field with-icon"
                placeholder="admin@empresa.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">Contraseña</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                id="password"
                type="password"
                className="input-field with-icon"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="btn btn-primary login-btn" disabled={isLoading}>
            {isLoading ? 'Iniciando...' : (
              <>
                Iniciar Sesión
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
