import { Database, Radio } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { isMockMode } from '@/services/apiClient';

export function DemoBadge({ compact = false }: { compact?: boolean }) {
  const mock = isMockMode();
  if (mock) {
    return (
      <Badge variant="demo" title="Displaying local simulated demo data — not live model output">
        <Database className="h-3 w-3" />
        <span>{compact ? 'DEMO' : 'DEMO DATA'}</span>
      </Badge>
    );
  }
  return (
    <Badge variant="live" title="Connected to PowerCast FastAPI backend">
      <Radio className="h-3 w-3" />
      <span>{compact ? 'LIVE' : 'LIVE API'}</span>
    </Badge>
  );
}
