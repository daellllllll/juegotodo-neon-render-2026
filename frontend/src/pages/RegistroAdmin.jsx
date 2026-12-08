import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import '../styles/registroAdmin.css';

export default function RegistroAdmin() {
  const [autorizado, setAutorizado] = useState(false);
  const [claveMaestra, setClaveMaestra] = useState('');
  const [form, setForm] = useState({
    nombre: '',
    correo: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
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
    setExito('');

    if (!form.nombre.trim() || !form.correo.trim() || form.password.length < 6) {
      setError('Completa todos los campos (contraseña mínimo 6 caracteres).');
      return;
    }

    try {
      setCargando(true);
      await apiRequest('/api/usuarios/registro-admin', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          claveMaestra,
        }),
      });

      setExito('Administrador creado. Entrando al panel...');
      setTimeout(() => {
        window.location.href = '/admin';
      }, 1000);
    } catch (err) {
      if (err.status === 403) {
        setAutorizado(false);
        setError('La autorización no es válida o expiró.');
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
            {exito && <div className="alert alert-success py-2">{exito}</div>}

            <form onSubmit={handleCrearAdmin} noValidate>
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
                  placeholder="Mínimo 6 caracteres"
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