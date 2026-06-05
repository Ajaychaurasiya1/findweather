import React from 'react';
import WeatherApp from './Components/WeatherApp';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <span className="app-logo" aria-hidden="true">⛅</span>
            <div>
              <h1>Weather Dashboard</h1>
              <p className="app-tagline">Real-time conditions &amp; 5-day outlook</p>
            </div>
          </div>
        </div>
      </header>
      <main className="app-main">
        <WeatherApp />
      </main>
    </div>
  );
}

export default App;
