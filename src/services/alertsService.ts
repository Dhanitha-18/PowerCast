import {
  DEFAULT_DEMO_THRESHOLDS,
  generateMockAlerts,
  generateMockRecommendations,
} from '@/mocks/alerts';
import type { AlertEvent, AlertThresholds, RecommendationItem } from '@/types/alerts';
import { API_ENDPOINTS, apiFetch, isMockMode } from './apiClient';

export async function getAlerts(
  nodeName: string,
  thresholds: AlertThresholds = DEFAULT_DEMO_THRESHOLDS
): Promise<AlertEvent[]> {
  if (isMockMode()) {
    return generateMockAlerts(nodeName, thresholds);
  }
  const params = new URLSearchParams({ node_name: nodeName });
  return apiFetch<AlertEvent[]>(`${API_ENDPOINTS.alerts}?${params.toString()}`);
}

export async function getRecommendations(nodeName: string): Promise<RecommendationItem[]> {
  if (isMockMode()) {
    return generateMockRecommendations(nodeName);
  }
  const params = new URLSearchParams({ node_name: nodeName });
  return apiFetch<RecommendationItem[]>(`${API_ENDPOINTS.recommendations}?${params.toString()}`);
}
