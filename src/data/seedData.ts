import type { Cliente, Equipo } from '../domain/rules';

export const CLIENTES_INICIALES: Cliente[] = [
  {
    rut: '18452310-4',
    nombreCompleto: 'Matías Contreras Silva',
    telefono: '984512304',
  },
  {
    rut: '17903421-K',
    nombreCompleto: 'Valentina Muñoz Paredes',
    telefono: '973201845',
  },
  {
    rut: '20114892-7',
    nombreCompleto: 'Sebastián Araya López',
    telefono: '961487520',
  },
];

export const EQUIPOS_INICIALES: Equipo[] = [
  {
    codigo: 'NBK1024',
    tipo: 'NOTEBOOK',
    marca: 'Lenovo',
    modelo: 'ThinkPad T14',
    anioFabricacion: 2022,
    diagnostico: 'Limpieza interna y cambio de pasta térmica',
    estado: 'En diagnóstico',
    fechaIngreso: '2026-12-10',
    rutCliente: '18452310-4',
    pulgadasPantalla: 14.0,
    tipoAlmacenamiento: 'NVMe',
  },
  {
    codigo: 'SM-4510',
    tipo: 'SMARTPHONE',
    marca: 'Apple',
    modelo: 'iPhone 14',
    anioFabricacion: 2023,
    diagnostico: 'Reemplazo de batería degradada',
    estado: 'Ingresado',
    fechaIngreso: '2026-12-12',
    rutCliente: '17903421-K',
    almacenamientoGb: 256,
    sistemaOperativo: 'iOS',
  },
  {
    codigo: 'CNS0482',
    tipo: 'CONSOLA',
    marca: 'Sony',
    modelo: 'PlayStation 5',
    anioFabricacion: 2021,
    diagnostico: 'Falla en puerto HDMI y mantención general',
    estado: 'Reparado',
    fechaIngreso: '2026-12-08',
    rutCliente: '20114892-7',
    edicion: 'Sobremesa',
    cantidadControles: 2,
  },
  {
    codigo: 'SM-9021',
    tipo: 'SMARTPHONE',
    marca: 'Samsung',
    modelo: 'Galaxy S23',
    anioFabricacion: 2023,
    diagnostico: 'Cambio de módulo de pantalla',
    estado: 'Entregado',
    fechaIngreso: '2026-12-02',
    rutCliente: '18452310-4',
    almacenamientoGb: 512,
    sistemaOperativo: 'Android',
  },
];
