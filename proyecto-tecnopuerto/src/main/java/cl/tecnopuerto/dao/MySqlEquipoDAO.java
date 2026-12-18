package cl.tecnopuerto.dao;

import cl.tecnopuerto.config.ConexionDB;
import cl.tecnopuerto.exception.PersistenciaException;
import cl.tecnopuerto.model.Cliente;
import cl.tecnopuerto.model.Consola;
import cl.tecnopuerto.model.Equipo;
import cl.tecnopuerto.model.EstadoReparacion;
import cl.tecnopuerto.model.Notebook;
import cl.tecnopuerto.model.Smartphone;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Types;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class MySqlEquipoDAO implements EquipoDAO {

    private static final String SELECT_BASE = """
            SELECT e.codigo, e.tipo, e.marca, e.modelo, e.anio_fabricacion, e.diagnostico,
                   e.estado, e.fecha_ingreso, e.pulgadas_pantalla, e.tipo_almacenamiento,
                   e.almacenamiento_gb, e.sistema_operativo, e.edicion_consola, e.cantidad_controles,
                   c.rut, c.nombre_completo, c.telefono
            FROM equipos e
            INNER JOIN clientes c ON e.rut_cliente = c.rut
            """;

    @Override
    public List<Equipo> listarTodos() throws PersistenciaException {
        String sql = SELECT_BASE + " ORDER BY e.fecha_ingreso DESC, e.codigo ASC";
        List<Equipo> equipos = new ArrayList<>();

        try (Connection conn = ConexionDB.obtenerConexion();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {
                equipos.add(mapearEquipo(rs));
            }
            return equipos;
        } catch (SQLException e) {
            throw new PersistenciaException("Error al listar los equipos desde la base de datos.", e);
        }
    }

    @Override
    public Optional<Equipo> buscarPorCodigo(String codigo) throws PersistenciaException {
        String sql = SELECT_BASE + " WHERE e.codigo = ?";

        try (Connection conn = ConexionDB.obtenerConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setString(1, codigo);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapearEquipo(rs));
                }
                return Optional.empty();
            }
        } catch (SQLException e) {
            throw new PersistenciaException("Error al buscar el equipo por código.", e);
        }
    }

    @Override
    public void insertar(Equipo equipo) throws PersistenciaException {
        String sql = """
                INSERT INTO equipos (
                    codigo, tipo, marca, modelo, anio_fabricacion, diagnostico, estado, fecha_ingreso, rut_cliente,
                    pulgadas_pantalla, tipo_almacenamiento, almacenamiento_gb, sistema_operativo, edicion_consola, cantidad_controles
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """;

        try (Connection conn = ConexionDB.obtenerConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            cargarParametrosComunes(ps, equipo);
            cargarParametrosEspecificos(ps, equipo, 10);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new PersistenciaException("No se pudo guardar el equipo en la base de datos.", e);
        }
    }

    @Override
    public void actualizar(Equipo equipo) throws PersistenciaException {
        String sql = """
                UPDATE equipos
                SET tipo = ?, marca = ?, modelo = ?, anio_fabricacion = ?, diagnostico = ?,
                    estado = ?, fecha_ingreso = ?, rut_cliente = ?,
                    pulgadas_pantalla = ?, tipo_almacenamiento = ?,
                    almacenamiento_gb = ?, sistema_operativo = ?,
                    edicion_consola = ?, cantidad_controles = ?
                WHERE codigo = ?
                """;

        try (Connection conn = ConexionDB.obtenerConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setString(1, equipo.getTipoEquipo());
            ps.setString(2, equipo.getMarca());
            ps.setString(3, equipo.getModelo());
            ps.setInt(4, equipo.getAnioFabricacion());
            ps.setString(5, equipo.getDiagnostico());
            ps.setString(6, equipo.getEstado().name());
            ps.setDate(7, Date.valueOf(equipo.getFechaIngreso()));
            ps.setString(8, equipo.getCliente().getRut());
            cargarParametrosEspecificos(ps, equipo, 9);
            ps.setString(15, equipo.getCodigo());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new PersistenciaException("No se pudo actualizar el equipo en la base de datos.", e);
        }
    }

    @Override
    public void eliminar(String codigo) throws PersistenciaException {
        String sql = "DELETE FROM equipos WHERE codigo = ?";

        try (Connection conn = ConexionDB.obtenerConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setString(1, codigo);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new PersistenciaException("No se pudo eliminar el equipo.", e);
        }
    }

    @Override
    public int contarPorCliente(String rutCliente) throws PersistenciaException {
        String sql = "SELECT COUNT(*) FROM equipos WHERE rut_cliente = ?";

        try (Connection conn = ConexionDB.obtenerConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setString(1, rutCliente);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getInt(1) : 0;
            }
        } catch (SQLException e) {
            throw new PersistenciaException("Error al contar los equipos del cliente.", e);
        }
    }

    @Override
    public int contarActivosPorTipo(String tipoEquipo) throws PersistenciaException {
        String sql = "SELECT COUNT(*) FROM equipos WHERE tipo = ? AND estado <> 'ENTREGADO'";

        try (Connection conn = ConexionDB.obtenerConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setString(1, tipoEquipo);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getInt(1) : 0;
            }
        } catch (SQLException e) {
            throw new PersistenciaException("Error al consultar la capacidad activa del taller.", e);
        }
    }

    private void cargarParametrosComunes(PreparedStatement ps, Equipo equipo) throws SQLException {
        ps.setString(1, equipo.getCodigo());
        ps.setString(2, equipo.getTipoEquipo());
        ps.setString(3, equipo.getMarca());
        ps.setString(4, equipo.getModelo());
        ps.setInt(5, equipo.getAnioFabricacion());
        ps.setString(6, equipo.getDiagnostico());
        ps.setString(7, equipo.getEstado().name());
        ps.setDate(8, Date.valueOf(equipo.getFechaIngreso()));
        ps.setString(9, equipo.getCliente().getRut());
    }

    private void cargarParametrosEspecificos(PreparedStatement ps, Equipo equipo, int inicio) throws SQLException {
        ps.setNull(inicio, Types.DECIMAL);
        ps.setNull(inicio + 1, Types.VARCHAR);
        ps.setNull(inicio + 2, Types.INTEGER);
        ps.setNull(inicio + 3, Types.VARCHAR);
        ps.setNull(inicio + 4, Types.VARCHAR);
        ps.setNull(inicio + 5, Types.INTEGER);

        if (equipo instanceof Notebook nb) {
            ps.setDouble(inicio, nb.getPulgadasPantalla());
            ps.setString(inicio + 1, nb.getTipoAlmacenamiento());
        } else if (equipo instanceof Smartphone sp) {
            ps.setInt(inicio + 2, sp.getAlmacenamientoGb());
            ps.setString(inicio + 3, sp.getSistemaOperativo());
        } else if (equipo instanceof Consola co) {
            ps.setString(inicio + 4, co.getEdicion());
            ps.setInt(inicio + 5, co.getCantidadControles());
        }
    }

    private Equipo mapearEquipo(ResultSet rs) throws SQLException {
        Cliente cliente = new Cliente(
                rs.getString("rut"),
                rs.getString("nombre_completo"),
                rs.getString("telefono")
        );

        String tipo = rs.getString("tipo");
        String codigo = rs.getString("codigo");
        String marca = rs.getString("marca");
        String modelo = rs.getString("modelo");
        int anio = rs.getInt("anio_fabricacion");
        String diagnostico = rs.getString("diagnostico");
        EstadoReparacion estado = EstadoReparacion.valueOf(rs.getString("estado"));
        var fechaIngreso = rs.getDate("fecha_ingreso").toLocalDate();

        return switch (tipo) {
            case "NOTEBOOK" -> new Notebook(
                    codigo, marca, modelo, anio, diagnostico, estado, fechaIngreso, cliente,
                    rs.getDouble("pulgadas_pantalla"),
                    rs.getString("tipo_almacenamiento")
            );
            case "SMARTPHONE" -> new Smartphone(
                    codigo, marca, modelo, anio, diagnostico, estado, fechaIngreso, cliente,
                    rs.getInt("almacenamiento_gb"),
                    rs.getString("sistema_operativo")
            );
            case "CONSOLA" -> new Consola(
                    codigo, marca, modelo, anio, diagnostico, estado, fechaIngreso, cliente,
                    rs.getString("edicion_consola"),
                    rs.getInt("cantidad_controles")
            );
            default -> throw new SQLException("Tipo de equipo desconocido: " + tipo);
        };
    }
}
