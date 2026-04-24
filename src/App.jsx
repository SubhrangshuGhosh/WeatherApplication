import { useState, useEffect } from 'react';
import axios from 'axios';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import './App.css';

function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [theme, setTheme] = useState('light');

  const API_KEY = import.meta.env.VITE_TOMORROW_API_KEY;

  // Load theme from localStorage on component mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('weatherAppTheme');
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  }, []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('weatherAppTheme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const fetchWeather = async (city) => {
    setLoading(true);
    setError('');
    
    try {
      // Get coordinates from city name
      const geoResponse = await axios.get(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
      );
      
      if (!geoResponse.data.results || geoResponse.data.results.length === 0) {
        throw new Error('City not found. Please try a different name.');
      }

      const { latitude, longitude, name } = geoResponse.data.results[0];

      // Fetch weather data from Tomorrow.io
      const response = await axios.get(
        `https://api.tomorrow.io/v4/weather/realtime`,
        {
          params: {
            location: `${latitude},${longitude}`,
            apikey: API_KEY,
            units: 'metric'
          }
        }
      );

      // Transform the data
      const transformedData = {
        location: { 
          name: name || city,
          lat: latitude,
          lon: longitude 
        },
        data: response.data.data,
        source: 'tomorrow.io'
      };

      setWeatherData(transformedData);
    } catch (err) {
      console.error('API Error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch weather data. Please try again.');
      setWeatherData(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app theme-transition">
      <div className="app-header">
        <h1><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <circle cx="32" cy="32" r="16" fill="#FFD74D" class="sun-core"/>
  <g class="sun-rays">
    <rect x="30" y="4" width="4" height="10" rx="2" fill="#FFD74D"/>
    <rect x="30" y="50" width="4" height="10" rx="2" fill="#FFD74D"/>
    <rect x="4" y="30" width="10" height="4" rx="2" fill="#FFD74D"/>
    <rect x="50" y="30" width="10" height="4" rx="2" fill="#FFD74D"/>
    <rect x="12.5" y="12.5" width="10" height="4" rx="2" transform="rotate(-45 17.5 14.5)" fill="#FFD74D"/>
    <rect x="12.5" y="47.5" width="10" height="4" rx="2" transform="rotate(45 17.5 49.5)" fill="#FFD74D"/>
    <rect x="41.5" y="12.5" width="10" height="4" rx="2" transform="rotate(45 46.5 14.5)" fill="#FFD74D"/>
    <rect x="41.5" y="47.5" width="10" height="4" rx="2" transform="rotate(-45 46.5 49.5)" fill="#FFD74D"/>
  </g>
</svg> Weather App</h1>
        <button 
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ?  'Dark Mode' : 'Light Mode'}
        </button>
      </div>
      
      <SearchBar onSearch={fetchWeather} />
      
      {loading && (
        <div className="loading">
          <div className="loading-spinner"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" color="#000000ff" fill="none">
    <path d="M18.001 20C16.3295 21.2558 14.2516 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 12.8634 21.8906 13.7011 21.6849 14.5003C21.4617 15.3673 20.5145 15.77 19.6699 15.4728C18.9519 15.2201 18.6221 14.3997 18.802 13.66C18.9314 13.1279 19 12.572 19 12C19 8.13401 15.866 5 12 5C8.13401 5 5 8.13401 5 12C5 15.866 8.13401 19 12 19C13.3197 19 14.554 18.6348 15.6076 18" stroke="#000000ff" stroke-width="1.5" stroke-linecap="round"></path>
</svg></div>
          Loading weather data...
        </div>
      )}
      
      {error && (
        <div className="error">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" color="#000000ff" fill="none">
    <path d="M8.25 17.0001C8.67265 16.5774 9.16229 16.2441 9.6906 16.0001M15.75 17.0001C15.3274 16.5774 14.8377 16.2441 14.3094 16.0001" stroke="#000000ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
    <path d="M18.5 14.0001C17.4308 13.0692 16.2435 12.4026 15 12.0001M5.5 14.0001C6.59299 13.1038 7.778 12.4525 9 12.046" stroke="#000000ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
    <path d="M2 11C3.92227 9.3768 5.94206 8.1353 8 7.50015M22 10.9999C20.0778 9.37675 18.0579 8.13529 16 7.50015" stroke="#030202ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
    <path d="M12 20H12.0118" stroke="#000000ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
    <path d="M13.5864 4.32714C12.6577 3.89104 11.3422 3.89102 10.4136 4.32714C10.0852 4.48134 9.95517 4.84478 10.0135 5.19157L12 17.0001L13.9865 5.19159C14.0448 4.84479 13.9148 4.48134 13.5864 4.32714Z" stroke="#000000ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
</svg> {error}
        </div>
      )}
      
      {weatherData && (
        <>
          <span className="data-source">
            Data provided by Tomorrow.io
          </span>
          <WeatherCard weatherData={weatherData} />
        </>
      )}
    </div>
  );
}

export default App;