package cl.tecnopuerto;

import cl.tecnopuerto.repository.TallerRepository;
import javafx.application.Application;
import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.stage.Stage;

import java.io.IOException;

public class MainApp extends Application {

    private final TallerRepository repository = new TallerRepository();

    @Override
    public void start(Stage primaryStage) throws IOException {
        mostrarVistaPrincipal(primaryStage);
        primaryStage.setTitle("TecnoPuerto - Gestión de Servicio Técnico");
        primaryStage.setMinWidth(1080);
        primaryStage.setMinHeight(700);
        primaryStage.show();
    }

    public void mostrarVistaPrincipal(Stage stage) throws IOException {
        FXMLLoader loader = new FXMLLoader(getClass().getResource("/cl/tecnopuerto/view/principal.fxml"));
        Parent root = loader.load();
        cl.tecnopuerto.controller.PrincipalController controller = loader.getController();
        controller.inicializar(this, stage, repository);

        Scene scene = new Scene(root, 1200, 760);
        scene.getStylesheets().add(getClass().getResource("/cl/tecnopuerto/view/estilos.css").toExternalForm());
        stage.setScene(scene);
    }

    public void mostrarVistaClientes(Stage stage) throws IOException {
        FXMLLoader loader = new FXMLLoader(getClass().getResource("/cl/tecnopuerto/view/clientes.fxml"));
        Parent root = loader.load();
        cl.tecnopuerto.controller.ClientesController controller = loader.getController();
        controller.inicializar(this, stage, repository);

        Scene scene = new Scene(root, 1080, 700);
        scene.getStylesheets().add(getClass().getResource("/cl/tecnopuerto/view/estilos.css").toExternalForm());
        stage.setScene(scene);
    }

    public static void main(String[] args) {
        launch(args);
    }
}
