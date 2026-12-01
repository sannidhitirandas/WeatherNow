
/* =================================
   WEATHER NOW - WEEK 2
   JavaScript weather dashboard
   ================================= */

// Sample weather information for seven cities.
// These values are for demonstration, not live weather.

const weatherData = {
  hyderabad: {
    name: "Hyderabad",
    country: "India",
    temperature: 28,
    condition: "Sunny",
    description: "Clear skies and plenty of sunshine.",
    humidity: 65,
    wind: 12,
    forecast: [29, 30, 28, 27, 29, 31, 30],
    conditions: [
      "Sunny", "Sunny", "Partly Cloudy", "Cloudy",
      "Sunny", "Sunny", "Partly Cloudy"
    ],
  lows: [21, 22, 21, 20, 22, 23, 22],
  rain: [5, 10, 20, 35, 5, 5, 15]
  },

  mumbai: {
    name: "Mumbai",
    country: "India",
    temperature: 31,
    condition: "Partly Cloudy",
    description: "A mix of sunshine and clouds.",
    humidity: 76,
    wind: 16,
    forecast: [31, 30, 29, 30, 32, 31, 30],
    conditions: [
      "Partly Cloudy", "Cloudy", "Rainy", "Partly Cloudy",
      "Sunny", "Sunny", "Cloudy"
    ],
    
  lows: [21, 22, 21, 20, 22, 23, 22],
  rain: [5, 10, 20, 35, 5, 5, 15]
  },

  delhi: {
    name: "Delhi",
    country: "India",
    temperature: 25,
    condition: "Cloudy",
    description: "A cloudy day with comfortable temperatures.",
    humidity: 58,
    wind: 10,
    forecast: [25, 26, 27, 24, 25, 28, 27],
    conditions: [
      "Cloudy", "Sunny", "Sunny", "Rainy",
      "Cloudy", "Sunny", "Partly Cloudy"
    ],
    
  lows: [21, 22, 21, 20, 22, 23, 22],
  rain: [5, 10, 20, 35, 5, 5, 15]
  },

  bengaluru: {
    name: "Bengaluru",
    country: "India",
    temperature: 24,
    condition: "Partly Cloudy",
    description: "Pleasant weather with occasional clouds.",
    humidity: 62,
    wind: 14,
    forecast: [24, 25, 24, 23, 25, 26, 24],
    conditions: [
      "Partly Cloudy", "Sunny", "Cloudy", "Rainy",
      "Partly Cloudy", "Sunny", "Cloudy"
    ],
    
  lows: [21, 22, 21, 20, 22, 23, 22],
  rain: [5, 10, 20, 35, 5, 5, 15]
  },

  chennai: {
    name: "Chennai",
    country: "India",
    temperature: 33,
    condition: "Sunny",
    description: "Warm sunshine throughout the day.",
    humidity: 72,
    wind: 18,
    forecast: [33, 32, 34, 33, 31, 32, 33],
    conditions: [
      "Sunny", "Partly Cloudy", "Sunny", "Cloudy",
      "Rainy", "Sunny", "Partly Cloudy"
    ],
    
  lows: [21, 22, 21, 20, 22, 23, 22],
  rain: [5, 10, 20, 35, 5, 5, 15]
  },

  kolkata: {
    name: "Kolkata",
    country: "India",
    temperature: 29,
    condition: "Rainy",
    description: "Cloudy skies with a chance of rain.",
    humidity: 82,
    wind: 13,
    forecast: [29, 28, 27, 29, 30, 28, 29],
    conditions: [
      "Rainy", "Cloudy", "Rainy", "Partly Cloudy",
      "Sunny", "Cloudy", "Rainy"
    ],
    
  lows: [21, 22, 21, 20, 22, 23, 22],
  rain: [5, 10, 20, 35, 5, 5, 15]
  },

  pune: {
    name: "Pune",
    country: "India",
    temperature: 27,
    condition: "Sunny",
    description: "A bright day with pleasant weather.",
    humidity: 55,
    wind: 11,
    forecast: [27, 28, 29, 27, 26, 28, 29],
    conditions: [
      "Sunny", "Sunny", "Partly Cloudy", "Cloudy",
      "Rainy", "Sunny", "Partly Cloudy"
    ],
    
  lows: [21, 22, 21, 20, 22, 23, 22],
  rain: [5, 10, 20, 35, 5, 5, 15]
  }
};


// =================================
// 1. SELECT HTML ELEMENTS
// =================================

const searchForm = document.getElementById("city-search-form");
const cityInput = document.getElementById("city");
const searchMessage = document.getElementById("search-message");

const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const temperatureDetail = document.getElementById("temperature-detail");
const weatherIcon = document.getElementById("weather-icon");
const weatherCondition = document.getElementById("weather-condition");
const weatherDescription = document.getElementById("weather-description");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");

const forecastGrid = document.getElementById("forecast-grid");
const unitToggle = document.getElementById("unit-toggle");
const weatherDate = document.getElementById("weather-date");


// =================================
// 2. APP STATE
// =================================

let currentCity = "hyderabad";
let currentUnit = "C";


// =================================
// 3. TEMPERATURE CONVERSION
// =================================

function toFahrenheit(celsius) {
  return (celsius * 9 / 5) + 32;
}

function formatTemperature(celsius) {
  const value = currentUnit === "C"
    ? celsius
    : toFahrenheit(celsius);

  return `${Math.round(value)}°`;
}


// =================================
// 4. WEATHER ICONS
// =================================

function getWeatherIcon(condition) {
  const icons = {
    "Sunny": "☀️",
    "Cloudy": "☁️",
    "Partly Cloudy": "⛅",
    "Rainy": "🌧️"
  };

  return icons[condition] || "🌤️";
}


// =================================
// 5. DISPLAY CURRENT WEATHER
// =================================

function renderCurrentWeather() {
  const data = weatherData[currentCity];

  cityName.textContent = `${data.name}, ${data.country}`;
  temperature.textContent = formatTemperature(data.temperature);
  temperatureDetail.textContent =
    `${formatTemperature(data.temperature)}${currentUnit}`;

  weatherIcon.textContent = getWeatherIcon(data.condition);
  weatherCondition.textContent = data.condition;
  weatherDescription.textContent = data.description;

  humidity.textContent = `${data.humidity}%`;
  windSpeed.textContent = `${data.wind} km/h`;

  updateBackground(data.condition);
}


// =================================
// 6. DISPLAY 7-DAY FORECAST
// =================================


function renderForecast() {
  const data = weatherData[currentCity];
  const today = new Date();

  const forecastGrid = document.getElementById("forecast-grid");

  forecastGrid.innerHTML = "";

  const getDayName = (index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);

    return index === 0
      ? "Today"
      : date.toLocaleDateString("en-IN", { weekday: "long" });
  };

  // Create the featured card for today
  const featured = document.createElement("article");
  featured.className = "forecast-featured";

  const featuredTop = document.createElement("div");
  featuredTop.className = "featured-top";

  const featuredInfo = document.createElement("div");

  const featuredDay = document.createElement("p");
  featuredDay.className = "featured-day";
  featuredDay.textContent = "TODAY'S FORECAST";

  const featuredTitle = document.createElement("h3");
  featuredTitle.textContent = getDayName(0);

  const featuredCondition = document.createElement("p");
  featuredCondition.className = "featured-condition";
  featuredCondition.textContent = data.conditions[0];

  featuredInfo.append(featuredDay, featuredTitle, featuredCondition);

  const featuredIcon = document.createElement("div");
  featuredIcon.className = "featured-icon";
  featuredIcon.textContent = getWeatherIcon(data.conditions[0]);

  featuredTop.append(featuredInfo, featuredIcon);

  const featuredTemperature = document.createElement("div");
  featuredTemperature.className = "featured-temperature";

  const high = document.createElement("span");
  high.textContent = formatTemperature(data.forecast[0]);

  const low = document.createElement("span");
  low.textContent = formatTemperature(data.lows[0]);
  low.className = "low-temperature";

  featuredTemperature.append(high, low);

  const featuredRain = document.createElement("p");
  featuredRain.className = "featured-rain";
  featuredRain.textContent = `💧 ${data.rain[0]}% chance of rain`;

  const featuredDetails = document.createElement("div");
  featuredDetails.className = "featured-details";

  const humidityDetail = document.createElement("div");
  humidityDetail.innerHTML = `
    <span>Humidity</span>
    <strong>${data.humidity}%</strong>
  `;

  const windDetail = document.createElement("div");
  windDetail.innerHTML = `
    <span>Wind</span>
    <strong>${data.wind} km/h</strong>
  `;

  featuredDetails.append(humidityDetail, windDetail);

  featured.append(
    featuredTop,
    featuredTemperature,
    featuredRain,
    featuredDetails
  );

  forecastGrid.appendChild(featured);

  // Create the remaining six daily cards
  for (let i = 1; i < 7; i++) {
    const card = document.createElement("article");
    card.className = "forecast-day-card";
    card.style.animationDelay = `${i * 0.07}s`;

    const day = document.createElement("p");
    day.className = "day-name";
    day.textContent = getDayName(i);

    const icon = document.createElement("div");
    icon.className = "day-icon";
    icon.textContent = getWeatherIcon(data.conditions[i]);

    const condition = document.createElement("p");
    condition.className = "day-condition";
    condition.textContent = data.conditions[i];

    const temperatures = document.createElement("div");
    temperatures.className = "day-temperatures";

    const highTemp = document.createElement("span");
    highTemp.textContent = formatTemperature(data.forecast[i]);

    const lowTemp = document.createElement("span");
    lowTemp.textContent = formatTemperature(data.lows[i]);
    lowTemp.className = "low-temperature";

    temperatures.append(highTemp, lowTemp);

    const rain = document.createElement("p");
    rain.className = "day-rain";
    rain.textContent = `💧 ${data.rain[i]}%`;

    card.append(day, icon, condition, temperatures, rain);

    forecastGrid.appendChild(card);
  }
}



// =================================
// 7. CHANGE BACKGROUND BY WEATHER
// =================================

function updateBackground(condition) {
  const backgrounds = {
    "Sunny": `
      radial-gradient(ellipse at 12% 12%, rgba(163, 126, 75, 0.22), transparent 35%),
      radial-gradient(ellipse at 88% 38%, rgba(153, 94, 155, 0.16), transparent 34%),
      #090d1b
    `,

    "Cloudy": `
      radial-gradient(ellipse at 12% 12%, rgba(112, 133, 170, 0.24), transparent 35%),
      radial-gradient(ellipse at 88% 38%, rgba(119, 105, 160, 0.16), transparent 34%),
      #090d1b
    `,

    "Partly Cloudy": `
      radial-gradient(ellipse at 12% 12%, rgba(130, 130, 190, 0.24), transparent 35%),
      radial-gradient(ellipse at 88% 38%, rgba(153, 94, 155, 0.16), transparent 34%),
      #090d1b
    `,

    "Rainy": `
      radial-gradient(ellipse at 12% 12%, rgba(74, 116, 160, 0.27), transparent 35%),
      radial-gradient(ellipse at 88% 38%, rgba(105, 94, 155, 0.16), transparent 34%),
      #090d1b
    `
  };

  document.body.style.background = backgrounds[condition] || backgrounds["Partly Cloudy"];
}


// =================================
// 8. DISPLAY CURRENT DATE
// =================================

function updateDate() {
  const today = new Date();

  weatherDate.textContent = today.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}


// =================================
// 9. CITY SEARCH
// =================================

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const searchedCity = cityInput.value.trim().toLowerCase();

  if (searchedCity === "") {
    searchMessage.textContent = "Please enter a city name.";
    return;
  }

  if (weatherData[searchedCity]) {
    currentCity = searchedCity;

    renderCurrentWeather();
    renderForecast();

    searchMessage.textContent =
      `Showing sample weather for ${weatherData[currentCity].name}.`;

    cityInput.value = "";
  } else {
    searchMessage.textContent =
      "City not found. Try Hyderabad, Mumbai, Delhi, Bengaluru, Chennai, Kolkata or Pune.";
  }
});


// =================================
// 10. CELSIUS / FAHRENHEIT TOGGLE
// =================================

unitToggle.addEventListener("click", function () {
  currentUnit = currentUnit === "C" ? "F" : "C";

  unitToggle.textContent =
    currentUnit === "C" ? "°C / °F" : "°F / °C";

  renderCurrentWeather();
  renderForecast();
});


// =================================
// 11. INITIALIZE THE APP
// =================================

function initializeWeatherApp() {
  renderCurrentWeather();
  renderForecast();
  updateDate();

  unitToggle.textContent = "°C / °F";

  searchMessage.textContent =
    "Try searching for another city above.";
}

initializeWeatherApp();
