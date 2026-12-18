import { useEffect, useState } from 'react';
import { Code2, Users, Wrench } from 'lucide-react';
import { ClientesView } from './components/ClientesView';
import { CodigoFuenteView } from './components/CodigoFuenteView';
import { EquiposView } from './components/EquiposView';
import { CLIENTES_INICIALES, EQUIPOS_INICIALES } from './data/seedData';
import { siguienteEstado, type Cliente, type Equipo } from './domain/rules';

type VistaActiva = 'equipos' | 'clientes' | 'codigo';

const STORAGE_CLIENTES = 'tecnopuerto_clientes_v1';
const STORAGE_EQUIPOS = 'tecnopuerto_equipos_v1';

function cargarDesdeStorage<T>(clave: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(clave);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [vista, setVista] = useState<VistaActiva>('equipos');
  const [clientes, setClientes] = useState<Cliente[]>(() =>
    cargarDesdeStorage(STORAGE_CLIENTES, CLIENTES_INICIALES),
  );
  const [equipos, setEquipos] = useState<Equipo[]>(() =>
    cargarDesdeStorage(STORAGE_EQUIPOS, EQUIPOS_INICIALES),
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CLIENTES, JSON.stringify(clientes));
    } catch {
      // ignore storage quota errors
    }
  }, [clientes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EQUIPOS, JSON.stringify(equipos));
    } catch {
      // ignore storage quota errors
    }
  }, [equipos]);

  const guardarEquipo = (equipo: Equipo, esEdicion: boolean) => {
    setEquipos((prev) =>
      esEdicion
        ? prev.map((item) => (item.codigo === equipo.codigo ? equipo : item))
        : [equipo, ...prev],
    );
  };

  const avanzarEstadoEquipo = (codigo: string) => {
    setEquipos((prev) =>
      prev.map((item) => {
        if (item.codigo !== codigo) return item;
        const prox = siguienteEstado(item.estado);
        return prox ? { ...item, estado: prox } : item;
      }),
    );
  };

  const eliminarEquipo = (codigo: string) => {
    setEquipos((prev) => prev.filter((item) => item.codigo !== codigo));
  };

  const guardarCliente = (cliente: Cliente, esEdicion: boolean) => {
    setClientes((prev) =>
      esEdicion
        ? prev.map((item) => (item.rut === cliente.rut ? cliente : item))
        : [...prev, cliente],
    );
  };

  const eliminarCliente = (rut: string) => {
    setClientes((prev) => prev.filter((item) => item.rut !== rut));
  };

  const tituloVista: Record<VistaActiva, string> = {
    equipos: 'Equipos en servicio',
    clientes: 'Clientes registrados',
    codigo: 'Propuesta y código JavaFX',
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0">
        <div className="px-5 py-4 border-b border-slate-200">
          <span className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap">
            TecnoPuerto
          </span>
        </div>

        <nav aria-label="Navegación principal" className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setVista('equipos')}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              vista === 'equipos'
                ? 'bg-teal-50 text-teal-800'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
            Equipos en servicio
          </button>

          <button
            type="button"
            onClick={() => setVista('clientes')}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              vista === 'clientes'
                ? 'bg-teal-50 text-teal-800'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
            Clientes
          </button>

          <button
            type="button"
            onClick={() => setVista('codigo')}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              vista === 'codigo'
                ? 'bg-teal-50 text-teal-800'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            Propuesta y código JavaFX
          </button>
        </nav>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-8">
          <h1 className="text-base font-semibold text-slate-900 font-display whitespace-nowrap truncate">
            {tituloVista[vista]}
          </h1>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setVista(vista === 'codigo' ? 'equipos' : 'codigo')}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {vista === 'codigo' ? 'Volver al taller' : 'Ver código JavaFX / SQL'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1320px] w-full mx-auto">
          {vista === 'equipos' && (
            <EquiposView
              equipos={equipos}
              clientes={clientes}
              onGuardarEquipo={guardarEquipo}
              onAvanzarEstado={avanzarEstadoEquipo}
              onEliminarEquipo={eliminarEquipo}
              onIrAClientes={() => setVista('clientes')}
            />
          )}

          {vista === 'clientes' && (
            <ClientesView
              clientes={clientes}
              equipos={equipos}
              onGuardarCliente={guardarCliente}
              onEliminarCliente={eliminarCliente}
            />
          )}

          {vista === 'codigo' && <CodigoFuenteView />}
        </main>
      </div>
    </div>
  );
}
