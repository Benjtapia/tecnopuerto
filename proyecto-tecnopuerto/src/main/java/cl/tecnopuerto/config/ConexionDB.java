package cl.tecnopuerto.config;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public final class ConexionDB {

    private static final String URL = System.getProperty(
            "db.url",
            "jdbc:mysql://localhost:3306/tecnopuerto_db?useSSL=false&serverTimezone=America/Santiago&allowPublicKeyRetrieval=true"
    );
    private static final String USUARIO = System.getProperty("db.user", "root");
    private static final String CLAVE = System.getProperty("db.password", "");

    private ConexionDB() {
    }

    public static Connection obtenerConexion() throws SQLException {
        return DriverManager.getConnection(URL, USUARIO, CLAVE);
    }
}
