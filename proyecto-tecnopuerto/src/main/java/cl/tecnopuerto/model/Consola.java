package cl.tecnopuerto.model;

import java.time.LocalDate;

public class Consola extends Equipo {

    private String edicion;
    private int cantidadControles;

    public Consola() {
        super();
    }

    public Consola(String codigo, String marca, String modelo, int anioFabricacion,
                   String diagnostico, EstadoReparacion estado, LocalDate fechaIngreso,
                   Cliente cliente, String edicion, int cantidadControles) {
        super(codigo, marca, modelo, anioFabricacion, diagnostico, estado, fechaIngreso, cliente);
        this.edicion = edicion;
        this.cantidadControles = cantidadControles;
    }

    @Override
    public String getTipoEquipo() {
        return "CONSOLA";
    }

    @Override
    public int calcularCostoServicio() {
        int costo = 30000 + (cantidadControles * 5000);
        if ("Híbrida".equalsIgnoreCase(edicion)) {
            costo += 7000;
        }
        return costo;
    }

    @Override
    public String obtenerDetalleTecnico() {
        return String.format("%s · %d control(es)", edicion, cantidadControles);
    }

    public String getEdicion() {
        return edicion;
    }

    public void setEdicion(String edicion) {
        this.edicion = edicion;
    }

    public int getCantidadControles() {
        return cantidadControles;
    }

    public void setCantidadControles(int cantidadControles) {
        this.cantidadControles = cantidadControles;
    }
}
