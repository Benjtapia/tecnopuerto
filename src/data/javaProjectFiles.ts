import pomXml from '../../proyecto-tecnopuerto/pom.xml?raw';
import schemaSql from '../../proyecto-tecnopuerto/sql/tecnopuerto.sql?raw';
import propuestaTxt from '../../proyecto-tecnopuerto/propuesta_caso.txt?raw';
import mainAppJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/MainApp.java?raw';
import conexionDbJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/config/ConexionDB.java?raw';
import facturableJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/model/Facturable.java?raw';
import estadoJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/model/EstadoReparacion.java?raw';
import clienteJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/model/Cliente.java?raw';
import equipoJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/model/Equipo.java?raw';
import notebookJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/model/Notebook.java?raw';
import smartphoneJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/model/Smartphone.java?raw';
import consolaJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/model/Consola.java?raw';
import reglaExceptionJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/exception/ReglaNegocioException.java?raw';
import persistenciaExceptionJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/exception/PersistenciaException.java?raw';
import clienteDaoJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/dao/ClienteDAO.java?raw';
import equipoDaoJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/dao/EquipoDAO.java?raw';
import mysqlClienteDaoJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/dao/MySqlClienteDAO.java?raw';
import mysqlEquipoDaoJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/dao/MySqlEquipoDAO.java?raw';
import tallerRepositoryJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/repository/TallerRepository.java?raw';
import principalControllerJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/controller/PrincipalController.java?raw';
import clientesControllerJava from '../../proyecto-tecnopuerto/src/main/java/cl/tecnopuerto/controller/ClientesController.java?raw';
import principalFxml from '../../proyecto-tecnopuerto/src/main/resources/cl/tecnopuerto/view/principal.fxml?raw';
import clientesFxml from '../../proyecto-tecnopuerto/src/main/resources/cl/tecnopuerto/view/clientes.fxml?raw';
import estilosCss from '../../proyecto-tecnopuerto/src/main/resources/cl/tecnopuerto/view/estilos.css?raw';

export interface ArchivoProyecto {
  ruta: string;
  grupo: 'Proyecto' | 'Modelo' | 'Excepciones' | 'DAO y Repository' | 'Controladores' | 'Vistas FXML';
  contenido: string;
}

export const PROPUESTA_TEXTO = propuestaTxt;

export const ARCHIVOS_PROYECTO: ArchivoProyecto[] = [
  { ruta: 'pom.xml', grupo: 'Proyecto', contenido: pomXml },
  { ruta: 'sql/tecnopuerto.sql', grupo: 'Proyecto', contenido: schemaSql },
  { ruta: 'src/main/java/cl/tecnopuerto/MainApp.java', grupo: 'Proyecto', contenido: mainAppJava },
  { ruta: 'src/main/java/cl/tecnopuerto/config/ConexionDB.java', grupo: 'Proyecto', contenido: conexionDbJava },

  { ruta: 'src/main/java/cl/tecnopuerto/model/Facturable.java', grupo: 'Modelo', contenido: facturableJava },
  { ruta: 'src/main/java/cl/tecnopuerto/model/EstadoReparacion.java', grupo: 'Modelo', contenido: estadoJava },
  { ruta: 'src/main/java/cl/tecnopuerto/model/Cliente.java', grupo: 'Modelo', contenido: clienteJava },
  { ruta: 'src/main/java/cl/tecnopuerto/model/Equipo.java', grupo: 'Modelo', contenido: equipoJava },
  { ruta: 'src/main/java/cl/tecnopuerto/model/Notebook.java', grupo: 'Modelo', contenido: notebookJava },
  { ruta: 'src/main/java/cl/tecnopuerto/model/Smartphone.java', grupo: 'Modelo', contenido: smartphoneJava },
  { ruta: 'src/main/java/cl/tecnopuerto/model/Consola.java', grupo: 'Modelo', contenido: consolaJava },

  { ruta: 'src/main/java/cl/tecnopuerto/exception/ReglaNegocioException.java', grupo: 'Excepciones', contenido: reglaExceptionJava },
  { ruta: 'src/main/java/cl/tecnopuerto/exception/PersistenciaException.java', grupo: 'Excepciones', contenido: persistenciaExceptionJava },

  { ruta: 'src/main/java/cl/tecnopuerto/dao/ClienteDAO.java', grupo: 'DAO y Repository', contenido: clienteDaoJava },
  { ruta: 'src/main/java/cl/tecnopuerto/dao/EquipoDAO.java', grupo: 'DAO y Repository', contenido: equipoDaoJava },
  { ruta: 'src/main/java/cl/tecnopuerto/dao/MySqlClienteDAO.java', grupo: 'DAO y Repository', contenido: mysqlClienteDaoJava },
  { ruta: 'src/main/java/cl/tecnopuerto/dao/MySqlEquipoDAO.java', grupo: 'DAO y Repository', contenido: mysqlEquipoDaoJava },
  { ruta: 'src/main/java/cl/tecnopuerto/repository/TallerRepository.java', grupo: 'DAO y Repository', contenido: tallerRepositoryJava },

  { ruta: 'src/main/java/cl/tecnopuerto/controller/PrincipalController.java', grupo: 'Controladores', contenido: principalControllerJava },
  { ruta: 'src/main/java/cl/tecnopuerto/controller/ClientesController.java', grupo: 'Controladores', contenido: clientesControllerJava },

  { ruta: 'src/main/resources/cl/tecnopuerto/view/principal.fxml', grupo: 'Vistas FXML', contenido: principalFxml },
  { ruta: 'src/main/resources/cl/tecnopuerto/view/clientes.fxml', grupo: 'Vistas FXML', contenido: clientesFxml },
  { ruta: 'src/main/resources/cl/tecnopuerto/view/estilos.css', grupo: 'Vistas FXML', contenido: estilosCss },
];
