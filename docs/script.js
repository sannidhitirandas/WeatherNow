/* =========================================
   WEATHER NOW | WEEK 3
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
const temperatureRange = document.getElementById("temperature-range");
const weatherIcon = document.getElementById("weather-icon");
const weatherCondition = document.getElementById("weather-condition");
const weatherDescription = document.getElementById("weather-description");
const precipitation = document.getElementById("precipitation");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const hourlyChart = document.getElementById("hourly-chart");
const forecastGrid = document.getElementById("forecast-grid");
const unitToggle = document.getElementById("unit-toggle");
const themeToggle = document.getElementById("theme-toggle");
const weatherDate = document.getElementById("weather-date");

const SVG_NS = "http://www.w3.org/2000/svg";
const THEME_KEY = "weathernow-theme";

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

// ---------- Weather icons ----------

// Map each condition to a symbol in the SVG sprite and a background theme
const conditionStyles = {
  "Sunny":         { symbol: "wx-sunny",  key: "sunny" },
  "Partly Cloudy": { symbol: "wx-partly", key: "partly" },
  "Cloudy":        { symbol: "wx-cloudy", key: "cloudy" },
  "Rainy":         { symbol: "wx-rainy",  key: "rainy" }
};

function getConditionStyle(condition) {
  return conditionStyles[condition] || conditionStyles["Partly Cloudy"];
}

// Create an <svg><use href="#id"></svg> icon from the sprite
function createSvgIcon(symbolId, className) {
  const svg = document.createElementNS(SVG_NS, "svg");
  const use = document.createElementNS(SVG_NS, "use");

  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  use.setAttribute("href", `#${symbolId}`);
  svg.appendChild(use);

  return svg;
}

// Change the page theme according to weather (colours live in CSS)
function updateBackground(condition) {
  document.body.dataset.weather = getConditionStyle(condition).key;
}

// ---------- Hourly temperature curve ----------

// Build a smooth, sample temperature trend for today (every 3 hours).
// The low is reached early morning and the high mid-afternoon.
function getHourlyTemperatures(low, high) {
  const hours = [0, 3, 6, 9, 12, 15, 18, 21];

  return hours.map((hour) => {
    const phase = Math.cos(((hour - 15) / 24) * 2 * Math.PI);
    return low + ((phase + 1) / 2) * (high - low);
  });
}

// Smooth line through points using cubic curves
function buildSmoothPath(points) {
  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const point = points[index];
    const midX = (previous.x + point.x) / 2;

    path += ` C ${midX.toFixed(1)} ${previous.y.toFixed(1)}, `
      + `${midX.toFixed(1)} ${point.y.toFixed(1)}, `
      + `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
  }

  return path;
}

function createSvgElement(tag, attributes) {
  const element = document.createElementNS(SVG_NS, tag);

  Object.entries(attributes).forEach(([name, value]) => {
    element.setAttribute(name, value);
  });

  return element;
}

function renderHourlyChart(data) {
  const width = 320;
  const height = 92;
  const padX = 8;
  const padTop = 14;
  const padBottom = 10;

  const values = getHourlyTemperatures(data.lows[0], data.forecast[0]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);
  const usableWidth = width - padX * 2;
  const usableHeight = height - padTop - padBottom;

  const points = values.map((value, index) => ({
    x: padX + (usableWidth / (values.length - 1)) * index,
    y: padTop + (1 - (value - min) / range) * usableHeight
  }));

  // Mark the slot nearest to the current time
  const nowIndex = Math.min(
    values.length - 1,
    Math.round((new Date().getHours() + new Date().getMinutes() / 60) / 3)
  );
  const marker = points[nowIndex];

  const svg = createSvgElement("svg", {
    viewBox: `0 0 ${width} ${height}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "none"
  });

  const defs = createSvgElement("defs", {});

  const stroke = createSvgElement("linearGradient", {
    id: "hourly-stroke", x1: "0", y1: "0", x2: "1", y2: "0"
  });
  stroke.append(
    createSvgElement("stop", { offset: "0", class: "chart-stop-a" }),
    createSvgElement("stop", { offset: "1", class: "chart-stop-b" })
  );

  const fill = createSvgElement("linearGradient", {
    id: "hourly-fill", x1: "0", y1: "0", x2: "0", y2: "1"
  });
  fill.append(
    createSvgElement("stop", { offset: "0", class: "chart-stop-b", "stop-opacity": "0.28" }),
    createSvgElement("stop", { offset: "1", class: "chart-stop-b", "stop-opacity": "0" })
  );

  defs.append(stroke, fill);

  const linePath = buildSmoothPath(points);
  const last = points[points.length - 1];
  const first = points[0];

  const area = createSvgElement("path", {
    class: "chart-area",
    d: `${linePath} L ${last.x.toFixed(1)} ${height} L ${first.x.toFixed(1)} ${height} Z`
  });

  const line = createSvgElement("path", {
    class: "chart-line",
    d: linePath,
    fill: "none",
    "stroke-width": "2.5",
    "stroke-linecap": "round"
  });

  const guide = createSvgElement("line", {
    class: "chart-guide",
    x1: marker.x.toFixed(1),
    x2: marker.x.toFixed(1),
    y1: (marker.y + 8).toFixed(1),
    y2: height,
    "stroke-width": "1",
    "stroke-dasharray": "2 3"
  });

  const dot = createSvgElement("circle", {
    class: "chart-dot",
    cx: marker.x.toFixed(1),
    cy: marker.y.toFixed(1),
    r: "5",
    "stroke-width": "3"
  });

  svg.append(defs, area, line, guide, dot);
  hourlyChart.replaceChildren(svg);

  const hours = [0, 3, 6, 9, 12, 15, 18, 21];
  const readout = document.getElementById("hourly-readout");

  function selectHour(index) {
    const selected = points[index];
    guide.setAttribute("x1", selected.x.toFixed(1));
    guide.setAttribute("x2", selected.x.toFixed(1));
    guide.setAttribute("y1", (selected.y + 8).toFixed(1));
    dot.setAttribute("cx", selected.x.toFixed(1));
    dot.setAttribute("cy", selected.y.toFixed(1));

    const hour = hours[index];
    const label = `${String(hour).padStart(2, "0")}:00`;
    const value = formatTemperature(values[index]);
    readout.textContent = `${label} · ${value}`;
    hourlyChart.setAttribute("aria-valuenow", String(hour));
    hourlyChart.setAttribute("aria-valuetext", `${label}, ${value}`);
  }

  function selectFromPointer(event) {
    const bounds = svg.getBoundingClientRect();
    if (!bounds.width) return;
    const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    selectHour(Math.round(ratio * (points.length - 1)));
  }

  svg.addEventListener("pointerdown", (event) => {
    svg.setPointerCapture?.(event.pointerId);
    selectFromPointer(event);
  });
  svg.addEventListener("pointermove", (event) => {
    if (event.buttons || event.pointerType === "touch") selectFromPointer(event);
  });

  hourlyChart.onkeydown = (event) => {
    const current = Math.round(Number(hourlyChart.getAttribute("aria-valuenow")) / 3);
    let next = current;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(7, current + 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(0, current - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 7;
    else return;
    event.preventDefault();
    selectHour(next);
  };

  selectHour(nowIndex);
}

// ---------- Current weather ----------

// Display current weather
function renderCurrentWeather() {
  const data = weatherData[currentCity];
  const style = getConditionStyle(data.condition);

  cityName.textContent = `${data.name}, ${data.country}`;
  temperature.textContent = formatTemperature(data.temperature);

  temperatureRange.textContent =
    `High ${formatTemperature(data.forecast[0])} · Low ${formatTemperature(data.lows[0])}`;

  weatherIcon.replaceChildren(createSvgIcon(style.symbol, "wx-icon"));
  weatherCondition.textContent = data.condition;
  weatherDescription.textContent = data.description;
  precipitation.textContent = `${data.rain[0]}%`;
  humidity.textContent = `${data.humidity}%`;
  windSpeed.textContent = `${data.wind} km/h`;

  renderHourlyChart(data);
  updateBackground(data.condition);
}

// ---------- Forecast ----------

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
  const condition = data.conditions[index];
  const style = getConditionStyle(condition);

  card.className = index === 0
    ? "forecast-day-card is-today"
    : "forecast-day-card";

  card.style.animationDelay = `${index * 0.06}s`;
  card.setAttribute(
    "aria-label",
    `${getForecastDay(index)}: ${condition}, high ${formatTemperature(data.forecast[index])}, `
      + `low ${formatTemperature(data.lows[index])}, ${data.rain[index]}% chance of rain`
  );

  const iconWrap = document.createElement("div");
  iconWrap.className = "forecast-icon-wrap";
  iconWrap.appendChild(createSvgIcon(style.symbol, "wx-icon"));

  const temperatures = document.createElement("div");
  temperatures.className = "forecast-temperatures";
  temperatures.append(
    createTextElement("span", "high-temperature", formatTemperature(data.forecast[index])),
    createTextElement("span", "low-temperature", formatTemperature(data.lows[index]))
  );

  const rain = document.createElement("p");
  rain.className = "forecast-rain";
  rain.append(
    createSvgIcon("i-drop", "ui-icon"),
    document.createTextNode(`${data.rain[index]}%`)
  );

  card.append(
    createTextElement("h3", "forecast-day-name", getForecastDay(index)),
    iconWrap,
    temperatures,
    rain
  );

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
    weekday: "long",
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

// ---------- Theme (light / dark) ----------

function applyTheme(theme, save) {
  const isDark = theme === "dark";
  const themeColor = document.querySelector('meta[name="theme-color"]');

  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );

  if (themeColor) {
    themeColor.setAttribute("content", isDark ? "#1b1e45" : "#8ea2ff");
  }

  if (save) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      // Storage can be unavailable (private mode); the theme still applies.
    }
  }
}

themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  applyTheme(isDark ? "light" : "dark", true);
});

// ---------- Events ----------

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

  // The theme attribute is set early in <head>; sync the toggle's labels to it
  applyTheme(document.documentElement.getAttribute("data-theme") || "light", false);

  updateDate();
  renderApp();

  searchMessage.textContent =
    "Try Hyderabad, Mumbai, Delhi, Bengaluru, Chennai, Kolkata or Pune.";
}

initializeWeatherApp();
