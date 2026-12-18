package cl.tecnopuerto.dao;

import cl.tecnopuerto.exception.PersistenciaException;
import cl.tecnopuerto.model.Equipo;

import java.util.List;
import java.util.Optional;

public interface EquipoDAO {

    List<Equipo> listarTodos() throws PersistenciaException;

    Optional<Equipo> buscarPorCodigo(String codigo) throws PersistenciaException;

    void insertar(Equipo equipo) throws PersistenciaException;

    void actualizar(Equipo equipo) throws PersistenciaException;

    void eliminar(String codigo) throws PersistenciaException;

    int contarPorCliente(String rutCliente) throws PersistenciaException;

    int contarActivosPorTipo(String tipoEquipo) throws PersistenciaException;
}
