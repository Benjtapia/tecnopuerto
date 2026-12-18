import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcularCostoServicio,
  contarActivosPorTipo,
  siguienteEstado,
  validarCliente,
  validarEquipo,
  type Equipo,
} from './rules';

const clienteValido = {
  rut: '18452310-4',
  nombreCompleto: 'Matías Contreras Silva',
  telefono: '984512304',
};

const notebookBase: Equipo = {
  codigo: 'NBK1024',
  tipo: 'NOTEBOOK',
  marca: 'Lenovo',
  modelo: 'ThinkPad T14',
  anioFabricacion: 2022,
  diagnostico: 'Cambio de pasta térmica',
  estado: 'Ingresado',
  fechaIngreso: '2026-12-10',
  rutCliente: clienteValido.rut,
  pulgadasPantalla: 14.0,
  tipoAlmacenamiento: 'NVMe',
};

test('cálculo de costo por subtipo y sobrecarga de descuento', () => {
  assert.equal(calcularCostoServicio(notebookBase), 45000);
  assert.equal(calcularCostoServicio(notebookBase, 10), 40500);

  const notebookPequeno: Equipo = {
    ...notebookBase,
    pulgadasPantalla: 13.3,
    tipoAlmacenamiento: 'SSD',
  };
  assert.equal(calcularCostoServicio(notebookPequeno), 30000);

  const iphone512: Equipo = {
    codigo: 'SM-4510',
    tipo: 'SMARTPHONE',
    marca: 'Apple',
    modelo: 'iPhone 14',
    anioFabricacion: 2023,
    diagnostico: 'Cambio de batería',
    estado: 'Ingresado',
    fechaIngreso: '2026-12-12',
    rutCliente: clienteValido.rut,
    almacenamientoGb: 512,
    sistemaOperativo: 'iOS',
  };
  assert.equal(calcularCostoServicio(iphone512), 37000);

  const consolaHibrida: Equipo = {
    codigo: 'CNS0482',
    tipo: 'CONSOLA',
    marca: 'Nintendo',
    modelo: 'Switch OLED',
    anioFabricacion: 2023,
    diagnostico: 'Mantención de ventilador',
    estado: 'Ingresado',
    fechaIngreso: '2026-12-11',
    rutCliente: clienteValido.rut,
    edicion: 'Híbrida',
    cantidadControles: 2,
  };
  assert.equal(calcularCostoServicio(consolaHibrida), 47000);
});

test('secuencia estricta de estados', () => {
  assert.equal(siguienteEstado('Ingresado'), 'En diagnóstico');
  assert.equal(siguienteEstado('En diagnóstico'), 'Reparado');
  assert.equal(siguienteEstado('Reparado'), 'Entregado');
  assert.equal(siguienteEstado('Entregado'), null);
});

test('validación de cliente y formato de código por tipo', () => {
  assert.equal(validarCliente(clienteValido), null);
  assert.ok(validarCliente({ ...clienteValido, rut: '1234' }));
  assert.ok(validarCliente({ ...clienteValido, telefono: '812345678' }));

  assert.equal(validarEquipo(notebookBase, [], false, 2026), null);
  assert.ok(validarEquipo({ ...notebookBase, codigo: 'NB-1024' }, [], false, 2026));
  assert.ok(
    validarEquipo(
      {
        codigo: 'SM1234',
        tipo: 'SMARTPHONE',
        marca: 'Samsung',
        modelo: 'S24',
        anioFabricacion: 2024,
        diagnostico: 'Pantalla',
        estado: 'Ingresado',
        fechaIngreso: '2026-12-10',
        rutCliente: clienteValido.rut,
        almacenamientoGb: 256,
        sistemaOperativo: 'Android',
      },
      [],
      false,
      2026,
    ),
  );
});

test('límite de 3 equipos por cliente (R2) y capacidad de taller (R3)', () => {
  const tresEquipos: Equipo[] = [
    { ...notebookBase, codigo: 'NBK1001' },
    { ...notebookBase, codigo: 'NBK1002' },
    { ...notebookBase, codigo: 'NBK1003' },
  ];

  const cuartoError = validarEquipo(
    { ...notebookBase, codigo: 'NBK1004' },
    tresEquipos,
    false,
    2026,
  );
  assert.ok(cuartoError?.includes('máximo de 3 equipos'));

  const cincoConsolas: Equipo[] = [1, 2, 3, 4, 5].map((i) => ({
    codigo: `CNS000${i}`,
    tipo: 'CONSOLA',
    marca: 'Sony',
    modelo: 'PS5',
    anioFabricacion: 2022,
    diagnostico: 'HDMI',
    estado: 'Ingresado',
    fechaIngreso: '2026-12-10',
    rutCliente: `1900000${i}-1`,
    edicion: 'Sobremesa',
    cantidadControles: 1,
  }));

  const sextaConsolaError = validarEquipo(
    {
      ...cincoConsolas[0],
      codigo: 'CNS0006',
      rutCliente: '19000009-1',
    },
    cincoConsolas,
    false,
    2026,
  );
  assert.ok(sextaConsolaError?.includes('Capacidad máxima'));

  const conteos = contarActivosPorTipo([
    ...cincoConsolas,
    { ...cincoConsolas[0], codigo: 'CNS0099', estado: 'Entregado' },
  ]);
  assert.equal(conteos.CONSOLA, 5);
});
