# API e integración de Juegotodo

Este documento describe la API REST implementada en el backend de Juegotodo (Spring Boot) y cómo la consume el frontend desarrollado en React.

## URL y documentación

- **Backend (Producción Render):** `https://juegotodo-spring.onrender.com`
- **Frontend (Producción Render):** `https://juegotodo-frontend-2026.onrender.com`
- **Desarrollo local:** `http://localhost:8080` (Backend) y `http://localhost:5173` (Frontend)
- **Swagger UI:** `/swagger-ui.html`
- **OpenAPI JSON:** `/v3/api-docs`
- **Health check público:** `GET /api/health`

El frontend define la ruta base del servidor mediante `VITE_API_URL`. El backend limita CORS a los orígenes declarados en `CORS_ORIGINS` y habilita credenciales para el intercambio de cookies de sesión.

## Modelo de datos

| Entidad | Datos principales | Relación |
| --- | --- | --- |
| `categoria` | id, nombre, imagen | Una categoría agrupa videojuegos. |
| `producto` | id, categoría, nombre, precio, descripción, oferta, imagen y tienda oficial | Pertenece a una categoría. |
| `usuarios` | id, nombre, correo, contraseña BCrypt y rol | Puede guardar favoritos. |
| `favoritos` | id, usuario, producto y fecha | Cada favorito pertenece al usuario autenticado. |
| `refresh_tokens` | usuario, hash JTI, expiración y revocación | Permite rotar y cerrar sesiones. |
| `mensajes_contacto` | id, nombre, correo, texto y fecha | Guarda las consultas para el panel administrativo. |

Si la tabla de productos parte vacía al iniciar el servidor, Spring carga automáticamente 55 videojuegos de ejemplo y sus cinco categorías iniciales.

## Endpoints

El rol `USER` se asigna por defecto en el registro normal. El registro de administrador exige la clave maestra configurada en el backend y asigna `ADMIN` directamente en el servidor. Un administrador autenticado también puede gestionar cuentas mediante la API.

| Método | Ruta | Acceso | Respuesta principal |
| --- | --- | --- | --- |
| GET | `/api/health` | Público | `200` estado del servicio |
| GET | `/api/productos` | Público | `200` lista; `[]` si no hay registros |
| GET | `/api/productos/{id}` | Público | `200`, `404` si no existe |
| GET | `/api/productos/buscar?nombre=zelda` | Público | `200` lista filtrada |
| GET | `/api/productos/categoria/{idCategoria}` | Público | `200` lista filtrada, `404` si categoría no existe |
| GET | `/api/productos/ofertas` | Público | `200` lista de ofertas |
| POST | `/api/productos` | ADMIN | `201`, cuerpo creado y cabecera `Location` |
| PUT | `/api/productos/{id}` | ADMIN | `200`, producto actualizado |
| DELETE | `/api/productos/{id}` | ADMIN | `204`, sin cuerpo |
| GET | `/api/categorias` | Público | `200` lista de categorías |
| GET | `/api/categorias/{id}` | Público | `200`, `404` si no existe |
| POST | `/api/categorias` | ADMIN | `201` categoría creada |
| PUT | `/api/categorias/{id}` | ADMIN | `200` categoría actualizada |
| DELETE | `/api/categorias/{id}` | ADMIN | `204` |
| POST | `/api/usuarios/registro` | Público | `201` perfil y JWT de acceso; cookie HttpOnly |
| POST | `/api/usuarios/validar-clave-admin` | Clave maestra | `204` si coincide; `403` incorrecta; `503` sin configuración |
| POST | `/api/usuarios/registro-admin` | Clave maestra | `201` perfil ADMIN; la cuenta inicia sesión después en `/login` |
| POST | `/api/usuarios/login` | Público | `200` perfil y JWT de acceso; cookie HttpOnly |
| POST | `/api/usuarios/renovar` | Cookie HttpOnly | `200` nuevo JWT; rota el refresh token |
| POST | `/api/usuarios/logout` | Cookie HttpOnly | `204`; revoca sesión y elimina cookie |
| GET | `/api/usuarios/me` | USER o ADMIN | `200` perfil de la sesión |
| GET | `/api/usuarios` | ADMIN | `200` lista de perfiles sin contraseñas |
| GET | `/api/usuarios/{id}` | Propio usuario o ADMIN | `200`, `403` para otra cuenta |
| POST | `/api/usuarios/admin` | ADMIN | `201` cuenta creada |
| PUT | `/api/usuarios/{id}` | ADMIN | `200` cuenta actualizada |
| PATCH | `/api/usuarios/{id}/rol` | ADMIN | `200` rol actualizado |
| DELETE | `/api/usuarios/{id}` | ADMIN | `204` |
| POST | `/api/contacto` | Público | `201` mensaje guardado |
| GET | `/api/contacto` | ADMIN | `200` mensajes del más reciente al más antiguo |
| GET | `/api/favoritos` | USER o ADMIN | `200` favoritos de la sesión |
| POST | `/api/favoritos` | USER o ADMIN | `201` favorito creado |
| DELETE | `/api/favoritos/producto/{idProducto}` | USER o ADMIN | `204` favorito eliminado |

### Ejemplos de cuerpos (JSON)

**Registro de usuario:**

```json
{
  "nombreUsuario": "Ana",
  "correo": "ana@ejemplo.cl",
  "contrasena": "una-clave-segura"
}
```

**Inicio de sesión (Login):**

```json
{
  "correo": "ana@ejemplo.cl",
  "contrasena": "una-clave-segura"
}
```

Para validar la clave de administrador, el cuerpo envía `claveMaestra`. Para crear la cuenta administradora, se envían `nombre`, `correo` y `password`, verificando el backend la clave en ambas solicitudes.

El formulario de contacto envía `nombre`, `email` y `mensaje`. La API valida el formato del correo y limita el mensaje a 2000 caracteres.

**Crear producto (`POST /api/productos`):**

```json
{
  "idCategoria": 1,
  "nombre": "Juego de ejemplo",
  "precio": 19990,
  "descripcion": "Descripción del videojuego",
  "oferta": false,
  "imagenUrl": "[https://ejemplo.cl/imagen.jpg](https://ejemplo.cl/imagen.jpg)",
  "linkTiendaOficial": "[https://ejemplo.cl/tienda](https://ejemplo.cl/tienda)"
}
```

**Agregar favorito (`POST /api/favoritos`):**

```json
{
  "idProducto": 1
}
```

Las listas vacías responden `200` con un arreglo vacío (`[]`). El backend valida campos requeridos, formato de correo, longitud mínima de contraseña y precio no negativo.

## Manejo de errores HTTP

| Código | Significado |
| --- | --- |
| `400` | JSON o campos inválidos. Las validaciones incluyen un mapa `campos` con el detalle. |
| `401` | No hay sesión válida o las credenciales no coinciden. |
| `403` | La sesión existe, pero el rol del usuario no permite la operación. |
| `404` | No se encontró el producto, usuario o categoría solicitado. |
| `409` | El correo ya está registrado, el producto ya es favorito o existe un conflicto de integridad. |
| `415` | El cuerpo de la petición debe enviarse como `application/json`. |
| `500` | Error interno; la respuesta oculta trazas técnicas del servidor. |

## Flujo de comunicación entre frontend y backend

1. React obtiene productos y categorías mediante solicitudes `GET` públicas a través de su cliente HTTP centralizado.
2. El registro o inicio de sesión envía correo y contraseña por HTTPS; Spring verifica el hash BCrypt y genera el token JWT de acceso.
3. El backend retorna el token de acceso en JSON y el *refresh token* como cookie `HttpOnly`, `Secure` en producción y `SameSite=None` al operar entre dominios distintos.
4. React mantiene el token de acceso en memoria y lo adjunta como cabecera `Authorization: Bearer <token>` en cada acción protegida, enviando la cookie con `credentials: include`.
5. Al recargar la página o expirar el JWT, React solicita `/api/usuarios/renovar`; el backend valida el *refresh token*, revoca el anterior y emite uno nuevo.
6. Al cerrar sesión, React llama a `/api/usuarios/logout`; el backend revoca la sesión en base de datos y elimina la cookie.
7. El backend valida los roles (`USER` / `ADMIN`) y la propiedad de los favoritos en cada petición; ocultar controles en React no reemplaza la seguridad del servidor.

## Configuración por entorno

El backend requiere las variables `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` y `ADMIN_SETUP_KEY`, configuradas en el entorno de Render. `CORS_ORIGINS` debe contener el origen exacto del frontend sin barra diagonal al final. El frontend únicamente requiere `VITE_API_URL` y nunca almacena credenciales de base de datos.

## Pruebas de integración

`ApiIntegracionTests` utiliza una base de datos H2 aislada en memoria para ejecutarse sin depender de credenciales externas. Cubre el registro sin elevación de privilegios, autorización `ADMIN` para gestión de productos, respuestas `201` con cabecera `Location`, rotación e invalidación de *refresh tokens* y aislamiento de favoritos por usuario. `JuegotodoApplicationTests` valida el arranque del contexto bajo el perfil `test`.

Para ejecutar la suite completa desde la raíz del backend (`juegoTodo-spring-main/juegotodo`):

```bash
./mvnw.cmd verify
```