package cl.tecnopuerto.repository;

import cl.tecnopuerto.dao.ClienteDAO;
import cl.tecnopuerto.dao.EquipoDAO;
import cl.tecnopuerto.dao.MySqlClienteDAO;
import cl.tecnopuerto.dao.MySqlEquipoDAO;
import cl.tecnopuerto.exception.PersistenciaException;
import cl.tecnopuerto.exception.ReglaNegocioException;
import cl.tecnopuerto.model.Cliente;
import cl.tecnopuerto.model.Consola;
import cl.tecnopuerto.model.Equipo;
import cl.tecnopuerto.model.EstadoReparacion;
import cl.tecnopuerto.model.Notebook;
import cl.tecnopuerto.model.Smartphone;

import java.time.Year;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

public class TallerRepository {

    public static final int MAX_EQUIPOS_POR_CLIENTE = 3;
    public static final int MAX_NOTEBOOKS_ACTIVOS = 8;
    public static final int MAX_SMARTPHONES_ACTIVOS = 10;
    public static final int MAX_CONSOLAS_ACTIVAS = 5;

    private static final Pattern PATRON_RUT = Pattern.compile("^[0-9]{7,8}-[0-9Kk]$");
    private static final Pattern PATRON_TELEFONO = Pattern.compile("^9[0-9]{8}$");
    private static final Pattern PATRON_CODIGO_NBK_CNS = Pattern.compile("^[A-Z]{3}[0-9]{4}$");
    private static final Pattern PATRON_CODIGO_SMARTPHONE = Pattern.compile("^[A-Z]{2}-[0-9]{4}$");

    private final ClienteDAO clienteDAO;
    private final EquipoDAO equipoDAO;

    public TallerRepository() {
        this(new MySqlClienteDAO(), new MySqlEquipoDAO());
    }

    public TallerRepository(ClienteDAO clienteDAO, EquipoDAO equipoDAO) {
        this.clienteDAO = clienteDAO;
        this.equipoDAO = equipoDAO;
    }

    public List<Cliente> listarClientes() throws PersistenciaException {
        return clienteDAO.listarTodos();
    }

    public void registrarCliente(Cliente cliente) throws ReglaNegocioException, PersistenciaException {
        validarCliente(cliente);
        if (clienteDAO.buscarPorRut(cliente.getRut()).isPresent()) {
            throw new ReglaNegocioException("Ya existe un cliente registrado con el RUT " + cliente.getRut() + ".");
        }
        clienteDAO.insertar(cliente);
    }

    public void actualizarCliente(Cliente cliente) throws ReglaNegocioException, PersistenciaException {
        validarCliente(cliente);
        clienteDAO.actualizar(cliente);
    }

    public void eliminarCliente(String rut) throws ReglaNegocioException, PersistenciaException {
        if (equipoDAO.contarPorCliente(rut) > 0) {
            throw new ReglaNegocioException("No se puede eliminar el cliente porque tiene equipos registrados.");
        }
        clienteDAO.eliminar(rut);
    }

    public List<Equipo> listarEquipos() throws PersistenciaException {
        return equipoDAO.listarTodos();
    }

    public void registrarEquipo(Equipo equipo) throws ReglaNegocioException, PersistenciaException {
        validarEquipo(equipo);

        if (equipoDAO.buscarPorCodigo(equipo.getCodigo()).isPresent()) {
            throw new ReglaNegocioException("El código " + equipo.getCodigo() + " ya se encuentra registrado.");
        }

        int equiposCliente = equipoDAO.contarPorCliente(equipo.getCliente().getRut());
        if (equiposCliente >= MAX_EQUIPOS_POR_CLIENTE) {
            throw new ReglaNegocioException(
                    "El cliente ya alcanzó el máximo de " + MAX_EQUIPOS_POR_CLIENTE + " equipos registrados.");
        }

        if (equipo.getEstado() != EstadoReparacion.ENTREGADO) {
            validarCapacidadTaller(equipo.getTipoEquipo());
        }

        equipoDAO.insertar(equipo);
    }

    public void actualizarEquipo(Equipo equipo) throws ReglaNegocioException, PersistenciaException {
        validarEquipo(equipo);

        Optional<Equipo> existenteOpt = equipoDAO.buscarPorCodigo(equipo.getCodigo());
        if (existenteOpt.isEmpty()) {
            throw new ReglaNegocioException("No existe un equipo con código " + equipo.getCodigo() + ".");
        }

        Equipo existente = existenteOpt.get();
        if (!existente.getCliente().getRut().equals(equipo.getCliente().getRut())) {
            int equiposNuevoCliente = equipoDAO.contarPorCliente(equipo.getCliente().getRut());
            if (equiposNuevoCliente >= MAX_EQUIPOS_POR_CLIENTE) {
                throw new ReglaNegocioException(
                        "El cliente seleccionado ya alcanzó el máximo de " + MAX_EQUIPOS_POR_CLIENTE + " equipos.");
            }
        }

        boolean pasaAActivo = existente.getEstado() == EstadoReparacion.ENTREGADO
                && equipo.getEstado() != EstadoReparacion.ENTREGADO;
        boolean cambiaTipoActivo = !existente.getTipoEquipo().equals(equipo.getTipoEquipo())
                && equipo.getEstado() != EstadoReparacion.ENTREGADO;

        if (pasaAActivo || cambiaTipoActivo) {
            validarCapacidadTaller(equipo.getTipoEquipo());
        }

        equipoDAO.actualizar(equipo);
    }

    public void avanzarEstadoEquipo(String codigo) throws ReglaNegocioException, PersistenciaException {
        Equipo equipo = equipoDAO.buscarPorCodigo(codigo)
                .orElseThrow(() -> new ReglaNegocioException("No se encontró el equipo " + codigo + "."));
        equipo.avanzarEstado();
        equipoDAO.actualizar(equipo);
    }

    public void eliminarEquipo(String codigo) throws PersistenciaException {
        equipoDAO.eliminar(codigo);
    }

    public int contarActivosPorTipo(String tipo) throws PersistenciaException {
        return equipoDAO.contarActivosPorTipo(tipo);
    }

    public int contarEquiposPorCliente(String rut) throws PersistenciaException {
        return equipoDAO.contarPorCliente(rut);
    }

    public int calcularIngresosEstimadosActivos(List<Equipo> equipos) {
        int total = 0;
        for (Equipo equipo : equipos) {
            if (equipo.getEstado() != EstadoReparacion.ENTREGADO) {
                total += equipo.calcularCostoServicio();
            }
        }
        return total;
    }

    public Map<EstadoReparacion, Integer> resumenPorEstado(List<Equipo> equipos) {
        Map<EstadoReparacion, Integer> conteo = new EnumMap<>(EstadoReparacion.class);
        for (EstadoReparacion estado : EstadoReparacion.values()) {
            conteo.put(estado, 0);
        }
        for (Equipo equipo : equipos) {
            conteo.put(equipo.getEstado(), conteo.get(equipo.getEstado()) + 1);
        }
        return conteo;
    }

    private void validarCapacidadTaller(String tipoEquipo) throws ReglaNegocioException, PersistenciaException {
        int actuales = equipoDAO.contarActivosPorTipo(tipoEquipo);
        int maximo = switch (tipoEquipo) {
            case "NOTEBOOK" -> MAX_NOTEBOOKS_ACTIVOS;
            case "SMARTPHONE" -> MAX_SMARTPHONES_ACTIVOS;
            case "CONSOLA" -> MAX_CONSOLAS_ACTIVAS;
            default -> throw new ReglaNegocioException("Tipo de equipo no válido.");
        };

        if (actuales >= maximo) {
            throw new ReglaNegocioException(
                    "Capacidad máxima alcanzada para " + tipoEquipo.toLowerCase() + " en taller (" + maximo + ").");
        }
    }

    private void validarCliente(Cliente cliente) throws ReglaNegocioException {
        if (cliente == null) {
            throw new ReglaNegocioException("Los datos del cliente son obligatorios.");
        }
        if (cliente.getRut() == null || !PATRON_RUT.matcher(cliente.getRut().trim()).matches()) {
            throw new ReglaNegocioException("El RUT debe tener formato 12345678-9.");
        }
        if (cliente.getNombreCompleto() == null || cliente.getNombreCompleto().trim().length() < 3) {
            throw new ReglaNegocioException("Ingrese el nombre completo del cliente.");
        }
        if (cliente.getTelefono() == null || !PATRON_TELEFONO.matcher(cliente.getTelefono().trim()).matches()) {
            throw new ReglaNegocioException("El teléfono debe tener 9 dígitos iniciando con 9.");
        }
        cliente.setRut(cliente.getRut().trim().toUpperCase());
        cliente.setNombreCompleto(cliente.getNombreCompleto().trim());
        cliente.setTelefono(cliente.getTelefono().trim());
    }

    private void validarEquipo(Equipo equipo) throws ReglaNegocioException {
        if (equipo == null) {
            throw new ReglaNegocioException("Debe completar los datos del equipo.");
        }
        if (equipo.getCliente() == null) {
            throw new ReglaNegocioException("Debe asociar un cliente al equipo.");
        }
        String codigo = equipo.getCodigo() == null ? "" : equipo.getCodigo().trim().toUpperCase();
        equipo.setCodigo(codigo);

        if (equipo instanceof Smartphone) {
            if (!PATRON_CODIGO_SMARTPHONE.matcher(codigo).matches()) {
                throw new ReglaNegocioException("El código de smartphone debe tener formato XX-1234 (ej. SM-4510).");
            }
        } else {
            if (!PATRON_CODIGO_NBK_CNS.matcher(codigo).matches()) {
                throw new ReglaNegocioException("El código debe tener 3 letras y 4 dígitos (ej. NBK1024 o CNS0482).");
            }
        }

        if (equipo.getMarca() == null || equipo.getMarca().isBlank()) {
            throw new ReglaNegocioException("La marca es obligatoria.");
        }
        if (equipo.getModelo() == null || equipo.getModelo().isBlank()) {
            throw new ReglaNegocioException("El modelo es obligatorio.");
        }

        int anioActual = Year.now().getValue();
        if (equipo.getAnioFabricacion() < 2015 || equipo.getAnioFabricacion() > anioActual) {
            throw new ReglaNegocioException("El año de fabricación debe estar entre 2015 y " + anioActual + ".");
        }

        if (equipo.getDiagnostico() == null || equipo.getDiagnostico().isBlank()) {
            throw new ReglaNegocioException("Ingrese una descripción del problema o diagnóstico inicial.");
        }

        if (equipo instanceof Notebook nb) {
            if (nb.getPulgadasPantalla() < 11.0 || nb.getPulgadasPantalla() > 18.0) {
                throw new ReglaNegocioException("La pantalla del notebook debe estar entre 11.0 y 18.0 pulgadas.");
            }
            if (nb.getTipoAlmacenamiento() == null || nb.getTipoAlmacenamiento().isBlank()) {
                throw new ReglaNegocioException("Seleccione el tipo de almacenamiento del notebook.");
            }
        } else if (equipo instanceof Smartphone sp) {
            if (sp.getAlmacenamientoGb() < 32 || sp.getAlmacenamientoGb() > 1024) {
                throw new ReglaNegocioException("El almacenamiento del smartphone debe estar entre 32 y 1024 GB.");
            }
            if (sp.getSistemaOperativo() == null || sp.getSistemaOperativo().isBlank()) {
                throw new ReglaNegocioException("Seleccione el sistema operativo del smartphone.");
            }
        } else if (equipo instanceof Consola co) {
            if (co.getEdicion() == null || co.getEdicion().isBlank()) {
                throw new ReglaNegocioException("Seleccione la edición de la consola.");
            }
            if (co.getCantidadControles() < 0 || co.getCantidadControles() > 4) {
                throw new ReglaNegocioException("La cantidad de controles debe estar entre 0 y 4.");
            }
        }
    }
}
