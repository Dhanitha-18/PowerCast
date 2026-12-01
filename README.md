# PowerCast Dashboard Frontend

Data-center telemetry analytics and short-term power-consumption forecasting dashboard built with **React, TypeScript, Vite, Tailwind CSS, Radix UI, Recharts, TanStack Query, React Router, and React Hook Form + Zod**.

> **Phase 1 (Frontend-only):** Uses clearly labelled `DEMO DATA` behind a centralized service layer (`src/services/`). No ML models are trained or faked in the browser; FastAPI + trained LSTM / LNN / Hybrid LNN-LSTM endpoints connect via `VITE_DATA_MODE=api`.

## Quick Start

```bash
npm install
npm run dev
```

Build and typecheck:

```bash
npm run lint
npm run build
```

## Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_DATA_MODE=mock
VITE_API_BASE_URL=http://localhost:8000
```

- `VITE_DATA_MODE=mock` — Runs the entire dashboard with local simulated ENACT demo datasets (`src/mocks/`). Displays a persistent `DEMO DATA` badge.
- `VITE_DATA_MODE=api` — Calls the FastAPI endpoints defined in `src/services/apiClient.ts` (`GET /api/v1/metadata`, `GET /api/v1/telemetry`, `POST /api/v1/forecast`, `GET /api/v1/models/metrics`, `GET /api/v1/alerts`, `GET /api/v1/recommendations`). If the backend is unreachable, the UI shows an explicit connection error and does **not** fall back to mock data.

## Project Structure

- `src/app/` — App shell, providers, and `routes.tsx`
- `src/pages/` — All 8 pages (`Overview`, `Telemetry`, `Forecast`, `ModelComparison`, `Alerts`, `Recommendations`, `DataExplorer`, `Methodology`)
- `src/components/` — Layout (`Sidebar`, `Topbar`, `Footer`, `PageContainer`), charts, KPI cards, common states, and Radix UI primitives
- `src/services/` — API client and service functions
- `src/mocks/` — Separated demo datasets
- `src/types/` — TypeScript contracts isolating the UI from the eventual API schema
- `src/utils/` — ENACT field-mapping adapter (`fieldMapping.ts`) and formatters/CSV export (`formatters.ts`)
