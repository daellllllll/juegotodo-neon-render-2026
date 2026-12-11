import { Link } from 'react-router-dom';
import NovedadesCarousel from '../components/organisms/NovedadesCarousel';
import FeaturedOffersSection from '../components/organisms/FeaturedOffersSection';
import '../styles/home.css';

export default function Home() {
  return (
    <div className="home-page">
      {/* 1. Novedades arriba */}
      <h2 className="novedades-title">NOVEDADES</h2>
      <NovedadesCarousel />

      <section className="jt-spotlight-section" aria-label="Lanzamiento destacado">
        <div className="jt-spotlight-header">
          <span className="jt-spotlight-kicker">ESTRENO DESTACADO</span>
        </div>

        <article className="jt-spotlight-card">
          <div
            className="jt-spotlight-video"
            style={{ position: 'relative', width: '100%', paddingBottom: '56.25%', height: 0 }}
          >
            <iframe
              src="https://www.youtube.com/embed/QdBZY2fkU-0"
              title="Tráiler Oficial Grand Theft Auto VI"
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div className="jt-spotlight-info">
            <span className="jt-spotlight-badge">TRÁILER OFICIAL</span>
            <h2 className="jt-spotlight-title">
              Grand Theft Auto <span>VI</span>
            </h2>
            <p className="jt-spotlight-desc">
              Regresa a Vice City en el mundo abierto más grande de Rockstar Games. Mira el avance y compara precios apenas se habilite la reserva.
            </p>
            <Link to="/productos" className="jt-spotlight-btn">
              VER EN EL CATÁLOGO
            </Link>
          </div>
        </article>
      </section>

      {/* 3. Ofertas al final */}
      <div style={{ maxWidth: '1140px', margin: '0 auto 2rem', padding: '0 1.5rem' }}>
        <FeaturedOffersSection />
      </div>
    </div>
  );
}