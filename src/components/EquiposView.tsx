import { useMemo, useState } from 'react';
import { ArrowRight, Laptop, Plus, Search, Smartphone as SmartphoneIcon, Gamepad2, Trash2 } from 'lucide-react';
import {
  CAPACIDAD_MAXIMA_TALLER,
  ESTADOS_ORDEN,
  calcularCostoServicio,
  contarActivosPorTipo,
  formatearPesoChileno,
  obtenerDetalleTecnico,
  siguienteEstado,
  validarEquipo,
  type Cliente,
  type EdicionConsola,
  type Equipo,
  type EstadoReparacion,
  type SistemaOperativo,
  type TipoAlmacenamiento,
  type TipoEquipo,
} from '../domain/rules';

interface EquiposViewProps {
  equipos: Equipo[];
  clientes: Cliente[];
  onGuardarEquipo: (equipo: Equipo, esEdicion: boolean) => void;
  onAvanzarEstado: (codigo: string) => void;
  onEliminarEquipo: (codigo: string) => void;
  onIrAClientes: () => void;
}

const ETIQUETA_TIPO: Record<TipoEquipo, string> = {
  NOTEBOOK: 'Notebook',
  SMARTPHONE: 'Smartphone',
  CONSOLA: 'Consola',
};

const ESTILO_ESTADO: Record<EstadoReparacion, string> = {
  Ingresado: 'text-slate-700',
  'En diagnóstico': 'text-amber-700',
  Reparado: 'text-teal-700',
  Entregado: 'text-emerald-700',
};

export function EquiposView({
  equipos,
  clientes,
  onGuardarEquipo,
  onAvanzarEstado,
  onEliminarEquipo,
  onIrAClientes,
}: EquiposViewProps) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<'TODOS' | TipoEquipo>('TODOS');
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | EstadoReparacion>('TODOS');
  const [codigoSeleccionado, setCodigoSeleccionado] = useState<string | null>(null);
  const [confirmandoEliminar, setConfirmandoEliminar] = useState<string | null>(null);
  const [descuentoSimulado, setDescuentoSimulado] = useState<number>(0);

  const [modoEdicion, setModoEdicion] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [tipo, setTipo] = useState<TipoEquipo>('NOTEBOOK');
  const [rutCliente, setRutCliente] = useState(clientes[0]?.rut ?? '');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [anioFabricacion, setAnioFabricacion] = useState('2024');
  const [estado, setEstado] = useState<EstadoReparacion>('Ingresado');
  const [diagnostico, setDiagnostico] = useState('');

  const [pulgadasPantalla, setPulgadasPantalla] = useState('14.0');
  const [tipoAlmacenamiento, setTipoAlmacenamiento] = useState<TipoAlmacenamiento>('SSD');
  const [almacenamientoGb, setAlmacenamientoGb] = useState('256');
  const [sistemaOperativo, setSistemaOperativo] = useState<SistemaOperativo>('Android');
  const [edicionConsola, setEdicionConsola] = useState<EdicionConsola>('Sobremesa');
  const [cantidadControles, setCantidadControles] = useState('1');

  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);

  const mapaClientes = useMemo(() => {
    const mapa = new Map<string, Cliente>();
    for (const c of clientes) {
      mapa.set(c.rut, c);
    }
    return mapa;
  }, [clientes]);

  const activosPorTipo = useMemo(() => contarActivosPorTipo(equipos), [equipos]);

  const totalEstimadoActivos = useMemo(
    () =>
      equipos
        .filter((e) => e.estado !== 'Entregado')
        .reduce((acc, eq) => acc + calcularCostoServicio(eq), 0),
    [equipos],
  );

  const equiposFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return equipos.filter((eq) => {
      const cli = mapaClientes.get(eq.rutCliente);
      const coincideTexto =
        !q ||
        eq.codigo.toLowerCase().includes(q) ||
        eq.marca.toLowerCase().includes(q) ||
        eq.modelo.toLowerCase().includes(q) ||
        eq.rutCliente.toLowerCase().includes(q) ||
        (cli?.nombreCompleto.toLowerCase().includes(q) ?? false);
      const coincideTipo = filtroTipo === 'TODOS' || eq.tipo === filtroTipo;
      const coincideEstado = filtroEstado === 'TODOS' || eq.estado === filtroEstado;
      return coincideTexto && coincideTipo && coincideEstado;
    });
  }, [equipos, busqueda, filtroTipo, filtroEstado, mapaClientes]);

  const equipoBorrador = useMemo((): Equipo => {
    const anio = Number.parseInt(anioFabricacion, 10) || 2024;
    const base = {
      codigo: codigo.trim().toUpperCase(),
      marca: marca.trim(),
      modelo: modelo.trim(),
      anioFabricacion: anio,
      diagnostico: diagnostico.trim(),
      estado,
      fechaIngreso:
        equipos.find((e) => e.codigo === codigoSeleccionado)?.fechaIngreso ??
        new Date().toISOString().slice(0, 10),
      rutCliente: rutCliente || clientes[0]?.rut || '',
    };

    if (tipo === 'NOTEBOOK') {
      return {
        ...base,
        tipo: 'NOTEBOOK',
        pulgadasPantalla: Number.parseFloat(pulgadasPantalla.replace(',', '.')) || 14.0,
        tipoAlmacenamiento,
      };
    }
    if (tipo === 'SMARTPHONE') {
      return {
        ...base,
        tipo: 'SMARTPHONE',
        almacenamientoGb: Number.parseInt(almacenamientoGb, 10) || 128,
        sistemaOperativo,
      };
    }
    return {
      ...base,
      tipo: 'CONSOLA',
      edicion: edicionConsola,
      cantidadControles: Number.parseInt(cantidadControles, 10) || 0,
    };
  }, [
    codigo,
    tipo,
    rutCliente,
    clientes,
    marca,
    modelo,
    anioFabricacion,
    estado,
    diagnostico,
    pulgadasPantalla,
    tipoAlmacenamiento,
    almacenamientoGb,
    sistemaOperativo,
    edicionConsola,
    cantidadControles,
    equipos,
    codigoSeleccionado,
  ]);

  const costoEstimadoPreview = calcularCostoServicio(equipoBorrador, descuentoSimulado);

  const cargarParaEditar = (eq: Equipo) => {
    setCodigoSeleccionado(eq.codigo);
    setConfirmandoEliminar(null);
    setModoEdicion(true);
    setCodigo(eq.codigo);
    setTipo(eq.tipo);
    setRutCliente(eq.rutCliente);
    setMarca(eq.marca);
    setModelo(eq.modelo);
    setAnioFabricacion(String(eq.anioFabricacion));
    setEstado(eq.estado);
    setDiagnostico(eq.diagnostico);
    setErrorFormulario(null);

    if (eq.tipo === 'NOTEBOOK') {
      setPulgadasPantalla(String(eq.pulgadasPantalla));
      setTipoAlmacenamiento(eq.tipoAlmacenamiento);
    } else if (eq.tipo === 'SMARTPHONE') {
      setAlmacenamientoGb(String(eq.almacenamientoGb));
      setSistemaOperativo(eq.sistemaOperativo);
    } else {
      setEdicionConsola(eq.edicion);
      setCantidadControles(String(eq.cantidadControles));
    }
  };

  const limpiarFormulario = () => {
    setCodigoSeleccionado(null);
    setConfirmandoEliminar(null);
    setModoEdicion(false);
    setCodigo('');
    setTipo('NOTEBOOK');
    setRutCliente(clientes[0]?.rut ?? '');
    setMarca('');
    setModelo('');
    setAnioFabricacion('2024');
    setEstado('Ingresado');
    setDiagnostico('');
    setPulgadasPantalla('14.0');
    setTipoAlmacenamiento('SSD');
    setAlmacenamientoGb('256');
    setSistemaOperativo('Android');
    setEdicionConsola('Sobremesa');
    setCantidadControles('1');
    setErrorFormulario(null);
  };

  const manejarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validarEquipo(equipoBorrador, equipos, modoEdicion);
    if (error) {
      setErrorFormulario(error);
      return;
    }
    onGuardarEquipo(equipoBorrador, modoEdicion);
    limpiarFormulario();
  };

  const equipoSeleccionado = equipos.find((e) => e.codigo === codigoSeleccionado) ?? null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Notebooks en taller</span>
            <Laptop className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums font-display">
            {activosPorTipo.NOTEBOOK}
            <span className="text-sm font-normal text-slate-400">
              {' '}
              / {CAPACIDAD_MAXIMA_TALLER.NOTEBOOK}
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Smartphones en taller</span>
            <SmartphoneIcon className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums font-display">
            {activosPorTipo.SMARTPHONE}
            <span className="text-sm font-normal text-slate-400">
              {' '}
              / {CAPACIDAD_MAXIMA_TALLER.SMARTPHONE}
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Consolas en taller</span>
            <Gamepad2 className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums font-display">
            {activosPorTipo.CONSOLA}
            <span className="text-sm font-normal text-slate-400">
              {' '}
              / {CAPACIDAD_MAXIMA_TALLER.CONSOLA}
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Estimado activo</span>
          </div>
          <p className="mt-1.5 text-2xl font-semibold text-teal-700 tabular-nums font-display">
            {formatearPesoChileno(totalEstimadoActivos)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Buscar equipos"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por código, marca, modelo o cliente..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                aria-label="Filtrar por tipo"
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value as 'TODOS' | TipoEquipo)}
                className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
              >
                <option value="TODOS">Todos los tipos</option>
                <option value="NOTEBOOK">Notebook</option>
                <option value="SMARTPHONE">Smartphone</option>
                <option value="CONSOLA">Consola</option>
              </select>

              <select
                aria-label="Filtrar por estado"
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value as 'TODOS' | EstadoReparacion)}
                className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
              >
                <option value="TODOS">Todos los estados</option>
                {ESTADOS_ORDEN.map((est) => (
                  <option key={est} value={est}>
                    {est}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th scope="col" className="py-2.5 px-3">Código</th>
                  <th scope="col" className="py-2.5 px-2.5">Equipo</th>
                  <th scope="col" className="py-2.5 px-2.5">Detalle técnico</th>
                  <th scope="col" className="py-2.5 px-2.5">Cliente</th>
                  <th scope="col" className="py-2.5 px-2.5">Estado</th>
                  <th scope="col" className="py-2.5 px-3 text-right">Costo est.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {equiposFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-4 text-center text-slate-500">
                      <p>No hay equipos que coincidan con el filtro aplicado.</p>
                      {(busqueda || filtroTipo !== 'TODOS' || filtroEstado !== 'TODOS') && (
                        <button
                          type="button"
                          onClick={() => {
                            setBusqueda('');
                            setFiltroTipo('TODOS');
                            setFiltroEstado('TODOS');
                          }}
                          className="mt-2 text-sm font-medium text-teal-700 hover:underline whitespace-nowrap"
                        >
                          Limpiar filtros
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  equiposFiltrados.map((eq) => {
                    const seleccionado = eq.codigo === codigoSeleccionado;
                    const cli = mapaClientes.get(eq.rutCliente);
                    return (
                      <tr
                        key={eq.codigo}
                        onClick={() => cargarParaEditar(eq)}
                        className={`cursor-pointer transition-colors ${
                          seleccionado ? 'bg-teal-50/60' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
                          {eq.codigo}
                        </td>
                        <td className="py-2.5 px-2.5">
                          <div className="font-medium text-slate-900 whitespace-nowrap">
                            {eq.marca} {eq.modelo}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                            {ETIQUETA_TIPO[eq.tipo]} · {eq.anioFabricacion}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 text-xs text-slate-600 whitespace-nowrap">
                          {obtenerDetalleTecnico(eq)}
                        </td>
                        <td className="py-2.5 px-2.5">
                          <div className="text-slate-800 whitespace-nowrap">{cli?.nombreCompleto ?? eq.rutCliente}</div>
                          <div className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                            {eq.rutCliente}
                          </div>
                        </td>
                        <td className={`py-2.5 px-2.5 font-medium whitespace-nowrap ${ESTILO_ESTADO[eq.estado]}`}>
                          {eq.estado}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                          {formatearPesoChileno(calcularCostoServicio(eq))}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!equipoSeleccionado || siguienteEstado(equipoSeleccionado.estado) === null}
                onClick={() => {
                  if (!equipoSeleccionado) return;
                  const prox = siguienteEstado(equipoSeleccionado.estado);
                  onAvanzarEstado(equipoSeleccionado.codigo);
                  if (prox && modoEdicion) {
                    setEstado(prox);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-slate-300 text-slate-800 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                {equipoSeleccionado && siguienteEstado(equipoSeleccionado.estado)
                  ? `Pasar a ${siguienteEstado(equipoSeleccionado.estado)}`
                  : 'Avanzar estado'}
              </button>

              {equipoSeleccionado && confirmandoEliminar !== equipoSeleccionado.codigo && (
                <button
                  type="button"
                  onClick={() => setConfirmandoEliminar(equipoSeleccionado.codigo)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-rose-200 text-rose-700 rounded-md hover:bg-rose-50 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Eliminar
                </button>
              )}

              {equipoSeleccionado && confirmandoEliminar === equipoSeleccionado.codigo && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onEliminarEquipo(equipoSeleccionado.codigo);
                      setConfirmandoEliminar(null);
                      limpiarFormulario();
                    }}
                    className="px-3.5 py-2 text-xs font-medium bg-rose-600 text-white rounded-md hover:bg-rose-700 whitespace-nowrap shrink-0"
                  >
                    Confirmar eliminación
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmandoEliminar(null)}
                    className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600">
              <label htmlFor="descuento-sim">Descuento servicio (%):</label>
              <input
                id="descuento-sim"
                type="number"
                min={0}
                max={50}
                value={descuentoSimulado}
                onChange={(e) => setDescuentoSimulado(Math.max(0, Math.min(50, Number(e.target.value) || 0)))}
                className="w-16 px-2 py-1 text-xs font-mono tabular-nums border border-slate-200 rounded bg-white"
              />
            </div>
          </div>
        </section>

        <aside className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900 font-display">
              {modoEdicion ? `Editar orden ${codigo}` : 'Ingreso de equipo'}
            </h2>
            <button
              type="button"
              onClick={limpiarFormulario}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Nuevo
            </button>
          </div>

          <form onSubmit={manejarSubmit} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="eq-codigo" className="block text-xs font-medium text-slate-700 mb-1">
                  Código de orden
                </label>
                <input
                  id="eq-codigo"
                  type="text"
                  disabled={modoEdicion}
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                  placeholder={tipo === 'SMARTPHONE' ? 'SM-4510' : 'NBK1024'}
                  className="w-full px-3 py-2 text-sm font-mono uppercase bg-white border border-slate-200 rounded-md disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                />
              </div>

              <div>
                <label htmlFor="eq-tipo" className="block text-xs font-medium text-slate-700 mb-1">
                  Tipo de equipo
                </label>
                <select
                  id="eq-tipo"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as TipoEquipo)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                >
                  <option value="NOTEBOOK">Notebook</option>
                  <option value="SMARTPHONE">Smartphone</option>
                  <option value="CONSOLA">Consola</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="eq-cliente" className="block text-xs font-medium text-slate-700">
                  Cliente responsable
                </label>
                <button
                  type="button"
                  onClick={onIrAClientes}
                  className="text-xs text-teal-700 hover:underline whitespace-nowrap"
                >
                  Ver clientes
                </button>
              </div>
              <select
                id="eq-cliente"
                value={rutCliente}
                onChange={(e) => setRutCliente(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
              >
                {clientes.map((c) => (
                  <option key={c.rut} value={c.rut}>
                    {c.nombreCompleto} ({c.rut})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="eq-marca" className="block text-xs font-medium text-slate-700 mb-1">
                  Marca
                </label>
                <input
                  id="eq-marca"
                  type="text"
                  value={marca}
                  onChange={(e) => setMarca(e.target.value)}
                  placeholder="Lenovo, Apple..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                />
              </div>

              <div>
                <label htmlFor="eq-modelo" className="block text-xs font-medium text-slate-700 mb-1">
                  Modelo
                </label>
                <input
                  id="eq-modelo"
                  type="text"
                  value={modelo}
                  onChange={(e) => setModelo(e.target.value)}
                  placeholder="ThinkPad T14..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="eq-anio" className="block text-xs font-medium text-slate-700 mb-1">
                  Año fabricación
                </label>
                <input
                  id="eq-anio"
                  type="number"
                  value={anioFabricacion}
                  onChange={(e) => setAnioFabricacion(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                />
              </div>

              <div>
                <label htmlFor="eq-estado" className="block text-xs font-medium text-slate-700 mb-1">
                  Estado actual
                </label>
                <select
                  id="eq-estado"
                  value={estado}
                  onChange={(e) => setEstado(e.target.value as EstadoReparacion)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                >
                  {ESTADOS_ORDEN.map((est) => (
                    <option key={est} value={est}>
                      {est}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {tipo === 'NOTEBOOK' && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label htmlFor="nb-pulgadas" className="block text-xs font-medium text-slate-700 mb-1">
                    Pantalla (pulgadas)
                  </label>
                  <input
                    id="nb-pulgadas"
                    type="number"
                    step="0.1"
                    value={pulgadasPantalla}
                    onChange={(e) => setPulgadasPantalla(e.target.value)}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                  />
                </div>
                <div>
                  <label htmlFor="nb-disco" className="block text-xs font-medium text-slate-700 mb-1">
                    Almacenamiento
                  </label>
                  <select
                    id="nb-disco"
                    value={tipoAlmacenamiento}
                    onChange={(e) => setTipoAlmacenamiento(e.target.value as TipoAlmacenamiento)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                  >
                    <option value="SSD">SSD</option>
                    <option value="HDD">HDD</option>
                    <option value="NVMe">NVMe</option>
                  </select>
                </div>
              </div>
            )}

            {tipo === 'SMARTPHONE' && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label htmlFor="sm-gb" className="block text-xs font-medium text-slate-700 mb-1">
                    Capacidad (GB)
                  </label>
                  <input
                    id="sm-gb"
                    type="number"
                    value={almacenamientoGb}
                    onChange={(e) => setAlmacenamientoGb(e.target.value)}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                  />
                </div>
                <div>
                  <label htmlFor="sm-so" className="block text-xs font-medium text-slate-700 mb-1">
                    Sistema operativo
                  </label>
                  <select
                    id="sm-so"
                    value={sistemaOperativo}
                    onChange={(e) => setSistemaOperativo(e.target.value as SistemaOperativo)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                  >
                    <option value="Android">Android</option>
                    <option value="iOS">iOS</option>
                  </select>
                </div>
              </div>
            )}

            {tipo === 'CONSOLA' && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label htmlFor="co-edicion" className="block text-xs font-medium text-slate-700 mb-1">
                    Edición
                  </label>
                  <select
                    id="co-edicion"
                    value={edicionConsola}
                    onChange={(e) => setEdicionConsola(e.target.value as EdicionConsola)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                  >
                    <option value="Sobremesa">Sobremesa</option>
                    <option value="Portátil">Portátil</option>
                    <option value="Híbrida">Híbrida</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="co-controles" className="block text-xs font-medium text-slate-700 mb-1">
                    Controles (0 a 4)
                  </label>
                  <input
                    id="co-controles"
                    type="number"
                    min={0}
                    max={4}
                    value={cantidadControles}
                    onChange={(e) => setCantidadControles(e.target.value)}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="eq-diagnostico" className="block text-xs font-medium text-slate-700 mb-1">
                Diagnóstico inicial
              </label>
              <textarea
                id="eq-diagnostico"
                rows={3}
                value={diagnostico}
                onChange={(e) => setDiagnostico(e.target.value)}
                placeholder="Detalle de falla reportada o revisión solicitada"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
              />
            </div>

            <div className="flex items-center justify-between py-2 px-3 bg-slate-50 border border-slate-200 rounded-md text-xs">
              <span className="text-slate-600">
                Costo estimado{descuentoSimulado > 0 ? ` (-${descuentoSimulado}%)` : ''}
              </span>
              <span className="font-mono font-semibold text-sm text-teal-700 tabular-nums">
                {formatearPesoChileno(costoEstimadoPreview)}
              </span>
            </div>

            {errorFormulario && (
              <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                {errorFormulario}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors whitespace-nowrap"
            >
              {modoEdicion ? 'Actualizar equipo' : 'Registrar equipo'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
