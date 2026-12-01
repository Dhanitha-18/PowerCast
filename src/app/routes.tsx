import { Navigate, Route, Routes } from 'react-router-dom';
import { Overview } from '@/pages/Overview';
import { Telemetry } from '@/pages/Telemetry';
import { Forecast } from '@/pages/Forecast';
import { ModelComparison } from '@/pages/ModelComparison';
import { Alerts } from '@/pages/Alerts';
import { Recommendations } from '@/pages/Recommendations';
import { DataExplorer } from '@/pages/DataExplorer';
import { Methodology } from '@/pages/Methodology';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Overview />} />
      <Route path="/telemetry" element={<Telemetry />} />
      <Route path="/forecast" element={<Forecast />} />
      <Route path="/models" element={<ModelComparison />} />
      <Route path="/alerts" element={<Alerts />} />
      <Route path="/recommendations" element={<Recommendations />} />
      <Route path="/explorer" element={<DataExplorer />} />
      <Route path="/methodology" element={<Methodology />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
