# Informe de Pruebas Unitarias y Cobertura — JuegoTodo

## Pruebas Unitarias Frontend (Karma + Jasmine)

Desde la carpeta `frontend`, ejecuta `npm install` (o `npm ci`) y luego `npm test`. Karma levanta `ChromeHeadless` y Jasmine ejecuta automáticamente las 11 pruebas unitarias configuradas para los flujos críticos de la aplicación:

| Módulo / Vista | Casos comprobados |
| --- | --- |
| **Contacto (`Contacto` / `ContactForm`)** | Renderizado con campos vacíos al abrir, validación y edición de entradas, confirmación visual al guardar y conservación del mensaje si falla el envío al servidor. |
| **Registro Admin (`RegistroAdmin`)** | Bloqueo del formulario cuando la clave maestra es incorrecta y redirección al inicio de sesión tras un registro válido. |
| **Acceso y Navegación (`AccesoPanel`)** | Visualización del catálogo, controles CRUD y mensajes para un rol `ADMIN`; restricción de acceso para rol `USER` (habilitando favoritos); navegación desde menú y tarjetas hacia catálogo y detalle. |

### Resultados de Cobertura (Istanbul)

La ejecución sobre los componentes y vistas evaluadas alcanzó un **81,42 % en líneas y sentencias**, **64,28 % en ramas** y **100 % en funciones**, generando el reporte visual en `frontend/coverage/index.html`.

## Pruebas de Integración Backend (Spring Boot Test + H2)

Desde la carpeta `juegoTodo-spring-main/juegotodo`, ejecuta `./mvnw.cmd verify` en Windows (o `./mvnw verify` en macOS/Linux). Las **7 pruebas de integración** (`ApiIntegracionTests` y `JuegotodoApplicationTests`) se ejecutan sobre una base de datos H2 aislada en memoria y validan:

- Registro e inicio de sesión con generación de JWT y rotación de *refresh token*.
- Creación protegida de cuentas `ADMIN` y rechazo ante clave maestra inválida.
- Autorización por roles en endpoints CRUD de productos y separación de favoritos por usuario.
- Guardado de mensajes desde `/api/contacto` y consulta restringida exclusivamente a administradores.

## Resumen de Verificación Técnica

| Componente / Suite | Herramienta | Resultado Obtenido | Estado |
| --- | --- | --- | --- |
| **Pruebas Unitarias Frontend (11 specs)** | Karma + Jasmine (`ChromeHeadless`) | 11 / 11 pruebas aprobadas (0 fallos) | Aprobado |
| **Cobertura de Funciones** | Istanbul / Karma Coverage | 100 % (11/11 funciones cubiertas) | Aprobado |
| **Cobertura de Líneas y Sentencias** | Istanbul / Karma Coverage | 81,42 % (57/70 líneas cubiertas) | Aprobado |
| **Pruebas de Integración Backend (7 tests)** | Spring Boot Test + H2 | 7 / 7 pruebas aprobadas | Aprobado |

## Evidencia de Ejecución

![Ejecución de pruebas unitarias](evidencias/pruebas-terminal.png)

![Reporte de cobertura](evidencias/cobertura-html.png)