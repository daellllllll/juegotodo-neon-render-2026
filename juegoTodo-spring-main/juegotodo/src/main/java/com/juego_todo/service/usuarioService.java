package com.juego_todo.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.juego_todo.dto.AuthSession;
import com.juego_todo.dto.RegistroAdminRequest;
import com.juego_todo.dto.UsuarioAdminRequestDTO;
import com.juego_todo.dto.authResponseDTO;
import com.juego_todo.dto.loginRequestDTO;
import com.juego_todo.dto.registroRequestDTO;
import com.juego_todo.dto.usuarioDTO;
import com.juego_todo.model.refreshToken;
import com.juego_todo.model.usuario;
import com.juego_todo.repository.refreshTokenRepository;
import com.juego_todo.repository.usuarioRepository;
import com.juego_todo.security.JwtUtil;

import io.jsonwebtoken.Claims;

@Service
@Transactional
public class usuarioService {

    private static final Set<String> ROLES_VALIDOS = Set.of("ADMIN", "USER");

    private final usuarioRepository usuarioRepository;
    private final refreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Value("${admin.setup.key}")
    private String claveAdmin;

    public usuarioService(
            usuarioRepository usuarioRepository,
            refreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {
        this.usuarioRepository = usuarioRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Transactional(readOnly = true)
    public List<usuarioDTO> obtenerTodo() {
        return usuarioRepository.findAll().stream().map(this::convertirADTO).toList();
    }

    @Transactional(readOnly = true)
    public usuarioDTO buscarPorId(Long id) {
        return convertirADTO(usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El usuario no existe")));
    }

    @Transactional(readOnly = true)
    public usuarioDTO buscarPorCorreo(String correo) {
        return convertirADTO(usuarioRepository.findByCorreoIgnoreCase(normalizarCorreo(correo))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El usuario no existe")));
    }

    public AuthSession registrarUsuario(registroRequestDTO dto) {
        return crearSesion(guardarUsuarioNuevo(dto.getNombreUsuario(), dto.getCorreo(), dto.getContrasena(), "USER"));
    }

    public void validarClaveAdmin(String clave) {
        if (claveAdmin.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "El registro de administradores está deshabilitado");
        }
        if (!MessageDigest.isEqual(claveAdmin.getBytes(StandardCharsets.UTF_8), clave.getBytes(StandardCharsets.UTF_8))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Clave maestra incorrecta");
        }
    }

    public usuarioDTO registrarAdmin(RegistroAdminRequest dto) {
        validarClaveAdmin(dto.claveMaestra());
        if (dto.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña no puede superar 72 bytes");
        }
        return convertirADTO(guardarUsuarioNuevo(dto.nombre(), dto.correo(), dto.password(), "ADMIN"));
    }

    private usuario guardarUsuarioNuevo(String nombre, String correoIngresado, String contrasena, String rol) {
        String correo = normalizarCorreo(correoIngresado);
        if (usuarioRepository.existsByCorreoIgnoreCase(correo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado");
        }

        usuario user = new usuario();
        user.setNombreUsuario(nombre.trim());
        user.setCorreo(correo);
        user.setContrasena(passwordEncoder.encode(contrasena));
        user.setRol(rol);

        return usuarioRepository.save(user);
    }

    public AuthSession login(loginRequestDTO credenciales) {
        String correo = normalizarCorreo(credenciales.getCorreo());
        usuario user = usuarioRepository.findByCorreoIgnoreCase(correo)
                .filter(u -> passwordEncoder.matches(credenciales.getContrasena(), u.getContrasena()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos"));

        return crearSesion(user);
    }

    public AuthSession renovarToken(String refreshJwt) {
        if (refreshJwt == null || !jwtUtil.validarRefreshToken(refreshJwt)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "La sesión venció. Inicia sesión nuevamente.");
        }

        Claims claims = jwtUtil.extraerClaims(refreshJwt);
        Number userIdClaim = claims.get("idUsuario", Number.class);
        if (userIdClaim == null || claims.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token de renovación inválido");
        }

        refreshToken sesion = refreshTokenRepository.findByJtiHashAndRevocadoFalse(hash(claims.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "La sesión ya no está activa"));
        if (!sesion.getExpiraEn().isAfter(LocalDateTime.now())) {
            sesion.setRevocado(true);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "La sesión venció. Inicia sesión nuevamente.");
        }

        usuario user = usuarioRepository.findById(userIdClaim.longValue())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "La cuenta ya no está disponible"));
        sesion.setRevocado(true);
        return crearSesion(user);
    }

    public void cerrarSesion(String refreshJwt) {
        if (refreshJwt == null || !jwtUtil.validarRefreshToken(refreshJwt)) {
            return;
        }

        String jti = jwtUtil.extraerClaims(refreshJwt).getId();
        refreshTokenRepository.findByJtiHashAndRevocadoFalse(hash(jti))
                .ifPresent(token -> token.setRevocado(true));
    }

    public usuarioDTO crearUsuarioAdmin(UsuarioAdminRequestDTO dto) {
        validarDatosBasicos(dto.getNombreUsuario(), dto.getCorreo(), dto.getRol());

        if (dto.getContrasena() == null || dto.getContrasena().trim().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña debe tener al menos 6 caracteres");
        }

        return convertirADTO(guardarUsuarioNuevo(
                dto.getNombreUsuario(), dto.getCorreo(), dto.getContrasena(), validarRol(dto.getRol())));
    }

    public usuarioDTO actualizarUsuario(Long id, UsuarioAdminRequestDTO dto, String correoAdminActual) {
        usuario objetivo = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El usuario no existe"));

        validarDatosBasicos(dto.getNombreUsuario(), dto.getCorreo(), dto.getRol());

        String nuevoRol = validarRol(dto.getRol());
        if (objetivo.getCorreo().equalsIgnoreCase(normalizarCorreo(correoAdminActual)) && !nuevoRol.equals("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes quitarte tu propio rol de administrador");
        }

        String nuevoCorreo = normalizarCorreo(dto.getCorreo());
        if (!objetivo.getCorreo().equalsIgnoreCase(nuevoCorreo) && usuarioRepository.existsByCorreoIgnoreCase(nuevoCorreo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado por otro usuario");
        }

        boolean cambioRol = !objetivo.getRol().equalsIgnoreCase(nuevoRol);

        objetivo.setNombreUsuario(dto.getNombreUsuario().trim());
        objetivo.setCorreo(nuevoCorreo);
        objetivo.setRol(nuevoRol);

        if (dto.getContrasena() != null && !dto.getContrasena().isBlank()) {
            if (dto.getContrasena().trim().length() < 6) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña debe tener al menos 6 caracteres");
            }
            objetivo.setContrasena(passwordEncoder.encode(dto.getContrasena()));
        }

        usuario guardado = usuarioRepository.save(objetivo);

        if (cambioRol) {
            refreshTokenRepository.deleteAllByUsuarioIdUsuario(id);
        }

        return convertirADTO(guardado);
    }

    public usuarioDTO cambiarRol(Long id, String rol, String correoAdminActual) {
        usuario objetivo = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El usuario no existe"));

        String nuevoRol = validarRol(rol);
        if (objetivo.getCorreo().equalsIgnoreCase(normalizarCorreo(correoAdminActual)) && !nuevoRol.equals("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes quitarte tu propio rol de administrador");
        }

        objetivo.setRol(nuevoRol);
        usuario guardado = usuarioRepository.save(objetivo);
        refreshTokenRepository.deleteAllByUsuarioIdUsuario(id);

        return convertirADTO(guardado);
    }

    public void eliminarUsuario(Long id, String correoAdminActual) {
        usuario objetivo = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El usuario no existe"));

        if (objetivo.getCorreo().equalsIgnoreCase(normalizarCorreo(correoAdminActual))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes eliminar tu propia cuenta de administrador");
        }

        refreshTokenRepository.deleteAllByUsuarioIdUsuario(id);
        usuarioRepository.delete(objetivo);
    }

    private AuthSession crearSesion(usuario user) {
        String accessToken = jwtUtil.generarAccessToken(user.getIdUsuario(), user.getCorreo(), user.getRol());
        String jti = UUID.randomUUID().toString();
        String refreshJwt = jwtUtil.generarRefreshToken(user.getIdUsuario(), user.getCorreo(), user.getRol(), jti);

        refreshToken sesion = new refreshToken();
        sesion.setUsuario(user);
        sesion.setJtiHash(hash(jti));
        sesion.setExpiraEn(LocalDateTime.now().plusNanos(jwtUtil.obtenerDuracionRefresh() * 1_000_000));
        sesion.setRevocado(false);
        refreshTokenRepository.save(sesion);

        authResponseDTO respuesta = new authResponseDTO();
        respuesta.setToken(accessToken);
        respuesta.setIdUsuario(user.getIdUsuario());
        respuesta.setNombreUsuario(user.getNombreUsuario());
        respuesta.setCorreo(user.getCorreo());
        respuesta.setRol(user.getRol());

        return new AuthSession(respuesta, refreshJwt);
    }

    private String hash(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 no está disponible", e);
        }
    }

    private String normalizarCorreo(String correo) {
        return correo == null ? "" : correo.trim().toLowerCase(Locale.ROOT);
    }

    private void validarDatosBasicos(String nombre, String correo, String rol) {
        if (nombre == null || nombre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre de usuario es obligatorio");
        }
        if (correo == null || correo.isBlank() || !correo.contains("@")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debes ingresar un correo válido");
        }
        validarRol(rol);
    }

    private String validarRol(String rol) {
        if (rol == null || rol.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El rol es obligatorio");
        }
        String rolNormalizado = rol.trim().toUpperCase(Locale.ROOT);
        if (!ROLES_VALIDOS.contains(rolNormalizado)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rol inválido. Permitidos: ADMIN, USER");
        }
        return rolNormalizado;
    }

    private usuarioDTO convertirADTO(usuario user) {
        usuarioDTO dto = new usuarioDTO();
        dto.setIdUsuario(user.getIdUsuario());
        dto.setNombreUsuario(user.getNombreUsuario());
        dto.setCorreo(user.getCorreo());
        dto.setRol(user.getRol());
        return dto;
    }
}
