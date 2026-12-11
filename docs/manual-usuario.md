# Manual de Usuario — Plataforma Web JuegoTodo

## Introducción

**JuegoTodo** es una aplicación web que permite explorar un catálogo de videojuegos, comparar precios, revisar ofertas activas, acceder a los enlaces de compra oficial y guardar títulos favoritos en una cuenta personal. Este manual está dirigido a visitantes, usuarios registrados (`USER`) y administradores del catálogo (`ADMIN`).

## Requisitos

- Un computador o dispositivo móvil con un navegador web moderno y conexión a internet.
- Para gestionar el catálogo y revisar consultas, una cuenta habilitada con rol `ADMIN`.
- La aplicación web no requiere instalar software adicional en el equipo.

## Acceso a JuegoTodo

Ingresa a la plataforma desde el navegador mediante la dirección web desplegada (`https://juegotodo-frontend-2026.onrender.com`) o en entorno local (`http://localhost:5173`).

En la página de inicio se presentan los lanzamientos destacados, ofertas y contenido multimedia. La barra superior muestra el contador de juegos guardados, el acceso a la cuenta activa y el cierre de sesión, mientras que el menú lateral despliega el acceso al catálogo completo, categorías rápidas, ofertas, contacto y, para administradores, el panel de gestión.

## Consultar el catálogo

1. Abre **Catálogo completo** en el menú lateral.
2. Utiliza la barra de búsqueda para filtrar videojuegos por nombre.
3. Selecciona una categoría para acotar los resultados.
4. Cambia el criterio de ordenamiento para organizar por precio o nombre.
5. Presiona **Limpiar filtros** para restablecer el listado completo.
6. Selecciona cualquier tarjeta para abrir su vista de detalle con descripción, categoría, precio y enlace a la tienda oficial.

## Crear una cuenta e iniciar sesión

1. Selecciona **Iniciar sesión** en la barra superior.
2. Para registrarte, cambia a la pestaña **Crear cuenta** e ingresa tu nombre de usuario, correo electrónico y una contraseña de al menos 8 caracteres.
3. Envía el formulario; la cuenta nueva se crea automáticamente con rol `USER` e inicia sesión.
4. En futuros ingresos, accede con el mismo correo y contraseña.
5. Al recargar el navegador, JuegoTodo mantiene la sesión activa mientras la cookie de renovación siga vigente.
6. Presiona **Cerrar sesión** para revocar el acceso actual de forma segura.

Por seguridad, la contraseña nunca se almacena en el navegador: el servidor la cifra mediante **BCrypt**, guarda el *refresh token* en una cookie `HttpOnly` y mantiene el token de acceso únicamente en memoria.

## Guardar y quitar favoritos

La lista personal de favoritos está disponible únicamente para usuarios con sesión iniciada:

1. Abre la vista de detalle de cualquier videojuego.
2. Selecciona **Agregar a favoritos**.
3. Ingresa a **Juegos guardados** en la barra superior (o **Juegos favoritos** en el menú) para revisar tu lista.
4. Presiona **Quitar** para eliminar un título de tu colección.

Cada cuenta visualiza exclusivamente sus propios favoritos. Si un visitante sin sesión intenta acceder a esta sección, el sistema lo redirige al inicio de sesión.

## Revisar ofertas

Selecciona **Ofertas** en el menú lateral para visualizar únicamente los videojuegos marcados en promoción por el equipo administrador. Al abrir cualquier tarjeta puedes revisar su precio rebajado y visitar la tienda oficial.

## Enviar un mensaje de contacto

Ingresa a **Contacto** desde el menú, completa tu nombre, correo electrónico y consulta, y presiona **Enviar mensaje**. El sistema valida los campos antes del envío y muestra una confirmación una vez que el servidor registra el mensaje.

## Administración del catálogo

El acceso a `/admin` está restringido a cuentas con rol `ADMIN`. Para habilitar una cuenta administradora, entra a **Iniciar sesión**, selecciona **Crear cuenta admin**, ingresa la clave maestra de configuración y registra tus credenciales; luego inicia sesión normalmente en `/login`.

1. Inicia sesión con una cuenta de rol `ADMIN`.
2. Abre **Administrador** en el menú lateral.
3. Selecciona **Agregar juego** para crear una ficha nueva, o **Editar** en la fila de un producto existente.
4. Completa el nombre, categoría, precio, descripción e imagen. Opcionalmente, añade el enlace a la tienda oficial y marca la casilla de oferta si corresponde.
5. Guarda los cambios para actualizar el catálogo en el servidor.
6. Utiliza **Eliminar** y confirma la acción para dar de baja un videojuego.
7. En la sección de **Mensajes de contacto**, revisa las consultas enviadas por los usuarios desde el portal público.
8. Cierra sesión al finalizar las tareas de administración.

La autorización de administrador se valida tanto en el frontend como en cada endpoint del backend mediante JWT; intentar acceder a `/admin` con una cuenta `USER` muestra una pantalla de acceso denegado.

## Problemas comunes

| Síntoma | Qué hacer |
| --- | --- |
| El catálogo no carga | Verifica tu conexión a internet y recarga la página (en despliegues gratuitos el servidor puede tardar unos segundos en iniciar tras inactividad). |
| No puedes iniciar sesión | Revisa que el correo y la contraseña estén bien escritos. Si olvidaste la clave, solicita asistencia al equipo administrador. |
| No puedes guardar favoritos | Inicia sesión con tu cuenta antes de agregar juegos a tu lista. |
| El panel administrativo no aparece | Verifica que hayas iniciado sesión con una cuenta que tenga rol `ADMIN`. |
| La sesión se cierra tras varios días | Vuelve a iniciar sesión; la cookie de renovación tiene un tiempo de expiración configurado por seguridad. |