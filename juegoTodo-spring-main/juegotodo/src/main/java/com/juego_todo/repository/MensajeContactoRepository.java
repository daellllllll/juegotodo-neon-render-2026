package com.juego_todo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.juego_todo.model.MensajeContacto;

public interface MensajeContactoRepository extends JpaRepository<MensajeContacto, Long> {
    List<MensajeContacto> findAllByOrderByIdDesc();
}
