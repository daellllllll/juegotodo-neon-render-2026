import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import '../styles/registroAdmin.css';

export default function RegistroAdmin() {
  const navigate = useNavigate();
  const [autorizado, setAutorizado] = useState(false);
  const [claveMaestra, setClaveMaestra] = useState('');
  const [form, setForm] = useState({
    nombre: '',
    correo: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleValidarAcceso = async (e) => {
    e.preventDefault();
    setError('');

    if (!claveMaestra.trim()) {
      setError('Ingresa la clave maestra de autorización.');
      return;
    }

    try {
      setCargando(true);
      await apiRequest('/api/usuarios/validar-clave-admin', {
        method: 'POST',
        body: JSON.stringify({ claveMaestra }),
      });
      setAutorizado(true);
    } catch (err) {
      if (err.status === 403 || err.status === 401) {
        setError('Acceso denegado: Clave maestra incorrecta.');
      } else {
        setError(err.message || 'No se pudo verificar la clave con el servidor.');
      }
    } finally {
      setCargando(false);
    }
  };

  const handleCrearAdmin = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.nombre.trim() || !form.correo.trim() || form.password.length < 8) {
      setError('Completa todos los campos con una contraseña de al menos 8 caracteres.');
      return;
    }

    try {
      setCargando(true);
      await apiRequest('/api/usuarios/registro-admin', {
        method: 'POST',
        body: JSON.stringify({
          nombre: form.nombre.trim(),
          correo: form.correo.trim(),
          password: form.password,
          claveMaestra,
        }),
      });

      navigate('/login', {
        replace: true,
        state: { cuentaAdminCreada: true, correo: form.correo.trim(), from: { pathname: '/admin' } },
      });
    } catch (err) {
      if (err.status === 403) {
        setAutorizado(false);
        setError('La clave maestra ya no es válida.');
      } else if (err.status === 409) {
        setError('Ese correo ya está registrado.');
      } else {
        setError(err.message || 'No se pudo crear el administrador.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="admin-setup-wrapper">
      <section className="admin-setup-card">
        {!autorizado ? (
          <>
            <h1 className="admin-setup-title">ACCESO ADMIN</h1>
            <p className="admin-setup-subtitle">
              Ingresa la clave maestra del servidor para habilitar el registro de administradores.
            </p>

            {error && <div className="alert alert-danger py-2">{error}</div>}

            <form onSubmit={handleValidarAcceso} noValidate>
              <div className="admin-setup-group">
                <label className="admin-setup-label" htmlFor="claveMaestra">
                  Clave Maestra
                </label>
                <input
                  id="claveMaestra"
                  type="password"
                  className="admin-setup-input"
                  value={claveMaestra}
                  onChange={(e) => setClaveMaestra(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="off"
                  maxLength={256}
                  autoFocus
                  required
                />
              </div>

              <button type="submit" className="admin-setup-btn" disabled={cargando}>
                {cargando ? 'VERIFICANDO...' : 'ENTRAR AL PORTAL'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="admin-setup-title">CREAR ADMIN</h1>
            <p className="admin-setup-subtitle">
              Acceso verificado. Registra la nueva cuenta de administrador.
            </p>

            {error && <div className="alert alert-danger py-2">{error}</div>}
            <form onSubmit={handleCrearAdmin}>
              <div className="admin-setup-group">
                <label className="admin-setup-label" htmlFor="adminNombre">
                  Nombre
                </label>
                <input
                  id="adminNombre"
                  type="text"
                  className="admin-setup-input"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Ej: Cristóbal Admin"
                  autoComplete="name"
                  maxLength={80}
                  required
                />
              </div>

              <div className="admin-setup-group">
                <label className="admin-setup-label" htmlFor="adminCorreo">
                  Correo Electrónico
                </label>
                <input
                  id="adminCorreo"
                  type="email"
                  className="admin-setup-input"
                  value={form.correo}
                  onChange={(e) => setForm({ ...form, correo: e.target.value })}
                  placeholder="admin@juegotodo.cl"
                  autoComplete="email"
                  maxLength={160}
                  required
                />
              </div>

              <div className="admin-setup-group">
                <label className="admin-setup-label" htmlFor="adminPass">
                  Contraseña
                </label>
                <input
                  id="adminPass"
                  type="password"
                  className="admin-setup-input"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                />
              </div>

              <button type="submit" className="admin-setup-btn" disabled={cargando}>
                {cargando ? 'CREANDO CUENTA...' : 'CREAR ADMINISTRADOR'}
              </button>
            </form>
          </>
        )}

        <div className="admin-setup-divider" />
        <Link to="/login" className="admin-setup-back">
          Volver al inicio de sesión
        </Link>
      </section>
    </main>
  );
}
