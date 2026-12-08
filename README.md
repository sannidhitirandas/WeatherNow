# 🌦️ WeatherNow

A responsive weather dashboard built with **HTML, CSS, and vanilla JavaScript**.

WeatherNow began as a static dashboard and has grown into a live weather experience, with city search, real-time conditions, and a seven-day forecast.

## ✨ Features

### Week 1: Dashboard UI
- Responsive weather dashboard layout.
- Glassmorphism-inspired interface.
- Current weather and forecast cards.
- Clean typography and visual styling.

### Week 2: Interactive Features
- Interactive city search.
- Celsius (°C) and Fahrenheit (°F) conversion.
- Dynamically generated seven-day forecast cards.
- Weather-based background themes and dark mode.
- Responsive layout for mobile and desktop screens.

### Week 3: Live Weather API
- Search for cities worldwide using the Open-Meteo Geocoding API.
- Show live city suggestions while typing and keep the five most recently searched places for quick access.
- Fetch live current conditions and a seven-day forecast from Open-Meteo.
- Display temperature, humidity, wind speed, precipitation probability, and daily high/low temperatures.
- Map WMO weather codes to weather icons and descriptions.
- Plot hourly temperatures across a scrollable rolling 24-hour graph.
- Provide loading, city-not-found, and network-error feedback.
- Refresh the selected city's weather automatically every 15 minutes while the page is open, and refresh stale data when returning to the tab.
- Preserve the Celsius/Fahrenheit toggle.
- Show night-time icons, conditions, and backgrounds using Open-Meteo's day/night data.
- Dedicated snow, thunderstorm, and fog icons.
- Dim the cards while loading, and offer a "Try again" button when a request fails or times out.
- "Use my location" button that skips the city search using the browser's geolocation.

## 🛠️ Built With
- **HTML5** for page structure
- **CSS3** for styling, gradients, glassmorphism, and responsive layouts
- **Vanilla JavaScript** for API requests and interactive rendering
- **Open-Meteo** for geocoding and weather forecast data
- **Google Fonts** for typography

## 📁 Project Structure

```text
WeatherNow/
├── docs/
│   ├── index.html
│   ├── live-weather.js
│   └── style.css
├── .vscode/
└── README.md
```

## 🚀 Run Locally
1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Open `docs/index.html` with the Live Server extension.
4. Search for a city to load its live weather.
5. Use the temperature control to switch between °C and °F.

## 🌍 Weather Data
WeatherNow uses the Open-Meteo Geocoding API to find city coordinates and the Open-Meteo Forecast API to retrieve current conditions, hourly temperatures, and seven days of forecast data. No API key is required for the public API.

- [Open-Meteo Documentation](https://open-meteo.com/en/docs)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)

Weather data is provided by Open-Meteo and may vary by location and update time.