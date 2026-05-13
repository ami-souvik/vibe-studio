/**
 * Core internal service connectors for cross-service communication.
 * Handles authentication and URL resolution for Python microservices.
 */

const getInternalServiceKey = () => process.env.INTERNAL_SERVICE_KEY || "dev-secret-key";
const VECTOR_SERVICE_URL = process.env.INTERNAL_VECTOR_URL || "http://127.0.0.1:8001";
const API_SERVICE_URL = process.env.INTERNAL_API_URL || "http://127.0.0.1:8002";

export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

async function serviceFetch<T>(
  url: string,
  method: string,
  body?: unknown
): Promise<ServiceResponse<T>> {
  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Service-Key": getInternalServiceKey(),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.text();
      return { success: false, error: error || response.statusText };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error: unknown) {
    console.error(`Service call to ${url} failed:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown Error" };
  }
}

export const vectorServiceClient = {
  ingest: (event: unknown) => serviceFetch<void>(`${VECTOR_SERVICE_URL}/ingest`, "POST", event),

  query: (request: unknown) =>
    serviceFetch<unknown[]>(`${VECTOR_SERVICE_URL}/query`, "POST", request),

  delete: (sourceId: string) =>
    serviceFetch<void>(`${VECTOR_SERVICE_URL}/delete?source_id=${sourceId}`, "DELETE"),
};

export const pythonApiClient = {
  computeAnalytics: (data: unknown) =>
    serviceFetch<unknown>(`${API_SERVICE_URL}/analytics/compute`, "POST", data),
};
