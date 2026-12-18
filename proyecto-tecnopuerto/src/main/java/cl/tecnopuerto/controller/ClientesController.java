package cl.tecnopuerto.controller;

import cl.tecnopuerto.MainApp;
import cl.tecnopuerto.exception.PersistenciaException;
import cl.tecnopuerto.exception.ReglaNegocioException;
import cl.tecnopuerto.model.Cliente;
import cl.tecnopuerto.repository.TallerRepository;
import javafx.beans.property.SimpleStringProperty;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;
import javafx.fxml.FXML;
import javafx.scene.control.Alert;
import javafx.scene.control.Button;
import javafx.scene.control.ButtonType;
import javafx.scene.control.Label;
import javafx.scene.control.TableColumn;
import javafx.scene.control.TableView;
import javafx.scene.control.TextField;
import javafx.stage.Stage;

import java.io.IOException;
import java.util.Optional;

public class ClientesController {

    @FXML private TableView<Cliente> tblClientes;
    @FXML private TableColumn<Cliente, String> colRut;
    @FXML private TableColumn<Cliente, String> colNombre;
    @FXML private TableColumn<Cliente, String> colTelefono;
    @FXML private TableColumn<Cliente, String> colEquipos;

    @FXML private TextField txtRut;
    @FXML private TextField txtNombre;
    @FXML private TextField txtTelefono;
    @FXML private Label lblMensaje;
    @FXML private Button btnGuardar;
    @FXML private Button btnEliminar;

    private final ObservableList<Cliente> listaClientes = FXCollections.observableArrayList();

    private MainApp app;
    private Stage stage;
    private TallerRepository repository;
    private boolean modoEdicion = false;

    public void inicializar(MainApp app, Stage stage, TallerRepository repository) {
        this.app = app;
        this.stage = stage;
        this.repository = repository;

        configurarTabla();
        cargarClientes();
        limpiarFormulario();
    }

    private void configurarTabla() {
        colRut.setCellValueFactory(d -> new SimpleStringProperty(d.getValue().getRut()));
        colNombre.setCellValueFactory(d -> new SimpleStringProperty(d.getValue().getNombreCompleto()));
        colTelefono.setCellValueFactory(d -> new SimpleStringProperty(d.getValue().getTelefono()));
        colEquipos.setCellValueFactory(d -> {
            try {
                int cantidad = repository.contarEquiposPorCliente(d.getValue().getRut());
                return new SimpleStringProperty(cantidad + " / " + TallerRepository.MAX_EQUIPOS_POR_CLIENTE);
            } catch (PersistenciaException e) {
                return new SimpleStringProperty("-");
            }
        });

        tblClientes.setItems(listaClientes);
        tblClientes.getSelectionModel().selectedItemProperty().addListener((obs, ant, sel) -> {
            if (sel != null) {
                cargarEnFormulario(sel);
            }
        });
    }

    private void cargarClientes() {
        try {
            listaClientes.setAll(repository.listarClientes());
        } catch (PersistenciaException e) {
            mostrarError("Error al cargar clientes", e.getMessage());
        }
    }

    @FXML
    private void onGuardar() {
        lblMensaje.setText("");
        Cliente cliente = new Cliente(txtRut.getText(), txtNombre.getText(), txtTelefono.getText());
        try {
            if (modoEdicion) {
                repository.actualizarCliente(cliente);
            } else {
                repository.registrarCliente(cliente);
            }
            cargarClientes();
            limpiarFormulario();
        } catch (ReglaNegocioException e) {
            lblMensaje.setText(e.getMessage());
        } catch (PersistenciaException e) {
            mostrarError("Error de base de datos", e.getMessage());
        }
    }

    @FXML
    private void onEliminar() {
        Cliente seleccionado = tblClientes.getSelectionModel().getSelectedItem();
        if (seleccionado == null) {
            lblMensaje.setText("Seleccione un cliente de la tabla.");
            return;
        }

        Alert confirm = new Alert(Alert.AlertType.CONFIRMATION);
        confirm.setTitle("Confirmar eliminación");
        confirm.setHeaderText("Eliminar cliente " + seleccionado.getNombreCompleto());
        confirm.setContentText("Solo se puede eliminar si no posee equipos asociados.");
        Optional<ButtonType> resp = confirm.showAndWait();
        if (resp.isEmpty() || resp.get() != ButtonType.OK) {
            return;
        }

        try {
            repository.eliminarCliente(seleccionado.getRut());
            cargarClientes();
            limpiarFormulario();
        } catch (ReglaNegocioException e) {
            lblMensaje.setText(e.getMessage());
        } catch (PersistenciaException e) {
            mostrarError("Error al eliminar", e.getMessage());
        }
    }

    @FXML
    private void onNuevo() {
        tblClientes.getSelectionModel().clearSelection();
        limpiarFormulario();
    }

    @FXML
    private void onVolverEquipos() {
        try {
            app.mostrarVistaPrincipal(stage);
        } catch (IOException e) {
            mostrarError("Error de navegación", "No se pudo volver a la vista de equipos.");
        }
    }

    private void cargarEnFormulario(Cliente cliente) {
        modoEdicion = true;
        txtRut.setText(cliente.getRut());
        txtRut.setDisable(true);
        txtNombre.setText(cliente.getNombreCompleto());
        txtTelefono.setText(cliente.getTelefono());
        btnGuardar.setText("Actualizar cliente");
        btnEliminar.setDisable(false);
        lblMensaje.setText("");
    }

    private void limpiarFormulario() {
        modoEdicion = false;
        txtRut.clear();
        txtRut.setDisable(false);
        txtNombre.clear();
        txtTelefono.clear();
        btnGuardar.setText("Registrar cliente");
        btnEliminar.setDisable(true);
        lblMensaje.setText("");
    }

    private void mostrarError(String titulo, String detalle) {
        Alert alert = new Alert(Alert.AlertType.ERROR);
        alert.setTitle(titulo);
        alert.setHeaderText(null);
        alert.setContentText(detalle);
        alert.showAndWait();
    }
}
