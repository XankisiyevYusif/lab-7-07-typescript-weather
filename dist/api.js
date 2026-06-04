"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchJson = fetchJson;
/**
 * Performs a type-safe HTTP GET request and returns a structured ApiResult.
 * Handles HTTP status errors, network failures, and JSON parsing errors.
 */
async function fetchJson(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            return {
                success: false,
                error: `HTTP error! status: ${response.status} ${response.statusText}`
            };
        }
        const data = await response.json();
        return {
            success: true,
            data
        };
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
            success: false,
            error: `Network or parsing error: ${message}`
        };
    }
}
