package cl.tecnopuerto.model;

import java.time.LocalDate;

public class Notebook extends Equipo {

    private double pulgadasPantalla;
    private String tipoAlmacenamiento;

    public Notebook() {
        super();
    }

    public Notebook(String codigo, String marca, String modelo, int anioFabricacion,
                    String diagnostico, EstadoReparacion estado, LocalDate fechaIngreso,
                    Cliente cliente, double pulgadasPantalla, String tipoAlmacenamiento) {
        super(codigo, marca, modelo, anioFabricacion, diagnostico, estado, fechaIngreso, cliente);
        this.pulgadasPantalla = pulgadasPantalla;
        this.tipoAlmacenamiento = tipoAlmacenamiento;
    }

    @Override
    public String getTipoEquipo() {
        return "NOTEBOOK";
    }

    @Override
    public int calcularCostoServicio() {
        int costo = 35000;
        if ("NVMe".equalsIgnoreCase(tipoAlmacenamiento)) {
            costo += 10000;
        } else if (pulgadasPantalla <= 13.5) {
            costo -= 5000;
        }
        return costo;
    }

    @Override
    public String obtenerDetalleTecnico() {
        return String.format("%.1f\" · %s", pulgadasPantalla, tipoAlmacenamiento);
    }

    public double getPulgadasPantalla() {
        return pulgadasPantalla;
    }

    public void setPulgadasPantalla(double pulgadasPantalla) {
        this.pulgadasPantalla = pulgadasPantalla;
    }

    public String getTipoAlmacenamiento() {
        return tipoAlmacenamiento;
    }

    public void setTipoAlmacenamiento(String tipoAlmacenamiento) {
        this.tipoAlmacenamiento = tipoAlmacenamiento;
    }
}
