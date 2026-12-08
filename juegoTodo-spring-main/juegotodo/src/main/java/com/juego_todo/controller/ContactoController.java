package com.juego_todo.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.juego_todo.model.MensajeContacto;
import com.juego_todo.repository.MensajeContactoRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/contacto")
public class ContactoController {

    private final MensajeContactoRepository mensajes;

    public ContactoController(MensajeContactoRepository mensajes) {
        this.mensajes = mensajes;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Guarda un mensaje de contacto.")
    public void enviar(@Valid @RequestBody MensajeRequest dto) {
        mensajes.save(new MensajeContacto(dto.nombre(), dto.email(), dto.mensaje()));
    }

    @GetMapping
    @Operation(summary = "Lista los mensajes de contacto. Solo ADMIN.")
    @SecurityRequirement(name = "bearerAuth")
    public List<MensajeContacto> listar() {
        return mensajes.findAllByOrderByIdDesc();
    }

    public record MensajeRequest(
            @NotBlank @Size(max = 80) String nombre,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Size(max = 2000) String mensaje) {
    }
}
