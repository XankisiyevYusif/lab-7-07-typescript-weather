# TypeScript Weather App

A fully type-safe weather command-line application built in TypeScript. It consumes the Open-Meteo API to retrieve weather forecasts, supports geocoding queries, caching, and temperature unit conversions.

## Features

- **Iteration 1-5 (Core Requirements)**:
  - Strong Type Definitions for all API responses.
  - Discriminated Union pattern (`ApiResult<T>`) for clean, type-safe API responses.
  - Reusable, generic, type-safe `fetchJson<T>` HTTP requests.
  - Weather condition mappings converting codes to emojis/descriptions.
  - City comparative reporting.
- **Bonus Challenges**:
  - **Caching (Bonus 1)**: In-memory `WeatherCache` service with configurable Time-To-Live (TTL) to avoid redundant network requests.
  - **Temperature Units (Bonus 2)**: Conversion utility functions and output formatting support for both Celsius and Fahrenheit.
  - **Geocoding (Bonus 3)**: Integrates the Open-Meteo Geocoding API to dynamically find coordinates from search queries, enabling location weather lookup by name.

## Getting Started

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Compile TypeScript:
   ```bash
   npx tsc
   ```

### Running the App

Run the compiled JavaScript using Node:
```bash
node dist/index.js
```

Or run directly in development mode using `ts-node`:
```bash
npx ts-node src/index.ts
```

## Sample Output

```text
=== TypeScript Weather App Startup ===

Weather in Berlin:
  Temperature: 21.2°C (70.2°F)
  Condition: Overcast ☁️
  Wind: 12.7 km/h

Hourly Forecast (next 6 hours):
  00:00 - 15.3°C, 73% humidity
  01:00 - 14.7°C, 76% humidity
  02:00 - 14.3°C, 77% humidity
  03:00 - 13.8°C, 79% humidity
  04:00 - 13.9°C, 79% humidity
  05:00 - 14.8°C, 75% humidity

Comparing Berlin and Paris:
  Berlin:  21.2°C (Overcast)
  Paris:   16.9°C (Slight rain showers)
  Berlin is 4.3°C warmer

--- Cache Demonstration (Bonus 1) ---
First request for London (triggers network request)...
Fetched London weather in 95ms. Success: true
Second request for London (should hit cache)...
Fetched London weather in 0ms. Success: true
Caching verification complete.

--- Geocoding & Weather-by-City Demonstration (Bonus 3) ---
Searching coordinates for 'New York'...
Geocoding Result: "New York" in United States (40.71427, -74.00597)
Fetching weather directly by name 'New York'...
Success! Current New York Temp: 15.8°C (Clear sky)

=== Application execution completed ===
```
