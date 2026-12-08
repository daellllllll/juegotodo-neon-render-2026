import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { AuthProvider } from '../../auth/AuthContext';

function abrirRuta(ruta, rol) {
  const juego = {
    idProducto: 1,
    nombre: 'Juego de prueba',
    precio: 10990,
    imagenUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  };
  const respuestas = {
    '/api/usuarios/renovar': { nombreUsuario: 'Cuenta de prueba', rol, token: 'token-de-prueba' },
    '/api/categorias': [{ idCategoria: 1, nombreCategoria: 'Acción' }],
    '/api/productos': [juego],
    '/api/productos/1': juego,
    '/api/favoritos': [],
  };
  spyOn(window, 'fetch').and.callFake(async (url) => {
    const rutaApi = new URL(url).pathname;
    return new Response(JSON.stringify(respuestas[rutaApi] ?? []), {
      headers: { 'Content-Type': 'application/json' },
    });
  });

  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[ruta]}>
        <App />
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe('Rutas con sesión', () => {
  it('muestra el catálogo y los controles del panel para un administrador', async () => {
    abrirRuta('/admin', 'ADMIN');

    expect(await screen.findByRole('heading', { name: 'PANEL ADMINISTRATIVO' })).toBeTruthy();
    expect(await screen.findByText('Juego de prueba')).toBeTruthy();
    expect(screen.getByRole('button', { name: '+ AGREGAR JUEGO' }).disabled).toBeFalse();
    expect(screen.getByRole('button', { name: 'Editar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ver mensajes' })).toBeTruthy();
  });

  it('deniega el panel a una cuenta normal', async () => {
    abrirRuta('/admin', 'USER');

    expect(await screen.findByRole('heading', { name: 'Acceso denegado' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '+ AGREGAR JUEGO' })).toBeNull();
  });

  it('muestra los favoritos a una cuenta normal', async () => {
    abrirRuta('/favoritos', 'USER');

    expect(await screen.findByText('MIS JUEGOS FAVORITOS')).toBeTruthy();
  });

  it('carga el catálogo que enlaza el menú', async () => {
    abrirRuta('/products', 'USER');

    expect(await screen.findByText('Juego de prueba')).toBeTruthy();
  });

  it('abre el detalle que enlazan las tarjetas del catálogo', async () => {
    abrirRuta('/products/1', 'USER');

    expect(await screen.findByRole('heading', { name: 'Juego de prueba' })).toBeTruthy();
  });
});
