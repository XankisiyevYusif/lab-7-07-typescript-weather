import { ApiResult } from "./types";

/**
 * Performs a type-safe HTTP GET request and returns a structured ApiResult.
 * Handles HTTP status errors, network failures, and JSON parsing errors.
 */
export async function fetchJson<T>(url: string): Promise<ApiResult<T>> {
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            return {
                success: false,
                error: `HTTP error! status: ${response.status} ${response.statusText}`
            };
        }
        
        const data = await response.json() as T;
        return {
            success: true,
            data
        };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
            success: false,
            error: `Network or parsing error: ${message}`
        };
    }
}
