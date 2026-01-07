--  Base de Datos para Proyecto de PAUUU

DROP TABLE IF EXISTS notas CASCADE;
DROP TABLE IF EXISTS materias CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  cedula CHAR(10) UNIQUE,
  nombre VARCHAR(50),
  clave VARCHAR(50),
  rol VARCHAR(20) DEFAULT 'estudiante'
);

INSERT INTO usuarios (cedula, nombre, clave, rol) VALUES ('1350621551', 'Paulina Admin', 'pau', 'admin');
INSERT INTO usuarios (cedula, nombre, clave, rol) VALUES ('0123456789', 'Estudiante Ari', '123', 'estudiante');

CREATE TABLE materias (
  id SERIAL PRIMARY KEY,
  nombre_materia VARCHAR(100) NOT NULL,
  profesor VARCHAR(100) NOT NULL,
  dia VARCHAR(20) NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL
);

INSERT INTO materias (nombre_materia, profesor, dia, hora_inicio, hora_fin) VALUES
('DSI', 'Ing. Enrique Macias', 'Lunes', '09:00', '10:00'),
('Base de Datos', 'Ing. Lorena Bowen', 'Martes', '10:00', '12:00'),
('HCI', 'Ing. Roberth Alcivar', 'Lunes', '11:00', '13:00'),
('Programación Orientada a Objetos', 'Ing. Oscar Lucas', 'Martes', '08:00', '10:00'),
('Redes de Computadoras', 'Ing. Michael Zambrano', 'Miércoles', '10:00', '12:00'),
('Sistemas Operativos', 'Ing. Lituma Edgar', 'Jueves', '14:00', '16:00'),
('Tecnologias de la información', 'Ing. Walter Zambrano', 'Viernes', '08:00', '10:00'),
('Bases de Datos Avanzadas', 'Ing. Javier Cedeño', 'Martes', '16:00', '18:00');

CREATE TABLE notas (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL, 
    materia_id INT NOT NULL,
    calificacion DECIMAL(4,2), 
    observacion VARCHAR(200),
    CONSTRAINT fk_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_materia FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
);