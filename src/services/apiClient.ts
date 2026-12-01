export type DataMode = 'mock' | 'api';

const rawMode = (import.meta.env.VITE_DATA_MODE as string | undefined)?.toLowerCase();

export const DATA_MODE: DataMode = rawMode === 'api' ? 'api' : 'mock';

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ||
  'http://localhost:8000';

export function isMockMode(): boolean {
  return DATA_MODE === 'mock';
}

export const API_ENDPOINTS = {
  health: '/api/v1/health',
  metadata: '/api/v1/metadata',
  telemetry: '/api/v1/telemetry',
  forecast: '/api/v1/forecast',
  modelMetrics: '/api/v1/models/metrics',
  alerts: '/api/v1/alerts',
  recommendations: '/api/v1/recommendations',
} as const;

export class ApiConnectionError extends Error {
  public readonly status?: number;
  public readonly endpoint: string;

  constructor(message: string, endpoint: string, status?: number) {
    super(message);
    this.name = 'ApiConnectionError';
    this.endpoint = endpoint;
    this.status = status;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiConnectionError(
      `Unable to reach PowerCast FastAPI backend at ${API_BASE_URL}. Verify the backend server is running and CORS is enabled.`,
      path
    );
  }

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const body = (await response.json()) as { detail?: string; message?: string };
      detail = body.detail || body.message || detail;
    } catch {
      // keep statusText
    }
    throw new ApiConnectionError(
      `API request failed (${response.status}): ${detail}`,
      path,
      response.status
    );
  }

  return (await response.json()) as T;
}
