package cl.tecnopuerto.model;

import java.time.LocalDate;

public class Smartphone extends Equipo {

    private int almacenamientoGb;
    private String sistemaOperativo;

    public Smartphone() {
        super();
    }

    public Smartphone(String codigo, String marca, String modelo, int anioFabricacion,
                      String diagnostico, EstadoReparacion estado, LocalDate fechaIngreso,
                      Cliente cliente, int almacenamientoGb, String sistemaOperativo) {
        super(codigo, marca, modelo, anioFabricacion, diagnostico, estado, fechaIngreso, cliente);
        this.almacenamientoGb = almacenamientoGb;
        this.sistemaOperativo = sistemaOperativo;
    }

    @Override
    public String getTipoEquipo() {
        return "SMARTPHONE";
    }

    @Override
    public int calcularCostoServicio() {
        int costo = 25000;
        if ("iOS".equalsIgnoreCase(sistemaOperativo)) {
            costo += 8000;
        }
        if (almacenamientoGb >= 512) {
            costo += 4000;
        }
        return costo;
    }

    @Override
    public String obtenerDetalleTecnico() {
        return String.format("%d GB · %s", almacenamientoGb, sistemaOperativo);
    }

    public int getAlmacenamientoGb() {
        return almacenamientoGb;
    }

    public void setAlmacenamientoGb(int almacenamientoGb) {
        this.almacenamientoGb = almacenamientoGb;
    }

    public String getSistemaOperativo() {
        return sistemaOperativo;
    }

    public void setSistemaOperativo(String sistemaOperativo) {
        this.sistemaOperativo = sistemaOperativo;
    }
}
