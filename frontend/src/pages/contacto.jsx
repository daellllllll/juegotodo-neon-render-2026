import React, { useState } from 'react';
import { Container } from 'react-bootstrap';
import { apiRequest } from '../api/client';
import Text from '../components/atoms/Text';
import ContactForm from '../components/organisms/ContactForm';
import '../styles/contacto.css';

const formularioVacio = { nombre: '', email: '', mensaje: '' };

function Contacto() {
    const [formulario, setFormulario] = useState(formularioVacio);
    const [enviado, setEnviado] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setEnviado(false);
        setError('');
        setFormulario({ ...formulario, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setEnviado(false);
        setError('');
        const nombre = formulario.nombre.trim();
        const email = formulario.email.trim();
        const mensaje = formulario.mensaje.trim();
        if (!nombre || !email || !mensaje) {
            setError('Completa tu nombre, correo y mensaje.');
            return;
        }

        setEnviando(true);
        try {
            await apiRequest('/api/contacto', {
                method: 'POST',
                body: JSON.stringify({ nombre, email, mensaje }),
            });
            setEnviado(true);
            setFormulario(formularioVacio);
        } catch (errorApi) {
            setError(errorApi.message || 'No se pudo enviar el mensaje. Intenta de nuevo.');
        } finally {
            setEnviando(false);
        }
    };

    return (
        <Container className="my-5 contacto-container">
            <Text variant="h2" className="text-center mb-3 contacto-titulo">
                CONTACTO
            </Text>
            <Text variant="p" className="text-center text-light mb-4">
                ¿Tienes alguna duda o sugerencia? Escríbenos y te responderemos lo más rápido posible.
            </Text>

            {enviado && (
                <div className="alert alert-success text-center" role="alert">
                    ¡Mensaje enviado correctamente!
                </div>
            )}

            {error && <p className="alert alert-danger" role="alert">{error}</p>}
            <ContactForm
                formulario={formulario}
                onChange={handleChange}
                onSubmit={handleSubmit}
                enviando={enviando}
            />
        </Container>
    );
}

export default Contacto;
