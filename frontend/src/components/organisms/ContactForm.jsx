import React from 'react';
import Input from '../atoms/Input';

function ContactForm({ formulario, onChange, onSubmit, enviando }) {
  return (
    <form onSubmit={onSubmit} className="d-flex flex-column gap-3">
      <label className="visually-hidden" htmlFor="contacto-nombre">Tu nombre</label>
      <Input
        id="contacto-nombre"
        type="text"
        name="nombre"
        placeholder="Tu Nombre"
        value={formulario.nombre}
        onChange={onChange}
        autoComplete="name"
        maxLength={80}
        disabled={enviando}
        required
      />
      <label className="visually-hidden" htmlFor="contacto-email">Tu correo electrónico</label>
      <Input
        id="contacto-email"
        type="email"
        name="email"
        placeholder="Tu Correo Electrónico"
        value={formulario.email}
        onChange={onChange}
        autoComplete="email"
        maxLength={160}
        disabled={enviando}
        required
      />
      <label className="visually-hidden" htmlFor="contacto-mensaje">Tu mensaje</label>
      <textarea
        id="contacto-mensaje"
        name="mensaje"
        rows="6"
        className="form-control contacto-textarea p-3"
        placeholder="Tu Mensaje"
        value={formulario.mensaje}
        onChange={onChange}
        maxLength={2000}
        disabled={enviando}
        required
      ></textarea>
      <button
        type="submit"
        className="btn-sesion-neon py-3 mt-2"
        disabled={enviando}
      >
        {enviando ? 'ENVIANDO...' : 'ENVIAR MENSAJE'}
      </button>
    </form>
  );
}

export default ContactForm;
