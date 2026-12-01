import { buildMockComparisonPayload } from '@/mocks/modelMetrics';
import type { ModelComparisonPayload, ModelMetrics } from '@/types/metrics';
import { API_ENDPOINTS, apiFetch, isMockMode } from './apiClient';

export async function getModelMetrics(nodeName: string): Promise<ModelComparisonPayload> {
  if (isMockMode()) {
    return buildMockComparisonPayload(nodeName === 'all' ? 'rpi4-node-01' : nodeName);
  }

  const metrics = await apiFetch<ModelMetrics[]>(
    `${API_ENDPOINTS.modelMetrics}?node_name=${encodeURIComponent(nodeName)}`
  );

  return {
    metrics,
    series: [],
    is_demo: false,
  };
}
