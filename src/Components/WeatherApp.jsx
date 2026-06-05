import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './WeatherApp.css';

const API_KEY = '84c6685d111262fc9474c99b7539b7f7';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

function formatTime(unixTimestamp, timezoneOffset) {
  const date = new Date((unixTimestamp + timezoneOffset) * 1000);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
}

function formatDay(unixTimestamp, timezoneOffset) {
  const date = new Date((unixTimestamp + timezoneOffset) * 1000);
  return date.toLocaleDateString([], { weekday: 'short', timeZone: 'UTC' });
}

function groupForecastByDay(forecastList) {
  const days = {};

  forecastList.forEach((item) => {
    const dateKey = item.dt_txt.split(' ')[0];
    if (!days[dateKey]) {
      days[dateKey] = {
        dt: item.dt,
        temps: [],
        icons: [],
        descriptions: [],
      };
    }
    days[dateKey].temps.push(item.main.temp);
    days[dateKey].icons.push(item.weather[0].icon);
    days[dateKey].descriptions.push(item.weather[0].description);
  });

  return Object.values(days)
    .slice(0, 5)
    .map((day) => ({
      dt: day.dt,
      tempMax: Math.round(Math.max(...day.temps)),
      tempMin: Math.round(Math.min(...day.temps)),
      icon: day.icons[Math.floor(day.icons.length / 2)],
      description: day.descriptions[0],
    }));
}

function WeatherApp() {
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [query, setQuery] = useState('London');
  const [city, setCity] = useState('London');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchWeather = useCallback(async (searchCity) => {
    if (!searchCity.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const [currentRes, forecastRes] = await Promise.all([
        axios.get(`${BASE_URL}/weather`, {
          params: { q: searchCity, appid: API_KEY, units: 'metric' },
        }),
        axios.get(`${BASE_URL}/forecast`, {
          params: { q: searchCity, appid: API_KEY, units: 'metric' },
        }),
      ]);

      setWeatherData(currentRes.data);
      setForecastData(forecastRes.data);
      setLastUpdated(new Date());
    } catch (err) {
      setWeatherData(null);
      setForecastData(null);
      const message =
        err.response?.status === 404
          ? `City "${searchCity}" not found. Try another location.`
          : 'Unable to fetch weather data. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather(city);
  }, [city, fetchWeather]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setCity(query.trim());
  };

  const dailyForecast = forecastData ? groupForecastByDay(forecastData.list) : [];
  const timezone = weatherData?.timezone ?? 0;

  return (
    <div className="weather-app">
      <form className="weather-search" onSubmit={handleSubmit}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city (e.g. Tokyo, New York, Mumbai)"
          aria-label="Search city"
        />
        <button type="submit" disabled={loading || !query.trim()}>
          {loading ? 'Loading…' : 'Search'}
        </button>
      </form>

      {loading && !weatherData && (
        <div className="weather-status loading">
          <div className="spinner" aria-hidden="true" />
          <p>Fetching weather data…</p>
        </div>
      )}

      {error && (
        <div className="weather-status error" role="alert">
          <p>{error}</p>
        </div>
      )}

      {weatherData && !error && (
        <div className="weather-grid">
          <section className="weather-card weather-card--hero">
            <div className="hero-main">
              <p className="hero-location">Current Weather</p>
              <h2 className="hero-city">{weatherData.name}</h2>
              <p className="hero-country">{weatherData.sys.country}</p>
              <div className="hero-temp-row">
                <span className="hero-temp">{Math.round(weatherData.main.temp)}°</span>
                <span className="hero-feels">
                  Feels like {Math.round(weatherData.main.feels_like)}°C
                </span>
              </div>
              <div className="hero-condition">
                <span>{weatherData.weather[0].description}</span>
              </div>
              <div className="hero-minmax">
                <span>
                  High <strong>{Math.round(weatherData.main.temp_max)}°</strong>
                </span>
                <span>
                  Low <strong>{Math.round(weatherData.main.temp_min)}°</strong>
                </span>
              </div>
            </div>
            <div className="hero-icon">
              <img
                src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@4x.png`}
                alt={weatherData.weather[0].description}
              />
            </div>
          </section>

          <section className="weather-card">
            <h3 className="card-title">Conditions</h3>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Humidity</span>
                <span className="detail-value">{weatherData.main.humidity}%</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Pressure</span>
                <span className="detail-value">{weatherData.main.pressure} hPa</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Wind Speed</span>
                <span className="detail-value">{weatherData.wind.speed} m/s</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Wind Direction</span>
                <span className="detail-value">{weatherData.wind.deg ?? '—'}°</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Visibility</span>
                <span className="detail-value">
                  {weatherData.visibility != null
                    ? `${(weatherData.visibility / 1000).toFixed(1)} km`
                    : '—'}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Cloud Cover</span>
                <span className="detail-value">{weatherData.clouds.all}%</span>
              </div>
            </div>
          </section>

          <section className="weather-card">
            <h3 className="card-title">Sun &amp; Moon</h3>
            <div className="sun-times">
              <div className="sun-item">
                <span className="sun-icon" aria-hidden="true">🌅</span>
                <span className="sun-label">Sunrise</span>
                <span className="sun-value">
                  {formatTime(weatherData.sys.sunrise, timezone)}
                </span>
              </div>
              <div className="sun-item">
                <span className="sun-icon" aria-hidden="true">🌇</span>
                <span className="sun-label">Sunset</span>
                <span className="sun-value">
                  {formatTime(weatherData.sys.sunset, timezone)}
                </span>
              </div>
            </div>
          </section>

          {dailyForecast.length > 0 && (
            <section className="weather-card forecast-card">
              <h3 className="card-title">5-Day Forecast</h3>
              <div className="forecast-list">
                {dailyForecast.map((day) => (
                  <div key={day.dt} className="forecast-day">
                    <span className="forecast-day-name">
                      {formatDay(day.dt, timezone)}
                    </span>
                    <img
                      src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
                      alt={day.description}
                    />
                    <span className="forecast-desc">{day.description}</span>
                    <div className="forecast-temps">
                      <span className="forecast-high">{day.tempMax}°</span>
                      <span className="forecast-low">{day.tempMin}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {lastUpdated && (
            <p className="weather-meta">
              Last updated {lastUpdated.toLocaleTimeString()} · Data from OpenWeatherMap
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default WeatherApp;
