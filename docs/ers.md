# Especificación de Requisitos de Software (ERS)
## Proyecto: JuegoTodo — Tienda Online y Comparador de Precios de Videojuegos

**Asignatura:** DSY1104 – Desarrollo Fullstack II  
**Institución:** Duoc UC  
**Integrantes:** Cristóbal Montealegre, Javier Henríquez, Dael Espinoza  
**Fecha:** Diciembre 2026  
**URL Frontend (Producción):** https://juegotodo-frontend-2026.onrender.com  
**URL Backend API (Producción):** https://juegotodo-spring.onrender.com  
**Documentación Swagger:** https://juegotodo-spring.onrender.com/swagger-ui.html  

---

## 1. Introducción

### 1.1 Propósito
El presente documento define los requerimientos funcionales, no funcionales, reglas de negocio y arquitectura del sistema **JuegoTodo**, una plataforma web full stack orientada a la visualización, comparación de precios y administración de un catálogo de videojuegos. Sirve como referencia técnica para el desarrollo, validación mediante pruebas unitarias y evaluación final del proyecto.

### 1.2 Alcance del Sistema
**JuegoTodo** es una aplicación web desacoplada compuesta por:
1. **Aplicación Frontend (SPA):** Desarrollada con React y Vite bajo la metodología *Atomic Design*, con diseño responsivo mediante Bootstrap y validaciones interactivas en JavaScript.
2. **Servicio Backend (API REST):** Desarrollado en Java 21 con Spring Boot 4, encargado de la lógica de negocio, seguridad mediante JWT y exposición de operaciones CRUD documentadas con OpenAPI/Swagger.
3. **Base de Datos Relacional:** Instancia PostgreSQL alojada en Neon, gestionada mediante Spring Data JPA / Hibernate.

### 1.3 Definiciones y Acrónimos
- **API REST:** Interfaz de programación de aplicaciones basada en arquitectura REST sobre HTTP/HTTPS con intercambio de datos en formato JSON.
- **JWT (JSON Web Token):** Estándar utilizado para la autenticación segura y autorización basada en roles sin estado (*stateless*).
- **CRUD:** Operaciones básicas de persistencia: Crear (*Create*), Leer (*Read*), Actualizar (*Update*) y Eliminar (*Delete*).
- **Atomic Design:** Metodología de organización de interfaz de usuario dividida en átomos, moléculas, organismos y páginas.

---

## 2. Descripción General

### 2.1 Perspectiva del Producto
El sistema opera bajo una arquitectura cliente-servidor dividida en tres capas principales:
- **Capa de Presentación:** Interfaz web en React que consume los servicios REST mediante un cliente HTTP centralizado (`src/api/client.js`) y gestiona el estado global de sesión (`AuthContext.jsx`).
- **Capa de Lógica y Seguridad:** Backend en Spring Boot que valida credenciales, verifica tokens JWT (`JwtFilter`, `JwtUtil`), controla permisos por rol (`SecurityConfig`) y procesa las reglas de negocio en los servicios.
- **Capa de Datos:** Base de datos PostgreSQL en Neon con carga automática de catálogo inicial (`DatosIniciales.java` y `productos-iniciales.json`).

### 2.2 Actores y Roles de Usuario
El sistema contempla tres perfiles de acceso claramente diferenciados:

| Rol | Descripción | Capacidades principales |
| :--- | :--- | :--- |
| **Visitante (No autenticado)** | Usuario público que ingresa al portal web. | Explorar catálogo, filtrar por categoría, ver ofertas, revisar detalle de juegos, comparar precios, enviar formulario de contacto y registrarse. |
| **Usuario Registrado (`USER`)** | Cliente con cuenta activa e inicio de sesión mediante JWT. | Todas las acciones del visitante más la gestión personal de su lista de videojuegos favoritos. |
| **Administrador (`ADMIN`)** | Usuario con privilegios de gestión del sistema. | Acceso al panel de administración protegido para realizar CRUD completo de videojuegos y revisar mensajes enviados desde contacto. |

### 2.3 Restricciones y Supuestos
- **Seguridad de credenciales:** Ninguna credencial de base de datos, clave secreta JWT ni clave de creación de administrador (`ADMIN_SETUP_KEY`) se almacena en el código fuente; se inyectan mediante variables de entorno.
- **Persistencia de sesión:** La sesión del usuario autenticado se mantiene activa frente a recargas del navegador mediante el almacenamiento seguro del token y su renovación (`refreshToken`).
- **Compatibilidad:** El sitio debe visualizarse correctamente tanto en resoluciones de escritorio como en dispositivos móviles.

---

## 3. Requerimientos Funcionales (RF)

### RF-01: Visualización del catálogo público y multimedia
- **Descripción:** El sistema debe mostrar una página principal (`Home`) con carrusel de novedades, sección de ofertas destacadas, contenido multimedia embebido (tráiler) y vistas dedicadas para todo el catálogo (`Products`) y descuentos (`Ofertas`).
- **Detalle:** Al seleccionar cualquier videojuego, el sistema debe desplegar su vista de detalle (`ProductDetail`) con título, categoría, descripción, imagen y precio.

### RF-02: Filtrado por categorías y comparación de precios
- **Descripción:** El usuario debe poder filtrar los videojuegos disponibles según su categoría (Acción, Historia, Deporte, Multijugador, Shooter, entre otras) y visualizar una sección de comparación de precios (`PriceComparatorSection`).
- **Criterio de aceptación:** Los filtros actualizan el listado en pantalla sin recargar la página y muestran un mensaje informativo si no existen coincidencias.

### RF-03: Registro e inicio de sesión de usuarios
- **Descripción:** El sistema debe permitir a nuevos usuarios crear una cuenta e iniciar sesión (`Login`) mediante correo electrónico y contraseña.
- **Validaciones:** Los formularios en frontend deben incluir etiquetas asociadas, atributos de autocompletado y mensajes de error claros antes de enviar datos vacíos o con formato inválido.
- **Salida:** El backend retorna un `accessToken` JWT, un `refreshToken` y los datos del rol asignado.

### RF-04: Gestión de lista de favoritos
- **Descripción:** Todo usuario autenticado (`USER` o `ADMIN`) puede agregar videojuegos a su lista de favoritos, consultarlos en la vista `Favoritos` y eliminarlos cuando lo desee.
- **Regla de negocio:** Si un usuario no autenticado intenta acceder a favoritos, el sistema restringe el acceso o solicita iniciar sesión.

### RF-05: Formulario de contacto
- **Descripción:** El portal debe disponer de una vista de contacto (`Contacto`) con un formulario validado en JavaScript para enviar consultas o comentarios.
- **Persistencia:** Los mensajes enviados se almacenan en la base de datos a través del endpoint `POST /api/contacto`.

### RF-06: Registro protegido de administradores
- **Descripción:** El sistema cuenta con una ruta específica (`RegistroAdmin`) para crear cuentas con rol `ADMIN`.
- **Regla de seguridad:** La creación de un administrador exige una clave secreta de configuración (`ADMIN_SETUP_KEY`) validada en el backend; si la clave es incorrecta o no está configurada, el registro es rechazado.

### RF-07: Administración CRUD de videojuegos
- **Descripción:** Desde el panel `Admin` (protegido por `ProtectedRoute`), el administrador puede listar todos los productos en una tabla (`AdminProductTable`), crear nuevos juegos, editar información existente mediante modal (`AdminProductModal`) y eliminar registros.
- **Endpoints asociados:** `GET /api/productos`, `POST /api/productos`, `PUT /api/productos/{id}`, `DELETE /api/productos/{id}`.

### RF-08: Gestión de mensajes de contacto
- **Descripción:** El panel de administración incluye una sección (`AdminMensajes`) donde el administrador puede visualizar las consultas enviadas por los usuarios a través del formulario de contacto.

---

## 4. Requerimientos No Funcionales (RNF)

- **RNF-01 (Seguridad y Control de Acceso):** Las contraseñas se almacenan cifradas en base de datos. Las rutas administrativas en backend están protegidas por Spring Security verificando la firma y expiración del JWT, mientras que el frontend bloquea el acceso no autorizado mediante `ProtectedRoute.jsx`.
- **RNF-02 (Estructura Web y Responsividad):** La interfaz utiliza etiquetas semánticas de HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), hojas de estilo CSS modulares por vista y componentes responsivos de Bootstrap.
- **RNF-03 (Calidad y Pruebas Unitarias):** Los componentes críticos del frontend (átomos, moléculas, organismos y páginas) cuentan con pruebas unitarias automatizadas desarrolladas con **Jasmine** y ejecutadas mediante **Karma**, además de pruebas de integración en backend (`ApiIntegracionTests.java`).
- **RNF-04 (Interoperabilidad y Documentación):** Toda la comunicación entre frontend y backend se realiza vía API REST con políticas CORS configuradas explícitamente y documentación interactiva accesible en `/swagger-ui.html`.

---

## 5. Modelo de Datos (Entidades Principales)

| Entidad | Tabla BD | Atributos principales | Descripción |
| :--- | :--- | :--- | :--- |
| **Usuario** | `usuarios` | `id`, `nombre`, `correo`, `password`, `rol` | Almacena credenciales cifradas con BCrypt y rol (`USER` / `ADMIN`). |
| **Producto** | `producto` | `id`, `nombre`, `descripcion`, `precio`, `oferta`, `imagen`, `tienda_oficial`, `categoria_id` | Representa los videojuegos del catálogo y sus precios. |
| **Categoría** | `categoria` | `id`, `nombre`, `imagen` | Clasificación temática de los videojuegos. |
| **Favorito** | `favoritos` | `id`, `usuario_id`, `producto_id`, `fecha` | Relación entre usuarios y videojuegos guardados en favoritos. |
| **MensajeContacto** | `mensajes_contacto` | `id`, `nombre`, `correo`, `texto`, `fecha` | Consultas enviadas desde el formulario de contacto. |
| **RefreshToken** | `refresh_tokens` | `id`, `usuario_id`, `hash_jti`, `fecha_expiracion`, `revocado` | Tokens de renovación para mantener activa la sesión JWT. |