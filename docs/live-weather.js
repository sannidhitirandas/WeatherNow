"use strict";
const $ = (id) => document.getElementById(id);
const form = $("city-search-form"), input = $("city"), message = $("search-message");
const cityName = $("city-name"), temp = $("temperature"), range = $("temperature-range");
const iconBox = $("weather-icon"), conditionText = $("weather-condition"), descriptionText = $("weather-description");
const rainText = $("precipitation"), humidityText = $("humidity"), windText = $("wind-speed");
const hourlyChart = $("hourly-chart"), forecastGrid = $("forecast-grid");
const unitButton = $("unit-toggle"), themeButton = $("theme-toggle");
const dateText = $("weather-date"), searchButton = form.querySelector('button[type="submit"]');
const THEME_KEY = "weathernow-theme", SVG_NS = "http://www.w3.org/2000/svg";
let unit = "C", weather = null, requestNumber = 0;

const codes = {
  0:["Sunny","Clear skies and sunshine.","sunny"],1:["Mainly Clear","Mostly clear skies.","sunny"],
  2:["Partly Cloudy","A mix of sunshine and clouds.","partly"],3:["Cloudy","Clouds are covering the sky.","cloudy"],
  45:["Foggy","Fog may reduce visibility.","cloudy"],48:["Freezing Fog","Freezing fog conditions.","cloudy"],
  51:["Light Drizzle","Light drizzle is possible.","rainy"],53:["Drizzle","Steady drizzle in the area.","rainy"],55:["Heavy Drizzle","Dense drizzle is expected.","rainy"],
  56:["Freezing Drizzle","Freezing drizzle conditions.","rainy"],57:["Freezing Drizzle","Dense freezing drizzle.","rainy"],
  61:["Light Rain","Light rain is expected.","rainy"],63:["Rainy","Rain is expected in the area.","rainy"],65:["Heavy Rain","Heavy rain is possible.","rainy"],
  66:["Freezing Rain","Freezing rain conditions.","rainy"],67:["Heavy Freezing Rain","Heavy freezing rain conditions.","rainy"],
  71:["Light Snow","Light snowfall is possible.","cloudy"],73:["Snowy","Snow is expected in the area.","cloudy"],75:["Heavy Snow","Heavy snowfall is possible.","cloudy"],77:["Snow Grains","Snow grains are possible.","cloudy"],
  80:["Rain Showers","A few rain showers may pass through.","rainy"],81:["Rain Showers","Rain showers are expected.","rainy"],82:["Heavy Showers","Heavy rain showers are possible.","rainy"],
  85:["Snow Showers","Snow showers are possible.","cloudy"],86:["Heavy Snow Showers","Heavy snow showers are possible.","cloudy"],
  95:["Thunderstorm","Thunderstorms are possible.","rainy"],96:["Thunderstorm","Thunderstorm with possible hail.","rainy"],99:["Thunderstorm","Thunderstorm with heavy hail possible.","rainy"]
};
const weatherType = (code) => codes[code] || ["Changing Conditions","Current weather conditions.","partly"];
const celsius = (value) => unit === "C" ? value : value * 9 / 5 + 32;
const formatTemp = (value) => Math.round(celsius(value)) + "°";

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
}
function loading(active) {
  searchButton.disabled = active;
  input.disabled = active;
  searchButton.textContent = active ? "Loading…" : "Search →";
  if (active) message.textContent = "Loading live weather…";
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
    const icon = document.createElement("div"); icon.className = "forecast-icon-wrap"; icon.appendChild(svgIcon(type[2],"wx-icon"));
    const temps = document.createElement("div"); temps.className = "forecast-temperatures";
    const high = document.createElement("span"); high.className = "high-temperature"; high.textContent = formatTemp(d.temperature_2m_max[i]);
    const low = document.createElement("span"); low.className = "low-temperature"; low.textContent = formatTemp(d.temperature_2m_min[i]);
    temps.append(high,low);
    const rain = document.createElement("p"); rain.className = "forecast-rain"; rain.textContent = "☂ " + Math.round(d.precipitation_probability_max[i] || 0) + "%";
    card.append(day,icon,temps,rain); forecastGrid.appendChild(card);
  });
}
function renderHourly() {
  const hours = weather.hourly, date = weather.daily.time[0], points = [];
  for (let h=0; h<=21; h+=3) {
    const index = hours.time.findIndex((t) => t.startsWith(date) && Number(t.slice(11,13)) === h);
    if (index >= 0) points.push({hour:h,value:hours.temperature_2m[index]});
  }
  if (points.length < 2) { hourlyChart.replaceChildren(); $("hourly-readout").textContent = "Hourly details unavailable"; return; }
  const w=320, h=92, min=Math.min(...points.map(p=>p.value)), max=Math.max(...points.map(p=>p.value));
  const coords=points.map((p,i)=>({x:8+(w-16)*i/(points.length-1),y:14+(1-(p.value-min)/Math.max(1,max-min))*64}));
  const svg=document.createElementNS(SVG_NS,"svg"); svg.setAttribute("viewBox","0 0 320 92"); svg.setAttribute("preserveAspectRatio","none"); svg.setAttribute("aria-hidden","true");
  const path=document.createElementNS(SVG_NS,"path"); path.setAttribute("d",coords.map((p,i)=>(i?"L ":"M ")+p.x+" "+p.y).join(" ")); path.setAttribute("fill","none"); path.setAttribute("stroke","var(--chart-b)"); path.setAttribute("stroke-width","3"); path.setAttribute("stroke-linecap","round"); path.setAttribute("stroke-linejoin","round"); svg.appendChild(path);
  coords.forEach(p=>{const dot=document.createElementNS(SVG_NS,"circle");dot.setAttribute("cx",p.x);dot.setAttribute("cy",p.y);dot.setAttribute("r","4");dot.setAttribute("fill","var(--chart-b)");svg.appendChild(dot);});
  hourlyChart.replaceChildren(svg);
  const show=(i)=>{$("hourly-readout").textContent=String(points[i].hour).padStart(2,"0")+":00 · "+formatTemp(points[i].value);hourlyChart.setAttribute("aria-valuenow",String(points[i].hour));hourlyChart.setAttribute("aria-valuetext",String(points[i].hour)+":00, "+formatTemp(points[i].value));};
  hourlyChart.setAttribute("aria-valuemin","0");hourlyChart.setAttribute("aria-valuemax","21");hourlyChart.tabIndex=0;
  let selected=0; const now=new Date().getHours(); points.forEach((p,i)=>{if(Math.abs(p.hour-now)<Math.abs(points[selected].hour-now))selected=i;});
  hourlyChart.onkeydown=(e)=>{if(e.key==="ArrowRight"||e.key==="ArrowUp")selected=Math.min(points.length-1,selected+1);else if(e.key==="ArrowLeft"||e.key==="ArrowDown")selected=Math.max(0,selected-1);else return;e.preventDefault();show(selected);};
  svg.addEventListener("pointerdown",(e)=>{const r=svg.getBoundingClientRect();selected=Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*(points.length-1));show(selected);});
  show(selected);
}
function render() {
  if (!weather) return;
  const c=weather.current,d=weather.daily,type=weatherType(c.weather_code);
  cityName.textContent=weather.location; temp.textContent=formatTemp(c.temperature_2m);
  range.textContent="High "+formatTemp(d.temperature_2m_max[0])+" · Low "+formatTemp(d.temperature_2m_min[0]);
  iconBox.replaceChildren(svgIcon(type[2],"wx-icon")); conditionText.textContent=type[0]; descriptionText.textContent=type[1];
  const hi=weather.hourly.time.findIndex(t=>t===c.time.slice(0,13)+":00");
  rainText.textContent=Math.round((hi>=0?weather.hourly.precipitation_probability[hi]:d.precipitation_probability_max[0])||0)+"%";
  humidityText.textContent=Math.round(c.relative_humidity_2m)+"%"; windText.textContent=Math.round(c.wind_speed_10m)+" km/h";
  dateText.textContent=new Date(d.time[0]+"T12:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"short",year:"numeric"});
  document.body.dataset.weather=type[2]; renderHourly(); renderForecast();
}
async function fetchWeather(city) {
  const geoURL=new URL("https://geocoding-api.open-meteo.com/v1/search");
  geoURL.search=new URLSearchParams({name:city,count:"1",language:"en",format:"json"});
  const geoResponse=await fetch(geoURL);
  if(!geoResponse.ok) throw new Error("network");
  const geo=await geoResponse.json();
  if(!geo.results || !geo.results.length) throw new Error("not-found");
  const place=geo.results[0], url=new URL("https://api.open-meteo.com/v1/forecast");
  url.search=new URLSearchParams({
    latitude:String(place.latitude),longitude:String(place.longitude),
    current:"temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
    hourly:"temperature_2m,precipitation_probability",
    daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days:"7",timezone:"auto"
  });
  const response=await fetch(url);
  if(!response.ok) throw new Error("network");
  const data=await response.json();
  if(!data.current||!data.daily||!data.hourly) throw new Error("network");
  data.location=[place.name,place.admin1,place.country].filter((v,i,a)=>v&&a.indexOf(v)===i).join(", ");
  return data;
}
async function searchCity(city) {
  const id=++requestNumber; loading(true);
  try {
    const data=await fetchWeather(city);
    if(id!==requestNumber)return;
    weather=data;render();message.textContent="Live weather updated for "+data.location+".";input.value="";
  } catch(error) {
    if(id!==requestNumber)return;
    message.textContent=error.message==="not-found"?"City not found. Check the spelling and try another city.":"We couldn't load the weather. Please check your connection and try again.";
  } finally {if(id===requestNumber)loading(false);}
}
form.addEventListener("submit",(event)=>{event.preventDefault();const city=input.value.trim();if(!city){message.textContent="Please enter a city name.";input.focus();return;}searchCity(city);});
unitButton.addEventListener("click",()=>{unit=unit==="C"?"F":"C";unitButton.textContent="°"+unit;unitButton.setAttribute("aria-pressed",String(unit==="F"));render();});
themeButton.addEventListener("click",()=>applyTheme(document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark",true));
(function init(){let theme="light";try{const saved=localStorage.getItem(THEME_KEY);if(saved==="light"||saved==="dark")theme=saved;else if(window.matchMedia?.("(prefers-color-scheme: dark)").matches)theme="dark";}catch(_){}applyTheme(theme,false);unitButton.textContent="°C";unitButton.setAttribute("aria-pressed","false");message.textContent="Search any city to see its live weather.";searchCity("Hyderabad");})();