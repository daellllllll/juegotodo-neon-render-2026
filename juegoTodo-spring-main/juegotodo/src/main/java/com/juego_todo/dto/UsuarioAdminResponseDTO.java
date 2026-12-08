package com.juego_todo.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioAdminResponseDTO {
    
    private Long id;
    private String nombre;
    private String email;
    private String rol;
}