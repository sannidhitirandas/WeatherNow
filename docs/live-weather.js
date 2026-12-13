"use strict";
const $ = (id) => document.getElementById(id);
const form = $("city-search-form"), input = $("city"), message = $("search-message");
const cityName = $("city-name"), temp = $("temperature"), range = $("temperature-range");
const iconBox = $("weather-icon"), conditionText = $("weather-condition"), descriptionText = $("weather-description");
const rainText = $("precipitation"), humidityText = $("humidity"), windText = $("wind-speed");
const hourlyChart = $("hourly-chart"), forecastGrid = $("forecast-grid");
const hourlyScroll = $("hourly-scroll"), hourlyTicks = $("hourly-ticks");
const hourlyReadings = $("hourly-readings");
const unitButton = $("unit-toggle"), themeButton = $("theme-toggle");
const dateText = $("weather-date"), searchButton = form.querySelector('button[type="submit"]');
const clearSearchButton = $("clear-search");
const THEME_KEY = "weathernow-theme", SVG_NS = "http://www.w3.org/2000/svg";
let unit = "C", weather = null, requestNumber = 0;
let selectedCityQuery = "Hyderabad";
let lastSuccessfulUpdate = 0;
const HISTORY_KEY = "weathernow-recent-places";
const FAVORITES_KEY = "weathernow-favourite-cities";
const LAST_CITY_KEY = "weathernow-last-city";
const UNIT_KEY = "weathernow-unit";
const MAX_FAVORITES = 8;
const saveCityButton = $("save-city-button");
const favoriteSection = $("favourite-cities-section");
const favoriteList = $("favourite-city-list");
let favouriteCities = loadFavouriteCities();
const MAX_RECENT_PLACES = 5;
const suggestionsBox = $("city-suggestions");
const recentSection = $("recent-places-section");
const recentPlaceList = $("recent-place-list");
const clearRecentButton = $("clear-recent-button");
let recentPlaces = loadRecentPlaces();
let suggestionTimer = null;
let suggestionRequestNumber = 0;
let refreshInProgress = false;
const retryButton = $("retry-button"), locateButton = $("locate-button");
const weatherCardEl = document.querySelector(".weather-card");
const forecastSectionEl = document.querySelector(".forecast-section");
const insightsSectionEl = document.querySelector(".insights-section");
let lastAttempt = null; // remembered so the "Try again" button can repeat it
const WEATHER_REFRESH_INTERVAL = 15 * 60 * 1000;
const REQUEST_TIMEOUT = 10000; // stop waiting after 10 seconds

// [condition, description, icon symbol]
const codes = {
  0:["Sunny","Clear skies and sunshine.","sunny"],1:["Mainly Clear","Mostly clear skies.","sunny"],
  2:["Partly Cloudy","A mix of sunshine and clouds.","partly"],3:["Cloudy","Clouds are covering the sky.","cloudy"],
  45:["Foggy","Fog may reduce visibility.","fog"],48:["Freezing Fog","Freezing fog conditions.","fog"],
  51:["Light Drizzle","Light drizzle is possible.","rainy"],53:["Drizzle","Steady drizzle in the area.","rainy"],55:["Heavy Drizzle","Dense drizzle is expected.","rainy"],
  56:["Freezing Drizzle","Freezing drizzle conditions.","rainy"],57:["Freezing Drizzle","Dense freezing drizzle.","rainy"],
  61:["Light Rain","Light rain is expected.","rainy"],63:["Rainy","Rain is expected in the area.","rainy"],65:["Heavy Rain","Heavy rain is possible.","rainy"],
  66:["Freezing Rain","Freezing rain conditions.","rainy"],67:["Heavy Freezing Rain","Heavy freezing rain conditions.","rainy"],
  71:["Light Snow","Light snowfall is possible.","snow"],73:["Snowy","Snow is expected in the area.","snow"],75:["Heavy Snow","Heavy snowfall is possible.","snow"],77:["Snow Grains","Snow grains are possible.","snow"],
  80:["Rain Showers","A few rain showers may pass through.","rainy"],81:["Rain Showers","Rain showers are expected.","rainy"],82:["Heavy Showers","Heavy rain showers are possible.","rainy"],
  85:["Snow Showers","Snow showers are possible.","snow"],86:["Heavy Snow Showers","Heavy snow showers are possible.","snow"],
  95:["Thunderstorm","Thunderstorms are possible.","storm"],96:["Thunderstorm","Thunderstorm with possible hail.","storm"],99:["Thunderstorm","Thunderstorm with heavy hail possible.","storm"]
};
// isDay comes from Open-Meteo (1 = day, 0 = night). Only an explicit 0 switches to night.
const weatherType = (code, isDay = 1) => {
  if (isDay === 0) {
    if (code === 0) return ["Clear","Clear skies tonight.","night"];
    if (code === 1) return ["Mainly Clear","Mostly clear skies tonight.","night"];
    if (code === 2) return ["Partly Cloudy","Clouds and clear sky tonight.","partly-night"];
  }
  return codes[code] || ["Changing Conditions","Current weather conditions.","partly"];
};

// Which page background each icon type uses.
const BODY_THEME = {
  sunny:"sunny", partly:"partly", cloudy:"cloudy", rainy:"rainy",
  fog:"cloudy", snow:"cloudy", storm:"rainy", night:"night", "partly-night":"night"
};

// Open-Meteo weather_code -> emoji
const WEATHER_EMOJI = {
  0:"☀️",1:"🌤️",2:"⛅",3:"☁️",45:"🌫️",48:"🌫️",
  51:"🌦️",53:"🌦️",55:"🌧️",56:"🌧️",57:"🌧️",
  61:"🌦️",63:"🌧️",65:"🌧️",66:"🌧️",67:"🌧️",
  71:"🌨️",73:"❄️",75:"❄️",77:"❄️",
  80:"🌦️",81:"🌧️",82:"⛈️",85:"🌨️",86:"❄️",
  95:"⛈️",96:"⛈️",99:"⛈️"
};
const getWeatherEmoji = (code, isDay = 1) => {
  if (isDay === 0) {
    if (code === 0 || code === 1) return "🌙";
    if (code === 2) return "☁️";
  }
  return WEATHER_EMOJI[code] || "🌡️";
};

const celsius = (value) => unit === "C" ? value : value * 9 / 5 + 32;
const formatTemp = (value) => Math.round(celsius(value)) + "°";

// Show a message under the search box. Errors are styled and announced assertively.
function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("is-error", isError);
  message.setAttribute("role", isError ? "alert" : "status");
}

function svgIcon(symbol, className) {
  const svg = document.createElementNS(SVG_NS, "svg");
  const use = document.createElementNS(SVG_NS, "use");
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  use.setAttribute("href", "#wx-" + symbol);
  svg.appendChild(use);
  return svg;
}
function applyTheme(theme, save) {
  const dark = theme === "dark";
  document.documentElement.setAttribute("data-theme", theme);
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = dark ? "#1b1e45" : "#8ea2ff";
  if (save) { try { localStorage.setItem(THEME_KEY, theme); } catch (_) {} }
  syncInsightDialogThemes();
}
function loading(active) {
  // Only the buttons are disabled, so the text box keeps focus.
  searchButton.disabled = active;
  locateButton.disabled = active;
  searchButton.textContent = active ? "Loading…" : "Search →";
  [weatherCardEl, forecastSectionEl, insightsSectionEl].forEach((section) => {
    if (!section) return;
    section.classList.toggle("is-loading", active);
    section.setAttribute("aria-busy", String(active));
  });
  if (active) {
    retryButton.hidden = true;
    setMessage("Loading live weather…");
  }
}
function dayName(date, index) {
  return index === 0 ? "Today" : new Date(date + "T12:00:00").toLocaleDateString("en-IN", {weekday:"short"});
}
function renderForecast() {
  forecastGrid.replaceChildren();
  weather.daily.time.forEach((date, i) => {
    const d = weather.daily, type = weatherType(d.weather_code[i]);
    const card = document.createElement("article");
    card.className = i === 0 ? "forecast-day-card is-today" : "forecast-day-card";
    card.style.animationDelay = (i * 0.06) + "s";
    card.setAttribute("aria-label", dayName(date,i) + ": " + type[0] + ", high " + formatTemp(d.temperature_2m_max[i]) + ", low " + formatTemp(d.temperature_2m_min[i]));
    const day = document.createElement("h3"); day.className = "forecast-day-name"; day.textContent = dayName(date,i);
    const icon = document.createElement("div"); icon.className = "forecast-icon-wrap"; icon.title = type[0]; icon.appendChild(svgIcon(type[2],"wx-icon"));
    const temps = document.createElement("div"); temps.className = "forecast-temperatures";
    const high = document.createElement("span"); high.className = "high-temperature"; high.textContent = formatTemp(d.temperature_2m_max[i]);
    const low = document.createElement("span"); low.className = "low-temperature"; low.textContent = formatTemp(d.temperature_2m_min[i]);
    temps.append(high,low);
    const rain = document.createElement("p"); rain.className = "forecast-rain"; rain.textContent = "☂ " + Math.round(d.precipitation_probability_max[i] || 0) + "%";
    card.append(day,icon,temps,rain); forecastGrid.appendChild(card);
  });
}
function renderHourly() {
  const hoursData = weather.hourly;
  const hourIsDay = (i) => (hoursData.is_day ? hoursData.is_day[i] : 1);
  const currentHourKey = weather.current.time.slice(0, 13);
  let startIndex = hoursData.time.findIndex((time) => time.slice(0, 13) === currentHourKey);
  if (startIndex < 0) startIndex = hoursData.time.findIndex((time) => time.slice(0, 13) >= currentHourKey);
  if (startIndex < 0) {
    hourlyChart.replaceChildren(); hourlyTicks.replaceChildren(); hourlyReadings.replaceChildren();
    $("hourly-readout").textContent = "Hourly details unavailable"; return;
  }

  const hourlyIndexes = hoursData.time.slice(startIndex, startIndex + 25).map((_, index) => startIndex + index);
  const values = hourlyIndexes.map((index) => hoursData.temperature_2m[index]);
  const times = hourlyIndexes.map((index) => hoursData.time[index]);
  if (values.length < 2 || values.some((value) => !Number.isFinite(value))) {
    hourlyChart.replaceChildren(); hourlyTicks.replaceChildren(); hourlyReadings.replaceChildren();
    $("hourly-readout").textContent = "Hourly details unavailable"; return;
  }

  const pointSpacing = 68, width = values.length * pointSpacing;
  const height = 126, padX = pointSpacing / 2, padTop = 34, padBottom = 14;
  const min = Math.min(...values), max = Math.max(...values), valueRange = Math.max(max - min, 1);
  const usableWidth = width - padX * 2, usableHeight = height - padTop - padBottom;
  const chartPoints = values.map((value, index) => ({
    x: padX + (usableWidth / (values.length - 1)) * index,
    y: padTop + (1 - (value - min) / valueRange) * usableHeight
  }));
  const createSvgElement = (tag, attributes) => {
    const element = document.createElementNS(SVG_NS, tag);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    return element;
  };
  function buildSmoothPath(points) {
    let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1], point = points[i], midX = (prev.x + point.x) / 2;
      path += ` C ${midX.toFixed(1)} ${prev.y.toFixed(1)}, ${midX.toFixed(1)} ${point.y.toFixed(1)}, ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    }
    return path;
  }

  const svg = createSvgElement("svg", {viewBox:`0 0 ${width} ${height}`,width:String(width),height:String(height), "aria-hidden":"true",focusable:"false",preserveAspectRatio:"none"});
  svg.style.width = width + "px"; svg.style.height = height + "px";
  const defs = createSvgElement("defs", {});
  const stroke = createSvgElement("linearGradient", {id:"hourly-stroke",x1:"0",y1:"0",x2:"1",y2:"0"});
  stroke.append(createSvgElement("stop",{offset:"0",class:"chart-stop-a"}),createSvgElement("stop",{offset:"1",class:"chart-stop-b"}));
  defs.append(stroke);
  const linePath = buildSmoothPath(chartPoints), first = chartPoints[0], last = chartPoints[chartPoints.length-1];
  const line = createSvgElement("path",{class:"chart-line",d:linePath,fill:"none","stroke-width":"3","stroke-linecap":"round"});
  const guide = createSvgElement("line",{class:"chart-guide",x1:first.x,x2:first.x,y1:first.y+9,y2:height,"stroke-width":"1","stroke-dasharray":"3 4"});
  const dot = createSvgElement("circle",{class:"chart-dot",cx:first.x,cy:first.y,r:"6","stroke-width":"3"});
  svg.append(defs,line,guide,dot);

  // Label each hourly temperature directly above its point on the curve.
  chartPoints.forEach((point,index) => {
    const label=createSvgElement("text",{class:"hourly-temp-label",x:point.x,y:Math.max(20,point.y-15),"text-anchor":"middle"});
    label.textContent=formatTemp(values[index]); svg.appendChild(label);
  });
  hourlyChart.replaceChildren(svg);
  hourlyChart.setAttribute("aria-valuemin","0"); hourlyChart.setAttribute("aria-valuemax",String(values.length-1));
  hourlyChart.setAttribute("aria-valuenow","0"); hourlyChart.setAttribute("aria-valuetext","Current hour, "+formatTemp(values[0]));

  function selectHour(index,keepVisible=false) {
    const selected=chartPoints[index];
    guide.setAttribute("x1",selected.x); guide.setAttribute("x2",selected.x); guide.setAttribute("y1",selected.y+9);
    dot.setAttribute("cx",selected.x); dot.setAttribute("cy",selected.y);
    const timeLabel=index===0?"Now":times[index].slice(11,16), value=formatTemp(values[index]);
    $("hourly-readout").textContent=`${timeLabel} · ${value} · ${weatherType(hoursData.weather_code[hourlyIndexes[index]], hourIsDay(hourlyIndexes[index]))[0]}`;
    hourlyChart.setAttribute("aria-valuenow",String(index));
    hourlyChart.setAttribute("aria-valuetext",`${timeLabel}, ${value}`);
    if(keepVisible){const left=hourlyScroll.scrollLeft,right=left+hourlyScroll.clientWidth;if(selected.x>right-34)hourlyScroll.scrollLeft=Math.min(hourlyScroll.scrollWidth-hourlyScroll.clientWidth,selected.x-hourlyScroll.clientWidth+34);else if(selected.x<left+34)hourlyScroll.scrollLeft=Math.max(0,selected.x-34);}
  }
  function selectFromPointer(event){const bounds=svg.getBoundingClientRect();if(!bounds.width)return;const ratio=Math.max(0,Math.min(1,(event.clientX-bounds.left)/bounds.width));selectHour(Math.round(ratio*(chartPoints.length-1)));}
  svg.addEventListener("pointerdown",selectFromPointer);
  svg.addEventListener("pointermove",event=>{if(event.pointerType==="mouse"&&event.buttons)selectFromPointer(event);});
  hourlyChart.onkeydown=event=>{const current=Number(hourlyChart.getAttribute("aria-valuenow"))||0;let next=current;if(event.key==="ArrowRight"||event.key==="ArrowUp")next=Math.min(values.length-1,current+1);else if(event.key==="ArrowLeft"||event.key==="ArrowDown")next=Math.max(0,current-1);else if(event.key==="Home")next=0;else if(event.key==="End")next=values.length-1;else return;event.preventDefault();selectHour(next,true);};

  // Each column carries the condition icon, wind speed and time beneath the curve.
  const readings=document.createDocumentFragment();
  hourlyIndexes.forEach((index,position)=>{
    const item=document.createElement("div");item.className="hourly-reading";item.setAttribute("role","listitem");
    const code=hoursData.weather_code[index], condition=weatherType(code, hourIsDay(index));
    const icon=document.createElement("span");icon.className="hourly-reading-icon";icon.textContent=getWeatherEmoji(code, hourIsDay(index));icon.title=condition[0];icon.setAttribute("aria-label",condition[0]);
    const wind=document.createElement("span");wind.className="hourly-reading-wind";
    const speed=hoursData.wind_speed_10m&&Number.isFinite(hoursData.wind_speed_10m[index])?hoursData.wind_speed_10m[index]:null;
    wind.textContent=speed===null?"—":speed.toFixed(1)+" km/h";
    const time=document.createElement("span");time.className="hourly-reading-time";time.textContent=position===0?"Now":times[position].slice(11,16);
    item.append(icon,wind,time);readings.appendChild(item);
  });
  hourlyReadings.replaceChildren(readings);
  hourlyReadings.style.width=width+"px";
  hourlyTicks.replaceChildren(); hourlyTicks.style.width=width+"px";
  hourlyScroll.scrollLeft=0; selectHour(0);
}
function renderInsights() {
  if (!weather) return;
  const current = weather.current;
  const daily = weather.daily;
  const air = weather.airQuality && weather.airQuality.current;
  const put = (id, value) => { const node = $(id); if (node) node.textContent = value; };
  const numeric = (value, digits = 0) => Number.isFinite(Number(value)) ? Number(value).toFixed(digits) : "—";
  // Colours a card's icon/dot and fills its small bar (colour = null clears it).
  const setStatus = (cardSelector, fillId, percent, color) => {
    const card = document.querySelector(cardSelector), fill = $(fillId);
    if (card) {
      if (color) card.style.setProperty("--status", color); else card.style.removeProperty("--status");
      card.classList.toggle("has-status", Boolean(color));
    }
    if (fill) fill.style.width = (color ? Math.max(4, Math.min(100, percent)) : 0) + "%";
  };

  if (air && Number.isFinite(Number(air.us_aqi))) {
    const aqi = Math.round(air.us_aqi);
    const levels = aqi <= 50 ? ["Good","Air quality is satisfactory.","#35a875"] :
      aqi <= 100 ? ["Moderate","Acceptable; unusually sensitive people may be affected.","#d5a329"] :
      aqi <= 150 ? ["Unhealthy for sensitive groups","Sensitive groups may experience effects.","#df8740"] :
      aqi <= 200 ? ["Unhealthy","Some people may experience health effects.","#d95d65"] :
      aqi <= 300 ? ["Very unhealthy","Health alert: reduce prolonged outdoor exertion.","#9a69bd"] :
      ["Hazardous","Health warning: avoid prolonged outdoor exertion.","#8c4058"];
    put("aqi-value", String(aqi)); put("aqi-summary-value", String(aqi));
    put("aqi-label", "US AQI");
    put("aqi-description", levels[0]);
    put("aqi-level", levels[0]);
    put("aqi-advice", levels[1]);
    setStatus(".air-quality-card", "aqi-mini-fill", aqi / 300 * 100, levels[2]);
    $("aqi-meter-fill").style.width = Math.min(100, aqi / 300 * 100) + "%";
    $("aqi-meter-fill").style.background = levels[2];
    put("pm25-value", numeric(air.pm2_5,1) + " µg/m³");
    put("pm10-value", numeric(air.pm10,1) + " µg/m³");
    put("ozone-value", numeric(air.ozone,1) + " µg/m³");
    put("no2-value", numeric(air.nitrogen_dioxide,1) + " µg/m³");
  } else {
    put("aqi-value","—"); put("aqi-summary-value","—"); put("aqi-label","Unavailable");
    put("aqi-description","Unavailable right now");
    put("aqi-level","Unavailable");
    put("aqi-advice","Air-quality data couldn't be loaded for this place.");
    setStatus(".air-quality-card", "aqi-mini-fill", 0, null);
    put("pm25-value","—"); put("pm10-value","—"); put("ozone-value","—"); put("no2-value","—");
  }

  const uv = Number(daily.uv_index_max && daily.uv_index_max[0]);
  if (Number.isFinite(uv)) {
    const uvLabel = uv < 3 ? "Low" : uv < 6 ? "Moderate" : uv < 8 ? "High" : uv < 11 ? "Very high" : "Extreme";
    put("uv-value", numeric(uv,1)); put("uv-summary-value", numeric(uv,1)); put("uv-summary-label",uvLabel); put("uv-label",uvLabel);
    put("uv-description","Today's maximum UV level");
    $("uv-meter-fill").style.width = Math.min(100, uv / 11 * 100) + "%";
    setStatus(".uv-card", "uv-mini-fill", uv / 11 * 100,
      uv < 3 ? "#35a875" : uv < 6 ? "#d5a329" : uv < 8 ? "#df8740" : uv < 11 ? "#d95d65" : "#9a69bd");
    put("uv-advice", uv < 3 ? "Enjoy the outdoors; protection is generally not needed." :
      uv < 6 ? "Consider shade, sunglasses and sunscreen around midday." :
      uv < 8 ? "Seek shade during peak hours and use SPF 30+ sunscreen." :
      "Limit midday sun exposure. Use shade, protective clothing and SPF 30+.");
  } else {
    put("uv-value","—"); put("uv-summary-value","—"); put("uv-summary-label","Unavailable"); put("uv-label","Unavailable"); put("uv-advice","UV forecast is unavailable right now.");
    setStatus(".uv-card", "uv-mini-fill", 0, null);
  }

  const sunrise = daily.sunrise && daily.sunrise[0];
  const sunset = daily.sunset && daily.sunset[0];
  const timeLabel = (value) => {
    if (!value) return "—";
    const parts = value.slice(11,16).split(":").map(Number);
    const hour = parts[0], minute = parts[1];
    return ((hour % 12) || 12) + ":" + String(minute).padStart(2,"0") + (hour >= 12 ? " PM" : " AM");
  };
  put("sunrise-time",timeLabel(sunrise)); put("sunset-time",timeLabel(sunset)); put("sun-summary-value", sunset ? timeLabel(sunset) : "—"); put("sun-summary-sub", sunrise ? "Sunrise " + timeLabel(sunrise) : "Daylight today");
  if (sunrise && sunset) {
    const start = new Date(sunrise).getTime(), end = new Date(sunset).getTime();
    const now = new Date(current.time).getTime();
    const duration = Math.max(0,end-start);
    const progress = duration ? Math.max(0,Math.min(100,(now-start)/duration*100)) : 0;
    $("sun-progress").style.width = progress + "%";
    $("sun-position").style.left = progress + "%";
    $("sun-mini-fill").style.width = Math.max(4, progress) + "%";
    const minutes = Math.round(duration/60000);
    put("daylight-duration", "Daylight · " + Math.floor(minutes/60) + "h " + (minutes%60) + "m");
  } else {
    put("daylight-duration","Daylight timing unavailable");
    $("sun-mini-fill").style.width = "0%";
  }

  put("feels-like-value", Number.isFinite(Number(current.apparent_temperature)) ? formatTemp(current.apparent_temperature) : "—"); put("feels-summary-value", Number.isFinite(Number(current.apparent_temperature)) ? formatTemp(current.apparent_temperature) : "—");
  put("dew-point-value", Number.isFinite(Number(current.dew_point_2m)) ? formatTemp(current.dew_point_2m) : "—");
  put("pressure-value", Number.isFinite(Number(current.pressure_msl)) ? Math.round(current.pressure_msl) + " hPa" : "—");
  put("gust-value", Number.isFinite(Number(current.wind_gusts_10m)) ? Math.round(current.wind_gusts_10m) + " km/h" : "—");
  const direction = Number(current.wind_direction_10m);
  const compass = ["N","NE","E","SE","S","SW","W","NW"];
  put("wind-direction-value", Number.isFinite(direction) ? compass[Math.round(direction/45)%8] + " · " + Math.round(direction) + "°" : "—");
}

// Fills the big current-weather card.
function renderCurrent() {
  const c = weather.current, d = weather.daily, type = weatherType(c.weather_code, c.is_day);
  const emoji = getWeatherEmoji(c.weather_code, c.is_day);
  cityName.textContent = weather.location;
  temp.textContent = formatTemp(c.temperature_2m);
  range.textContent = "High " + formatTemp(d.temperature_2m_max[0]) + " · Low " + formatTemp(d.temperature_2m_min[0]);
  iconBox.replaceChildren(svgIcon(type[2], "wx-icon"));
  conditionText.textContent = emoji + " " + type[0];
  descriptionText.textContent = type[1];
  const hi = weather.hourly.time.findIndex((t) => t === c.time.slice(0, 13) + ":00");
  rainText.textContent = Math.round((hi >= 0 ? weather.hourly.precipitation_probability[hi] : d.precipitation_probability_max[0]) || 0) + "%";
  humidityText.textContent = Math.round(c.relative_humidity_2m) + "%";
  windText.textContent = Math.round(c.wind_speed_10m) + " km/h";
  dateText.textContent = new Date(d.time[0] + "T12:00:00").toLocaleDateString("en-IN", {weekday:"long", day:"numeric", month:"short", year:"numeric"});
  document.body.dataset.weather = BODY_THEME[type[2]] || "partly";
  document.title = formatTemp(c.temperature_2m) + " " + emoji + " " + weather.location + " | WeatherNow";
}

// Snapshot the active location's weather palette onto every detail sheet.
// This keeps opened cards in sync with the currently searched place and theme.
function syncInsightDialogThemes() {
  const styles = window.getComputedStyle(document.body);
  const palette = ["--bg-1", "--bg-2", "--bg-3", "--glow", "--orb-light", "--orb-color", "--glass"];
  document.querySelectorAll(".insight-dialog").forEach((dialog) => {
    palette.forEach((property) => {
      const value = styles.getPropertyValue(property).trim();
      if (value) dialog.style.setProperty("--sheet-" + property.slice(2), value);
    });
  });
}

function render() {
  if (!weather) return;
  renderCurrent();
  syncInsightDialogThemes();
  renderHourly();
  renderForecast();
  renderInsights();
  syncSaveCityButton();
}
function placeLabel(place) {
  return [place.name, place.admin2 || place.admin1, place.country]
    .filter((value, index, values) => value && values.indexOf(value) === index)
    .join(", ");
}

function normalizePlace(place) {
  return {
    name: String(place.name || ""),
    admin1: String(place.admin1 || ""),
    admin2: String(place.admin2 || ""),
    country: String(place.country || ""),
    latitude: Number(place.latitude),
    longitude: Number(place.longitude)
  };
}

function placeKey(place) {
  return Number(place.latitude).toFixed(3) + "," + Number(place.longitude).toFixed(3);
}

function loadRecentPlaces() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((place) => place && Number.isFinite(Number(place.latitude)) && Number.isFinite(Number(place.longitude)) && place.name)
      .slice(0, MAX_RECENT_PLACES)
      .map(normalizePlace);
  } catch (_) {
    return [];
  }
}

function saveRecentPlaces() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(recentPlaces));
  } catch (_) {
    setMessage("Recent searches couldn't be saved in this browser.", true);
  }
}

function loadFavouriteCities() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((place) => place && place.name && Number.isFinite(Number(place.latitude)) && Number.isFinite(Number(place.longitude))).map(normalizePlace).slice(0, MAX_FAVORITES);
  } catch (_) { return []; }
}

function saveFavouriteCities() {
  try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favouriteCities)); }
  catch (_) { setMessage("Favourite cities could not be saved in this browser.", true); }
}

function isFavourite(place) {
  return Boolean(place && favouriteCities.some((item) => placeKey(item) === placeKey(place)));
}

function syncSaveCityButton() {
  if (!saveCityButton || !weather) return;
  const saved = isFavourite(weather.place);
  saveCityButton.disabled = false;
  saveCityButton.classList.toggle("is-saved", saved);
  saveCityButton.querySelector(".save-city-label").textContent = saved ? "✓ Saved" : "＋ Save city";
  saveCityButton.setAttribute("aria-label", saved ? "Remove " + weather.location + " from favourite cities" : "Save " + weather.location + " to favourite cities");
  saveCityButton.setAttribute("aria-pressed", String(saved));
}

function renderFavouriteCities() {
  favoriteList.replaceChildren();
  favoriteSection.hidden = favouriteCities.length === 0;
  favouriteCities.forEach((place) => {
    const chip = document.createElement("div");
    chip.className = "favourite-city-chip";
    const loadButton = document.createElement("button");
    loadButton.type = "button"; loadButton.className = "favourite-city-load";
    loadButton.textContent = place.name; loadButton.title = "Load weather for " + placeLabel(place);
    loadButton.setAttribute("aria-label", "Load weather for " + placeLabel(place));
    loadButton.addEventListener("click", () => { hideSuggestions(); searchCity(place); });
    const removeButton = document.createElement("button");
    removeButton.type = "button"; removeButton.className = "favourite-city-remove";
    removeButton.textContent = "×"; removeButton.title = "Remove " + place.name + " from favourites";
    removeButton.setAttribute("aria-label", "Remove " + placeLabel(place) + " from favourite cities");
    removeButton.addEventListener("click", () => {
      favouriteCities = favouriteCities.filter((item) => placeKey(item) !== placeKey(place));
      saveFavouriteCities(); renderFavouriteCities(); syncSaveCityButton();
    });
    chip.append(loadButton, removeButton); favoriteList.appendChild(chip);
  });
}

function addFavouriteCity() {
  if (!weather) return;
  if (isFavourite(weather.place)) {
    favouriteCities = favouriteCities.filter((place) => placeKey(place) !== placeKey(weather.place));
    saveFavouriteCities(); renderFavouriteCities(); syncSaveCityButton();
    setMessage(weather.location + " removed from your favourite cities.");
    return;
  }
  if (favouriteCities.length >= MAX_FAVORITES) {
    setMessage("You can save up to " + MAX_FAVORITES + " favourite cities. Remove one to add another.", true); return;
  }
  favouriteCities.unshift(normalizePlace(weather.place));
  saveFavouriteCities(); renderFavouriteCities(); syncSaveCityButton();
  setMessage(weather.location + " added to your favourite cities.");
}

saveCityButton.addEventListener("click", addFavouriteCity);

function renderRecentPlaces() {
  recentPlaceList.replaceChildren();
  recentSection.hidden = recentPlaces.length === 0;
  recentPlaces.forEach((place) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "recent-place-chip";
    button.textContent = place.name;
    button.title = placeLabel(place);
    button.setAttribute("aria-label", "Show weather for " + placeLabel(place));
    button.addEventListener("click", () => {
      hideSuggestions();
      searchCity(place);
    });
    recentPlaceList.appendChild(button);
  });
}

function addRecentPlace(place) {
  const normalized = normalizePlace(place);
  recentPlaces = [
    normalized,
    ...recentPlaces.filter((item) => placeKey(item) !== placeKey(normalized))
  ].slice(0, MAX_RECENT_PLACES);
  saveRecentPlaces();
  renderRecentPlaces();
}

function clearRecentPlaces() {
  recentPlaces = [];
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (_) {}
  renderRecentPlaces();
  setMessage("  ");
}

if (clearRecentButton) {
  clearRecentButton.addEventListener("click", clearRecentPlaces);
}

function hideSuggestions() {
  window.clearTimeout(suggestionTimer);
  suggestionRequestNumber += 1;
  suggestionsBox.hidden = true;
  suggestionsBox.replaceChildren();
  input.setAttribute("aria-expanded", "false");
}

function renderSuggestions(places, query) {
  suggestionsBox.replaceChildren();
  if (!places.length) {
    const empty = document.createElement("p");
    empty.className = "suggestions-empty";
    empty.textContent = "No matching places found.";
    suggestionsBox.appendChild(empty);
  } else {
    places.forEach((rawPlace) => {
      const place = normalizePlace(rawPlace);
      const option = document.createElement("button");
      option.type = "button";
      option.className = "city-suggestion";
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");

      const name = document.createElement("span");
      name.className = "city-suggestion-name";
      name.textContent = place.name;

      const detail = document.createElement("span");
      detail.className = "city-suggestion-detail";
      detail.textContent = [place.admin2 || place.admin1, place.country].filter(Boolean).join(", ");

      option.append(name, detail);
      option.addEventListener("click", () => {
        hideSuggestions();
        searchCity(place);
      });
      suggestionsBox.appendChild(option);
    });
  }

  suggestionsBox.hidden = false;
  input.setAttribute("aria-expanded", "true");
}

// ---------- API helpers ----------

// fetch + response.ok check + JSON, with a timeout so a slow network can't hang the app.
async function fetchJSON(url, timeout = REQUEST_TIMEOUT) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error("network");
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

// Open-Meteo focuses on named settlements and can miss neighbourhoods.
 // Nominatim adds OpenStreetMap locality/suburb coverage for neighbourhood searches.
async function searchOpenStreetMap(query, limit = 8) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: String(limit)
  });
  const results = await fetchJSON(url, 8000);
  return (results || []).map((item) => {
    const address = item.address || {};
    const locality = address.suburb || address.neighbourhood || address.village ||
      address.town || address.city_district || address.city || item.name ||
      String(item.display_name || "").split(",")[0];
    return {
      name: locality,
      admin1: address.state_district || address.county || address.state || "",
      admin2: address.city || address.town || "",
      country: address.country || "",
      latitude: Number(item.lat),
      longitude: Number(item.lon)
    };
  }).filter((place) => place.name && Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
}

async function fetchCitySuggestions(query) {
  const requestId = ++suggestionRequestNumber;
  try {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.search = new URLSearchParams({
      name: query,
      count: "20",
      language: "en",
      min_population: "0",
      format: "json"
    });
    const data = await fetchJSON(url, 6000);
    let places = data.results || [];
    if (!places.length) places = await searchOpenStreetMap(query, 10);
    if (requestId !== suggestionRequestNumber || input.value.trim() !== query) return;
    renderSuggestions(places, query);
  } catch (_) {
    if (requestId !== suggestionRequestNumber) return;
    suggestionsBox.replaceChildren();
    const note = document.createElement("p");
    note.className = "suggestions-empty";
    note.textContent = "Suggestions unavailable. You can still press Search.";
    suggestionsBox.appendChild(note);
    suggestionsBox.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }
}

function scheduleCitySuggestions() {
  window.clearTimeout(suggestionTimer);
  const query = input.value.trim();
  suggestionRequestNumber += 1;
  if (query.length < 2) {
    hideSuggestions();
    return;
  }
  suggestionsBox.hidden = true;
  input.setAttribute("aria-expanded", "false");
  suggestionTimer = window.setTimeout(() => fetchCitySuggestions(query), 280);
}

// Step 1: city name -> coordinates. Understands "Pune, India" / "London, UK" style input.
async function getCoordinates(city) {
  const parts = city.split(",").map((part) => part.trim()).filter(Boolean);
  const namePart = parts[0] || city;
  const hint = parts.slice(1).join(" ").toLowerCase();

  const geoURL = new URL("https://geocoding-api.open-meteo.com/v1/search");
  geoURL.search = new URLSearchParams({
    name: namePart,
    count: "20",
    language: "en",
    min_population: "0",
    format: "json"
  });
  const geo = await fetchJSON(geoURL);
  let results = geo.results || [];
  if (!results.length) {
    const osmQuery = hint ? city : namePart + ", India";
    results = await searchOpenStreetMap(osmQuery, 10);
  }
  if (!results.length) throw new Error("not-found");

  const match = hint
    ? results.find((result) =>
        [result.admin1, result.admin2, result.country, result.country_code]
          .filter(Boolean).join(" ").toLowerCase().includes(hint))
    : null;
  return normalizePlace(match || results[0]);
}

// Step 2: coordinates -> forecast + air quality (both requests run at the same time).
async function getWeather(latitude, longitude) {
  const forecastURL = new URL("https://api.open-meteo.com/v1/forecast");
  forecastURL.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,precipitation,weather_code,is_day,wind_speed_10m,apparent_temperature,dew_point_2m,pressure_msl,wind_direction_10m,wind_gusts_10m",
    hourly: "temperature_2m,precipitation_probability,weather_code,wind_speed_10m,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max",
    forecast_days: "7",
    timezone: "auto"
  });
  const airURL = new URL("https://air-quality-api.open-meteo.com/v1/air-quality");
  airURL.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "us_aqi,european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide",
    timezone: "auto"
  });

  const [data, airQuality] = await Promise.all([
    fetchJSON(forecastURL),
    fetchJSON(airURL).catch(() => null) // air quality is optional; never fail the whole page for it
  ]);
  if (!data.current || !data.daily || !data.hourly) throw new Error("network");
  data.timezone = data.timezone || "UTC";
  data.airQuality = airQuality;
  return data;
}

async function fetchWeather(cityOrPlace) {
  let place;
  if (typeof cityOrPlace === "string") {
    place = await getCoordinates(cityOrPlace);
  } else {
    place = normalizePlace(cityOrPlace);
    if (!Number.isFinite(place.latitude) || !Number.isFinite(place.longitude) || !place.name) {
      throw new Error("not-found");
    }
  }
  const data = await getWeather(place.latitude, place.longitude);
  data.place = place;
  data.location = placeLabel(place);
  return data;
}

// Shown only when the very first load fails, so the card never stays stuck on "Loading…".
function showEmptyState(notFound) {
  cityName.textContent = notFound ? "City not found" : "Couldn't load weather";
  temp.textContent = "—";
  range.textContent = "";
  conditionText.textContent = notFound ? "Try another city" : "Check your connection";
  descriptionText.textContent = "";
  dateText.textContent = "";
  iconBox.replaceChildren();
  document.title = "WeatherNow | Weather Dashboard";
}

async function searchCity(cityOrPlace, options = {}) {
  const id = ++requestNumber;
  lastAttempt = { target: cityOrPlace, options };
  loading(true);
  try {
    const data = await fetchWeather(cityOrPlace);
    if (id !== requestNumber) return;
    weather = data;
    selectedCityQuery = data.place;
    lastSuccessfulUpdate = Date.now();
    render();
    if (options.addToHistory !== false) addRecentPlace(data.place);
    try { localStorage.setItem(LAST_CITY_KEY, JSON.stringify(data.place)); } catch (_) {}
    setMessage("Live weather updated for " + data.location + ".");
    input.value = "";
    hideSuggestions();
    syncClearSearchButton();
  } catch (error) {
    if (id !== requestNumber) return;
    const notFound = error.message === "not-found";
    const timedOut = error.name === "AbortError";
    setMessage(
      notFound ? "City not found. Check the spelling and try another city."
      : timedOut ? "The request took too long. Please try again."
      : "We couldn't load the weather. Please check your connection and try again.",
      true
    );
    retryButton.hidden = notFound; // retrying a misspelt city won't help
    if (!weather) showEmptyState(notFound);
  } finally {
    if (id === requestNumber) loading(false);
  }
}

async function refreshCurrentWeather() {
  // Never refresh while a user search is loading; it would cancel that search.
  if (refreshInProgress || searchButton.disabled || !selectedCityQuery) return;
  refreshInProgress = true;
  const city = selectedCityQuery;
  const id = ++requestNumber;

  try {
    const data = await fetchWeather(city);
    if (id !== requestNumber || city !== selectedCityQuery) return;
    weather = data;
    lastSuccessfulUpdate = Date.now();
    render();
    setMessage("Weather estimate refreshed for " + data.location + ".");
  } catch (_) {
    if (id === requestNumber) {
      setMessage("Couldn't refresh the weather. Showing the last available estimate.", true);
    }
  } finally {
    refreshInProgress = false;
  }
}

window.setInterval(() => {
  if (document.visibilityState === "visible") refreshCurrentWeather();
}, WEATHER_REFRESH_INTERVAL);

document.addEventListener("visibilitychange", () => {
  if (
    document.visibilityState === "visible" &&
    lastSuccessfulUpdate &&
    Date.now() - lastSuccessfulUpdate >= WEATHER_REFRESH_INTERVAL
  ) {
    refreshCurrentWeather();
  }
});

function syncClearSearchButton() {
  clearSearchButton.hidden = input.value.length === 0;
}

clearSearchButton.addEventListener("click", () => {
  window.clearTimeout(suggestionTimer);
  input.value = "";
  hideSuggestions();
  syncClearSearchButton();
  setMessage("Search cleared. Your current weather stays on screen until you choose another city.");
  input.focus();
});

input.addEventListener("input", () => {
  syncClearSearchButton();
  scheduleCitySuggestions();
});
input.addEventListener("focus", () => {
  if (input.value.trim().length >= 2) scheduleCitySuggestions();
});
input.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideSuggestions();
  if (event.key === "ArrowDown") {
    const firstOption = suggestionsBox.querySelector(".city-suggestion");
    if (firstOption && !suggestionsBox.hidden) {
      event.preventDefault();
      firstOption.focus();
    }
  }
});
input.addEventListener("blur", () => {
  window.setTimeout(() => {
    if (!suggestionsBox.contains(document.activeElement)) hideSuggestions();
  }, 160);
});
suggestionsBox.addEventListener("keydown", (event) => {
  const options = Array.from(suggestionsBox.querySelectorAll(".city-suggestion"));
  const currentIndex = options.indexOf(document.activeElement);
  if (event.key === "Escape") {
    hideSuggestions();
    input.focus();
  } else if (event.key === "ArrowDown" && options.length) {
    event.preventDefault();
    options[Math.min(options.length - 1, currentIndex + 1)].focus();
  } else if (event.key === "ArrowUp" && options.length) {
    event.preventDefault();
    if (currentIndex <= 0) input.focus();
    else options[currentIndex - 1].focus();
  }
});
// Weather-detail cards: tapping a tile opens its details in a modal dialog; the page behind it is dimmed.
function closeInsight(dialog) {
  if (!dialog.open || dialog.classList.contains("is-closing")) return;
  dialog.classList.add("is-closing");
  window.setTimeout(() => {
    dialog.classList.remove("is-closing");
    dialog.close();
  }, 180);
}
document.querySelectorAll(".insight-card").forEach((card) => {
  const tile = card.querySelector(".insight-tile");
  const dialog = card.querySelector(".insight-dialog");
  if (!tile || !dialog) return;
  tile.addEventListener("click", () => {
    syncInsightDialogThemes();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.documentElement.classList.add("has-open-dialog");
  });
  dialog.addEventListener("click", (event) => {
    // A click on the dimmed backdrop targets the dialog itself; the X button closes it too.
    if (event.target === dialog || event.target.closest(".sheet-close")) closeInsight(dialog);
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault(); // Escape key: use the animated close instead
    closeInsight(dialog);
  });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("has-open-dialog");
  });
});

// Keep focus in the search box while tapping a suggestion (fixes lost taps on Safari / iPhone).
suggestionsBox.addEventListener("mousedown", (event) => event.preventDefault());

retryButton.addEventListener("click", () => {
  if (lastAttempt) searchCity(lastAttempt.target, lastAttempt.options);
});

function useMyLocation() {
  if (!("geolocation" in navigator)) {
    setMessage("Your browser doesn't support location. Search for a city instead.", true);
    return;
  }
  locateButton.disabled = true;
  retryButton.hidden = true;
  setMessage("Finding your location…");
  navigator.geolocation.getCurrentPosition(
    (position) => {
      locateButton.disabled = false;
      searchCity(
        { name: "My location", admin1: "", country: "", latitude: position.coords.latitude, longitude: position.coords.longitude },
        { addToHistory: false }
      );
    },
    (error) => {
      locateButton.disabled = false;
      setMessage(
        error.code === 1
          ? "Location permission was denied. Search for a city instead."
          : "Couldn't get your location. Search for a city instead.",
        true
      );
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
}
locateButton.addEventListener("click", useMyLocation);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  window.clearTimeout(suggestionTimer);
  suggestionRequestNumber += 1;
  const city = input.value.trim();
  if (!city) {
    setMessage("Please enter a city name.", true);
    input.focus();
    return;
  }
  hideSuggestions();
  searchCity(city);
});
unitButton.addEventListener("click", () => {
  unit = unit === "C" ? "F" : "C";
  try { localStorage.setItem(UNIT_KEY, unit); } catch (_) {}
  unitButton.textContent = "°" + unit;
  unitButton.setAttribute("aria-pressed", String(unit === "F"));
  render();
});
themeButton.addEventListener("click", () => applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark", true));
(function init() {
  let theme = "light";
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") theme = saved;
    else if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) theme = "dark";
  } catch (_) {}
  applyTheme(theme, false);
  try {
    const savedUnit = localStorage.getItem(UNIT_KEY);
    if (savedUnit === "C" || savedUnit === "F") unit = savedUnit;
  } catch (_) {}
  unitButton.textContent = "°" + unit;
  unitButton.setAttribute("aria-pressed", String(unit === "F"));
  setMessage("Search any city to see its live weather.");
  renderRecentPlaces();
  renderFavouriteCities();
  let lastCity = null;
  try { lastCity = JSON.parse(localStorage.getItem(LAST_CITY_KEY) || "null"); } catch (_) {}
  if (!lastCity || !lastCity.name || !Number.isFinite(Number(lastCity.latitude)) || !Number.isFinite(Number(lastCity.longitude))) lastCity = "Hyderabad";
  searchCity(lastCity, { addToHistory: false });
})();