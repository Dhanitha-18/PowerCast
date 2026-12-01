import React, { createContext, useContext, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDatasetMetadata } from '@/services/telemetryService';
import type { DatasetMetadata, TelemetryFilter, TimeRangePreset } from '@/types/telemetry';
import type { ModelName } from '@/types/forecast';

type FilterContextValue = {
  filters: TelemetryFilter;
  setNodeName: (nodeName: string) => void;
  setTimeRange: (timeRange: TimeRangePreset) => void;
  setCustomDates: (startDate?: string, endDate?: string) => void;
  selectedModel: ModelName;
  setSelectedModel: (model: ModelName) => void;
  selectedHorizon: number;
  setSelectedHorizon: (minutes: number) => void;
  metadata?: DatasetMetadata;
  isMetadataLoading: boolean;
  metadataError: Error | null;
};

const FilterContext = createContext<FilterContextValue | undefined>(undefined);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<TelemetryFilter>({
    nodeName: 'rpi4-node-01',
    timeRange: '24h',
  });
  const [selectedModel, setSelectedModel] = useState<ModelName>('Hybrid LNN-LSTM');
  const [selectedHorizon, setSelectedHorizon] = useState<number>(20);

  const {
    data: metadata,
    isLoading: isMetadataLoading,
    error: metadataError,
  } = useQuery({
    queryKey: ['dataset-metadata'],
    queryFn: getDatasetMetadata,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const setNodeName = (nodeName: string) =>
    setFilters((prev) => ({ ...prev, nodeName }));

  const setTimeRange = (timeRange: TimeRangePreset) =>
    setFilters((prev) => ({ ...prev, timeRange }));

  const setCustomDates = (startDate?: string, endDate?: string) =>
    setFilters((prev) => ({ ...prev, timeRange: 'custom', startDate, endDate }));

  return (
    <FilterContext.Provider
      value={{
        filters,
        setNodeName,
        setTimeRange,
        setCustomDates,
        selectedModel,
        setSelectedModel,
        selectedHorizon,
        setSelectedHorizon,
        metadata,
        isMetadataLoading,
        metadataError: metadataError as Error | null,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}
