"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalWeatherCache = exports.WeatherCache = void 0;
exports.getWeatherCondition = getWeatherCondition;
exports.getWeatherDescription = getWeatherDescription;
exports.getWeatherEmoji = getWeatherEmoji;
exports.convertTemperature = convertTemperature;
exports.formatTemperature = formatTemperature;
exports.getWeather = getWeather;
exports.getCurrentTemperature = getCurrentTemperature;
exports.getHourlyForecast = getHourlyForecast;
exports.searchCity = searchCity;
exports.getWeatherByCity = getWeatherByCity;
const api_1 = require("./api");
// ==========================================
// Weather Code Mappings (Iteration 4)
// ==========================================
/**
 * Maps Open-Meteo weather codes to a general WeatherCondition category.
 */
function getWeatherCondition(code) {
    switch (code) {
        case 0:
            return "clear";
        case 1:
        case 2:
        case 3:
            return "cloudy";
        case 45:
        case 48:
            return "fog";
        case 51:
        case 53:
        case 55:
        case 61:
        case 63:
        case 65:
        case 80:
        case 81:
        case 82:
            return "rain";
        case 71:
        case 73:
        case 75:
            return "snow";
        case 95:
        case 96:
        case 99:
            return "storm";
        default:
            return "clear";
    }
}
/**
 * Returns a human-readable description for an Open-Meteo weather code.
 */
function getWeatherDescription(code) {
    switch (code) {
        case 0: return "Clear sky";
        case 1: return "Mainly clear";
        case 2: return "Partly cloudy";
        case 3: return "Overcast";
        case 45: return "Fog";
        case 48: return "Depositing rime fog";
        case 51: return "Light drizzle";
        case 53: return "Moderate drizzle";
        case 55: return "Dense drizzle";
        case 61: return "Slight rain";
        case 63: return "Moderate rain";
        case 65: return "Heavy rain";
        case 71: return "Slight snow fall";
        case 73: return "Moderate snow fall";
        case 75: return "Heavy snow fall";
        case 80: return "Slight rain showers";
        case 81: return "Moderate rain showers";
        case 82: return "Violent rain showers";
        case 95: return "Thunderstorm";
        case 96:
        case 99: return "Thunderstorm with hail";
        default: return "Unknown weather condition";
    }
}
/**
 * Returns an emoji representation of an Open-Meteo weather code.
 */
function getWeatherEmoji(code) {
    switch (code) {
        case 0: return "☀️";
        case 1: return "🌤️";
        case 2: return "⛅";
        case 3: return "☁️";
        case 45:
        case 48: return "🌫️";
        case 51:
        case 53:
        case 55: return "🌧️";
        case 61:
        case 63:
        case 65: return "🌧️";
        case 71:
        case 73:
        case 75: return "❄️";
        case 80:
        case 81:
        case 82: return "🌦️";
        case 95:
        case 96:
        case 99: return "⛈️";
        default: return "❓";
    }
}
// ==========================================
// Caching Service (Bonus 1)
// ==========================================
class WeatherCache {
    constructor(ttlMs = 600000) {
        this.cache = new Map();
        this.ttl = ttlMs;
    }
    /**
     * Retrieves weather data from cache if it exists and hasn't expired.
     */
    get(key) {
        const entry = this.cache.get(key);
        if (!entry) {
            return null;
        }
        if (Date.now() > entry.expiry) {
            this.cache.delete(key);
            return null;
        }
        return entry.data;
    }
    /**
     * Stores weather data in cache with calculated expiry time.
     */
    set(key, data) {
        this.cache.set(key, {
            data,
            expiry: Date.now() + this.ttl
        });
    }
    /**
     * Clears all cache entries.
     */
    clear() {
        this.cache.clear();
    }
}
exports.WeatherCache = WeatherCache;
// Instantiate default in-memory cache instance (10 min TTL)
exports.globalWeatherCache = new WeatherCache();
// ==========================================
// Temperature Conversion Utility (Bonus 2)
// ==========================================
/**
 * Converts a temperature from Celsius to the target unit.
 */
function convertTemperature(temp, to) {
    if (to === "fahrenheit") {
        return (temp * 9) / 5 + 32;
    }
    return temp;
}
/**
 * Formats a temperature with correct decimal precision and unit symbol.
 */
function formatTemperature(temp, unit) {
    const formatted = temp.toFixed(1);
    const symbol = unit === "celsius" ? "°C" : "°F";
    return `${formatted}${symbol}`;
}
// ==========================================
// Weather Retrieval Service (Iteration 3)
// ==========================================
/**
 * Retrieves the weather response for specific coordinates, utilizing the cache.
 */
async function getWeather(coords) {
    // Generate a simple string coordinate key for caching (rounded to 4 decimal places)
    const cacheKey = `${coords.lat.toFixed(4)},${coords.lon.toFixed(4)}`;
    const cachedData = exports.globalWeatherCache.get(cacheKey);
    if (cachedData) {
        return {
            success: true,
            data: cachedData
        };
    }
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m`;
    const result = await (0, api_1.fetchJson)(url);
    if (result.success) {
        exports.globalWeatherCache.set(cacheKey, result.data);
    }
    return result;
}
/**
 * Gets the current temperature for specific coordinates. Returns null on failure.
 */
async function getCurrentTemperature(coords) {
    const result = await getWeather(coords);
    if (result.success) {
        return result.data.current_weather.temperature;
    }
    return null;
}
/**
 * Retrieves an array of hourly forecasts for the specified coords, limited by the hours parameter.
 */
async function getHourlyForecast(coords, hours) {
    const result = await getWeather(coords);
    if (!result.success) {
        return [];
    }
    const hourly = result.data.hourly;
    const forecasts = [];
    const count = Math.min(hours, hourly.time.length);
    for (let i = 0; i < count; i++) {
        forecasts.push({
            time: hourly.time[i],
            temperature: hourly.temperature_2m[i],
            humidity: hourly.relative_humidity_2m[i],
            windSpeed: hourly.wind_speed_10m[i]
        });
    }
    return forecasts;
}
/**
 * Uses the Open-Meteo Geocoding API to search for coordinates by city name.
 */
async function searchCity(name) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=10&language=en`;
    const result = await (0, api_1.fetchJson)(url);
    if (result.success && result.data.results) {
        return result.data.results.map((item) => ({
            name: item.name,
            latitude: item.latitude,
            longitude: item.longitude,
            country: item.country
        }));
    }
    return [];
}
/**
 * Fetches weather for a city name by first searching its coordinates.
 */
async function getWeatherByCity(cityName) {
    const searchResults = await searchCity(cityName);
    if (searchResults.length === 0) {
        return {
            success: false,
            error: `City "${cityName}" not found via Geocoding API.`
        };
    }
    // Choose the first result
    const location = searchResults[0];
    return getWeather({ lat: location.latitude, lon: location.longitude });
}
