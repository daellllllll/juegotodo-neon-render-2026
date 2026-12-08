package com.juego_todo.model;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "mensajes_contacto")
@Getter
@NoArgsConstructor
public class MensajeContacto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String nombre;

    @Column(nullable = false, length = 160)
    private String email;

    @Column(nullable = false, length = 2000)
    private String mensaje;

    @Column(nullable = false)
    private Instant recibidoEn;

    public MensajeContacto(String nombre, String email, String mensaje) {
        this.nombre = nombre.trim();
        this.email = email.trim();
        this.mensaje = mensaje.trim();
        this.recibidoEn = Instant.now();
    }
}
