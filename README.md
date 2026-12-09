# 🌦️ WeatherNow

A responsive, live weather dashboard built with **HTML, CSS, and vanilla JavaScript**.

**Live app:** https://sannidhitirandas.github.io/WeatherNow/

![WeatherNow dashboard screenshot](docs/weather-now-screenshot.png)

## ✨ Features

### Week 1 — Dashboard UI
- Responsive weather dashboard with a glass-inspired interface.
- Current conditions and seven-day forecast.

### Week 2 — Interactive UI
- Search for cities and switch between Celsius and Fahrenheit.
- Weather-based backgrounds, light/dark themes, and responsive layouts.

### Week 3 — Live weather
- Worldwide city search with live suggestions and recent searches.
- Current conditions, seven-day forecast, hourly temperature graph, and air-quality insights.
- Weather icons and backgrounds adapt to local conditions and day/night.
- Loading, retry, timeout, and network-error states.
- Optional browser geolocation and automatic refresh.

### Week 4 — Saved cities & polish
- Save up to eight favourite cities with their coordinates.
- Favourite cities persist in `localStorage`, load with one click, and can be removed individually.
- Prevent duplicate favourites using rounded latitude/longitude keys.
- Remember the last successfully viewed city and preferred temperature unit.
- Keyboard-accessible buttons, visible focus states, reduced-motion support, and mobile layouts.

## 🛠️ Built With
- HTML5, CSS3, and vanilla JavaScript
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)

## 🚀 Run Locally
1. Clone this repository.
2. Open `docs/index.html` with the VS Code Live Server extension.
3. Search for a city, save favourites, and switch temperature units.

## 🌍 Deployment
The static app is intended for GitHub Pages from the `/docs` folder on the `main` branch. Enable Pages with that source in repository Settings if it is not already configured. The expected live URL is https://sannidhitirandas.github.io/WeatherNow/.

Weather data is provided by Open-Meteo and may vary by location and update time.
