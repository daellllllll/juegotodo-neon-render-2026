import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RegistroAdmin from '../../pages/RegistroAdmin';

function abrirRegistro() {
  render(
    <MemoryRouter initialEntries={['/registro-admin']}>
      <Routes>
        <Route path="/registro-admin" element={<RegistroAdmin />} />
        <Route path="/login" element={<h1>Iniciar sesión</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

function enviarClave(clave) {
  fireEvent.change(screen.getByLabelText('Clave Maestra'), { target: { value: clave } });
  fireEvent.click(screen.getByRole('button', { name: 'ENTRAR AL PORTAL' }));
}

describe('Registro de administrador', () => {
  it('mantiene bloqueado el formulario si la clave es incorrecta', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response(null, { status: 403 }));
    abrirRegistro();
    enviarClave('clave-incorrecta');

    expect(await screen.findByText(/clave maestra incorrecta/i)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'CREAR ADMINISTRADOR' })).toBeNull();
  });

  it('envía los datos al servidor y vuelve al login al crear la cuenta', async () => {
    const enviar = spyOn(window, 'fetch').and.returnValues(
      Promise.resolve(new Response(null, { status: 204 })),
      Promise.resolve(new Response(null, { status: 201 })),
    );
    abrirRegistro();
    enviarClave('clave-de-prueba');

    const crear = await screen.findByRole('button', { name: 'CREAR ADMINISTRADOR' });
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Correo Electrónico'), { target: { value: 'ana@ejemplo.cl' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'password-seguro' } });
    fireEvent.click(crear);

    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
    const [url, opciones] = enviar.calls.mostRecent().args;
    expect(url).toMatch(/\/api\/usuarios\/registro-admin$/);
    expect(JSON.parse(opciones.body)).toEqual({
      nombre: 'Ana',
      correo: 'ana@ejemplo.cl',
      password: 'password-seguro',
      claveMaestra: 'clave-de-prueba',
    });
  });
});
