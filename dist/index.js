"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const weather_1 = require("./weather");
// 1. Define some city coordinates (Iteration 5)
const cities = {
    berlin: { lat: 52.52, lon: 13.41 },
    paris: { lat: 48.85, lon: 2.35 },
    london: { lat: 51.51, lon: -0.13 },
    newyork: { lat: 40.71, lon: -74.01 }
};
// 2. Create a function to display weather for a city (Iteration 5)
async function displayWeather(cityName, coords) {
    const result = await (0, weather_1.getWeather)(coords);
    if (!result.success) {
        console.error(`Error displaying weather for ${cityName}: ${result.error}`);
        return;
    }
    const data = result.data;
    const current = data.current_weather;
    const condition = (0, weather_1.getWeatherCondition)(current.weathercode);
    const description = (0, weather_1.getWeatherDescription)(current.weathercode);
    const emoji = (0, weather_1.getWeatherEmoji)(current.weathercode);
    const tempC = current.temperature;
    const tempF = (0, weather_1.convertTemperature)(tempC, "fahrenheit");
    console.log(`Weather in ${cityName}:`);
    console.log(`  Temperature: ${(0, weather_1.formatTemperature)(tempC, "celsius")} (${(0, weather_1.formatTemperature)(tempF, "fahrenheit")})`);
    console.log(`  Condition: ${description} ${emoji}`);
    console.log(`  Wind: ${current.windspeed} km/h`);
    console.log();
    console.log(`Hourly Forecast (next 6 hours):`);
    const hourly = await (0, weather_1.getHourlyForecast)(coords, 6);
    for (const hour of hourly) {
        // Extract HH:MM from ISO string "YYYY-MM-DDTHH:MM"
        const timeFormatted = hour.time.split("T")[1] || hour.time;
        const fcTempC = hour.temperature;
        const fcFormatted = (0, weather_1.formatTemperature)(fcTempC, "celsius");
        console.log(`  ${timeFormatted} - ${fcFormatted}, ${hour.humidity}% humidity`);
    }
    console.log();
}
// 3. Create a function to compare weather between cities (Iteration 5)
async function compareWeather(cityA, cityB) {
    const keyA = cityA.toLowerCase().replace(/\s+/g, "");
    const keyB = cityB.toLowerCase().replace(/\s+/g, "");
    const coordsA = cities[keyA];
    const coordsB = cities[keyB];
    if (!coordsA || !coordsB) {
        console.error(`Could not compare weather. Coordinates not found for "${cityA}" or "${cityB}".`);
        return;
    }
    const [tempA, tempB, resA, resB] = await Promise.all([
        (0, weather_1.getCurrentTemperature)(coordsA),
        (0, weather_1.getCurrentTemperature)(coordsB),
        (0, weather_1.getWeather)(coordsA),
        (0, weather_1.getWeather)(coordsB)
    ]);
    if (tempA === null || tempB === null) {
        console.error(`Error: Could not retrieve temperatures to compare.`);
        return;
    }
    const descA = resA.success ? (0, weather_1.getWeatherDescription)(resA.data.current_weather.weathercode) : "Unknown";
    const descB = resB.success ? (0, weather_1.getWeatherDescription)(resB.data.current_weather.weathercode) : "Unknown";
    console.log(`Comparing ${cityA} and ${cityB}:`);
    const labelA = `${cityA}:`.padEnd(9);
    const labelB = `${cityB}:`.padEnd(9);
    console.log(`  ${labelA}${(0, weather_1.formatTemperature)(tempA, "celsius")} (${descA})`);
    console.log(`  ${labelB}${(0, weather_1.formatTemperature)(tempB, "celsius")} (${descB})`);
    if (tempA > tempB) {
        const diff = tempA - tempB;
        console.log(`  ${cityA} is ${diff.toFixed(1)}°C warmer`);
    }
    else if (tempB > tempA) {
        const diff = tempB - tempA;
        console.log(`  ${cityB} is ${diff.toFixed(1)}°C warmer`);
    }
    else {
        console.log(`  Both cities have the same temperature`);
    }
    console.log();
}
// 4. Run the application
async function main() {
    console.log("=== TypeScript Weather App Startup ===\n");
    // Display weather for Berlin
    await displayWeather("Berlin", cities.berlin);
    // Compare Berlin and Paris
    await compareWeather("Berlin", "Paris");
    // Demonstrate Caching (Bonus 1)
    console.log("--- Cache Demonstration (Bonus 1) ---");
    console.log("First request for London (triggers network request)...");
    const start1 = Date.now();
    const ldnResult1 = await (0, weather_1.getWeather)(cities.london);
    const time1 = Date.now() - start1;
    console.log(`Fetched London weather in ${time1}ms. Success: ${ldnResult1.success}`);
    console.log("Second request for London (should hit cache)...");
    const start2 = Date.now();
    const ldnResult2 = await (0, weather_1.getWeather)(cities.london);
    const time2 = Date.now() - start2;
    console.log(`Fetched London weather in ${time2}ms. Success: ${ldnResult2.success}`);
    console.log("Caching verification complete.\n");
    // Demonstrate Geocoding (Bonus 3)
    console.log("--- Geocoding & Weather-by-City Demonstration (Bonus 3) ---");
    console.log("Searching coordinates for 'New York'...");
    const nyResults = await (0, weather_1.searchCity)("New York");
    if (nyResults.length > 0) {
        const bestResult = nyResults[0];
        console.log(`Geocoding Result: "${bestResult.name}" in ${bestResult.country} (${bestResult.latitude}, ${bestResult.longitude})`);
    }
    else {
        console.log("Geocoding Result: No matches.");
    }
    console.log("Fetching weather directly by name 'New York'...");
    const nyWeather = await (0, weather_1.getWeatherByCity)("New York");
    if (nyWeather.success) {
        const current = nyWeather.data.current_weather;
        console.log(`Success! Current New York Temp: ${(0, weather_1.formatTemperature)(current.temperature, "celsius")} (${(0, weather_1.getWeatherDescription)(current.weathercode)})`);
    }
    else {
        console.log(`Failed: ${nyWeather.error}`);
    }
    console.log("\n=== Application execution completed ===");
}
main().catch((err) => {
    console.error("Fatal Error in main execution flow:", err);
});
