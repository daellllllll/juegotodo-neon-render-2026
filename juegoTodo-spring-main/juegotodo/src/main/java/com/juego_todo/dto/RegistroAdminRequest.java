package com.juego_todo.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegistroAdminRequest(
        @NotBlank @Size(max = 256) String claveMaestra,
        @NotBlank @Size(max = 80) String nombre,
        @NotBlank @Email @Size(max = 160) String correo,
        @NotBlank @Size(min = 8, max = 72) String password) {
}
