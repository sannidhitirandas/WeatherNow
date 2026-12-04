/* =========================================
   WEATHER NOW | WEEK 2
   JavaScript-powered sample weather dashboard
   Note: This version uses sample data, not a live API.
   ========================================= */

"use strict";

// All temperatures are stored in Celsius.
// Fahrenheit values are calculated when displayed.
const weatherData = {
  hyderabad: {
    name: "Hyderabad", country: "India",
    temperature: 28, condition: "Sunny",
    description: "Clear skies with plenty of sunshine.",
    humidity: 65, wind: 12,
    forecast: [29, 30, 28, 27, 29, 31, 30],
    lows: [21, 22, 20, 19, 21, 22, 21],
    conditions: ["Sunny", "Sunny", "Partly Cloudy", "Cloudy", "Sunny", "Sunny", "Partly Cloudy"],
    rain: [5, 5, 15, 25, 5, 0, 10]
  },
  mumbai: {
    name: "Mumbai", country: "India",
    temperature: 31, condition: "Partly Cloudy",
    description: "A warm day with a mix of sunshine and clouds.",
    humidity: 76, wind: 16,
    forecast: [31, 30, 29, 30, 32, 31, 30],
    lows: [25, 24, 24, 25, 26, 25, 24],
    conditions: ["Partly Cloudy", "Cloudy", "Rainy", "Partly Cloudy", "Sunny", "Sunny", "Cloudy"],
    rain: [15, 25, 65, 30, 5, 5, 20]
  },
  delhi: {
    name: "Delhi", country: "India",
    temperature: 25, condition: "Cloudy",
    description: "Cloud cover with comfortable temperatures.",
    humidity: 58, wind: 10,
    forecast: [25, 26, 27, 24, 25, 28, 27],
    lows: [17, 18, 19, 17, 18, 20, 19],
    conditions: ["Cloudy", "Sunny", "Sunny", "Rainy", "Cloudy", "Sunny", "Partly Cloudy"],
    rain: [20, 5, 5, 55, 25, 0, 15]
  },
  bengaluru: {
    name: "Bengaluru", country: "India",
    temperature: 24, condition: "Partly Cloudy",
    description: "Pleasant weather with occasional clouds.",
    humidity: 62, wind: 14,
    forecast: [24, 25, 24, 23, 25, 26, 24],
    lows: [18, 18, 17, 17, 18, 19, 18],
    conditions: ["Partly Cloudy", "Sunny", "Cloudy", "Rainy", "Partly Cloudy", "Sunny", "Cloudy"],
    rain: [20, 5, 30, 60, 20, 5, 30]
  },
  chennai: {
    name: "Chennai", country: "India",
    temperature: 33, condition: "Sunny",
    description: "Hot and bright with plenty of sunshine.",
    humidity: 72, wind: 18,
    forecast: [33, 32, 34, 33, 31, 32, 33],
    lows: [27, 26, 27, 26, 25, 26, 27],
    conditions: ["Sunny", "Partly Cloudy", "Sunny", "Cloudy", "Rainy", "Sunny", "Partly Cloudy"],
    rain: [0, 10, 0, 20, 45, 0, 15]
  },
  kolkata: {
    name: "Kolkata", country: "India",
    temperature: 29, condition: "Rainy",
    description: "Cloudy skies with showers possible.",
    humidity: 82, wind: 13,
    forecast: [29, 28, 27, 29, 30, 28, 29],
    lows: [24, 23, 23, 24, 25, 24, 24],
    conditions: ["Rainy", "Cloudy", "Rainy", "Partly Cloudy", "Sunny", "Cloudy", "Rainy"],
    rain: [70, 30, 65, 25, 5, 25, 60]
  },
  pune: {
    name: "Pune", country: "India",
    temperature: 27, condition: "Sunny",
    description: "A bright day with pleasant temperatures.",
    humidity: 55, wind: 11,
    forecast: [27, 28, 29, 27, 26, 28, 29],
    lows: [19, 20, 20, 19, 18, 20, 21],
    conditions: ["Sunny", "Sunny", "Partly Cloudy", "Cloudy", "Rainy", "Sunny", "Partly Cloudy"],
    rain: [0, 5, 15, 25, 55, 5, 15]
  }
};

// Get HTML elements
const searchForm = document.getElementById("city-search-form");
const cityInput = document.getElementById("city");
const searchMessage = document.getElementById("search-message");
const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const temperatureDetail = document.getElementById("temperature-detail");
const temperatureDetailSmall = document.getElementById("temperature-detail-small");
const weatherIcon = document.getElementById("weather-icon");
const weatherCondition = document.getElementById("weather-condition");
const weatherDescription = document.getElementById("weather-description");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const forecastGrid = document.getElementById("forecast-grid");
const unitToggle = document.getElementById("unit-toggle");
const weatherDate = document.getElementById("weather-date");

let currentCity = "hyderabad";
let currentUnit = "C";

// Convert Celsius to Fahrenheit
function toFahrenheit(celsius) {
  return (celsius * 9 / 5) + 32;
}

// Format temperature based on selected unit
function formatTemperature(celsius) {
  const value = currentUnit === "C"
    ? celsius
    : toFahrenheit(celsius);

  return `${Math.round(value)}°`;
}

function formatTemperatureWithUnit(celsius) {
  return `${formatTemperature(celsius)}${currentUnit}`;
}

// Return an icon based on weather condition
function getWeatherIcon(condition) {
  const icons = {
    "Sunny": "☀️",
    "Cloudy": "☁️",
    "Partly Cloudy": "⛅",
    "Rainy": "🌧️"
  };

  return icons[condition] || "🌤️";
}

// Change background according to weather
function updateBackground(condition) {
  const backgrounds = {
    "Sunny": "radial-gradient(ellipse at 12% 12%, rgba(163,126,75,.22), transparent 35%), radial-gradient(ellipse at 88% 38%, rgba(153,94,155,.16), transparent 34%), #090d1b",
    "Cloudy": "radial-gradient(ellipse at 12% 12%, rgba(112,133,170,.24), transparent 35%), radial-gradient(ellipse at 88% 38%, rgba(119,105,160,.16), transparent 34%), #090d1b",
    "Partly Cloudy": "radial-gradient(ellipse at 12% 12%, rgba(130,130,190,.24), transparent 35%), radial-gradient(ellipse at 88% 38%, rgba(153,94,155,.16), transparent 34%), #090d1b",
    "Rainy": "radial-gradient(ellipse at 12% 12%, rgba(74,116,160,.27), transparent 35%), radial-gradient(ellipse at 88% 38%, rgba(105,94,155,.16), transparent 34%), #090d1b"
  };

  document.body.style.background =
    backgrounds[condition] || backgrounds["Partly Cloudy"];
}

// Display current weather
function renderCurrentWeather() {
  const data = weatherData[currentCity];

  cityName.textContent = `${data.name}, ${data.country}`;
  temperature.textContent = formatTemperature(data.temperature);

  temperatureDetail.textContent =
    `Temperature: ${formatTemperatureWithUnit(data.temperature)}`;

  temperatureDetailSmall.textContent =
    formatTemperatureWithUnit(data.temperature);

  weatherIcon.textContent = getWeatherIcon(data.condition);
  weatherCondition.textContent = data.condition;
  weatherDescription.textContent = data.description;
  humidity.textContent = `${data.humidity}%`;
  windSpeed.textContent = `${data.wind} km/h`;

  updateBackground(data.condition);
}

// Get the name of each forecast day
function getForecastDay(index) {
  const date = new Date();
  date.setDate(date.getDate() + index);

  if (index === 0) return "Today";

  return date.toLocaleDateString("en-IN", {
    weekday: "short"
  });
}

// Create an HTML element safely
function createTextElement(tag, className, text) {
  const element = document.createElement(tag);

  element.className = className;
  element.textContent = text;

  return element;
}

// Create one forecast card
function createForecastCard(data, index) {
  const card = document.createElement("article");

  card.className = index === 0
    ? "forecast-featured"
    : "forecast-day-card";

  card.style.animationDelay = `${index * 0.06}s`;

  const top = document.createElement("div");
  top.className = "forecast-card-top";

  const details = document.createElement("div");

  details.append(
    createTextElement(
      "p",
      "forecast-kicker",
      index === 0 ? "TODAY" : "FORECAST"
    ),
    createTextElement(
      "h3",
      "forecast-day-name",
      getForecastDay(index)
    ),
    createTextElement(
      "p",
      "forecast-condition",
      data.conditions[index]
    )
  );

  const icon = createTextElement(
    "div",
    "forecast-icon",
    getWeatherIcon(data.conditions[index])
  );

  icon.setAttribute("aria-hidden", "true");
  top.append(details, icon);

  const temperatures = document.createElement("div");
  temperatures.className = "forecast-temperatures";

  temperatures.append(
    createTextElement(
      "span",
      "high-temperature",
      formatTemperature(data.forecast[index])
    ),
    createTextElement(
      "span",
      "low-temperature",
      formatTemperature(data.lows[index])
    )
  );

  const rain = createTextElement(
    "p",
    "forecast-rain",
    `💧 ${data.rain[index]}% chance of rain`
  );

  card.append(top, temperatures, rain);

  // Add extra information to today's card
  if (index === 0) {
    const extra = document.createElement("div");
    extra.className = "today-details";

    const humidityBlock = document.createElement("p");
    humidityBlock.innerHTML =
      `<span>Humidity</span><strong>${data.humidity}%</strong>`;

    const windBlock = document.createElement("p");
    windBlock.innerHTML =
      `<span>Wind</span><strong>${data.wind} km/h</strong>`;

    extra.append(humidityBlock, windBlock);
    card.append(extra);
  }

  return card;
}

// Display all seven forecast cards
function renderForecast() {
  const data = weatherData[currentCity];

  forecastGrid.replaceChildren();

  for (let index = 0; index < 7; index += 1) {
    forecastGrid.appendChild(
      createForecastCard(data, index)
    );
  }
}

// Display current date
function updateDate() {
  weatherDate.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// Refresh the dashboard
function renderApp() {
  renderCurrentWeather();
  renderForecast();
}

// Handle city search
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const query = cityInput.value.trim().toLowerCase();

  if (!query) {
    searchMessage.textContent = "Please enter a city name.";
    cityInput.focus();
    return;
  }

  const matchingCity = Object.keys(weatherData).find((key) => {
    const city = weatherData[key].name.toLowerCase();

    return key === query || city === query;
  });

  if (!matchingCity) {
    searchMessage.textContent =
      "City not found. Try Hyderabad, Mumbai, Delhi, Bengaluru, Chennai, Kolkata or Pune.";
    return;
  }

  currentCity = matchingCity;

  renderApp();

  searchMessage.textContent =
    `Showing sample weather for ${weatherData[currentCity].name}.`;

  cityInput.value = "";
});

// Switch between Celsius and Fahrenheit
unitToggle.addEventListener("click", () => {
  currentUnit = currentUnit === "C" ? "F" : "C";

  unitToggle.textContent = `°${currentUnit}`;

  unitToggle.setAttribute(
    "aria-pressed",
    String(currentUnit === "F")
  );

  renderApp();
});

// Initialize the dashboard
function initializeWeatherApp() {
  unitToggle.textContent = "°C";
  unitToggle.setAttribute("aria-pressed", "false");

  updateDate();
  renderApp();

  searchMessage.textContent =
    "Try Hyderabad, Mumbai, Delhi, Bengaluru, Chennai, Kolkata or Pune.";
}

initializeWeatherApp();