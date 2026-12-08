package com.juego_todo.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioAdminRequestDTO {
    private String nombreUsuario;
    private String correo;
    private String contrasena;
    private String rol;

}