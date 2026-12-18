package cl.tecnopuerto.model;

public interface Facturable {

    int calcularCostoServicio();

    int calcularCostoServicio(double porcentajeDescuento);
}
