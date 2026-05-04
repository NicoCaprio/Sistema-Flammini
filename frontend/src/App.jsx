import React, { useState } from 'react';
import './App.css';
import AltaFallecido from './pages/AltaFallecido';

function App() {
  const [view, setView] = useState('home');

  return (
    <div className="app-container">
      <header className="header">
        <h1>MARIANO FLAMMINI</h1>
        <p>Sistema de Gestión de Formularios</p>
      </header>

      <main className="main-content">
        {view === 'home' && (
          <div className="home-grid">
            <button className="home-card" onClick={() => setView('alta')}>
              <div className="card-icon">📄</div>
              <h3>Alta de Fallecido</h3>
              <p>Crear una nueva ficha de servicio</p>
            </button>
            <button className="home-card" onClick={() => setView('buscar')}>
              <div className="card-icon">🔍</div>
              <h3>Consulta por Ficha</h3>
              <p>Buscar y editar fichas existentes</p>
            </button>
          </div>
        )}

        {view === 'alta' && (
          <AltaFallecido onBack={() => setView('home')} />
        )}

        {view === 'buscar' && (
          <div className="search-view">
            <button className="back-button" onClick={() => setView('home')}>← Volver al Inicio</button>
            <h2>Consulta por Ficha</h2>
            <div className="search-bar">
              <input type="text" placeholder="Buscar por nombre, apellido o número de ficha..." />
            </div>
            <p>Resultados aparecerán aquí (En desarrollo...)</p>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>&copy; 2026 Mariano Flammini - Todos los derechos reservados</p>
      </footer>
    </div>
  );
}

export default App;
