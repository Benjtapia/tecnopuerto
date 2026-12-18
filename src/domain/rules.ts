export type TipoEquipo = 'NOTEBOOK' | 'SMARTPHONE' | 'CONSOLA';
export type EstadoReparacion = 'Ingresado' | 'En diagnóstico' | 'Reparado' | 'Entregado';
export type TipoAlmacenamiento = 'SSD' | 'HDD' | 'NVMe';
export type SistemaOperativo = 'Android' | 'iOS';
export type EdicionConsola = 'Sobremesa' | 'Portátil' | 'Híbrida';

export interface Cliente {
  rut: string;
  nombreCompleto: string;
  telefono: string;
}

export interface EquipoBase {
  codigo: string;
  tipo: TipoEquipo;
  marca: string;
  modelo: string;
  anioFabricacion: number;
  diagnostico: string;
  estado: EstadoReparacion;
  fechaIngreso: string;
  rutCliente: string;
}

export interface Notebook extends EquipoBase {
  tipo: 'NOTEBOOK';
  pulgadasPantalla: number;
  tipoAlmacenamiento: TipoAlmacenamiento;
}

export interface Smartphone extends EquipoBase {
  tipo: 'SMARTPHONE';
  almacenamientoGb: number;
  sistemaOperativo: SistemaOperativo;
}

export interface Consola extends EquipoBase {
  tipo: 'CONSOLA';
  edicion: EdicionConsola;
  cantidadControles: number;
}

export type Equipo = Notebook | Smartphone | Consola;

export const ESTADOS_ORDEN: readonly EstadoReparacion[] = [
  'Ingresado',
  'En diagnóstico',
  'Reparado',
  'Entregado',
] as const;

export const MAX_EQUIPOS_POR_CLIENTE = 3;

export const CAPACIDAD_MAXIMA_TALLER: Record<TipoEquipo, number> = {
  NOTEBOOK: 8,
  SMARTPHONE: 10,
  CONSOLA: 5,
};

const PATRON_RUT = /^[0-9]{7,8}-[0-9Kk]$/;
const PATRON_TELEFONO = /^9[0-9]{8}$/;
const PATRON_CODIGO_NBK_CNS = /^[A-Z]{3}[0-9]{4}$/;
const PATRON_CODIGO_SMARTPHONE = /^[A-Z]{2}-[0-9]{4}$/;

export function siguienteEstado(estadoActual: EstadoReparacion): EstadoReparacion | null {
  const idx = ESTADOS_ORDEN.indexOf(estadoActual);
  if (idx === -1 || idx >= ESTADOS_ORDEN.length - 1) {
    return null;
  }
  return ESTADOS_ORDEN[idx + 1];
}

export function calcularCostoServicio(equipo: Equipo, porcentajeDescuento = 0): number {
  let costo = 0;

  if (equipo.tipo === 'NOTEBOOK') {
    costo = 35000;
    if (equipo.tipoAlmacenamiento === 'NVMe') {
      costo += 10000;
    } else if (equipo.pulgadasPantalla <= 13.5) {
      costo -= 5000;
    }
  } else if (equipo.tipo === 'SMARTPHONE') {
    costo = 25000;
    if (equipo.sistemaOperativo === 'iOS') {
      costo += 8000;
    }
    if (equipo.almacenamientoGb >= 512) {
      costo += 4000;
    }
  } else {
    costo = 30000 + equipo.cantidadControles * 5000;
    if (equipo.edicion === 'Híbrida') {
      costo += 7000;
    }
  }

  if (porcentajeDescuento > 0) {
    const descuentoNormalizado = Math.min(porcentajeDescuento, 50) / 100;
    return Math.round(costo * (1 - descuentoNormalizado));
  }

  return costo;
}

export function obtenerDetalleTecnico(equipo: Equipo): string {
  if (equipo.tipo === 'NOTEBOOK') {
    return `${equipo.pulgadasPantalla.toFixed(1)}" · ${equipo.tipoAlmacenamiento}`;
  }
  if (equipo.tipo === 'SMARTPHONE') {
    return `${equipo.almacenamientoGb} GB · ${equipo.sistemaOperativo}`;
  }
  return `${equipo.edicion} · ${equipo.cantidadControles} control(es)`;
}

export function validarCliente(cliente: Cliente): string | null {
  if (!PATRON_RUT.test(cliente.rut.trim())) {
    return 'El RUT debe tener formato 12345678-9.';
  }
  if (cliente.nombreCompleto.trim().length < 3) {
    return 'Ingrese el nombre completo del cliente.';
  }
  if (!PATRON_TELEFONO.test(cliente.telefono.trim())) {
    return 'El teléfono debe tener 9 dígitos iniciando con 9.';
  }
  return null;
}

export function validarEquipo(
  equipo: Equipo,
  equiposActuales: Equipo[],
  esEdicion: boolean,
  anioActual = new Date().getFullYear(),
): string | null {
  const codigo = equipo.codigo.trim().toUpperCase();

  if (equipo.tipo === 'SMARTPHONE') {
    if (!PATRON_CODIGO_SMARTPHONE.test(codigo)) {
      return 'El código de smartphone debe tener formato XX-1234 (ej. SM-4510).';
    }
  } else if (!PATRON_CODIGO_NBK_CNS.test(codigo)) {
    return 'El código debe tener 3 letras y 4 dígitos (ej. NBK1024 o CNS0482).';
  }

  if (!equipo.rutCliente) {
    return 'Debe asociar un cliente al equipo.';
  }
  if (!equipo.marca.trim()) {
    return 'La marca es obligatoria.';
  }
  if (!equipo.modelo.trim()) {
    return 'El modelo es obligatorio.';
  }
  if (
    !Number.isInteger(equipo.anioFabricacion) ||
    equipo.anioFabricacion < 2015 ||
    equipo.anioFabricacion > anioActual
  ) {
    return `El año de fabricación debe estar entre 2015 y ${anioActual}.`;
  }
  if (!equipo.diagnostico.trim()) {
    return 'Ingrese una descripción del problema o diagnóstico inicial.';
  }

  if (equipo.tipo === 'NOTEBOOK') {
    if (
      Number.isNaN(equipo.pulgadasPantalla) ||
      equipo.pulgadasPantalla < 11.0 ||
      equipo.pulgadasPantalla > 18.0
    ) {
      return 'La pantalla del notebook debe estar entre 11.0 y 18.0 pulgadas.';
    }
  } else if (equipo.tipo === 'SMARTPHONE') {
    if (
      !Number.isInteger(equipo.almacenamientoGb) ||
      equipo.almacenamientoGb < 32 ||
      equipo.almacenamientoGb > 1024
    ) {
      return 'El almacenamiento del smartphone debe estar entre 32 y 1024 GB.';
    }
  } else {
    if (
      !Number.isInteger(equipo.cantidadControles) ||
      equipo.cantidadControles < 0 ||
      equipo.cantidadControles > 4
    ) {
      return 'La cantidad de controles debe estar entre 0 y 4.';
    }
  }

  const existente = equiposActuales.find((item) => item.codigo === codigo);

  if (!esEdicion && existente) {
    return `El código ${codigo} ya se encuentra registrado.`;
  }

  const otrosEquipos = esEdicion
    ? equiposActuales.filter((item) => item.codigo !== codigo)
    : equiposActuales;

  const equiposDelCliente = otrosEquipos.filter(
    (item) => item.rutCliente === equipo.rutCliente,
  ).length;
  if (equiposDelCliente >= MAX_EQUIPOS_POR_CLIENTE) {
    return `El cliente ya alcanzó el máximo de ${MAX_EQUIPOS_POR_CLIENTE} equipos registrados.`;
  }

  if (equipo.estado !== 'Entregado') {
    const activosTipo = otrosEquipos.filter(
      (item) => item.tipo === equipo.tipo && item.estado !== 'Entregado',
    ).length;
    const maximo = CAPACIDAD_MAXIMA_TALLER[equipo.tipo];
    if (activosTipo >= maximo) {
      return `Capacidad máxima alcanzada para ${equipo.tipo.toLowerCase()} en taller (${maximo}).`;
    }
  }

  return null;
}

export function contarActivosPorTipo(equipos: Equipo[]): Record<TipoEquipo, number> {
  return {
    NOTEBOOK: equipos.filter((e) => e.tipo === 'NOTEBOOK' && e.estado !== 'Entregado').length,
    SMARTPHONE: equipos.filter((e) => e.tipo === 'SMARTPHONE' && e.estado !== 'Entregado').length,
    CONSOLA: equipos.filter((e) => e.tipo === 'CONSOLA' && e.estado !== 'Entregado').length,
  };
}

export function formatearPesoChileno(valor: number): string {
  return `$${valor.toLocaleString('es-CL')}`;
}
