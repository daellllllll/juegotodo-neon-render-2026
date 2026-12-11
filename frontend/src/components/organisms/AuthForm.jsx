import React from 'react';
import Text from '../atoms/Text';
import Input from '../atoms/Input';

function AuthForm({
  esRegistro,
  formulario,
  mensaje,
  onChange,
  onSubmit,
  onToggleModo
}) {
  return (
    <div className="login-card-container mx-auto">
      <Text variant="h2" className="text-center mb-4 login-title">
        {esRegistro ? 'CREAR CUENTA' : 'INICIAR SESIÓN'}
      </Text>

      {mensaje.texto && (
        <div
          role="alert"
          className={`login-alert ${mensaje.tipo === 'error' ? 'login-alert-error' : 'login-alert-exito'}`}
        >
          {mensaje.texto}
        </div>
      )}

      <form onSubmit={onSubmit} className="d-flex flex-column gap-3">
        {esRegistro && (
          <div>
            <label htmlFor="auth-usuario" className="login-label">
              Nombre de Usuario
            </label>
            <Input
              id="auth-usuario"
              type="text"
              name="usuario"
              autoComplete="username"
              placeholder="Ej: crist"
              value={formulario.usuario}
              onChange={onChange}
              required
            />
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="login-label">
            Correo Electrónico
          </label>
          <Input
            id="auth-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="tucorreo@ejemplo.com"
            value={formulario.email}
            onChange={onChange}
            required
          />
        </div>

        <div>
          <label htmlFor="auth-password" className="login-label">
            Contraseña
          </label>
          <Input
            id="auth-password"
            type="password"
            name="password"
            autoComplete={esRegistro ? 'new-password' : 'current-password'}
            placeholder="••••••••"
            value={formulario.password}
            onChange={onChange}
            minLength={esRegistro ? 8 : undefined}
            maxLength={72}
            required
          />
          {esRegistro && (
            <small className="d-block mt-1" style={{ color: '#aaaaaa', fontSize: '0.8rem' }}>
              Sugerencia: mínimo 8 caracteres (máximo 72).
            </small>
          )}
        </div>

        <button
          type="submit"
          className="btn-sesion-neon mt-3 py-3 w-100"
          style={{ cursor: 'pointer' }}
        >
          {esRegistro ? 'REGISTRARME' : 'ENTRAR'}
        </button>
      </form>

      <div className="text-center mt-4 pt-2 login-toggle-footer">
        <Text variant="p" style={{ color: '#cccccc', marginBottom: '8px', fontSize: '0.95rem' }}>
          {esRegistro ? '¿Ya tienes una cuenta guardada?' : '¿Aún no tienes cuenta en Juegotodo?'}
        </Text>
        <button
          type="button"
          onClick={onToggleModo}
          className="login-toggle-btn"
        >
          {esRegistro ? 'Inicia sesión aquí' : 'Regístrate gratis aquí'}
        </button>
      </div>
    </div>
  );
}

export default AuthForm;