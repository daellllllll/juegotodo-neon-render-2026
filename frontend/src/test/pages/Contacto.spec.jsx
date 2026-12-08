// src/test/pages/Contacto.spec.jsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Contacto from '../../pages/contacto';

describe('Contacto Page', () => {
  it('renderiza correctamente el título, la descripción y el formulario vacío', () => {
    render(<Contacto />);
    
    expect(screen.getByText('CONTACTO')).toBeTruthy();
    expect(screen.getByText(/¿Tienes alguna duda o sugerencia\?/i)).toBeTruthy();
    
    expect(screen.getByPlaceholderText('Tu Nombre').value).toBe('');
    expect(screen.getByPlaceholderText('Tu Correo Electrónico').value).toBe('');
    expect(screen.getByPlaceholderText('Tu Mensaje').value).toBe('');
    
    expect(screen.getByRole('button', { name: 'ENVIAR MENSAJE' })).toBeTruthy();
    
    expect(screen.queryByText('¡Mensaje enviado correctamente!')).toBeNull();
  });

  it('permite al usuario escribir en los campos del formulario (controlled inputs)', () => {
    render(<Contacto />);
    
    const inputNombre = screen.getByPlaceholderText('Tu Nombre');
    const inputEmail = screen.getByPlaceholderText('Tu Correo Electrónico');
    const inputMensaje = screen.getByPlaceholderText('Tu Mensaje');
    
    fireEvent.change(inputNombre, { target: { value: 'Juan Pérez' } });
    fireEvent.change(inputEmail, { target: { value: 'juan@test.com' } });
    fireEvent.change(inputMensaje, { target: { value: 'Tengo un problema con un juego.' } });
    
    expect(inputNombre.value).toBe('Juan Pérez');
    expect(inputEmail.value).toBe('juan@test.com');
    expect(inputMensaje.value).toBe('Tengo un problema con un juego.');
  });

  it('muestra el éxito y limpia el formulario después de que el servidor guarda', async () => {
    const enviar = spyOn(window, 'fetch').and.resolveTo(new Response(null, { status: 201 }));
    render(<Contacto />);
    
    const inputNombre = screen.getByPlaceholderText('Tu Nombre');
    const inputEmail = screen.getByPlaceholderText('Tu Correo Electrónico');
    const inputMensaje = screen.getByPlaceholderText('Tu Mensaje');
    const btnEnviar = screen.getByRole('button', { name: 'ENVIAR MENSAJE' });
    
    fireEvent.change(inputNombre, { target: { value: 'Ana Gómez' } });
    fireEvent.change(inputEmail, { target: { value: 'ana@ejemplo.com' } });
    fireEvent.change(inputMensaje, { target: { value: 'Excelente página, me encanta.' } });
    
    fireEvent.click(btnEnviar);
    
    expect(await screen.findByText('¡Mensaje enviado correctamente!')).toBeTruthy();
    const [url, opciones] = enviar.calls.mostRecent().args;
    expect(url).toMatch(/\/api\/contacto$/);
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body)).toEqual({
      nombre: 'Ana Gómez', email: 'ana@ejemplo.com', mensaje: 'Excelente página, me encanta.',
    });
    
    expect(inputNombre.value).toBe('');
    expect(inputEmail.value).toBe('');
    expect(inputMensaje.value).toBe('');
  });

  it('conserva el mensaje si el servidor devuelve un error', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response(null, { status: 503 }));
    render(<Contacto />);

    fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Tu correo electrónico'), { target: { value: 'ana@ejemplo.com' } });
    const mensaje = screen.getByLabelText('Tu mensaje');
    fireEvent.change(mensaje, { target: { value: 'Consulta de prueba' } });
    fireEvent.click(screen.getByRole('button', { name: 'ENVIAR MENSAJE' }));

    expect((await screen.findByRole('alert')).textContent).toContain('503');
    expect(mensaje.value).toBe('Consulta de prueba');
  });
});
