import { useState } from 'react';
import { Check, Copy, FileCode } from 'lucide-react';
import { ARCHIVOS_PROYECTO, PROPUESTA_TEXTO } from '../data/javaProjectFiles';

export function CodigoFuenteView() {
  const [rutaActiva, setRutaActiva] = useState(ARCHIVOS_PROYECTO[0].ruta);
  const [copiado, setCopiado] = useState<string | null>(null);

  const archivoActual =
    ARCHIVOS_PROYECTO.find((archivo) => archivo.ruta === rutaActiva) ?? ARCHIVOS_PROYECTO[0];

  const copiarTexto = async (clave: string, contenido: string) => {
    try {
      await navigator.clipboard.writeText(contenido);
      setCopiado(clave);
      setTimeout(() => setCopiado(null), 1800);
    } catch {
      setCopiado(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900 font-display">
              Propuesta del caso de negocio
            </h2>
            <p className="text-xs text-slate-500">
              Definición de entidades, identificadores, estados y límites de taller
            </p>
          </div>
          <button
            type="button"
            onClick={() => copiarTexto('propuesta', PROPUESTA_TEXTO)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-slate-300 text-slate-800 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copiado === 'propuesta' ? (
              <>
                <Check className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copiar ficha
              </>
            )}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Entidad relacionada y sus datos</h3>
              <p className="mt-1 text-slate-800">
                Cliente, con RUT (formato 12345678-9), nombre completo y teléfono de 9 dígitos. Un cliente puede asociar varios equipos.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Identificador único y ejemplos válidos</h3>
              <p className="mt-1 text-slate-800">
                Código de orden: tres letras y cuatro dígitos para notebooks y consolas; dos letras, guion y cuatro dígitos para smartphones. Ejemplos: <span className="font-mono">NBK1024</span>, <span className="font-mono">SM-4510</span>.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Valores del estado, en orden</h3>
              <p className="mt-1 text-slate-800">
                Ingresado, En diagnóstico, Reparado y Entregado.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Límites y capacidad máxima</h3>
              <p className="mt-1 text-slate-800">
                Máximo 3 equipos por cliente. Capacidad máxima en taller (no entregados): 8 notebooks, 10 smartphones y 5 consolas.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 p-3 bg-slate-50/60 max-h-[560px] overflow-y-auto">
          <p className="px-2 py-1.5 text-xs font-semibold text-slate-500">
            Archivos JavaFX, FXML y SQL
          </p>
          <div className="mt-1 space-y-0.5">
            {ARCHIVOS_PROYECTO.map((archivo) => {
              const activo = archivo.ruta === archivoActual.ruta;
              const nombreCorto = archivo.ruta.split('/').pop() ?? archivo.ruta;
              return (
                <button
                  key={archivo.ruta}
                  type="button"
                  onClick={() => setRutaActiva(archivo.ruta)}
                  className={`w-full text-left px-2.5 py-2 rounded-md text-xs transition-colors flex items-center justify-between gap-2 ${
                    activo
                      ? 'bg-white text-teal-800 font-medium border border-slate-200'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <FileCode className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate font-mono">{nombreCorto}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 shrink-0">{archivo.grupo}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-slate-700 truncate">{archivoActual.ruta}</span>
            <button
              type="button"
              onClick={() => copiarTexto(archivoActual.ruta, archivoActual.contenido)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-800 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {copiado === archivoActual.ruta ? (
                <>
                  <Check className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copiar archivo
                </>
              )}
            </button>
          </div>
          <pre className="p-4 text-xs leading-relaxed text-slate-800 bg-slate-50/40 overflow-auto max-h-[510px] font-mono">
            <code>{archivoActual.contenido}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
