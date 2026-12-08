import { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';

export default function AdminMensajes() {
  const { request } = useAuth();
  const [mensajes, setMensajes] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function cargarMensajes() {
    setCargando(true);
    setError('');
    try {
      setMensajes(await request('/api/contacto'));
    } catch (errorApi) {
      setError(errorApi.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="mt-5" aria-labelledby="mensajes-contacto">
      <h3 id="mensajes-contacto" className="admin-titulo">Mensajes de contacto</h3>
      <button type="button" className="btn-sesion-neon py-2 px-3" onClick={cargarMensajes} disabled={cargando}>
        {cargando ? 'Cargando...' : mensajes ? 'Actualizar mensajes' : 'Ver mensajes'}
      </button>
      {error && <p className="text-danger mt-2" role="alert">{error}</p>}
      {mensajes?.length === 0 && <p className="mt-3">Todavía no hay mensajes.</p>}
      {mensajes?.map((item) => (
        <article key={item.id} className="border rounded p-3 mt-3 text-break">
          <h4 className="h6">{item.nombre}</h4>
          <p className="mb-1">{item.email} · {new Date(item.recibidoEn).toLocaleString('es-CL')}</p>
          <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>{item.mensaje}</p>
        </article>
      ))}
    </section>
  );
}
