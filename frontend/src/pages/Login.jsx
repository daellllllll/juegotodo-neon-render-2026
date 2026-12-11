import React, { useState } from 'react';
import { Container } from 'react-bootstrap';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import AuthForm from '../components/organisms/AuthForm';
import '../styles/login.css';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, registrar } = useAuth();
  const [esRegistro, setEsRegistro] = useState(false);
  const [formulario, setFormulario] = useState({
    usuario: '',
    email: location.state?.correo || '',
    password: ''
  });
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

  const handleChange = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  };

  const handleToggleModo = () => {
    setEsRegistro(!esRegistro);
    setMensaje({ texto: '', tipo: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje({ texto: '', tipo: '' });

    const usuarioLimpio = formulario.usuario.trim();
    const correoLimpio = formulario.email.trim();
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio);

    if (esRegistro && usuarioLimpio.length < 3) {
      setMensaje({ texto: 'El nombre de usuario debe tener al menos 3 caracteres.', tipo: 'error' });
      return;
    }

    if (!correoLimpio || !correoValido) {
      setMensaje({ texto: 'Ingresa un correo electrónico válido (ej: usuario@dominio.com).', tipo: 'error' });
      return;
    }

    if (!formulario.password || (esRegistro && formulario.password.length < 8)) {
      setMensaje({
        texto: esRegistro
          ? 'La contraseña debe tener al menos 8 caracteres.'
          : 'Debes ingresar tu contraseña.',
        tipo: 'error'
      });
      return;
    }

    try {
      const usuario = esRegistro
        ? await registrar({
            nombreUsuario: usuarioLimpio,
            correo: correoLimpio,
            contrasena: formulario.password,
          })
        : await login(correoLimpio, formulario.password);
      setMensaje({ texto: `Sesión iniciada para ${usuario.nombreUsuario}.`, tipo: 'exito' });
      window.setTimeout(() => {
        navigate(location.state?.from?.pathname || '/', { replace: true });
      }, 400);
    } catch (errorApi) {
      setMensaje({ texto: errorApi.message, tipo: 'error' });
    }
  };

  return (
    <Container className="my-5">
      {location.state?.cuentaAdminCreada && (
        <p className="alert alert-success" role="status">Cuenta de administrador creada. Inicia sesión para entrar al panel.</p>
      )}
      <AuthForm
        esRegistro={esRegistro}
        formulario={formulario}
        mensaje={mensaje}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onToggleModo={handleToggleModo}
      />
      <div className="text-center mt-3">
        <Link
          to="/registro-admin"
          style={{ color: '#3afff8', fontSize: '0.85rem', textDecoration: 'underline', opacity: 0.8 }}
        >
          ¿Eres administrador? Crear cuenta admin
        </Link>
      </div>
    </Container>
  );
}

export default Login;