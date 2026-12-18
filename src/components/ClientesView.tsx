import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  MAX_EQUIPOS_POR_CLIENTE,
  validarCliente,
  type Cliente,
  type Equipo,
} from '../domain/rules';

interface ClientesViewProps {
  clientes: Cliente[];
  equipos: Equipo[];
  onGuardarCliente: (cliente: Cliente, esEdicion: boolean) => void;
  onEliminarCliente: (rut: string) => void;
}

export function ClientesView({
  clientes,
  equipos,
  onGuardarCliente,
  onEliminarCliente,
}: ClientesViewProps) {
  const [rutSeleccionado, setRutSeleccionado] = useState<string | null>(null);
  const [confirmandoEliminar, setConfirmandoEliminar] = useState<string | null>(null);
  const [modoEdicion, setModoEdicion] = useState(false);

  const [rut, setRut] = useState('');
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [telefono, setTelefono] = useState('');
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);

  const conteoEquiposPorRut = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const eq of equipos) {
      mapa.set(eq.rutCliente, (mapa.get(eq.rutCliente) ?? 0) + 1);
    }
    return mapa;
  }, [equipos]);

  const cargarCliente = (cliente: Cliente) => {
    setRutSeleccionado(cliente.rut);
    setConfirmandoEliminar(null);
    setModoEdicion(true);
    setRut(cliente.rut);
    setNombreCompleto(cliente.nombreCompleto);
    setTelefono(cliente.telefono);
    setErrorFormulario(null);
  };

  const limpiarFormulario = () => {
    setRutSeleccionado(null);
    setConfirmandoEliminar(null);
    setModoEdicion(false);
    setRut('');
    setNombreCompleto('');
    setTelefono('');
    setErrorFormulario(null);
  };

  const manejarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clienteNormalizado: Cliente = {
      rut: rut.trim().toUpperCase(),
      nombreCompleto: nombreCompleto.trim(),
      telefono: telefono.trim(),
    };

    const errorValidacion = validarCliente(clienteNormalizado);
    if (errorValidacion) {
      setErrorFormulario(errorValidacion);
      return;
    }

    if (!modoEdicion && clientes.some((c) => c.rut === clienteNormalizado.rut)) {
      setErrorFormulario(`Ya existe un cliente registrado con el RUT ${clienteNormalizado.rut}.`);
      return;
    }

    onGuardarCliente(clienteNormalizado, modoEdicion);
    limpiarFormulario();
  };

  const clienteSeleccionado = clientes.find((c) => c.rut === rutSeleccionado) ?? null;
  const equiposAsignadosSeleccionado = clienteSeleccionado
    ? conteoEquiposPorRut.get(clienteSeleccionado.rut) ?? 0
    : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <section className="xl:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 font-display">
              Directorio de clientes
            </h2>
            <p className="text-xs text-slate-500">
              Límite operativo de {MAX_EQUIPOS_POR_CLIENTE} equipos por cliente
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {clientes.length} registrados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th scope="col" className="py-2.5 px-4">RUT</th>
                <th scope="col" className="py-2.5 px-3">Nombre completo</th>
                <th scope="col" className="py-2.5 px-3">Teléfono</th>
                <th scope="col" className="py-2.5 px-4 text-right">Equipos asignados</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {clientes.map((c) => {
                const cantidad = conteoEquiposPorRut.get(c.rut) ?? 0;
                const seleccionado = c.rut === rutSeleccionado;
                return (
                  <tr
                    key={c.rut}
                    onClick={() => cargarCliente(c)}
                    className={`cursor-pointer transition-colors ${
                      seleccionado ? 'bg-teal-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
                      {c.rut}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">{c.nombreCompleto}</td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {c.telefono}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {cantidad} / {MAX_EQUIPOS_POR_CLIENTE}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3">
          {clienteSeleccionado ? (
            equiposAsignadosSeleccionado > 0 ? (
              <p className="text-xs text-slate-500">
                No se puede eliminar este cliente porque tiene {equiposAsignadosSeleccionado} equipo(s) asociado(s).
              </p>
            ) : confirmandoEliminar === clienteSeleccionado.rut ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onEliminarCliente(clienteSeleccionado.rut);
                    limpiarFormulario();
                  }}
                  className="px-3.5 py-2 text-xs font-medium bg-rose-600 text-white rounded-md hover:bg-rose-700 whitespace-nowrap"
                >
                  Confirmar eliminación
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmandoEliminar(null)}
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmandoEliminar(clienteSeleccionado.rut)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-rose-200 text-rose-700 rounded-md hover:bg-rose-50 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Eliminar cliente
              </button>
            )
          ) : (
            <p className="text-xs text-slate-500">Seleccione un cliente de la lista para editar o eliminar.</p>
          )}
        </div>
      </section>

      <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900 font-display">
            {modoEdicion ? `Editar cliente` : 'Nuevo cliente'}
          </h2>
          <button
            type="button"
            onClick={limpiarFormulario}
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Nuevo
          </button>
        </div>

        <form onSubmit={manejarSubmit} className="mt-4 space-y-3.5">
          <div>
            <label htmlFor="cli-rut" className="block text-xs font-medium text-slate-700 mb-1">
              RUT
            </label>
            <input
              id="cli-rut"
              type="text"
              disabled={modoEdicion}
              value={rut}
              onChange={(e) => setRut(e.target.value.toUpperCase())}
              placeholder="12345678-9"
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-md disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            />
          </div>

          <div>
            <label htmlFor="cli-nombre" className="block text-xs font-medium text-slate-700 mb-1">
              Nombre completo
            </label>
            <input
              id="cli-nombre"
              type="text"
              value={nombreCompleto}
              onChange={(e) => setNombreCompleto(e.target.value)}
              placeholder="Nombre y apellidos"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            />
          </div>

          <div>
            <label htmlFor="cli-telefono" className="block text-xs font-medium text-slate-700 mb-1">
              Teléfono (9 dígitos)
            </label>
            <input
              id="cli-telefono"
              type="text"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="912345678"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            />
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
            {modoEdicion ? 'Actualizar cliente' : 'Registrar cliente'}
          </button>
        </form>
      </aside>
    </div>
  );
}
