import { buildMockForecast } from '@/mocks/forecasts';
import type { ForecastRequest, ForecastResponse } from '@/types/forecast';
import { API_ENDPOINTS, apiFetch, isMockMode } from './apiClient';

export async function getForecast(request: ForecastRequest): Promise<ForecastResponse> {
  if (isMockMode()) {
    return buildMockForecast(request);
  }

  return apiFetch<ForecastResponse>(API_ENDPOINTS.forecast, {
    method: 'POST',
    body: JSON.stringify({
      node_name: request.nodeName,
      forecast_horizon_minutes: request.horizonMinutes,
      model_name: request.modelName,
    }),
  });
}
