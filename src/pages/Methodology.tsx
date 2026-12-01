import { BookOpen, CheckSquare, Cpu, Database, Scale } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function Methodology() {
  return (
    <PageContainer
      title="About & Methodology"
      subtitle="Project scope, ENACT dataset provenance, ML architectures, evaluation metrics, and integration checklist"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-primary" />
              Project Objective
            </CardTitle>
            <CardDescription>Data-center telemetry analytics &amp; short-term power forecasting</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs leading-relaxed text-muted-foreground">
            <p>
              <strong className="text-foreground">PowerCast</strong> monitors server/node telemetry
              (CPU, memory, filesystem, network RX/TX, and measured energy/power) to surface usage
              trends, threshold alerts, advisory recommendations, and short-term power forecasts.
            </p>
            <p>
              This frontend phase is decoupled from model training behind a typed service layer (
              <code className="font-mono text-foreground">VITE_DATA_MODE=mock|api</code>). Mock
              datasets are clearly labelled <Badge variant="demo">DEMO DATA</Badge> and are never
              presented as live model output.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <Database className="h-4 w-4 text-primary" />
              ENACT Zenodo Attribution
            </CardTitle>
            <CardDescription>Dataset source &amp; schema provenance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs leading-relaxed text-muted-foreground">
            <p>
              <strong className="text-foreground">Primary source:</strong> ENACT dataset hosted on
              Zenodo (<code className="font-mono text-foreground">node_telemetry_pods_on.csv</code>
              , 18,144-row reference snapshot).
            </p>
            <p>
              <strong className="text-foreground">DOI / Version / License:</strong>{' '}
              <span className="italic">
                Placeholder — confirm exact Zenodo DOI, version, and license from the dataset record
                before publishing.
              </span>
            </p>
            <p>
              <strong className="text-foreground">Schema note:</strong> Canonical ENACT fields are
              normalized without fabricating optional temperature columns (
              <code className="font-mono">Inlet_Temperature</code>,{' '}
              <code className="font-mono">CPU1_Temperature</code>,{' '}
              <code className="font-mono">CPU2_Temperature</code> from the 50-row Colab trial).
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Candidate Models */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-1.5">
            <Cpu className="h-4 w-4 text-primary" />
            Forecasting Approaches
          </CardTitle>
          <CardDescription>
            Three candidate regression architectures trained separately by the ML team
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-md border border-border p-3 text-xs">
            <h4 className="font-semibold text-foreground">LSTM</h4>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              Long Short-Term Memory recurrent neural network. Learns temporal dependencies from
              sequences of historical telemetry.
            </p>
          </div>
          <div className="rounded-md border border-border p-3 text-xs">
            <h4 className="font-semibold text-foreground">LNN (Liquid Neural Network)</h4>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              Uses a custom Liquid-inspired recurrent layer with trainable parameters and adaptive
              state updates in the current prototype (not claimed as a canonical LTC implementation
              unless confirmed).
            </p>
          </div>
          <div className="rounded-md border border-border p-3 text-xs">
            <h4 className="font-semibold text-foreground">Hybrid LNN-LSTM</h4>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              Experimental combined architecture intended to pair liquid-inspired state dynamics
              with LSTM sequence learning.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Evaluation Metrics & Alignment */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <Scale className="h-4 w-4 text-primary" />
              Regression Evaluation Metrics
            </CardTitle>
            <CardDescription>Continuous power prediction — no classification metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-border pb-1.5">
              <span className="font-semibold">MAE</span>
              <span className="text-muted-foreground">Mean absolute error in target unit (lower is better)</span>
            </div>
            <div className="flex justify-between border-b border-border pb-1.5">
              <span className="font-semibold">RMSE</span>
              <span className="text-muted-foreground">Root mean squared error; penalizes large errors (lower is better)</span>
            </div>
            <div className="flex justify-between border-b border-border pb-1.5">
              <span className="font-semibold">R²</span>
              <span className="text-muted-foreground">Coefficient of determination (generally higher is better)</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">MAPE</span>
              <span className="text-muted-foreground">Mean absolute percentage error (sensitive near zero)</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <CheckSquare className="h-4 w-4 text-primary" />
              Pre-Integration Verification Checklist
            </CardTitle>
            <CardDescription>Items to confirm with the ML team before connecting FastAPI</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1.5 pl-4 text-xs text-muted-foreground">
              <li>Exact Zenodo DOI, dataset version, license, and citation text.</li>
              <li>Physical unit/meaning of <code className="font-mono">Energy (watts)</code>.</li>
              <li>Whether temperature columns are genuinely present in production data.</li>
              <li>Exact sampling interval, lookback length, and target timestamp alignment.</li>
              <li>Supported forecast horizons (<code className="font-mono">forecast_horizon_minutes</code>).</li>
              <li>Final model framework, fitted scaler artifacts, and FastAPI endpoint contracts.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
