# Pruebas de contacto y registro admin

## Frontend

En la carpeta `frontend`, ejecuta `npm ci` y `npm run test:eft`. Karma abre Chrome sin ventana y Jasmine ejecuta once pruebas.

| Formulario | Casos comprobados |
| --- | --- |
| Contacto | Campos vacíos al abrir, edición, confirmación al guardar y conservación del mensaje si falla el envío. |
| Registro admin | Una clave incorrecta mantiene bloqueado el formulario. El registro correcto vuelve al inicio de sesión. |
| Navegación | El panel muestra el catálogo, sus controles y los mensajes a un ADMIN. Rechaza a un USER, que sí puede abrir favoritos. El menú y las tarjetas llevan al catálogo y al detalle. |

La cobertura de estos dos formularios y `ContactForm` fue de 81,42 % en líneas, 64,28 % en ramas y 100 % en funciones. El informe HTML se genera en `frontend/coverage`. La suite general `npm test` tiene pruebas anteriores que requieren migrar de Jest a Jasmine y corregir archivos de prueba con errores de sintaxis.

## Backend

En `juegoTodo-spring-main/juegotodo`, ejecuta `./mvnw.cmd verify` en Windows. En macOS o Linux usa `./mvnw verify`. Las siete pruebas pasaron con Spring Boot y H2 en memoria. Incluyen el registro y login del admin, el rechazo de una clave incorrecta, el guardado de un mensaje y el acceso exclusivo de administradores a las consultas.


## Evidencia de Ejecución

![Ejecución de pruebas unitarias](evidencias/pruebas-terminal.png)

![Reporte de cobertura](evidencias/cobertura-html.png)