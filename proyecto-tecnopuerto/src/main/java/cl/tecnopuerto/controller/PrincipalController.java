package cl.tecnopuerto.controller;

import cl.tecnopuerto.MainApp;
import cl.tecnopuerto.exception.PersistenciaException;
import cl.tecnopuerto.exception.ReglaNegocioException;
import cl.tecnopuerto.model.Cliente;
import cl.tecnopuerto.model.Consola;
import cl.tecnopuerto.model.Equipo;
import cl.tecnopuerto.model.EstadoReparacion;
import cl.tecnopuerto.model.Notebook;
import cl.tecnopuerto.model.Smartphone;
import cl.tecnopuerto.repository.TallerRepository;
import javafx.beans.property.SimpleStringProperty;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;
import javafx.fxml.FXML;
import javafx.scene.control.Alert;
import javafx.scene.control.Button;
import javafx.scene.control.ButtonType;
import javafx.scene.control.ComboBox;
import javafx.scene.control.Label;
import javafx.scene.control.TableColumn;
import javafx.scene.control.TableView;
import javafx.scene.control.TextArea;
import javafx.scene.control.TextField;
import javafx.scene.layout.VBox;
import javafx.stage.Stage;

import java.io.IOException;
import java.text.NumberFormat;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

public class PrincipalController {

    @FXML private Label lblCapacidadNotebook;
    @FXML private Label lblCapacidadSmartphone;
    @FXML private Label lblCapacidadConsola;
    @FXML private Label lblTotalActivos;
    @FXML private Label lblMensajeFormulario;

    @FXML private TextField txtFiltro;
    @FXML private ComboBox<String> cmbFiltroTipo;
    @FXML private ComboBox<String> cmbFiltroEstado;

    @FXML private TableView<Equipo> tblEquipos;
    @FXML private TableColumn<Equipo, String> colCodigo;
    @FXML private TableColumn<Equipo, String> colTipo;
    @FXML private TableColumn<Equipo, String> colEquipo;
    @FXML private TableColumn<Equipo, String> colDetalle;
    @FXML private TableColumn<Equipo, String> colCliente;
    @FXML private TableColumn<Equipo, String> colEstado;
    @FXML private TableColumn<Equipo, String> colCosto;

    @FXML private TextField txtCodigo;
    @FXML private ComboBox<String> cmbTipo;
    @FXML private ComboBox<Cliente> cmbCliente;
    @FXML private TextField txtMarca;
    @FXML private TextField txtModelo;
    @FXML private TextField txtAnio;
    @FXML private ComboBox<EstadoReparacion> cmbEstado;
    @FXML private TextArea txtDiagnostico;

    @FXML private VBox panelNotebook;
    @FXML private TextField txtPulgadas;
    @FXML private ComboBox<String> cmbTipoAlmacenamiento;

    @FXML private VBox panelSmartphone;
    @FXML private TextField txtAlmacenamientoGb;
    @FXML private ComboBox<String> cmbSistemaOperativo;

    @FXML private VBox panelConsola;
    @FXML private ComboBox<String> cmbEdicionConsola;
    @FXML private TextField txtCantidadControles;

    @FXML private Button btnGuardar;
    @FXML private Button btnAvanzarEstado;
    @FXML private Button btnEliminar;

    private final ObservableList<Equipo> listaEquipos = FXCollections.observableArrayList();
    private final NumberFormat formatoMoneda = NumberFormat.getCurrencyInstance(Locale.of("es", "CL"));

    private MainApp app;
    private Stage stage;
    private TallerRepository repository;
    private boolean modoEdicion = false;

    public void inicializar(MainApp app, Stage stage, TallerRepository repository) {
        this.app = app;
        this.stage = stage;
        this.repository = repository;

        configurarCombos();
        configurarTabla();
        cargarDatos();
        limpiarFormulario();
    }

    private void configurarCombos() {
        cmbTipo.setItems(FXCollections.observableArrayList("NOTEBOOK", "SMARTPHONE", "CONSOLA"));
        cmbTipo.setValue("NOTEBOOK");
        cmbTipo.valueProperty().addListener((obs, ant, nuevo) -> actualizarCamposPorTipo(nuevo));

        cmbTipoAlmacenamiento.setItems(FXCollections.observableArrayList("SSD", "HDD", "NVMe"));
        cmbTipoAlmacenamiento.setValue("SSD");

        cmbSistemaOperativo.setItems(FXCollections.observableArrayList("Android", "iOS"));
        cmbSistemaOperativo.setValue("Android");

        cmbEdicionConsola.setItems(FXCollections.observableArrayList("Sobremesa", "Portátil", "Híbrida"));
        cmbEdicionConsola.setValue("Sobremesa");

        cmbEstado.setItems(FXCollections.observableArrayList(EstadoReparacion.values()));
        cmbEstado.setValue(EstadoReparacion.INGRESADO);

        cmbFiltroTipo.setItems(FXCollections.observableArrayList("Todos", "NOTEBOOK", "SMARTPHONE", "CONSOLA"));
        cmbFiltroTipo.setValue("Todos");
        cmbFiltroTipo.valueProperty().addListener((o, a, n) -> aplicarFiltros());

        cmbFiltroEstado.setItems(FXCollections.observableArrayList(
                "Todos", "Ingresado", "En diagnóstico", "Reparado", "Entregado"));
        cmbFiltroEstado.setValue("Todos");
        cmbFiltroEstado.valueProperty().addListener((o, a, n) -> aplicarFiltros());

        txtFiltro.textProperty().addListener((o, a, n) -> aplicarFiltros());
    }

    private void configurarTabla() {
        colCodigo.setCellValueFactory(d -> new SimpleStringProperty(d.getValue().getCodigo()));
        colTipo.setCellValueFactory(d -> new SimpleStringProperty(d.getValue().getTipoEquipo()));
        colEquipo.setCellValueFactory(d -> new SimpleStringProperty(
                d.getValue().getMarca() + " " + d.getValue().getModelo() + " (" + d.getValue().getAnioFabricacion() + ")"));
        colDetalle.setCellValueFactory(d -> new SimpleStringProperty(d.getValue().obtenerDetalleTecnico()));
        colCliente.setCellValueFactory(d -> new SimpleStringProperty(d.getValue().getCliente().getNombreCompleto()));
        colEstado.setCellValueFactory(d -> new SimpleStringProperty(d.getValue().getEstado().getEtiqueta()));
        colCosto.setCellValueFactory(d -> new SimpleStringProperty(
                formatoMoneda.format(d.getValue().calcularCostoServicio())));

        tblEquipos.setItems(listaEquipos);
        tblEquipos.getSelectionModel().selectedItemProperty().addListener((obs, ant, sel) -> {
            if (sel != null) {
                cargarEnFormulario(sel);
            }
        });
    }

    private void cargarDatos() {
        try {
            List<Cliente> clientes = repository.listarClientes();
            cmbCliente.setItems(FXCollections.observableArrayList(clientes));
            if (!clientes.isEmpty() && cmbCliente.getValue() == null) {
                cmbCliente.setValue(clientes.getFirst());
            }

            aplicarFiltros();
            actualizarIndicadores();
        } catch (PersistenciaException e) {
            mostrarError("Error de conexión", e.getMessage());
        }
    }

    private void aplicarFiltros() {
        try {
            List<Equipo> todos = repository.listarEquipos();
            String texto = txtFiltro.getText() == null ? "" : txtFiltro.getText().trim().toLowerCase();
            String tipoSel = cmbFiltroTipo.getValue();
            String estadoSel = cmbFiltroEstado.getValue();

            List<Equipo> filtrados = todos.stream()
                    .filter(eq -> texto.isEmpty()
                            || eq.getCodigo().toLowerCase().contains(texto)
                            || eq.getMarca().toLowerCase().contains(texto)
                            || eq.getModelo().toLowerCase().contains(texto)
                            || eq.getCliente().getNombreCompleto().toLowerCase().contains(texto)
                            || eq.getCliente().getRut().toLowerCase().contains(texto))
                    .filter(eq -> "Todos".equals(tipoSel) || eq.getTipoEquipo().equals(tipoSel))
                    .filter(eq -> "Todos".equals(estadoSel) || eq.getEstado().getEtiqueta().equals(estadoSel))
                    .toList();

            listaEquipos.setAll(filtrados);
        } catch (PersistenciaException e) {
            mostrarError("Error al cargar equipos", e.getMessage());
        }
    }

    private void actualizarIndicadores() throws PersistenciaException {
        int nb = repository.contarActivosPorTipo("NOTEBOOK");
        int sm = repository.contarActivosPorTipo("SMARTPHONE");
        int co = repository.contarActivosPorTipo("CONSOLA");
        List<Equipo> todos = repository.listarEquipos();
        int totalIngresos = repository.calcularIngresosEstimadosActivos(todos);

        lblCapacidadNotebook.setText("Notebooks: " + nb + " / " + TallerRepository.MAX_NOTEBOOKS_ACTIVOS);
        lblCapacidadSmartphone.setText("Smartphones: " + sm + " / " + TallerRepository.MAX_SMARTPHONES_ACTIVOS);
        lblCapacidadConsola.setText("Consolas: " + co + " / " + TallerRepository.MAX_CONSOLAS_ACTIVAS);
        lblTotalActivos.setText("Estimado en taller: " + formatoMoneda.format(totalIngresos));
    }

    private void actualizarCamposPorTipo(String tipo) {
        boolean esNotebook = "NOTEBOOK".equals(tipo);
        boolean esSmartphone = "SMARTPHONE".equals(tipo);
        boolean esConsola = "CONSOLA".equals(tipo);

        panelNotebook.setVisible(esNotebook);
        panelNotebook.setManaged(esNotebook);
        panelSmartphone.setVisible(esSmartphone);
        panelSmartphone.setManaged(esSmartphone);
        panelConsola.setVisible(esConsola);
        panelConsola.setManaged(esConsola);
    }

    @FXML
    private void onGuardar() {
        lblMensajeFormulario.setText("");
        try {
            Equipo equipo = construirEquipoDesdeFormulario();
            if (modoEdicion) {
                repository.actualizarEquipo(equipo);
            } else {
                repository.registrarEquipo(equipo);
            }
            cargarDatos();
            limpiarFormulario();
        } catch (ReglaNegocioException e) {
            lblMensajeFormulario.setText(e.getMessage());
        } catch (PersistenciaException e) {
            mostrarError("Error de base de datos", e.getMessage());
        }
    }

    @FXML
    private void onAvanzarEstado() {
        Equipo seleccionado = tblEquipos.getSelectionModel().getSelectedItem();
        if (seleccionado == null) {
            lblMensajeFormulario.setText("Seleccione un equipo de la tabla.");
            return;
        }
        try {
            repository.avanzarEstadoEquipo(seleccionado.getCodigo());
            cargarDatos();
            limpiarFormulario();
        } catch (ReglaNegocioException e) {
            lblMensajeFormulario.setText(e.getMessage());
        } catch (PersistenciaException e) {
            mostrarError("Error al actualizar estado", e.getMessage());
        }
    }

    @FXML
    private void onEliminar() {
        Equipo seleccionado = tblEquipos.getSelectionModel().getSelectedItem();
        if (seleccionado == null) {
            lblMensajeFormulario.setText("Seleccione un equipo para eliminar.");
            return;
        }

        Alert confirm = new Alert(Alert.AlertType.CONFIRMATION);
        confirm.setTitle("Confirmar eliminación");
        confirm.setHeaderText("Eliminar orden " + seleccionado.getCodigo());
        confirm.setContentText("Esta acción quitará el registro de la base de datos.");
        Optional<ButtonType> resp = confirm.showAndWait();
        if (resp.isEmpty() || resp.get() != ButtonType.OK) {
            return;
        }

        try {
            repository.eliminarEquipo(seleccionado.getCodigo());
            cargarDatos();
            limpiarFormulario();
        } catch (PersistenciaException e) {
            mostrarError("No se pudo eliminar", e.getMessage());
        }
    }

    @FXML
    private void onNuevo() {
        tblEquipos.getSelectionModel().clearSelection();
        limpiarFormulario();
    }

    @FXML
    private void onIrAClientes() {
        try {
            app.mostrarVistaClientes(stage);
        } catch (IOException e) {
            mostrarError("Error de navegación", "No se pudo abrir la vista de clientes.");
        }
    }

    private Equipo construirEquipoDesdeFormulario() throws ReglaNegocioException {
        String tipo = cmbTipo.getValue();
        String codigo = txtCodigo.getText();
        String marca = txtMarca.getText();
        String modelo = txtModelo.getText();
        String diagnostico = txtDiagnostico.getText();
        Cliente cliente = cmbCliente.getValue();
        EstadoReparacion estado = cmbEstado.getValue();

        int anio;
        try {
            anio = Integer.parseInt(txtAnio.getText().trim());
        } catch (NumberFormatException e) {
            throw new ReglaNegocioException("El año de fabricación debe ser un número entero.");
        }

        LocalDate fecha = LocalDate.now();
        if (modoEdicion && tblEquipos.getSelectionModel().getSelectedItem() != null) {
            fecha = tblEquipos.getSelectionModel().getSelectedItem().getFechaIngreso();
        }

        return switch (tipo) {
            case "NOTEBOOK" -> {
                double pulgadas;
                try {
                    pulgadas = Double.parseDouble(txtPulgadas.getText().trim().replace(",", "."));
                } catch (NumberFormatException e) {
                    throw new ReglaNegocioException("Ingrese un tamaño de pantalla válido en pulgadas.");
                }
                yield new Notebook(codigo, marca, modelo, anio, diagnostico, estado, fecha,
                        cliente, pulgadas, cmbTipoAlmacenamiento.getValue());
            }
            case "SMARTPHONE" -> {
                int gb;
                try {
                    gb = Integer.parseInt(txtAlmacenamientoGb.getText().trim());
                } catch (NumberFormatException e) {
                    throw new ReglaNegocioException("El almacenamiento debe ser un número entero en GB.");
                }
                yield new Smartphone(codigo, marca, modelo, anio, diagnostico, estado, fecha,
                        cliente, gb, cmbSistemaOperativo.getValue());
            }
            case "CONSOLA" -> {
                int controles;
                try {
                    controles = Integer.parseInt(txtCantidadControles.getText().trim());
                } catch (NumberFormatException e) {
                    throw new ReglaNegocioException("La cantidad de controles debe ser un número entero.");
                }
                yield new Consola(codigo, marca, modelo, anio, diagnostico, estado, fecha,
                        cliente, cmbEdicionConsola.getValue(), controles);
            }
            default -> throw new ReglaNegocioException("Tipo de equipo no reconocido.");
        };
    }

    private void cargarEnFormulario(Equipo equipo) {
        modoEdicion = true;
        txtCodigo.setText(equipo.getCodigo());
        txtCodigo.setDisable(true);
        cmbTipo.setValue(equipo.getTipoEquipo());
        cmbCliente.setValue(equipo.getCliente());
        txtMarca.setText(equipo.getMarca());
        txtModelo.setText(equipo.getModelo());
        txtAnio.setText(String.valueOf(equipo.getAnioFabricacion()));
        cmbEstado.setValue(equipo.getEstado());
        txtDiagnostico.setText(equipo.getDiagnostico());

        if (equipo instanceof Notebook nb) {
            txtPulgadas.setText(String.valueOf(nb.getPulgadasPantalla()));
            cmbTipoAlmacenamiento.setValue(nb.getTipoAlmacenamiento());
        } else if (equipo instanceof Smartphone sp) {
            txtAlmacenamientoGb.setText(String.valueOf(sp.getAlmacenamientoGb()));
            cmbSistemaOperativo.setValue(sp.getSistemaOperativo());
        } else if (equipo instanceof Consola co) {
            cmbEdicionConsola.setValue(co.getEdicion());
            txtCantidadControles.setText(String.valueOf(co.getCantidadControles()));
        }

        btnGuardar.setText("Actualizar equipo");
        btnAvanzarEstado.setDisable(equipo.getEstado() == EstadoReparacion.ENTREGADO);
        btnEliminar.setDisable(false);
        lblMensajeFormulario.setText("");
    }

    private void limpiarFormulario() {
        modoEdicion = false;
        txtCodigo.clear();
        txtCodigo.setDisable(false);
        cmbTipo.setValue("NOTEBOOK");
        txtMarca.clear();
        txtModelo.clear();
        txtAnio.setText("2024");
        cmbEstado.setValue(EstadoReparacion.INGRESADO);
        txtDiagnostico.clear();

        txtPulgadas.setText("14.0");
        cmbTipoAlmacenamiento.setValue("SSD");
        txtAlmacenamientoGb.setText("128");
        cmbSistemaOperativo.setValue("Android");
        cmbEdicionConsola.setValue("Sobremesa");
        txtCantidadControles.setText("1");

        actualizarCamposPorTipo("NOTEBOOK");
        btnGuardar.setText("Registrar equipo");
        btnAvanzarEstado.setDisable(true);
        btnEliminar.setDisable(true);
        lblMensajeFormulario.setText("");
    }

    private void mostrarError(String titulo, String detalle) {
        Alert alert = new Alert(Alert.AlertType.ERROR);
        alert.setTitle(titulo);
        alert.setHeaderText(null);
        alert.setContentText(detalle);
        alert.showAndWait();
    }
}
