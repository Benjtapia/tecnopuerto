CREATE DATABASE IF NOT EXISTS tecnopuerto_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tecnopuerto_db;

CREATE TABLE IF NOT EXISTS clientes (
    rut VARCHAR(12) NOT NULL,
    nombre_completo VARCHAR(120) NOT NULL,
    telefono CHAR(9) NOT NULL,
    PRIMARY KEY (rut)
);

CREATE TABLE IF NOT EXISTS equipos (
    codigo VARCHAR(10) NOT NULL,
    tipo ENUM('NOTEBOOK', 'SMARTPHONE', 'CONSOLA') NOT NULL,
    marca VARCHAR(60) NOT NULL,
    modelo VARCHAR(80) NOT NULL,
    anio_fabricacion INT NOT NULL,
    diagnostico VARCHAR(255) NOT NULL,
    estado ENUM('INGRESADO', 'EN_DIAGNOSTICO', 'REPARADO', 'ENTREGADO') NOT NULL DEFAULT 'INGRESADO',
    fecha_ingreso DATE NOT NULL,
    rut_cliente VARCHAR(12) NOT NULL,
    pulgadas_pantalla DECIMAL(4,1) NULL,
    tipo_almacenamiento VARCHAR(10) NULL,
    almacenamiento_gb INT NULL,
    sistema_operativo VARCHAR(20) NULL,
    edicion_consola VARCHAR(20) NULL,
    cantidad_controles INT NULL,
    PRIMARY KEY (codigo),
    CONSTRAINT fk_equipos_cliente
        FOREIGN KEY (rut_cliente) REFERENCES clientes (rut)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

INSERT INTO clientes (rut, nombre_completo, telefono) VALUES
('18452310-4', 'Matías Contreras Silva', '984512304'),
('17903421-K', 'Valentina Muñoz Paredes', '973201845'),
('20114892-7', 'Sebastián Araya López', '961487520');

INSERT INTO equipos (
    codigo, tipo, marca, modelo, anio_fabricacion, diagnostico, estado, fecha_ingreso, rut_cliente,
    pulgadas_pantalla, tipo_almacenamiento, almacenamiento_gb, sistema_operativo, edicion_consola, cantidad_controles
) VALUES
('NBK1024', 'NOTEBOOK', 'Lenovo', 'ThinkPad T14', 2022, 'Limpieza interna y cambio de pasta térmica', 'EN_DIAGNOSTICO', '2026-12-10', '18452310-4', 14.0, 'NVMe', NULL, NULL, NULL, NULL),
('SM-4510', 'SMARTPHONE', 'Apple', 'iPhone 14', 2023, 'Reemplazo de batería degradada', 'INGRESADO', '2026-12-12', '17903421-K', NULL, NULL, 256, 'iOS', NULL, NULL),
('CNS0482', 'CONSOLA', 'Sony', 'PlayStation 5', 2021, 'Falla en puerto HDMI y mantención general', 'REPARADO', '2026-12-08', '20114892-7', NULL, NULL, NULL, NULL, 'Sobremesa', 2),
('SM-9021', 'SMARTPHONE', 'Samsung', 'Galaxy S23', 2023, 'Cambio de módulo de pantalla', 'ENTREGADO', '2026-12-02', '18452310-4', NULL, NULL, 512, 'Android', NULL, NULL);
