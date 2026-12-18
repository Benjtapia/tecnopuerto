package cl.tecnopuerto.model;

import cl.tecnopuerto.exception.ReglaNegocioException;

import java.time.LocalDate;

public abstract class Equipo implements Facturable {

    private String codigo;
    private String marca;
    private String modelo;
    private int anioFabricacion;
    private String diagnostico;
    private EstadoReparacion estado;
    private LocalDate fechaIngreso;
    private Cliente cliente;

    protected Equipo() {
        this.estado = EstadoReparacion.INGRESADO;
        this.fechaIngreso = LocalDate.now();
    }

    protected Equipo(String codigo, String marca, String modelo, int anioFabricacion,
                     String diagnostico, EstadoReparacion estado, LocalDate fechaIngreso, Cliente cliente) {
        this.codigo = codigo;
        this.marca = marca;
        this.modelo = modelo;
        this.anioFabricacion = anioFabricacion;
        this.diagnostico = diagnostico;
        this.estado = estado == null ? EstadoReparacion.INGRESADO : estado;
        this.fechaIngreso = fechaIngreso == null ? LocalDate.now() : fechaIngreso;
        this.cliente = cliente;
    }

    public abstract String getTipoEquipo();

    public abstract String obtenerDetalleTecnico();

    public void avanzarEstado() throws ReglaNegocioException {
        EstadoReparacion siguiente = this.estado.siguiente();
        if (siguiente == null) {
            throw new ReglaNegocioException("El equipo " + codigo + " ya se encuentra en estado Entregado.");
        }
        this.estado = siguiente;
    }

    @Override
    public int calcularCostoServicio(double porcentajeDescuento) {
        if (porcentajeDescuento <= 0) {
            return calcularCostoServicio();
        }
        double descuentoNormalizado = Math.min(porcentajeDescuento, 50.0) / 100.0;
        return (int) Math.round(calcularCostoServicio() * (1.0 - descuentoNormalizado));
    }

    public String generarResumenOrden() {
        return String.format("[%s] %s %s (%d) - %s | Costo: $%,d",
                codigo, marca, modelo, anioFabricacion, estado.getEtiqueta(), calcularCostoServicio());
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public String getMarca() {
        return marca;
    }

    public void setMarca(String marca) {
        this.marca = marca;
    }

    public String getModelo() {
        return modelo;
    }

    public void setModelo(String modelo) {
        this.modelo = modelo;
    }

    public int getAnioFabricacion() {
        return anioFabricacion;
    }

    public void setAnioFabricacion(int anioFabricacion) {
        this.anioFabricacion = anioFabricacion;
    }

    public String getDiagnostico() {
        return diagnostico;
    }

    public void setDiagnostico(String diagnostico) {
        this.diagnostico = diagnostico;
    }

    public EstadoReparacion getEstado() {
        return estado;
    }

    public void setEstado(EstadoReparacion estado) {
        this.estado = estado;
    }

    public LocalDate getFechaIngreso() {
        return fechaIngreso;
    }

    public void setFechaIngreso(LocalDate fechaIngreso) {
        this.fechaIngreso = fechaIngreso;
    }

    public Cliente getCliente() {
        return cliente;
    }

    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }
}
