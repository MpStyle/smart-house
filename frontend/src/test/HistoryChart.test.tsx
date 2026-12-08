import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HistoryChart from '../component/page/History/HistoryChart';

vi.mock('@mui/x-charts/LineChart', () => ({
  LineChart: ({ series }: { series: { color?: string }[] }) =>
    <output data-testid="series-color">{series[0]?.color}</output>,
}));

afterEach(cleanup);

describe('history chart colors', () => {
  it('uses the reading color for its series', () => {
    render(<HistoryChart
      history={{ measurementId: 'temperature', unit: '°C', from: '2026-10-02T09:00:00Z',
        to: '2026-10-02T10:00:00Z', points: [] }}
      language="en" timezone="UTC" hours={6} color="#e65100"
    />);
    expect(screen.getByTestId('series-color')).toHaveTextContent('#e65100');
  });
});
