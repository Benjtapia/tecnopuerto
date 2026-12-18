package cl.tecnopuerto.model;

public enum EstadoReparacion {
    INGRESADO("Ingresado"),
    EN_DIAGNOSTICO("En diagnóstico"),
    REPARADO("Reparado"),
    ENTREGADO("Entregado");

    private final String etiqueta;

    EstadoReparacion(String etiqueta) {
        this.etiqueta = etiqueta;
    }

    public String getEtiqueta() {
        return etiqueta;
    }

    public EstadoReparacion siguiente() {
        return switch (this) {
            case INGRESADO -> EN_DIAGNOSTICO;
            case EN_DIAGNOSTICO -> REPARADO;
            case REPARADO -> ENTREGADO;
            case ENTREGADO -> null;
        };
    }

    @Override
    public String toString() {
        return etiqueta;
    }
}
