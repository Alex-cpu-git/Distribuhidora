export interface DatosEmpresa {
  nombre: string;
  nombreLegal: string;
  ruc: string;
  direccion: string;
  telefono: string;
  email: string;
  moneda: string;
  igv: number;
}

const ClaveStorageConfig = 'distribuidora_amp_config';

export const DatosEmpresaPorDefecto: DatosEmpresa = {
  nombre: 'Distribuidora AMP',
  nombreLegal: 'DISTRIBUIDORA AMP',
  ruc: '20123456789',
  direccion: 'Av. Principal 123 - Zona Industrial',
  telefono: '(01) 555-1234',
  email: 'ventas@distribuidoraamp.com',
  moneda: 'PEN',
  igv: 18,
};

export function CargarDatosEmpresa(): DatosEmpresa {
  try {
    const guardado = localStorage.getItem(ClaveStorageConfig);
    if (!guardado) {
      return { ...DatosEmpresaPorDefecto };
    }
    const parseado = JSON.parse(guardado) as Partial<DatosEmpresa>;
    return { ...DatosEmpresaPorDefecto, ...parseado };
  } catch {
    return { ...DatosEmpresaPorDefecto };
  }
}

export function GuardarDatosEmpresa(datos: DatosEmpresa): void {
  localStorage.setItem(ClaveStorageConfig, JSON.stringify(datos));
}

/** Compatibilidad con imports existentes — leen del storage al llamarse */
export function ObtenerNombreEmpresa(): string {
  return CargarDatosEmpresa().nombre;
}

export function ObtenerNombreEmpresaLegal(): string {
  return CargarDatosEmpresa().nombreLegal;
}

export function ObtenerRucEmpresa(): string {
  return CargarDatosEmpresa().ruc;
}

export function ObtenerDireccionEmpresa(): string {
  return CargarDatosEmpresa().direccion;
}

export function ObtenerTelefonoEmpresa(): string {
  return CargarDatosEmpresa().telefono;
}

export function ObtenerEmailEmpresa(): string {
  return CargarDatosEmpresa().email;
}

// Alias legacy
export const NombreEmpresa = DatosEmpresaPorDefecto.nombre;
export const NombreEmpresaLegal = DatosEmpresaPorDefecto.nombreLegal;
export const RucEmpresa = DatosEmpresaPorDefecto.ruc;
export const DireccionEmpresa = DatosEmpresaPorDefecto.direccion;
export const TelefonoEmpresa = DatosEmpresaPorDefecto.telefono;
export const EmailEmpresa = DatosEmpresaPorDefecto.email;
