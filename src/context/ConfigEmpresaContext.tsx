import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  CargarDatosEmpresa,
  GuardarDatosEmpresa,
  type DatosEmpresa,
} from '../configEmpresa';

interface ConfigEmpresaContextValue {
  datos: DatosEmpresa;
  guardarConfiguracion: (datos: DatosEmpresa) => void;
}

const ConfigEmpresaContext = createContext<ConfigEmpresaContextValue | null>(null);

export function ConfigEmpresaProvider({ children }: { children: ReactNode }) {
  const [datos, setDatos] = useState<DatosEmpresa>(() => CargarDatosEmpresa());

  const guardarConfiguracion = useCallback((nuevosDatos: DatosEmpresa) => {
    GuardarDatosEmpresa(nuevosDatos);
    setDatos(nuevosDatos);
  }, []);

  const value = useMemo(
    () => ({ datos, guardarConfiguracion }),
    [datos, guardarConfiguracion],
  );

  return (
    <ConfigEmpresaContext.Provider value={value}>{children}</ConfigEmpresaContext.Provider>
  );
}

export function useConfigEmpresa(): ConfigEmpresaContextValue {
  const ctx = useContext(ConfigEmpresaContext);
  if (!ctx) {
    throw new Error('useConfigEmpresa debe usarse dentro de ConfigEmpresaProvider');
  }
  return ctx;
}
