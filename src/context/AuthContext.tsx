import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { EsFirebaseConfigurado, ObtenerFirebaseAuth } from '../firebase/configuracionFirebase';

interface AuthContextValue {
  usuario: User | null;
  cargando: boolean;
  esFirebaseActivo: boolean;
  iniciarSesion: (email: string, password: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);
  const esFirebaseActivo = EsFirebaseConfigurado();

  useEffect(() => {
    if (!esFirebaseActivo) {
      setCargando(false);
      return undefined;
    }

    const auth = ObtenerFirebaseAuth();
    return onAuthStateChanged(auth, user => {
      setUsuario(user);
      setCargando(false);
    });
  }, [esFirebaseActivo]);

  const iniciarSesion = async (email: string, password: string) => {
    if (!esFirebaseActivo) {
      return;
    }
    const auth = ObtenerFirebaseAuth();
    await signInWithEmailAndPassword(auth, email, password);
  };

  const cerrarSesion = async () => {
    if (!esFirebaseActivo) {
      setUsuario(null);
      return;
    }
    const auth = ObtenerFirebaseAuth();
    await signOut(auth);
  };

  const value = useMemo(
    () => ({ usuario, cargando, esFirebaseActivo, iniciarSesion, cerrarSesion }),
    [usuario, cargando, esFirebaseActivo],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}
