package cl.tecnopuerto.dao;

import cl.tecnopuerto.exception.PersistenciaException;
import cl.tecnopuerto.model.Cliente;

import java.util.List;
import java.util.Optional;

public interface ClienteDAO {

    List<Cliente> listarTodos() throws PersistenciaException;

    Optional<Cliente> buscarPorRut(String rut) throws PersistenciaException;

    void insertar(Cliente cliente) throws PersistenciaException;

    void actualizar(Cliente cliente) throws PersistenciaException;

    void eliminar(String rut) throws PersistenciaException;
}
